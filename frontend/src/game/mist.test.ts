import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { insights } from "../sanctuary/content";
import { plain } from "../sanctuary/library";
import { missions } from "./missions";
import { breath, deal, field, mistFor, windTarget } from "./mist";
import { empty } from "./progress";
import { lookup, remember, skyContext } from "./sky";

const sample = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  chapterNumber: number;
  verseNumber: number;
  value: string;
}[];
const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));
const levels = missions.filter((m) => mistFor(m));

it("abre o Vale da Neblina apenas nos quatro versículos de Gênesis 2:4–7", () => {
  expect(levels.map((m) => mistFor(m)?.kind)).toEqual(["mosaic", "field", "trail", "breath"]);
  expect(levels.map((m) => missions.indexOf(m))).toEqual([40, 41, 42, 43]);
  for (const m of levels) {
    expect(mistFor({ ...m, chapter: 1 })).toBeUndefined();
    expect(mistFor({ ...missions[0], chapter: 2, verse: m.verse })).toBeUndefined();
  }
});

it("usa as palavras da WEB com pronúncia, revisão e tradução contextual e separa as frases do quiz", () => {
  for (const m of levels) {
    const game = mistFor(m)!;
    const text = sample.find((r) => r.chapterNumber === 2 && r.verseNumber === m.verse)!.value;
    const terms = text.split(/\s+/).map(plain);
    const cards = insights("genesis-2", "web", m.verse);
    for (const { word, phrase, meaning } of game.steps) {
      expect(terms).toContain(word);
      expect(phrase.split(word)).toHaveLength(2);
      expect(clips[word].end).toBeGreaterThan(clips[word].start);
      expect(lookup.has(word), word).toBe(true);
      if (game.kind !== "field") {
        expect(text).toContain(phrase);
        expect(
          cards.filter((_, j) => terms[j] === word).map((card) => card.meaning),
          word,
        ).toContain(meaning);
      }
    }
  }
  expect(field.filter((s) => s.trueInStory).map((s) => s.word)).toEqual(["rain", "field"]);
  expect(breath.map((s) => s.word)).toEqual(["formed", "dust", "breathed", "breath", "soul"]);
});

it("mantém as posições do mosaico e uma única resposta por rodada após embaralhar", () => {
  const rng = vi.spyOn(Math, "random");
  try {
    for (const n of [0, 0.36, 0.7, 0.999]) {
      rng.mockReturnValue(n);
      for (const m of levels) {
        const game = mistFor(m)!;
        const deck = deal(game);
        expect(new Set(deck.map((s) => s.word))).toEqual(new Set(game.steps.map((s) => s.word)));
        for (const step of deck) {
          expect(step.options).toContain(step.answer);
          expect(new Set(step.options).size).toBe(step.options.length);
          if (game.kind === "mosaic") expect(step.options).toEqual(deck[0].options);
          if (game.kind === "breath") expect(step.options).toHaveLength(3);
          if (game.kind === "field")
            expect(step.answer).toBe(["rain", "field"].includes(step.word) ? "Sim" : "Não");
        }
      }
    }
  } finally {
    rng.mockRestore();
  }
});

it("reconhece a soltura nas três faixas e aceita a margem dos botões sem contar toques na origem", () => {
  for (const y of [-0.02, 0.15, 0.48]) {
    expect([-0.01, 0.16, 0.5, 0.84, 1.01].map((x) => windTarget(x, y))).toEqual([0, 0, 1, 2, 2]);
  }
  expect(windTarget(0.5, 0.85)).toBe(-1);
  expect(windTarget(-0.2, 0.3)).toBe(-1);
  expect(windTarget(0.5, -0.2)).toBe(-1);
});

it("preserva o cartão de created da criação e o intervalo anterior ao reencontrá-lo em 2:4", () => {
  expect(lookup.get("created")).toMatchObject({ level: 6, pt: "criou" });
  expect(skyContext("created")).toContain("God ___");
  const old = remember(empty(), "created", true, 1000);
  expect(remember(old, "created", true, 2000)).toEqual(old);
});
