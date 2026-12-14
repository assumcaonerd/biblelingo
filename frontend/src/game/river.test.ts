import { collect, launchBoat, sail, steer } from "./riverScene";
import { describe, expect, it } from "vitest";
import { dateKey, empty, merge, xp } from "./progress";
import { blankRun, dock, mergeRiver, openRoute, points, riverXP, voyage } from "./river";
import { remember } from "./sky";

describe("Rio de Luz", () => {
  const day = dateKey();
  const now = Date.now();
  it("alterna os portais com seis palavras distintas e prioriza as revisões", () => {
    expect(voyage(empty(), 0, now)[0].line.key).toBe("shepherd");
    for (const [route, key] of ["pastures", "surface", "beginning"].entries()) {
      const rounds = voyage(remember(empty(), key, false, now), route, now);
      expect(rounds[0].line.key).toBe(key);
      expect(new Set(rounds.map((r) => r.line.key)).size).toBe(6);
      expect(rounds.filter((r) => r.side === 1)).toHaveLength(3);
      for (const r of rounds) {
        expect(r.choices[r.side]).toBe(r.target.pt);
        expect(r.choices[1 - r.side]).not.toBe(r.target.pt);
        expect(new Set(r.path).size).toBe(3);
      }
    }
  });
  it("preserva os máximos sem acumular XP ao repetir ou sincronizar", () => {
    const first = dock(empty(), 0, { hits: 3, score: 900, pearls: 15 }, day);
    expect(openRoute(first.river)).toBe(0);
    expect(dock(first, 1, { hits: 4, score: 1050, pearls: 10 }, day)).toBe(first);
    const next = dock(empty(), 0, { hits: 4, score: 810, pearls: 1 }, day);
    const both = merge(first, next);
    expect(openRoute(both.river)).toBe(1);
    expect(both.river?.[0]).toEqual({ hits: 4, score: 900, pearls: 15 });
    expect(xp(both)).toBe(65);
    expect(merge(next, first)).toEqual(merge(both, first));
    expect(both.days).toEqual([day]);
    const perfect = { hits: 6, score: 1470, pearls: 18 };
    const won = [0, 1, 2].reduce((save, n) => dock(save, n, perfect, day), both);
    expect(openRoute(won.river)).toBe(2);
    expect(riverXP(won.river)).toBe(270);
    expect(xp(dock(won, 0, perfect, day))).toBe(270);
  });
  it("isola dados inválidos e evita alterar jornadas antigas", () => {
    const rows = [blankRun(), blankRun(), blankRun()];
    expect(mergeRiver(rows)).toBeUndefined();
    for (const r of [{ hits: 7 }, { score: 10001 }, { pearls: -1 }, { hits: 1.2 }, { pearls: 19 }]) {
      const mixed = merge(empty(), {
        ...empty(),
        best: 1,
        river: [{ ...blankRun(), ...r }, ...rows.slice(1)],
      });
      expect(mixed).toEqual({ ...empty(), best: 1 });
    }
  });
  it("bonifica sequências sem dar pontos pela palavra errada", () => {
    expect(points(false, 5, 2)).toBe(50);
    expect(points(true, 1, 1)).toBe(145);
    expect(points(true, 2, 1)).toBe(165);
  });
});

describe("Controle do barco", () => {
  it("exige cruzar a pérola, conta apenas uma vez e respeita o alcance", () => {
    const path = [0.22, 0.5, 0.78];
    const b = launchBoat();
    steer(b, 0.22);
    sail(b, 0.36, null);
    expect(b.x).toBeCloseTo(0.22, 2);
    expect(collect(b, path, 0)).toBe(false);
    b.progress = 0.26;
    expect(collect(b, path, 0)).toBe(true);
    expect(collect(b, path, 0)).toBe(false);
    b.progress = 0.5;
    b.x = 0.65;
    expect(collect(b, path, 0)).toBe(false);
    expect(collect(b, path, 2)).toBe(true);
    b.progress = 0.74;
    b.x = 0.58;
    expect(collect(b, path, 3)).toBe(false);
    b.golden = true;
    expect(collect(b, path, 0)).toBe(true);
    expect(b.collected).toBe(7);
  });
  it("mantém o rumo ao avançar e limita o barco ao canal", () => {
    const b = launchBoat();
    steer(b, -1);
    expect(b.aim).toBeGreaterThan(0);
    steer(b, 2);
    expect(b.aim).toBeLessThan(1);
    for (let i = 0; i < 30; i++) sail(b, 1 / 60, 0);
    expect(b.boost).toBe(1);
    expect(b.x).toBeCloseTo(0.25, 2);
  });
});
