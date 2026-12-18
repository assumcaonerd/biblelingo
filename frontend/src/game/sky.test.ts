import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { guardianWords } from "./guardianWords";
import { missions } from "./missions";
import { dateKey, empty, merge, readSave, saveKey, xp } from "./progress";
import {
  chartDays,
  finishSky,
  isDue,
  lookup,
  mergeSky,
  playlist,
  remember,
  signOf,
  skyContext,
  tilesFor,
  vocabulary,
  type Sky,
} from "./sky";

const day = "2024-02-29";
const now = Date.parse(day + "T12:00:00Z");
const dayMs = 86_400_000;

afterEach(() => localStorage.clear());

it("prioriza os erros mais recentes, depois as revisões mais atrasadas e por fim palavras novas", () => {
  let save = remember(empty(), "shepherd", true, now - 3 * dayMs);
  save = remember(save, "my", true, now - 2 * dayMs);
  save = remember(save, "land", false, now - 900);
  save = remember(save, "sky", false, now - 100);
  save = remember(save, "day", true, now - 50);
  const deck = playlist(save, day, now).map((w) => w.key);
  expect(deck.slice(0, 4)).toEqual(["sky", "land", "shepherd", "my"]);
  expect(deck).not.toContain("day");
  expect(new Set(deck).size).toBe(5);
  expect(playlist(save, day, now, deck).every((w) => !deck.includes(w.key))).toBe(true);
});

it("gera cinco palavras diferentes inclusive na primeira visita e com uma fila de revisão cheia", () => {
  const first = playlist(empty(), day, now);
  expect(first).toHaveLength(5);
  expect(first[0].key.length).toBeLessThanOrEqual(3);
  expect(new Set(first.map((w) => w.key)).size).toBe(5);
  expect(playlist(empty(), day, now)).toEqual(first);

  const save = vocabulary.reduce((s, w, i) => remember(s, w.en, false, now - i), empty());
  expect(playlist(save, day, now)).toEqual(vocabulary.slice(0, 5));
});

it("mantém um cartão por palavra da jornada e de Guardiões, ligado à passagem original", () => {
  const pairs = [...missions.flatMap((m) => [...m.pairs, ...(m.review ?? [])]), ...guardianWords.flat()];
  const keys = new Set(pairs.map((p) => p.en.toLowerCase()));
  expect(vocabulary).toHaveLength(keys.size);
  // Keep all cards inside the PostgreSQL sync limit (api/schemas/journey.py).
  expect(vocabulary.length).toBeLessThanOrEqual(4 * missions.length + 18);
  expect(new Set(vocabulary.map((w) => w.key))).toEqual(keys);
  expect(lookup.get("evening")).toMatchObject({ level: 10, pt: "tarde" });
  expect(lookup.get("morning")).toMatchObject({ level: 13, pt: "manhã" });
  expect(lookup.get("third")).toMatchObject({ level: 18, pt: "terceiro" });
  const save = remember(remember(empty(), "evening", false, now), "morning", false, now + 1);
  const deck = playlist(save, day, now + 1).map((w) => w.key);
  expect(deck.slice(0, 2)).toEqual(["morning", "evening"]);
  expect(new Set(deck).size).toBe(5);
});

it("inclui todas as letras do catálogo, mesmo quando a grafia exige várias cópias", () => {
  for (const { key } of vocabulary) {
    const tiles = tilesFor(key);
    expect(tiles.length, key).toBeGreaterThanOrEqual(5);
    expect(tiles.join("").startsWith(key), key).toBe(false);
    for (const letter of key) {
      const index = tiles.indexOf(letter);
      expect(index, key + " precisa de " + letter).toBeGreaterThanOrEqual(0);
      tiles.splice(index, 1);
    }
  }
});

it("respeita os intervalos da revisão e reapresenta imediatamente uma palavra que voltou a falhar", () => {
  let at = now;
  let save = remember(empty(), "God", true, at);
  for (const [index, days] of [1, 3, 7, 14, 30].entries()) {
    const review = save.sky?.words.god;
    expect(review).toEqual({ box: index + 1, at });
    at += days * dayMs;
    expect(isDue(review, at - 1)).toBe(false);
    expect(remember(save, "God", true, at - 1)).toEqual(save);
    expect(isDue(review, at)).toBe(true);
    save = remember(save, "God", true, at);
  }
  expect(save.sky?.words.god).toEqual({ box: 5, at });
  const retry = remember(save, "god", false, at + 1);
  expect(retry.sky?.words.god).toEqual({ box: 0, at: at + 1 });
  expect(isDue(retry.sky?.words.god, at + 1)).toBe(true);
  expect(remember(retry, "god", true, at + 2).sky?.words.god.box).toBe(1);
});

