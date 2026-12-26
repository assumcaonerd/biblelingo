import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { insights } from "../sanctuary/content";
import { plain } from "../sanctuary/library";
import { missions } from "./missions";
import { empty } from "./progress";
import { lookup, remember } from "./sky";
import { deal, recall, watchFor } from "./watch";

const levels = missions.filter((m) => watchFor(m));
const verses = JSON.parse(readFileSync("../data/psalms_sample.json", "utf8")) as {
  chapterNumber: number;
  verseNumber: number;
  value: string;
}[];
const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));

it("abre a torre só em Salmo 91:5–8, sem reatribuir o refúgio nem antecipar a continuação", () => {
  expect(levels.map((m) => missions.indexOf(m))).toEqual([54, 55, 56, 57]);
  expect(levels.map((m) => watchFor(m)?.kind)).toEqual(["bow", "dial", "stars", "lens"]);
  for (const m of levels) {
    for (const other of [
      { chapter: 1 },
      { chapter: 23 },
      { book: "genesis" as const },
      { verse: 4 },
      { verse: 9 },
    ]) {
      expect(watchFor({ ...m, ...other })).toBeUndefined();
    }
  }
});

it("confere os 22 trechos da torre com a WEB, os cartões, as pronúncias e a fila de revisão", () => {
  const games = [...levels.map((m) => watchFor(m)!), recall];
  expect(games.flatMap((g) => g.steps)).toHaveLength(22);
  for (const [level, g] of games.entries()) {
    const rows = deal(g);
    for (const [i, r] of rows.entries()) {
      const offset = g.kind === "memory" ? i : level;
      const m = levels[offset];
      const verse = m.verse;
      const text = verses.find((v) => v.chapterNumber === 91 && v.verseNumber === verse)!.value;
      expect(text).toContain(r.phrase);
      expect(r.phrase.split(r.word)).toHaveLength(2);
      const tokens = text.trim().split(/\s+/).map(plain);
      expect(
        insights("psalms-91", "web", verse)
          .filter((_, k) => tokens[k] === r.word)
          .map((c) => c.meaning),
        r.word,
      ).toContain(r.meaning);
      expect([...m.pairs, ...(m.review ?? [])]).toContainEqual({ en: r.word, pt: r.meaning });
      expect(clips[r.word].end).toBeGreaterThan(clips[r.word].start);
      expect(remember(empty(), r.word, false, 1700).sky?.words[r.word]).toEqual({ box: 0, at: 1700 });
      expect(r.answer).toBe(g.kind === "dial" ? r.meaning : r.word);
      expect(r.options).toContain(r.answer);
      expect(new Set(r.options).size).toBe(r.options.length);
      expect(r.options.length).toBeGreaterThan(1);
      if (g.kind === "memory" || g.kind === "stars") {
        expect(r.options).toEqual(rows[0].options);
        expect(rows.slice(0, i).map((s) => s.answer)).not.toContain(r.answer);
      }
    }
  }
});

it("mantém os cartões originais ao reencontrar palavras de Gênesis e do Salmo 1", () => {
  const previous = { night: 10, day: 10, darkness: 9, wicked: 47 };
  for (const [word, level] of Object.entries(previous)) {
    expect(lookup.get(word)?.level).toBe(level);
    const correct = remember(empty(), word, true, 1200);
    expect(remember(correct, word, true, 1300).sky?.words[word]).toEqual({ box: 1, at: 1200 });
  }
  expect(recall.steps.map((s) => s.word)).toEqual(["arrow", "noonday", "right", "eyes"]);
});
