import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { insights } from "../sanctuary/content";
import { audioRoot, books, plain } from "../sanctuary/library";
import { missions } from "./missions";

type Sample = { type: string; value: string; verseNumber: number };
type Clip = { start: number; end: number };

function read<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8"));
}

const passages = books.flatMap((book) =>
  read<Sample[]>(`../data/${book}_sample.json`)
    .filter(({ type }) => type === "paragraph text")
    .map(({ verseNumber, value }) => ({ book, verse: verseNumber, text: value })),
);

it("cobre Salmo 23 e Gênesis 1:1–10 na ordem do mapa", () => {
  expect(missions).toHaveLength(16);
  expect(missions.map(({ book, verse }) => [book, verse])).toEqual(
    passages.map(({ book, verse }) => [book, verse]),
  );
});

it("usa trechos contínuos da WEB com uma lacuna inequívoca e duas distrações distintas", () => {
  for (const { title, phrase, decoys, pairs, book, verse } of missions) {
    const passage = passages.find((row) => row.book === book && row.verse === verse);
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

it("usa 48 pares distintos com áudio e o mesmo sentido do cartão no Santuário", () => {
  const clips = read<Record<string, Clip>>(`public${audioRoot}words.json`);
  const enSeen = new Set<string>();
  const ptSeen = new Set<string>();
  for (const { title, pairs, book, verse } of missions) {
    const passage = passages.find((row) => row.book === book && row.verse === verse)!;
    const tokens = passage.text.trim().split(/\s+/).map(plain);
    const cards = insights(book, "web", verse);
    expect(pairs, title).toHaveLength(3);
    for (const { en, pt } of pairs) {
      const key = en.toLowerCase();
      const clip = clips[key];
      expect(clip.end, en).toBeGreaterThan(clip.start);
      expect(pt.length, en).toBeLessThanOrEqual(22);
      expect(cards[tokens.indexOf(en)]?.meaning, en).toEqual(pt);
      expect(enSeen.has(key), en).toBe(false);
      expect(ptSeen.has(pt), pt).toBe(false);
      enSeen.add(key);
      ptSeen.add(pt);
    }
  }
});
