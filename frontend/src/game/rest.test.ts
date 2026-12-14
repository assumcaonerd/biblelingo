import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { insights } from "../sanctuary/content";
import { plain } from "../sanctuary/library";
import { dawnFor } from "./dawn";
import { gardenFor, genesisScene } from "./garden";
import { harvestFor } from "./harvest";
import { nightFor } from "./luminaries";
import { mirrorFor } from "./mirror";
import { missions } from "./missions";
import { empty } from "./progress";
import { reefFor } from "./reef";
import { blessing, boardFor, lake, restFor, stars } from "./rest";
import { savannaFor } from "./savanna";
import { lookup, remember, skyContext } from "./sky";

const sample = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
  chapterNumber: number;
  verseNumber: number;
  value: string;
}[];
const clips = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));

it("preserva as cenas do primeiro capítulo e identifica jogos por livro, capítulo e verso", () => {
  const levels = missions.filter((m) => restFor(m));
  expect(levels.map((m) => restFor(m)?.kind)).toEqual(["stars", "lake", "seal"]);
  for (const [i, m] of levels.entries()) {
    expect(genesisScene(m.verse)).toBe(i + 6);
    expect(restFor(missions[i + 6])).toBeUndefined();
    expect(restFor(missions[i])).toBeUndefined();
  }
  for (const m of missions.filter((m) => m.book === "genesis" && m.chapter === 1)) {
    for (const pick of [gardenFor, nightFor, dawnFor, reefFor, savannaFor, mirrorFor, harvestFor]) {
      expect(pick({ ...m, chapter: 2 })).toBeUndefined();
    }
  }
});

it("alinha as estrelas, o barco e os sete raios às pistas, traduções e pronúncias da WEB", () => {
  expect(blessing.map((s) => s.word)).toEqual([
    "blessed",
    "seventh",
    "day",
    "made",
    "holy",
    "rested",
    "creation",
  ]);
  for (const [i, steps] of [stars, lake, blessing].entries()) {
    const text = sample.find((r) => r.chapterNumber === 2 && r.verseNumber === i + 1)!.value;
    const terms = text.split(/\s+/).map(plain);
    const cards = insights("genesis-2", "web", i + 1);
    for (const { word, phrase, meaning } of steps) {
      expect(text).toContain(phrase);
      expect(phrase.split(word)).toHaveLength(2);
      expect(
        cards.filter((_, j) => terms[j] === word).map((card) => card.meaning),
        word,
      ).toContain(meaning);
      expect(clips[word].end).toBeGreaterThan(clips[word].start);
      expect(lookup.has(word)).toBe(true);
    }
  }
});

it("mantém uma resposta por rodada e estabiliza o tabuleiro mesmo com sorteios extremos", () => {
  const rng = vi.spyOn(Math, "random");
  try {
    for (const draw of [0, 0.35, 0.9, 0.999]) {
      rng.mockReturnValue(draw);
      for (const m of missions.filter((m) => restFor(m))) {
        const game = restFor(m)!;
        const deck = boardFor(game);
        expect(deck).toHaveLength(game.steps.length);
        for (const [i, choices] of deck.entries()) {
          expect(choices).toContain(game.steps[i].word);
          expect(new Set(choices).size).toBe(choices.length);
          if (game.kind === "lake") expect(choices).toHaveLength(3);
          else {
            expect(choices).toEqual(deck[0]);
            expect(choices).not.toEqual(game.steps.map((s) => s.word));
          }
        }
      }
    }
  } finally {
    rng.mockRestore();
  }
});

it("reutiliza o cartão inicial de finished sem adiantar a próxima revisão", () => {
  expect(lookup.get("finished")).toMatchObject({ level: 37, pt: "concluídos" });
  expect(skyContext("finished")).toContain("were ___");
  expect(skyContext("made")).toContain("God ___ the expanse");
  expect(lake[1].meaning).toBe("concluiu");
  const saved = remember(empty(), "finished", true, 2000);
  expect(remember(saved, "finished", true, 2001)).toEqual(saved);
  expect(lookup.get("made")?.level).toBeLessThan(37);
});
