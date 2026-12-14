import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { missions } from "./missions";
import { reefFor, reefRounds } from "./reef";
import { lookup } from "./sky";
import { wordAudio } from "../sanctuary/library";

const passages = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  verseNumber: number;
  value: string;
}[];
const text = (verse: number) => passages.find((p) => p.verseNumber === verse)!.value;

it("dá uma abertura própria a cada versículo do quinto dia", () => {
  const levels = missions.filter((m) => reefFor(m));
  expect(levels.map((m) => m.verse)).toEqual([20, 21, 22, 23]);
  expect(levels.map((m) => reefFor(m)?.kind)).toEqual(["flight", "sonar", "school", "islands"]);
  expect(reefFor({ ...levels[0], book: "psalms" })).toBeUndefined();
});

it("cada comando vem da WEB, tem tradução única, clipe independente e cartão de revisão", () => {
  for (const mission of missions) {
    const game = reefFor(mission);
    if (!game) continue;
    const rounds = reefRounds(game.kind);
    for (const round of rounds) {
      const verse =
        game.kind === "islands" ? [5, 8, 13, 19, 23][round.options.indexOf(round.answer)] : mission.verse;
      expect(text(verse)).toContain(round.cue);
      expect(round.cue.split(round.word)).toHaveLength(2);
      expect(round.options.filter((option) => option === round.answer)).toHaveLength(1);
      expect(new Set(round.options).size).toBe(round.options.length);
      expect(lookup.has(round.word), round.word).toBe(true);
      expect(existsSync("public" + wordAudio(round.word).split("?")[0]), round.word).toBe(true);
    }
    expect(rounds.map((r) => r.word)).toContain(mission.pairs[0].en);
  }
});

it("guarda a localização das conchas e deixa a quinta ilha para o fim", () => {
  for (const kind of ["sonar", "islands"] as const) {
    const rounds = reefRounds(kind);
    const { options } = rounds[0];
    expect(new Set(rounds.map((r) => r.answer))).toEqual(new Set(options));
    expect(rounds.length).toBe(options.length);
    for (const r of rounds) expect(r.options).toEqual(options);
    if (kind === "islands") expect(rounds[4]).toMatchObject({ word: "fifth", answer: "Ilha 5" });
  }
  expect(lookup.get("morning")?.level).toBeLessThan(25);
});
