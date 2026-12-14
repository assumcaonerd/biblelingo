import { afterEach, expect, it, vi } from "vitest";
import { guardianPhrases, guardianWords } from "./guardianWords";
import { challenges, regions } from "./guardians";
import { missions } from "./missions";
import {
  empty,
  grantSeal,
  guardianCount,
  guardianTier,
  guardianXP,
  merge,
  readSave,
  reward,
  saveKey,
  xp,
} from "./progress";
import { remember } from "./sky";

const day = "2024-02-29";
const now = Date.parse(day + "T12:00:00Z");

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

it("libera um selo por vez e evolui Lumi apenas depois de vencer cada chefe", () => {
  let save = empty();
  expect(guardianCount(save)).toBe(0);
  expect(guardianTier(save)).toBe(0);
  expect(guardianXP(save)).toBe(0);
  const totals = [50, 100, 190, 240, 290, 380, 430, 480, 570];
  for (const [stage, points] of totals.entries()) {
    expect(grantSeal(save, stage + 1, 3, day)).toEqual(save);
    save = grantSeal(save, stage, 3, day);
    expect(guardianCount(save)).toBe(stage + 1);
    expect(guardianTier(save)).toBe(Math.floor((stage + 1) / 3));
    expect(guardianXP(save)).toBe(points);
    expect(xp(save)).toBe(points);
  }
  expect(save.days).toEqual([day]);
  expect(save.stars).toEqual(empty().stars);
});

it("recusa etapas e notas inválidas sem marcar o dia", () => {
  const save = grantSeal(empty(), 0, 2, day);
  for (const stage of [-1, 0.5, NaN, 9]) expect(grantSeal(save, stage, 3)).toEqual(save);
  for (const score of [-1, 0, 1.5, 4, NaN]) expect(grantSeal(save, 1, score)).toEqual(save);
});

it("só ganha a diferença de XP ao melhorar uma nota, inclusive contra o chefe", () => {
  const first = grantSeal(empty(), 0, 1, day);
  const second = grantSeal(first, 1, 2, day);
  const boss = grantSeal(second, 2, 1, day);
  expect(guardianXP(boss)).toBe(30 + 40 + 70);
  const improved = grantSeal(grantSeal(boss, 0, 2, day), 2, 3, day);
  expect(guardianXP(improved)).toBe(guardianXP(boss) + 30);
  expect(guardianXP(boss)).toBe(140);
  const replay = grantSeal(grantSeal(improved, 0, 2, day), 2, 1, "2024-03-01");
  expect(replay.guardians).toEqual(improved.guardians);
  expect(replay.days).toEqual([day, "2024-03-01"]);
  expect(xp(replay)).toBe(170);
  const journey = reward(replay, 0, 3);
  expect(journey.guardians).toEqual(replay.guardians);
  expect(xp(journey)).toBe(220);
});

it("combina o melhor de cada selo entre aparelhos sem duplicar conquistas", () => {
  const phone = grantSeal(grantSeal(empty(), 0, 3, day), 1, 1, day);
  const desktop = grantSeal(grantSeal(grantSeal(empty(), 0, 1, day), 1, 2, day), 2, 3, "2024-03-01");
  const result = merge(phone, desktop);
  expect(result.guardians).toEqual([3, 2, 3, 0, 0, 0, 0, 0, 0]);
  expect(result.days).toEqual([day, "2024-03-01"]);
  expect(guardianXP(result)).toBe(180);
  expect(merge(desktop, phone)).toEqual(result);
  expect(merge(result, desktop)).toEqual(result);
});

it("carrega jornadas anteriores aos guardiões e preserva estrelas, recordes e revisões", () => {
  const legacy = remember({ ...empty(), days: [day], best: 810 }, "walk", false, now);
  legacy.stars[0] = 2;
  localStorage.setItem(saveKey(), JSON.stringify(legacy));
  expect(readSave()).toStrictEqual(legacy);
  const updated = grantSeal(readSave(), 0, 2, day);
  expect(merge(legacy, updated)).toEqual(updated);
  expect(merge(updated, legacy)).toEqual(updated);
  localStorage.setItem(saveKey(), JSON.stringify(updated));
  expect(readSave()).toStrictEqual(updated);
  expect(readSave().sky).toEqual(legacy.sky);
  expect(xp(readSave())).toBe(80);
});

