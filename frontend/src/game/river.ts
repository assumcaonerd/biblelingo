import { riverLines } from "./riverLines";
import { isDue, lookup } from "./sky";
import type { Save } from "./progress";

export const routes = ["Cânion Dourado", "Bosque das Fontes", "Baía do Luar"];
export const crossings = 6;
export const qualify = 4;
export type RiverRecord = { hits: number; pearls: number; score: number };
export const blankRun = (): RiverRecord => ({ hits: 0, pearls: 0, score: 0 });

const within = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max;
function valid(data?: RiverRecord[]) {
  return Array.isArray(data) &&
    data.length === routes.length &&
    data.every(
      (r) => r && within(r.hits, crossings) && within(r.pearls, crossings * 3) && within(r.score, 10000),
    )
    ? data
    : routes.map(blankRun);
}
export function mergeRiver(a?: RiverRecord[], b?: RiverRecord[]) {
  const second = valid(b);
  const rows = valid(a).map(({ hits, pearls, score }, i) => ({
    hits: Math.max(hits, second[i].hits),
    pearls: Math.max(pearls, second[i].pearls),
    score: Math.max(score, second[i].score),
  }));
  return rows.some((r) => r.hits || r.pearls || r.score) ? rows : undefined;
}
export const riverXP = (data?: RiverRecord[]) =>
  valid(data).reduce((n, r) => n + r.hits * 10 + Math.floor(r.pearls / 3) * 5, 0);
export function openRoute(data?: RiverRecord[]) {
  const first = valid(data).findIndex((r) => r.hits < qualify);
  return first === -1 ? routes.length - 1 : first;
}
export function dock(save: Save, route: number, run: RiverRecord, day: string): Save {
  if (!within(route, openRoute(save.river))) return save;
  const river = mergeRiver(
    save.river,
    routes.map((_, i) => (i === route ? run : blankRun())),
  );
  return { ...save, ...(river && { river }), days: [...new Set([...save.days, day])].sort().slice(-365) };
}
function shuffle<T>(pool: T[]) {
  const copy = pool.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const pos = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[pos]] = [copy[pos], copy[i]];
  }
  return copy;
}
export function voyage(save: Save, route: number, now: number) {
  const lines = riverLines[route];
  const priority = (key: string) =>
    isDue(save.sky?.words[key], now) ? 2 : !save.river && key === "shepherd" ? 1 : 0;
  const sides = shuffle([0, 0, 0, 1, 1, 1]);
  return shuffle(lines)
    .sort((a, b) => priority(b.key) - priority(a.key))
    .slice(0, crossings)
    .map((line, i) => {
      const target = lookup.get(line.key)!;
      const decoy = lookup.get(shuffle(lines.filter((l) => l.key !== line.key))[0].key)!;
      const choices = sides[i] === 0 ? [target.pt, decoy.pt] : [decoy.pt, target.pt];
      const path = shuffle([0.22, 0.5, 0.78]);
      return { line, target, choices, side: sides[i], path };
    });
}
export type Crossing = ReturnType<typeof voyage>[number];
export const lane = (n: number) => 0.25 + 0.5 * n;
export const reach = (tier: number) => 0.115 + 0.02 * tier;
export const pearlTimes = [0.26, 0.5, 0.74];
export const duration = (route: number) => 9 - route;
export function points(hit: boolean, combo: number, pearls: number) {
  return (hit ? 100 + 20 * combo : 0) + 25 * pearls;
}
