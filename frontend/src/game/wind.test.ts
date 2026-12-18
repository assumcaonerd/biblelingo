import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { insights } from "../sanctuary/content";
import { plain } from "../sanctuary/library";
import { missions } from "./missions";
import { empty, linkTo } from "./progress";
import { lookup, remember, skyContext } from "./sky";
import { balance, deal, finale, gust, gustLane, recap, ways, windFor } from "./wind";

const levels = missions.filter((m) => windFor(m));
const web = JSON.parse(readFileSync("../data/psalms_sample.json", "utf8")) as {
  chapterNumber: number;
  verseNumber: number;
  value: string;
}[];
const audio = JSON.parse(readFileSync("public/sanctuary/audio/words.json", "utf8"));

it("abre as três fases no fim de Salmo 1 sem mudar os Riachos ou o Salmo 23", () => {
  expect(levels.map((m) => missions.indexOf(m))).toEqual([47, 48, 49]);
  expect(levels.map((m) => windFor(m)?.kind)).toEqual(["gust", "balance", "ways"]);
  for (const m of levels) {
    expect(windFor({ ...m, chapter: 23 })).toBeUndefined();
    expect(windFor({ ...m, book: "genesis" })).toBeUndefined();
    expect(windFor({ ...m, verse: m.verse - 3 })).toBeUndefined();
  }
});

function check(verse: number, clue: (typeof balance)[number]) {
  const { phrase, word, meaning } = clue;
  const text = web.find((r) => r.chapterNumber === 1 && r.verseNumber === verse)!.value;
  const cards = insights("psalms-1", "web", verse);
  expect(text).toContain(phrase);
  expect(phrase.split(word)).toHaveLength(2);
  const terms = text.split(/\s+/).map(plain);
  expect(
    cards.filter((_, i) => terms[i] === word).map((c) => c.meaning),
    word,
  ).toContain(meaning);
  expect(audio[word].end).toBeGreaterThan(audio[word].start);
  expect(remember(empty(), word, false, 1000).sky?.words[word]).toEqual({ at: 1000, box: 0 });
}

it("liga as pistas ao texto WEB, à pronúncia isolada e ao sentido de cada palavra", () => {
  for (const m of levels) {
    for (const clue of windFor(m)!.steps) check(m.verse, clue);
  }
  expect(gust.map((c) => c.word)).toEqual(["wicked", "chaff", "wind", "drives", "away"]);
  expect(balance.map((c) => c.word)).toEqual(["stand", "judgment", "sinners", "congregation", "righteous"]);
  expect(ways.map((c) => c.word)).toEqual(["knows", "way", "wicked", "perish"]);
});

it("reconstrói o salmo com uma carta de cada fase na ordem do capítulo", () => {
  expect(recap.map((s) => s.word)).toEqual(["counsel", "delight", "streams", "chaff", "judgment", "way"]);
  recap.forEach((clue, i) => {
    check(i + 1, clue);
    const level = lookup.get(clue.word)!.level;
    expect(level).toBe(44 + i);
    expect(linkTo(level)).toBe("/santuario?livro=psalms&capitulo=1&verso=" + (i + 1));
  });
});

it("mantém uma solução por rodada e não move as cartas ou pesos após cada acerto", () => {
  const rng = vi.spyOn(Math, "random");
  try {
    for (const n of [0, 0.25, 0.5, 0.99]) {
      rng.mockReturnValue(n);
      for (const game of [...levels.map((m) => windFor(m)!), finale]) {
        const rounds = deal(game);
        const fixed = game.kind === "recap" || game.kind === "balance";
        for (const [i, s] of rounds.entries()) {
          expect(s.answer).toBe(game.kind === "balance" ? s.meaning : s.word);
          expect(s.options).toContain(s.answer);
          expect(new Set(s.options).size).toBe(fixed ? 6 : 2);
          if (fixed) {
            expect(s.options).toEqual(rounds[0].options);
            expect(rounds.slice(0, i).some((prev) => prev.answer === s.answer)).toBe(false);
          }
        }
        if (game.kind === "recap") expect(rounds[0].options).not.toEqual(rounds.map((r) => r.answer));
      }
    }
  } finally {
    rng.mockRestore();
  }
});

it("distingue as duas direções do sopro e ignora tremores do dedo", () => {
  expect([-1, -0.14, -0.06, 0, 0.08, 0.14, 0.88].map(gustLane)).toEqual([0, 0, -1, -1, -1, 1, 1]);
});

it("preserva intervalos e distingue os dois caminhos na revisão", () => {
  const learned = remember(empty(), "stand", true, 500);
  expect(remember(learned, "stand", true, 1500)).toBe(learned);
  expect(lookup.get("stand")?.level).toBe(44);
  expect(lookup.get("path")?.pt).toBe(lookup.get("way")?.pt);
  expect(skyContext("path")).not.toBe(skyContext("way"));
});
