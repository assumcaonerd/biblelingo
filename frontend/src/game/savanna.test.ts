import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { wordAudio } from "../sanctuary/library";
import { missions } from "./missions";
import { animals, clues, crossings, safari, savannaFor } from "./savanna";
import { lookup } from "./sky";

const samples = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  verseNumber: number;
  value: string;
}[];
const text = (verse: number) => samples.find((row) => row.verseNumber === verse)!.value;

it("abre a Savana apenas no início do sexto dia", () => {
  expect(missions.filter((m) => savannaFor(m)).map((m) => m.verse)).toEqual([24, 25]);
  expect(savannaFor({ ...missions[29], book: "psalms" })).toBeUndefined();
});

it("permite completar a coleção sem repetir a foto de um animal", () => {
  const { field, order } = safari();
  expect(new Set(field).size).toBe(6);
  expect(order).toHaveLength(6);
  const left = new Set(field);
  order.forEach((group, i) => {
    expect(text(24)).toContain(clues[group].cue);
    expect(order[i - 1]).not.toBe(group);
    const candidate = field.find((a) => left.has(a) && animals[a] === group);
    expect(candidate).toBeDefined();
    left.delete(candidate!);
  });
  expect(left.size).toBe(0);
});

it("em cada travessia há um único caminho que reproduz o trecho da WEB", () => {
  const paths = crossings();
  expect(paths.map((p) => p.owner)).toEqual(["their", "its", "their"]);
  for (const { columns, cue, answer } of paths) {
    for (const [i, choices] of columns.entries()) {
      expect(choices.filter((w) => w === answer[i])).toHaveLength(1);
      expect(new Set(choices).size).toBe(2);
    }
    expect(text(25)).toContain([cue, ...answer].join(" "));
  }
});

it("liga o som e a revisão aos alvos da foto e a cada pedra da travessia", () => {
  const words = [...safari().order, ...crossings().flatMap((p) => [p.word, ...p.answer])];
  for (const word of new Set(words)) {
    const card = lookup.get(word)!;
    expect(card, word).toBeDefined();
    expect(text(missions[card.level].verse)).toContain(word);
    expect(existsSync("public" + wordAudio(word).split("?")[0])).toBe(true);
  }
});
