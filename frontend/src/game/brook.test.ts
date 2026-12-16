import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { insights } from "../sanctuary/content";
import { plain } from "../sanctuary/library";
import { brookFor, deal, memory, paths, roots, streamTarget } from "./brook";
import { missions } from "./missions";
import { empty } from "./progress";
import { lookup, remember } from "./sky";

const levels = missions.filter((m) => brookFor(m));
it("abre os três desafios no Salmo 1 sem substituir o Salmo 23 ou Gênesis 1", () => {
  expect(levels.map((m) => missions.indexOf(m))).toEqual([44, 45, 46]);
  expect(levels.map((m) => brookFor(m)?.kind)).toEqual(["paths", "memory", "roots"]);
  for (const m of levels) {
    expect(brookFor({ ...m, chapter: 23 })).toBeUndefined();
    expect(brookFor({ ...m, book: "genesis" })).toBeUndefined();
    expect(brookFor({ ...m, verse: 4 })).toBeUndefined();
  }
});

it("liga 17 pistas aos trechos WEB, cartões, clipes e revisões, na ordem do texto", () => {
  const source = JSON.parse(readFileSync("../data/psalms_sample.json", "utf8")) as {
    chapterNumber: number;
    verseNumber: number;
    value: string;
  }[];
  const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));
  expect([...paths, ...memory, ...roots]).toHaveLength(17);
  for (const m of levels) {
    const text = source.find((r) => r.chapterNumber === 1 && r.verseNumber === m.verse)!.value;
    const words = text.split(/\s+/).map(plain);
    const cards = insights("psalms-1", "web", m.verse);
    let last = -1;
    for (const { phrase, word, meaning } of brookFor(m)!.steps) {
      expect(text).toContain(phrase);
      expect(phrase.split(word)).toHaveLength(2);
      const pos = words.indexOf(word);
      expect(pos, word).toBeGreaterThan(last);
      last = pos;
      expect(cards[pos].meaning, word).toBe(meaning);
      expect(clips[word].end).toBeGreaterThan(clips[word].start);
      expect(lookup.has(word), word).toBe(true);
      expect(remember(empty(), word, false, 1000).sky?.words[word]).toEqual({ at: 1000, box: 0 });
    }
  }
});

it("reaproveita o cartão e o intervalo de revisão quando a palavra já apareceu", () => {
  const save = remember(empty(), "walk", true, 1000);
  for (const word of ["walk", "day", "night", "fruit"]) expect(lookup.get(word)!.level).toBeLessThan(44);
  expect(remember(save, "walk", true, 2000)).toBe(save);
  expect(lookup.get("streams")).toMatchObject({ level: 46, pt: "riachos" });
});

it("mantém as posições do jogo da memória e uma única solução por rodada", () => {
  const rng = vi.spyOn(Math, "random");
  try {
    for (const n of [0, 0.25, 0.56, 0.99]) {
      rng.mockReturnValue(n);
      for (const m of levels) {
        const game = brookFor(m)!;
        const deck = deal(game);
        for (const s of deck) {
          expect(s.answer).toBe(game.kind === "paths" ? s.meaning : s.word);
          expect(s.options).toContain(s.answer);
          expect(new Set(s.options).size).toBe(game.kind === "memory" ? 6 : game.kind === "paths" ? 2 : 3);
          if (game.kind === "memory") {
            expect(s.options).toEqual(deck[0].options);
            expect(s.options).toContain("light");
          }
        }
      }
    }
  } finally {
    rng.mockRestore();
  }
});

it("aceita as três faixas da rega com folga ao soltar, sem marcar um toque parado na gota", () => {
  for (const y of [-0.02, 0.46, 0.62, 0.75])
    expect([-0.02, 0.16, 0.5, 0.83, 1.03].map((x) => streamTarget(x, y))).toEqual([0, 0, 1, 2, 2]);
  expect(streamTarget(0.5, 0.85)).toBe(-1);
  expect(streamTarget(-0.2, 0.4)).toBe(-1);
});
