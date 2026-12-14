import { readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { insights, translations } from "./content";
import { audioRoot, books, plain, themes, versions, type Track } from "./library";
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
  const clips = json<Record<string, Clip>>(`${audio}words.json`);
  expect(statSync(`${audio}words.mp3`).size).toBeGreaterThan(0);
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
  }
});