it("descarta selos corrompidos ou com etapas puladas sem apagar os demais modos", () => {
  const valid = remember({ ...empty(), best: 900, days: [day] }, "staff", false, now);
  valid.stars[0] = 3;
  const invalid = [
    [1],
    "3",
    [1, 0, 2, 0, 0, 0, 0, 0, 0],
    ...[-1, 1.5, 4, "2"].map((x) => [x, 0, 0, 0, 0, 0, 0, 0, 0]),
  ];
  for (const guardians of invalid) {
    localStorage.setItem(saveKey(), JSON.stringify({ ...valid, guardians }));
    expect(readSave()).toEqual(valid);
  }
});

it.each([0, 1, 2])("gera cristais, eco e chefe solucionáveis na região %i", (land) => {
  const { from, to } = regions[land];
  const words = guardianWords[land];
  const familiar = missions.slice(from, to).flatMap((m) => m.pairs.map(({ en }) => en));
  const pool = [...words.map(({ en }) => en), ...familiar];
  const crystals = challenges(land * 3);
  const echoes = challenges(land * 3 + 1);
  const verses = challenges(land * 3 + 2);
  for (const { answer, choices, level } of [...crystals, ...echoes, ...verses]) {
    expect(level).toBeGreaterThanOrEqual(from);
    expect(level).toBeLessThan(to);
    expect(new Set(choices).size).toBe(choices.length);
    expect(choices).toEqual(expect.arrayContaining(answer));
    if (answer.length > 1) expect(choices.slice(0, answer.length)).not.toEqual(answer);
  }
  expect(crystals).toHaveLength(4);
  expect(new Set(crystals.flatMap((t) => t.answer)).size).toBe(4);
  for (const { kind, answer, choices, cues, pt, level } of crystals) {
    expect(kind).toBe("crystal");
    expect(answer).toHaveLength(1);
    expect(choices).toHaveLength(3);
    expect(cues).toEqual([{ en: answer[0], pt, level }]);
    expect(words).toContainEqual(cues[0]);
  }
  expect(echoes.map((t) => t.answer.length)).toEqual([2, 2, 3]);
  const sequence = echoes.flatMap((t) => t.answer);
  expect(sequence.slice(0, 6).sort()).toEqual(words.map((w) => w.en).sort());
  expect(familiar).toContain(sequence[6]);
  for (const { kind, answer, choices, cues } of echoes) {
    expect(kind).toBe("echo");
    expect(choices).toHaveLength(4);
    expect(cues.map((w) => w.en)).toEqual(answer);
  }
  for (const { choices } of [...crystals, ...echoes]) {
    expect(pool).toEqual(expect.arrayContaining(choices));
  }
  expect(verses).toHaveLength(3);
  for (const { kind, answer, choices, pt, level } of verses) {
    expect(kind).toBe("verse");
    expect(choices).toHaveLength(answer.length);
    expect(guardianPhrases[land]).toContainEqual({ en: answer, pt, level });
  }
  expect(new Set(verses.map((t) => t.pt)).size).toBe(3);
});

it.each([0, 1, 2])("cobra erros antigos e novos da região %i e respeita o intervalo de revisão", (land) => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(now);
  const stage = land * 3;
  const familiar = missions[regions[land].to - 1].pairs[0].en;
  const fresh = guardianWords[land][5].en;
  const missed = remember(remember(empty(), familiar, false, now - 2), fresh, false, now - 1);
  const crystals = challenges(stage, missed.sky);
  expect(crystals).toHaveLength(5);
  expect(crystals[0].answer).toEqual([fresh]);
  expect(crystals[1].answer).toEqual([familiar]);
  expect(challenges(stage + 1, missed.sky).flatMap((t) => t.answer)).toContain(familiar);
  const corrected = remember(missed, familiar, true, now);
  expect(challenges(stage, corrected.sky)).toHaveLength(4);
  clock.mockReturnValue(now + 86_400_000);
  expect(challenges(stage, corrected.sky).flatMap((t) => t.answer)).toContain(familiar);
});

it("varia as alternativas nas nove etapas sem entregar a ordem dos blocos", () => {
  const random = vi.spyOn(Math, "random");
  for (let stage = 0; stage < 9; stage++) {
    random.mockReturnValue(0.5);
    const first = challenges(stage);
    random.mockReturnValue(0.999);
    const replay = challenges(stage);
    expect(replay.map((t) => t.choices)).not.toEqual(first.map((t) => t.choices));
    for (const { answer, choices } of replay) {
      if (answer.length > 1) expect(choices.slice(0, answer.length)).not.toEqual(answer);
    }
  }
});
