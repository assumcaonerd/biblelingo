import { readFileSync, statSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { insights } from "../sanctuary/content";
import { audioRoot, plain, wordAudio } from "../sanctuary/library";
import { creatures, crops, days, harvestFor, memoryDeck, orchardChoices, routes, trails } from "./harvest";
import { missions } from "./missions";
import { empty, story } from "./progress";
import { isDue, lookup, remember } from "./sky";

const passages = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  type: string;
  verseNumber: number;
  value: string;
}[];
const text = (verse: number) =>
  passages.find((p) => p.type === "paragraph text" && p.verseNumber === verse)!.value.trim();
const levels = missions.filter((m) => harvestFor(m));

function meaning(verse: number, word: string) {
  const tokens = text(verse).split(/\s+/).map(plain);
  expect(tokens, "Gênesis 1:" + verse).toContain(word);
  return insights("genesis", "web", verse)[tokens.indexOf(word)].meaning;
}

it("abre pomar, trilhas e memória apenas em Gênesis 1:29–31", () => {
  expect(levels.map((m) => m.verse)).toEqual([29, 30, 31]);
  expect(levels.map((m) => harvestFor(m)?.kind)).toEqual(["orchard", "trails", "memory"]);
  for (const m of levels) expect(harvestFor({ ...m, book: "psalms" })).toBeUndefined();
});

it("usa as frases da WEB e distingue a tradução da palavra do exemplo de animal", () => {
  for (const [verse, rounds] of [
    [29, crops],
    [30, trails],
  ] as const) {
    expect(rounds).toHaveLength(4);
    for (const { phrase, word } of rounds) {
      expect(text(verse)).toContain(phrase);
      expect(phrase.split(word)).toHaveLength(2);
    }
  }
  for (const { word, pt } of crops) expect(meaning(29, word)).toBe(pt);
  expect(trails.map(({ word, pt }) => [word, meaning(30, word), pt])).toEqual([
    ["animal", "animal", "bezerro"],
    ["bird", "ave", "arara"],
    ["creeps", "rasteja", "lagarto"],
    ["green", "verde", "verde"],
  ]);
});

it("liga os seis dias aos ordinais da WEB, à cena do dia e à sua ilustração", () => {
  expect(days.map(({ day, ordinal, word, meaning, verse }) => [day, ordinal, word, meaning, verse])).toEqual([
    [1, "First", "light", "luz", 3],
    [2, "Second", "sky", "céu", 8],
    [3, "Third", "seed", "semente", 12],
    [4, "Fourth", "stars", "estrelas", 16],
    [5, "Fifth", "birds", "aves", 20],
    [6, "Sixth", "man", "ser humano", 27],
  ]);
  const endings = [5, 8, 13, 19, 23, 31];
  for (const card of days) {
    expect(text(endings[card.day - 1])).toContain(card.ordinal.toLowerCase() + " day");
    expect(meaning(card.verse, card.word)).toBe(card.meaning);
    const level = missions.findIndex(
      (m) => m.book === "genesis" && m.chapter === 1 && m.verse === card.verse,
    );
    expect(level).toBeGreaterThanOrEqual(0);
    expect(statSync("public" + story(level)).size, card.word).toBeGreaterThan(0);
  }
});

it("inclui cada pista e palavra de treino no Céu com seu próprio MP3", () => {
  const words = [
    ...[...crops, ...trails, ...days].map(({ word }) => word),
    ...levels.flatMap((m) => [...m.pairs, ...(m.review ?? [])].map((p) => p.en)),
  ];
  for (const word of new Set(words)) {
    expect(lookup.has(word), word).toBe(true);
    const clip = wordAudio(word).split("?")[0];
    expect(clip).toBe(audioRoot + "words/" + word + ".mp3");
    expect(statSync("public" + clip).size, word).toBeGreaterThan(0);
  }
});

it("reutiliza green e life do Salmo 23 sem trocar o sentido original ou adiantar a revisão", () => {
  const day = 86400000;
  for (const [word, level, pt, current] of [
    ["green", 1, "verdejantes", "verde"],
    ["life", 5, "vida", "vida"],
  ] as const) {
    expect(lookup.get(word)).toMatchObject({ key: word, level, pt });
    expect(missions[level]).toMatchObject({ book: "psalms", verse: level + 1 });
    expect(levels[1].pairs).toContainEqual({ en: word, pt: current });
    const saved = remember(empty(), word, true, 1000);
    const again = remember(saved, word, true, 1000 + day - 1);
    expect(again).toEqual(saved);
    expect(isDue(again.sky?.words[word], 1000 + day)).toBe(true);
    expect(remember(again, word, true, 1000 + day).sky?.words[word].box).toBe(2);
  }
});

it("embaralha sem repetir frutos, destinos ou dias, mesmo se o sorteio devolver a ordem correta", () => {
  const random = vi.spyOn(Math, "random");
  try {
    for (const draw of [0, 0.49, 0.5, 0.999]) {
      random.mockReturnValue(draw);
      const baskets = orchardChoices();
      expect(baskets).toHaveLength(crops.length);
      baskets.forEach((choices, i) => {
        expect(choices).toHaveLength(3);
        expect(new Set(choices.map((c) => c.word)).size).toBe(3);
        expect(choices).toContain(crops[i]);
        for (const choice of choices) expect(crops).toContain(choice);
      });

      const paths = routes();
      expect(paths.map((p) => p.word).sort()).toEqual(creatures.map((c) => c.word).sort());
      expect(paths.map((p) => p.lane).sort()).toEqual([0, 1, 2]);
      paths.forEach((path, i) => expect(path.lane).not.toBe(i));

      const deck = memoryDeck();
      expect(deck).not.toEqual(days);
      expect(deck.map((c) => c.day).sort()).toEqual([1, 2, 3, 4, 5, 6]);
      for (const card of deck) expect(card).toBe(days[card.day - 1]);
      expect(days.map((c) => c.day)).toEqual([1, 2, 3, 4, 5, 6]);
    }
  } finally {
    random.mockRestore();
  }
});
