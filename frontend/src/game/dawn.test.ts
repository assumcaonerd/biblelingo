import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dawnFor, destination, flight, melodies, pads, split, type Beat } from "./dawn";
import { missions } from "./missions";
import { lookup } from "./sky";

const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));
const passages = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  verseNumber: number;
  value: string;
}[];
const text = (verse: number) => passages.find((p) => p.verseNumber === verse)!.value;

it("vincula os jogos da Aurora somente aos três últimos versículos do quarto dia", () => {
  const levels = missions.filter((m) => dawnFor(m));
  expect(levels.map((m) => m.verse)).toEqual([17, 18, 19]);
  expect(levels.map((m) => dawnFor(m)?.kind)).toEqual(["flight", "split", "echo"]);
  expect(dawnFor({ ...levels[0], book: "psalms" })).toBeUndefined();
});

it("mantém uma resposta por pista e revisita as duas luzes do versículo 16", () => {
  for (const r of [...flight, ...split]) {
    const verse = flight.includes(r) ? 17 : ["lesser", "greater"].includes(r.word) ? 16 : 18;
    expect(text(verse)).toContain(r.cue);
    expect(r.cue.split(r.word)).toHaveLength(2);
    expect(r.targets.filter((t) => t === r.answer)).toHaveLength(1);
    expect(new Set(r.targets).size).toBe(r.targets.length);
  }
  expect(split.filter((r) => r.answer === "Dia")).toHaveLength(3);
  expect(split.filter((r) => r.answer === "Noite")).toHaveLength(3);
});

it("a última melodia segue o texto e cada palavra ouvida tem áudio e cartão de revisão", () => {
  expect(melodies.map((m) => m.length)).toEqual([2, 3, 4]);
  const words = Object.keys(pads) as Beat[];
  expect(new Set(words.map((w) => pads[w].note)).size).toBe(4);
  expect(melodies[2]).toEqual(text(19).match(/evening|morning|fourth|day/g));
  for (const pattern of melodies) {
    expect(new Set(pattern).size).toBe(pattern.length);
    for (const note of pattern) expect(words).toContain(note);
  }
  for (const word of [...flight.map((r) => r.word), ...split.map((r) => r.word), ...words]) {
    expect(lookup.has(word), word).toBe(true);
    expect(clips[word]?.end, word).toBeGreaterThan(clips[word]?.start);
  }
  expect(lookup.get("divide")?.level).toBe(11);
});

it("aceita o gesto lateral e a chegada a um portal sem confundir uma carta solta no centro", () => {
  const gates = split[0].targets;
  expect(destination(false, gates, 0.55, 0.84, -45, 0)).toBe("Dia");
  expect(destination(false, gates, 0.78, 0.25, -8, -130)).toBe("Noite");
  expect(destination(false, gates, 0.5, 0.8, 1, 5)).toBeUndefined();
  const clouds = flight[0].targets;
  clouds.forEach((answer, i) => expect(destination(true, clouds, (i + 0.5) / 3, 0.18, 0, -140)).toBe(answer));
  expect(destination(true, clouds, 0.5, 0.9, 0, -10)).toBeUndefined();
});
