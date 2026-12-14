import { readFileSync, statSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { insights } from "../sanctuary/content";
import { audioRoot, plain, wordAudio } from "../sanctuary/library";
import { commands, mirrorFor, mirrorRounds, rayTarget, recallTiles } from "./mirror";
import { missions } from "./missions";
import { empty } from "./progress";
import { lookup, remember, skyContext } from "./sky";

const passages = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  verseNumber: number;
  value: string;
}[];
const text = (verse: number) => passages.find((p) => p.verseNumber === verse)!.value;
const levels = missions.filter((m) => mirrorFor(m));

it("abre o prisma, o vitral e o vale apenas em Gênesis 1:26–28", () => {
  expect(levels.map((m) => m.verse)).toEqual([26, 27, 28]);
  expect(levels.map((m) => mirrorFor(m)?.kind)).toEqual(["prism", "glass", "valley"]);
  for (const m of levels) expect(mirrorFor({ ...m, book: "psalms" })).toBeUndefined();
});

it("ignora toques perto do cristal e escolhe a lente pela direção predominante", () => {
  expect(rayTarget(0, 0)).toBe(-1);
  expect(rayTarget(-0.1, 0.1)).toBe(-1);
  expect(rayTarget(0, -0.16)).toBe(0);
  expect(rayTarget(0.31, -0.12)).toBe(1);
  expect(rayTarget(-0.2, 0.35)).toBe(2);
  expect(rayTarget(-0.31, 0.2)).toBe(3);
});

it("usa trechos da WEB, uma resposta por rodada e um áudio individual por palavra", () => {
  for (const mission of levels) {
    const { kind } = mirrorFor(mission)!;
    const rounds = mirrorRounds(kind);
    const verse = text(mission.verse);
    const tokens = verse.split(/\s+/).map(plain);
    const cards = insights("genesis", "web", mission.verse);
    expect(rounds).toHaveLength(4);
    expect(new Set(rounds.map((r) => r.word)).size).toBe(4);
    for (const { word, phrase, answer, options } of rounds) {
      expect(verse).toContain(phrase);
      expect(phrase.split(word)).toHaveLength(2);
      expect(options.filter((option) => option === answer)).toHaveLength(1);
      expect(options).toHaveLength(kind === "glass" ? 3 : 4);
      expect(new Set(options).size).toBe(options.length);
      if (kind === "glass") expect(answer).toBe(word);
      if (kind === "prism") expect(answer).toBe(cards[tokens.indexOf(word)].meaning);
      if (kind !== "glass") expect(options).toEqual(rounds[0].options);
    }
    const words = [...rounds.map((r) => r.word), ...mission.pairs.map((pair) => pair.en)];
    for (const word of new Set(words)) {
      expect(lookup.has(word), word).toBe(true);
      const clip = wordAudio(word).split("?")[0];
      expect(clip).toBe(`${audioRoot}words/${word}.mp3`);
      expect(statSync("public" + clip).size, word).toBeGreaterThan(0);
    }
  }
});

it("distingue him de them no vitral sem substituir o cartão das luzes de Gênesis 1:17", () => {
  const rounds = mirrorRounds("glass");
  expect(rounds.map((r) => r.answer)).toEqual(["his", "own", "him", "them"]);
  const them = rounds[3].word;
  const index = text(27).split(/\s+/).map(plain).indexOf(them);
  expect(insights("genesis", "web", 27)[index].meaning).toBe("os");
  expect(lookup.get(them)).toMatchObject({ key: "them", pt: "as", level: 22 });
  expect(missions[22]).toMatchObject({ book: "genesis", verse: 17 });
  expect(skyContext(them)).toContain("God set ___");
  expect(skyContext("him")).toContain("he created ___");
  const saved = remember(empty(), "them", true, 1000);
  expect(remember(saved, them, true, 2000)).toEqual(saved);
});

it("preserva a ordem da bênção na WEB e embaralha as peças mesmo se o sorteio repetir a solução", () => {
  const order = text(28).match(/\b(fruitful|multiply|fill|subdue)\b/g)!;
  expect(commands.map((c) => c.word)).toEqual(order);
  const rounds = mirrorRounds("valley");
  expect(rounds.map((r) => r.word)).toEqual(order);
  expect(rounds.map((r) => r.answer)).toEqual(["Dar fruto", "Multiplicar", "Encher", "Sujeitar"]);
  const random = vi.spyOn(Math, "random");
  try {
    for (const draw of [0, 0.999]) {
      random.mockReturnValue(draw);
      const tiles = recallTiles();
      expect(tiles).not.toEqual(order);
      expect([...tiles].sort()).toEqual([...order].sort());
      expect(commands.map((c) => c.word)).toEqual(order);
    }
  } finally {
    random.mockRestore();
  }
});
