import { readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { insights, translations } from "./content";
import { audioRoot, books, plain, themes, versions, wordAudio, type Track } from "./library";
import type { Lesson } from "./lesson/progress";
import { trackUrl } from "./useNarration";

type Sample = { type: string; value: string };
type Clip = { start: number; end: number; peaks: number[] };

// Read the monorepo samples only when testing. Docker builds copy just frontend/.
function json<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8"));
}

function hasWaveform(values: number[]) {
  return values.some((x) => x > 0) && values.every((x) => x >= 0 && x <= 1);
}

it("alinha cada palavra WEB e KJV ao cartão, à narração e ao áudio isolado", () => {
  const audio = `public${audioRoot}`;
  const lessons = json<(Lesson & { text: string })[]>("../data/phase2.json");
  const clips = json<Record<string, Clip>>(`${audio}words.json`);
  expect(statSync(`${audio}words.mp3`).size).toBeGreaterThan(0);
  const paths = Object.keys(clips).map((key) => wordAudio(key).split("?")[0]);
  expect(new Set(paths).size).toBe(paths.length);
  for (const path of paths) {
    expect(path).toMatch(/^\/sanctuary\/audio\/words\/[a-z]+\.mp3$/);
    expect(statSync("public" + path).size, path).toBeGreaterThan(0);
  }
  let lastEnd = 0;
  for (const clip of Object.values(clips).sort((a, b) => a.start - b.start)) {
    expect(clip.start).toBeGreaterThanOrEqual(lastEnd);
    expect(clip.end).toBeGreaterThan(clip.start);
    expect(hasWaveform(clip.peaks)).toBe(true);
    lastEnd = clip.end;
  }

  for (const book of books) {
    const web = json<Sample[]>(`../data/${book}_sample.json`)
      .filter((row) => row.type === "paragraph text")
      .map((row) => row.value);
    const kjv = json<string[]>(`src/sanctuary/content/${book}-kjv.json`);
    expect(kjv).toHaveLength(web.length);
    expect(translations[book]).toHaveLength(web.length);
    expect(themes[book].comparison).toHaveLength(web.length);
    expect(themes[book].focus).toHaveLength(web.length);
    for (const version of versions) {
      const tracks = json<Track[]>(`${audio}${book}-${version}.json`);
      expect(tracks).toHaveLength(web.length);
      const verses = version === "web" ? web : kjv;
      verses.forEach((text, i) => {
        const verse = i + 1;
        const ref = `${book} ${version} v${verse}`;
        const tokens = text.trim().split(/\s+/);
        const cards = insights(book, version, verse);
        const lesson = lessons.find((l) => l.book === book && l.verse === verse && l.version === version);
        expect(lesson?.text, ref).toBe(text.trim());
        expect(tokens.map((token) => plain(token).toLowerCase()), ref).toContain(themes[book].focus[i]);
        const { starts, ends, duration, peaks } = tracks[i];
        const url = trackUrl({ book, version, verse });
        expect(statSync(`public${url}`).size, ref).toBeGreaterThan(0);
        expect(hasWaveform(peaks), ref).toBe(true);
        expect(translations[book][i], ref).toMatch(/\S/);
        expect(themes[book].comparison[i], ref).toMatch(/\S/);
        for (const list of [cards, starts, ends]) expect(list, ref).toHaveLength(tokens.length);
        tokens.forEach((token, j) => {
          const label = `${ref} · ${j + 1} · ${token}`;
          expect(clips[plain(token).toLowerCase()], label).toBeDefined();
          expect(starts[j], label).toBeGreaterThanOrEqual(ends[j - 1] ?? 0);
          expect(ends[j], label).toBeGreaterThan(starts[j]);
          expect(ends[j], label).toBeLessThanOrEqual(duration);
          const card = cards[j];
          expect(card.meaning, label).toMatch(/\S/);
          expect(card.note, label).toMatch(/\S/);
          expect(card.ipa, label).toMatch(/^\/.+\/$/);
          if (card.hebrew) {
            expect(card.transliteration, label).toMatch(/\S/);
            expect(card.sourceMeaning, label).toMatch(/\S/);
          }
        });
      });
    }
  }
});

it("distingue as luzes do céu e a expressão que descreve sua função nas duas edições", () => {
  const web = json<Sample[]>("../data/genesis_sample.json")
    .filter((row) => row.type === "paragraph text")
    .map((row) => row.value);
  const kjv = json<string[]>("src/sanctuary/content/genesis-kjv.json");
  for (const version of versions) {
    const verses = version === "web" ? web : kjv;
    function cards(verse: number, word: string) {
      const words = verses[verse - 1].trim().split(/\s+/).map(plain);
      return insights("genesis", version, verse).filter((_, i) => words[i] === word);
    }
    for (const verse of [14, 15, 16]) {
      expect(cards(verse, "lights")).toMatchObject([{ meaning: "luzes", hebrew: "מָאוֹר" }]);
      expect(cards(verse, themes.genesis.focus[verse - 1])).toHaveLength(1);
    }
    expect(cards(15, "give")).toMatchObject([{ meaning: "dar", hebrew: "הֵאִיר" }]);
    expect(cards(15, "light")).toMatchObject([{ meaning: "luz", hebrew: "הֵאִיר" }]);
    expect(cards(16, "light").map((card) => card.hebrew)).toEqual(["מָאוֹר", "מָאוֹר"]);
    expect(cards(16, "greater")).toMatchObject([{ meaning: "maior" }]);
    expect(cards(16, "lesser")).toMatchObject([{ meaning: "menor" }]);
    expect(cards(16, "also")).toMatchObject([{ meaning: "também" }]);
    expect(cards(17, "set")).toMatchObject([{ meaning: "colocou", hebrew: "נָתַן" }]);
    expect(cards(17, "them")).toMatchObject([{ meaning: "as", hebrew: "אֹתָם" }]);
    if (version === "web") {
      expect(cards(17, "to").map((card) => card.meaning)).toEqual(["para", "a"]);
      expect(cards(17, "sky")).toMatchObject([{ meaning: "céu" }]);
    } else {
      expect(cards(17, "upon")).toMatchObject([{ meaning: "sobre" }]);
      expect(cards(17, "heaven")).toMatchObject([{ meaning: "céu" }]);
    }
    expect(cards(18, "rule")).toMatchObject([{ meaning: "governar", hebrew: "מָשַׁל" }]);
    expect(cards(18, "over").map((card) => card.meaning)).toEqual(["sobre", "sobre"]);
    expect(cards(18, "divide")).toMatchObject([{ meaning: "separar", hebrew: "בָּדַל" }]);
    expect(cards(18, "light")).toMatchObject([{ meaning: "luz", hebrew: "אוֹר" }]);
    expect(cards(18, "darkness")).toMatchObject([{ meaning: "escuridão" }]);
    expect(cards(19, "evening")).toMatchObject([{ meaning: "tarde" }]);
    expect(cards(19, "morning")).toMatchObject([{ meaning: "manhã" }]);
    expect(cards(19, "fourth")).toMatchObject([{ meaning: "quarto", hebrew: "רְבִיעִי", ipa: "/fɔrθ/" }]);
  }
});