it("combina aparelhos pela revisão mais recente, prefere a caixa menor no empate e mantém a melhor nota", () => {
  const phone: Sky = {
    words: { light: { box: 4, at: now - 1 }, sky: { box: 2, at: now } },
    charts: { "2024-02-28": 0, [day]: 4 },
  };
  const desktop: Sky = {
    words: { light: { box: 1, at: now }, sky: { box: 0, at: now }, seas: { box: 3, at: now } },
    charts: { [day]: 1 },
  };
  const both = mergeSky(phone, desktop);
  expect(both).toEqual({
    words: { light: { box: 1, at: now }, sky: { box: 0, at: now }, seas: { box: 3, at: now } },
    charts: { "2024-02-28": 0, [day]: 4 },
  });
  expect(mergeSky(desktop, phone)).toEqual(both);
  expect(mergeSky(both, both)).toEqual(both);
});

it("registra conclusão com zero pontos, sem duplicar dias nem conceder XP de fases", () => {
  const first = finishSky(empty(), day, 0);
  expect(chartDays(first.sky)).toEqual([day]);
  expect(first.sky?.charts[day]).toBe(0);
  const replayed = finishSky(finishSky(first, day, 5), day, 2);
  expect(replayed.sky?.charts[day]).toBe(5);
  expect(replayed.days).toEqual([day]);
  expect(xp(replayed)).toBe(0);
});

it("mantém os últimos 365 dias de constelações na união de aparelhos", () => {
  const days = Array.from({ length: 366 }, (_, i) =>
    new Date(now - (365 - i) * dayMs).toISOString().slice(0, 10),
  );
  const left = days.slice(0, 183).reduce((s, d) => finishSky(s, d, 1), empty());
  const right = days.slice(183).reduce((s, d) => finishSky(s, d, 3), empty());
  const save = merge(left, right);
  expect(chartDays(save.sky)).toEqual(days.slice(1));
  expect(save.days).toEqual(days.slice(1));
});

it("recupera uma jornada antiga e preserva a trilha ao mesclar o novo modo", () => {
  const legacy = { ...empty(), best: 685, days: ["2024-02-28"] };
  legacy.stars[0] = 2;
  localStorage.setItem(saveKey(), JSON.stringify(legacy));
  expect(readSave()).toStrictEqual(legacy);
  const upgraded = finishSky(remember(legacy, "walk", false, now), day, 4);
  expect(merge(legacy, upgraded)).toEqual(upgraded);
  expect(merge(upgraded, legacy)).toEqual(upgraded);
  localStorage.setItem(saveKey(), JSON.stringify(upgraded));
  expect(readSave()).toEqual(upgraded);
});

it("muda o desenho pela meia-noite local inclusive no ano bissexto e repete após sete dias", () => {
  const days = Array.from({ length: 8 }, (_, i) => signOf(dateKey(new Date(2024, 1, 28 + i, 0, 1))));
  expect(days).toEqual([3, 4, 5, 6, 0, 1, 2, 3]);
  expect(signOf(dateKey(new Date(2024, 1, 29, 23, 59)))).toBe(4);
});

it("ignora entradas danificadas do céu sem apagar estrelas, notas válidas ou datas da jornada", () => {
  const save = empty();
  save.stars[0] = 2;
  save.days = [day];
  save.sky = {
    words: {
      walk: { box: 1, at: now },
      invalid: { box: 1, at: now },
      soul: { box: 6, at: now },
      land: { box: 1, at: -5 },
    },
    charts: { [day]: 3, "2024-02-30": 4, "2024-02-28": 7 },
  };
  localStorage.setItem(saveKey(), JSON.stringify(save));
  expect(readSave()).toEqual({
    ...save,
    sky: { words: { walk: { box: 1, at: now } }, charts: { [day]: 3 } },
  });
});

it("usa uma lacuna do versículo para distinguir palavras com a mesma tradução", () => {
  expect(skyContext("produce")).toBe("___ living creatures");
  expect(skyContext("yield")).toBe("Let the earth ___ grass");
  expect(skyContext("shepherd")).toBeUndefined();
  expect(skyContext("path")).toBe("on the ___ of sinners");
  expect(skyContext("way")).toBe("___ of the righteous");
  for (const card of vocabulary) {
    if (!vocabulary.some((other) => other.key !== card.key && other.pt === card.pt)) continue;
    const m = missions[card.level];
    const passage = JSON.parse(readFileSync("../data/" + m.book + "_sample.json", "utf8")).find(
      (row: { chapterNumber: number; verseNumber: number }) =>
        row.chapterNumber === m.chapter && row.verseNumber === m.verse,
    );
    expect(passage.value, card.key).toContain(skyContext(card.key)!.replace("___", card.en));
  }
});
