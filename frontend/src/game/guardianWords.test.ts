import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { insights } from "../sanctuary/content";
import { audioRoot, books, plain } from "../sanctuary/library";
import { guardianPhrases, guardianWords } from "./guardianWords";
import { regions } from "./guardians";
import { missions } from "./missions";

type Sample = { type: string; chapterNumber: number; verseNumber: number; value: string };
type Clip = { start: number; end: number };

function read<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8"));
}

const clips = read<Record<string, Clip>>(`public${audioRoot}words.json`);
const verses = books.flatMap((book) =>
  read<Sample[]>(`../data/${book}_sample.json`)
    .filter((row) => row.type === "paragraph text")
    .map((row) => ({ book, chapter: row.chapterNumber, verse: row.verseNumber, text: row.value })),
);

function passage(group: number, level: number) {
  const { book, chapter, verse } = missions[level];
  if (group === 0) expect(book).toBe("psalms");
  if (group === 2) expect(book).toBe("genesis");
  if (group === 1 && book === "genesis") expect(verse).toBeLessThanOrEqual(5);
  return verses.find((v) => v.book === book && v.chapter === chapter && v.verse === verse)!;
}

function checkClip(word: string) {
  const clip = clips[word.toLowerCase()];
  expect(clip, word).toBeDefined();
  expect(clip.start, word).toBeGreaterThanOrEqual(0);
  expect(clip.end, word).toBeGreaterThan(clip.start);
}

it("apresenta seis palavras novas por guardião e permite revisões nas fases seguintes", () => {
  const enSeen = new Set<string>();
  const ptSeen = new Set<string>();
  expect(guardianWords).toHaveLength(regions.length);
  for (const [index, group] of guardianWords.entries()) {
    for (const { pairs } of missions.slice(0, regions[index].to)) {
      for (const { en, pt } of pairs) {
        enSeen.add(en.toLowerCase());
        ptSeen.add(pt.toLowerCase());
      }
    }
    expect(group).toHaveLength(6);
    for (const { en, pt } of group) {
      expect(en).toMatch(/^[a-zA-Z]{2,9}$/);
      expect(pt).toMatch(/^\S.{0,14}$/);
      expect(enSeen.has(en.toLowerCase()), en).toBe(false);
      expect(ptSeen.has(pt.toLowerCase()), pt).toBe(false);
      enSeen.add(en.toLowerCase());
      ptSeen.add(pt.toLowerCase());
    }
  }
});

it("mantém o áudio e o sentido da palavra no versículo WEB indicado", () => {
  guardianWords.forEach((group, i) => {
    for (const { level, en, pt } of group) {
      const { book, verse, text } = passage(i, level);
      const tokens = text.trim().split(/\s+/).map(plain);
      expect(tokens).toContain(en);
      const glosses = insights(book, "web", verse);
      expect(glosses[tokens.indexOf(en)]?.meaning, en).toEqual(pt);
      checkClip(en);
    }
  });
});

it("usa nove trechos contínuos e distintos da WEB com blocos curtos e sem ambiguidades", () => {
  const seen = new Set(missions.map((m) => m.phrase.toLowerCase()));
  expect(guardianPhrases).toHaveLength(3);
  guardianPhrases.forEach((group, i) => {
    expect(group).toHaveLength(3);
    for (const { en, pt, level } of group) {
      const { text } = passage(i, level);
      const phrase = en.join(" ");
      expect(readFileSync(`public/game/phrase-${level}.mp3`).length).toBeGreaterThan(1000);
      expect(text).toMatch(new RegExp(`\\b${phrase}\\b`));
      expect(seen.has(phrase.toLowerCase()), phrase).toBe(false);
      seen.add(phrase.toLowerCase());
      expect(en.length).toBeGreaterThanOrEqual(3);
      expect(en.length).toBeLessThanOrEqual(4);
      expect(new Set(en.map((s) => s.toLowerCase())).size).toBe(en.length);
      expect(pt).toMatch(/^\S.{1,33}$/);
      for (const block of en) {
        expect(block).toMatch(/^[A-Za-z]+(?: [A-Za-z]+)?$/);
        expect(block.length, block).toBeLessThanOrEqual(10);
        block.split(" ").forEach(checkClip);
      }
      expect(
        guardianWords[i].some(({ en, level: target }) => level === target && phrase.split(" ").includes(en)),
        phrase,
      ).toBe(true);
    }
  });
});
