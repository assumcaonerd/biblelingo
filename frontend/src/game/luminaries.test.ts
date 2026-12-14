import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { clockTime, layout, nightFor } from "./luminaries";
import { missions } from "./missions";
import { lookup } from "./sky";

const levels = missions.filter((m) => nightFor(m));
const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));
const lines = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  verseNumber?: number;
  value?: string;
}[];

it("o relógio reconhece cada quadrante e ignora movimentos curtos no centro", () => {
  expect(clockTime(50, 50)).toBeUndefined();
  expect(clockTime(45, 59)).toBeUndefined();
  for (const target of nightFor(levels[0])!.targets)
    expect(clockTime(target.x, target.y)?.target.label).toBe(target.label);
});

it("as pistas vêm da WEB, têm áudio e uma única resposta possível", () => {
  expect(levels.map((m) => m.verse)).toEqual([14, 15, 16]);
  for (const m of levels) {
    const game = nightFor(m)!;
    const text = lines.find((l) => l.verseNumber === m.verse)!.value!;
    const board = layout(game);
    for (const { word, cue, answer } of game.steps) {
      expect(board.filter((t) => t.label === answer)).toHaveLength(1);
      expect(clips[word].end).toBeGreaterThan(clips[word].start);
      if (game.kind !== "trail") {
        expect(text).toContain(cue);
        expect(lookup.has(word)).toBe(true);
      }
    }
  }
});

it("a trilha de estrelas forma um trecho contínuo e preserva o cartão original de light", () => {
  const trail = nightFor(levels[1])!;
  expect(trail.steps.map((s) => s.answer).join(" ")).toEqual(levels[1].phrase);
  expect(lookup.get("light")?.level).toBe(8);
  expect(lookup.get("lights")?.level).toBe(19);
});
