import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { insights } from "../sanctuary/content";
import { plain } from "../sanctuary/library";
import { missions } from "./missions";
import { empty } from "./progress";
import { lookup, remember } from "./sky";
import { dropLane } from "./opening";
import { deal, recall, refugeFor } from "./refuge";

const levels = missions.filter((m) => refugeFor(m));
const verses = JSON.parse(readFileSync("../data/psalms_sample.json", "utf8")) as {
  chapterNumber: number;
  verseNumber: number;
  value: string;
}[];
const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));

it("reserva os quatro desafios para a amostra do Salmo 91", () => {
  expect(levels.map((m) => missions.indexOf(m))).toEqual([50, 51, 52, 53]);
  expect(levels.map((m) => refugeFor(m)?.kind)).toEqual(["shade", "gate", "snare", "shield"]);
  for (const m of levels) {
    expect(refugeFor({ ...m, chapter: 23 })).toBeUndefined();
    expect(refugeFor({ ...m, chapter: 1 })).toBeUndefined();
    expect(refugeFor({ ...m, book: "genesis" })).toBeUndefined();
    expect(refugeFor({ ...m, verse: 5 })).toBeUndefined();
  }
});

it("confere as 23 pistas com a passagem, o cartão, o áudio e a revisão", () => {
  const games = [...levels.map((m) => refugeFor(m)!), recall];
  expect(games.flatMap((g) => g.steps)).toHaveLength(23);
  for (const [level, game] of games.entries()) {
    const rows = deal(game);
    for (const [i, r] of rows.entries()) {
      const verse = (game.kind === "memory" ? i : level) + 1;
      const text = verses.find((v) => v.chapterNumber === 91 && v.verseNumber === verse)!.value;
      expect(text).toContain(r.phrase);
      expect(r.phrase.split(r.word)).toHaveLength(2);
      const tokens = text.trim().split(/\s+/).map(plain);
      const cards = insights("psalms-91", "web", verse);
      expect(
        cards.filter((_, k) => tokens[k] === r.word).map((c) => c.meaning),
        r.word,
      ).toContain(r.meaning);
      expect(clips[r.word].end).toBeGreaterThan(clips[r.word].start);
      expect(remember(empty(), r.word, false, 1000).sky?.words[r.word]).toEqual({ box: 0, at: 1000 });
      expect(r.answer).toBe(game.kind === "gate" ? r.meaning : r.word);
      expect(r.options).toContain(r.answer);
      expect(new Set(r.options).size).toBe(r.options.length);
      expect(r.options.length).toBeGreaterThan(1);
      if (game.kind === "gate" || game.kind === "snare" || game.kind === "memory") {
        expect(r.options).toEqual(rows[0].options);
        expect(rows.slice(0, i).map((s) => s.answer)).not.toContain(r.answer);
      }
    }
  }
  expect(recall.steps.map((s) => s.word)).toEqual(["shadow", "fortress", "snare", "wings"]);
  expect(lookup.get("shadow")?.level).toBe(3);
});

it("aceita toda a largura do destino, inclusive no centro, e ignora soltar fora do tabuleiro", () => {
  expect([0, 0.15, 0.4, 0.5, 0.8, 1].map((x) => dropLane(x, 0.47, 3))).toEqual([0, 0, 1, 1, 2, 2]);
  expect([0.25, 0.75].map((x) => dropLane(x, 0.32, 2))).toEqual([0, 1]);
  for (const [x, y] of [
    [0.5, 0.75],
    [-0.01, 0.4],
    [1.2, 0.2],
    [0.5, -0.1],
  ])
    expect(dropLane(x, y, 3)).toBe(-1);
});
