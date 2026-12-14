import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { chapterKeys } from "../sanctuary/chapters";
import { chapterKey, insights } from "../sanctuary/content";
import { audioRoot, books, plain } from "../sanctuary/library";
import { missions } from "./missions";

type Sample = { type: string; value: string; chapterNumber: number; verseNumber: number };
type Clip = { start: number; end: number };

function read<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8"));
}

const passages = books.flatMap((book) =>
  read<Sample[]>(`../data/${book}_sample.json`)
    .filter(({ type }) => type === "paragraph text")
    .map(({ chapterNumber, verseNumber, value }) => ({
      book,
      chapter: chapterNumber,
      verse: verseNumber,
      text: value,
    })),
);

it("cobre cada versículo na ordem de publicação dos capítulos, mesmo ao voltar a um livro", () => {
  const published = chapterKeys.flatMap((key) => passages.filter((row) => chapterKey(row) === key));
  expect(published).toHaveLength(passages.length);
  expect(missions.map(({ book, chapter, verse }) => [book, chapter, verse])).toEqual(
    published.map(({ book, chapter, verse }) => [book, chapter, verse]),
  );
});

it("usa trechos contínuos da WEB com uma lacuna inequívoca e duas distrações distintas", () => {
  for (const { title, phrase, decoys, pairs, book, chapter, verse } of missions) {
    const passage = passages.find(
      (row) => row.book === book && row.chapter === chapter && row.verse === verse,
    );
    const words = phrase.split(" ");
    expect(passage?.text, title).toContain(phrase);
    expect(words.length, title).toBeGreaterThanOrEqual(3);
    expect(words.length, title).toBeLessThanOrEqual(6);
    expect(words, title).toContain(pairs[0].en);
    expect(decoys, title).toHaveLength(2);
    const choices = [...words, ...decoys].map((word) => word.toLowerCase());
    for (const choice of choices) expect(choice, title).toMatch(/^[a-z]+$/);
    expect(new Set(choices).size, title).toBe(choices.length);
  }
});

it("usa três pares distintos por fase, com áudio e o sentido do cartão daquele versículo", () => {
  const clips = read<Record<string, Clip>>(`public${audioRoot}words.json`);
  for (const { title, pairs, book, chapter, verse } of missions) {
    const passage = passages.find(
      (row) => row.book === book && row.chapter === chapter && row.verse === verse,
    )!;
    const tokens = passage.text.trim().split(/\s+/).map(plain);
    const cards = insights(chapterKey({ book, chapter }), "web", verse);
    expect(pairs, title).toHaveLength(3);
    expect(new Set(pairs.map((p) => p.en.toLowerCase())).size, title).toBe(pairs.length);
    expect(new Set(pairs.map((p) => p.pt.toLowerCase())).size, title).toBe(pairs.length);
    for (const { en, pt } of pairs) {
      const key = en.toLowerCase();
      const clip = clips[key];
      expect(clip, en).toBeDefined();
      expect(clip.end, en).toBeGreaterThan(clip.start);
      expect(pt.length, en).toBeLessThanOrEqual(22);
      // The same word can have more than one meaning even within a verse.
      const meanings = cards.filter((_, i) => tokens[i] === en).map((card) => card.meaning);
      expect(meanings, en).toContain(pt);
    }
  }
});
