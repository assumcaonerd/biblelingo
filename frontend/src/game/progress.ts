import { readLocal, useTrial, writeLocal } from "../trial";
import { mergeRiver, riverXP, type RiverRecord } from "./river";
import { useEffect, useState } from "react";
import { missions } from "./missions";
import { mergeSky, type Sky } from "./sky";

export type Save = {
  stars: number[];
  best: number;
  days: string[];
  sky?: Sky;
  guardians?: number[];
  river?: RiverRecord[];
};
export const empty = (): Save => ({ stars: missions.map(() => 0), best: 0, days: [] });
// Mission indices are stable IDs in saves, illustrations and review cards.
// Append new worlds at the end and leave previously published ranges intact.
export const worlds = [
  { name: "Vale do Pastor", image: "vale", chapter: "Salmos 23", first: 0 },
  { name: "A primeira luz", image: "luz", chapter: "Gênesis 1", first: 6 },
  { name: "Terra e mar", image: "mar", chapter: "Gênesis 1", first: 11 },
  {
    name: "Jardim da Criação",
    image: "jardim",
    chapter: "Gênesis 1",
    first: 16,
    practice: "Treinar no Jardim",
  },
  {
    name: "Céu dos Luminares",
    image: "luminares",
    chapter: "Gênesis 1",
    first: 19,
    practice: "Treinar no Céu dos Luminares",
  },
  {
    name: "Vale da Aurora",
    image: "aurora",
    chapter: "Gênesis 1",
    first: 22,
    practice: "Treinar no Vale da Aurora",
  },
  {
    name: "Arquipélago da Vida",
    image: "arquipelago",
    chapter: "Gênesis 1",
    first: 25,
    practice: "Treinar no Arquipélago",
  },
  {
    name: "Savana das Pegadas",
    image: "savana",
    chapter: "Gênesis 1",
    first: 29,
    practice: "Treinar na Savana",
  },
  {
    name: "Vale dos Reflexos",
    image: "reflexos",
    chapter: "Gênesis 1",
    first: 31,
    practice: "Treinar no Vale dos Reflexos",
  },
  {
    name: "Colina da Colheita",
    image: "colheita",
    chapter: "Gênesis 1",
    first: 34,
    practice: "Treinar na Colina da Colheita",
  },
  {
    name: "Vale do Descanso",
    image: "descanso",
    chapter: "Gênesis 2",
    first: 37,
    practice: "Treinar no Vale do Descanso",
  },
  {
    name: "Vale da Neblina",
    image: "neblina",
    chapter: "Gênesis 2",
    first: 40,
    practice: "Treinar no Vale da Neblina",
  },
  {
    name: "Vale dos Riachos",
    image: "ribeiros",
    chapter: "Salmos 1",
    first: 44,
    practice: "Treinar no Vale dos Riachos",
  },
  {
    name: "Colina dos Ventos",
    image: "ventos",
    chapter: "Salmos 1",
    first: 47,
    practice: "Treinar na Colina dos Ventos",
  },
  {
    name: "Monte do Refúgio",
    image: "refugio",
    chapter: "Salmos 91",
    first: 50,
    practice: "Treinar no Monte do Refúgio",
  },
  {
    name: "Torre da Vigília",
    image: "vigilia",
    chapter: "Salmos 91",
    first: 54,
    practice: "Treinar na Torre da Vigília",
  },
].map((area, i, list) => ({ ...area, size: (list[i + 1]?.first ?? missions.length) - area.first }));
// Only worlds with a practice button allow guest entry ahead of the unlocked path.
export const practiceWorld = (mode: string | null) => worlds.find((w) => w.practice && w.image === mode);
export const region = (n: number) => worlds.findIndex((w) => n >= w.first && n < w.first + w.size);
export const passage = (n: number) => worlds[region(n)].chapter + ":" + missions[n].verse;
export function linkTo(n: number) {
  const { book, chapter, verse } = missions[n];
  const params = new URLSearchParams({ livro: book });
  // Existing shared links omit the chapter for Psalm 23 and Genesis 1.
  if (chapter !== (book === "psalms" ? 23 : 1)) params.set("capitulo", String(chapter));
  params.set("verso", String(verse));
  return "/santuario?" + params.toString();
}
export const story = (n: number) => "/game/story-" + n + ".webp";
export const count = (save: Save) => save.stars.filter(Boolean).length;
export const total = (save: Save) => save.stars.reduce((sum, x) => sum + x, 0);
export const guardianCount = (save: Save) => save.guardians?.filter(Boolean).length ?? 0;
export const guardianTier = (save: Save) => Math.floor(guardianCount(save) / 3);
export const guardianXP = (save: Save) =>
  save.guardians?.reduce((sum, score, i) => sum + (score ? (i % 3 === 2 ? 60 : 20) + 10 * score : 0), 0) ?? 0;
export const xp = (save: Save) =>
  count(save) * 20 + total(save) * 10 + guardianXP(save) + riverXP(save.river);
export const ranking = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
export const dateKey = (now = new Date()) =>
  [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
export function streak(days: string[], now = new Date()) {
  const cursor = new Date(now);
  const played = new Set(days);
  if (!played.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (played.has(dateKey(cursor))) {
    n++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}
function medals(data?: number[]) {
  if (
    !Array.isArray(data) ||
    data.length !== 9 ||
    data.some((s, i) => !Number.isInteger(s) || s < 0 || s > 3 || (s && i && !data[i - 1]))
  )
    return Array<number>(9).fill(0);
  return data;
}
export function grantSeal(save: Save, stage: number, score: number, day = dateKey()): Save {
  if (
    !Number.isInteger(stage) ||
    stage < 0 ||
    stage >= 9 ||
    stage > guardianCount(save) ||
    !Number.isInteger(score) ||
    score < 1 ||
    score > 3
  )
    return save;
  const guardians = medals(save.guardians).slice();
  guardians[stage] = Math.max(guardians[stage], score);
  return { ...save, guardians, days: [...new Set([...save.days, day])].sort().slice(-365) };
}
export function merge(a: Save, b: Save): Save {
  const river = mergeRiver(a.river, b.river);
  const second = medals(b.guardians);
  const guardians = medals(a.guardians).map((s, i) => Math.max(s, second[i]));
  return {
    stars: missions.map((_, i) => Math.max(a.stars[i] ?? 0, b.stars[i] ?? 0)),
    days: [...new Set([...a.days, ...b.days])].sort().slice(-365),
    best: Math.max(a.best, b.best),
    ...(river ? { river } : {}),
    ...(guardians[0] ? { guardians } : {}),
    ...(a.sky || b.sky ? { sky: mergeSky(a.sky, b.sky) } : {}),
  };
}
export function reward(save: Save, level: number, stars: number, best = 0): Save {
  const bonus = empty();
  if (level >= 0 && level < missions.length && level <= count(save)) bonus.stars[level] = stars;
  bonus.best = best;
  bonus.days = [dateKey()];
  return merge(save, bonus);
}
export const saveKey = (id?: string) => "biblelingo.journey.1." + (id || "guest");
// The first published map had 16 missions. Each release adds a full world.
const saveLengths = new Set(worlds.map((w) => w.first + w.size).filter((n) => n >= 16));
function validStars(stars: number[]) {
  return (
    Array.isArray(stars) &&
    saveLengths.has(stars.length) &&
    stars.every((s, i) => Number.isInteger(s) && s >= 0 && s <= 3 && (!s || !i || !!stars[i - 1]))
  );
}
export function readSave(id?: string, trial?: string): Save {
  try {
    const data = JSON.parse(readLocal(saveKey(id), trial) ?? "null") as Save;
    if (
      !validStars(data.stars) ||
      !Number.isInteger(data.best) ||
      data.best < 0 ||
      data.best > 100000 ||
      !Array.isArray(data.days) ||
      data.days.some(
        (d) =>
          typeof d !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
          !Number.isFinite(Date.parse(d)) ||
          new Date(d).toISOString().slice(0, 10) !== d ||
          d > new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      )
    )
      return empty();
    return merge(empty(), data);
  } catch {
    return empty();
  }
}
export function useSave(accountToken: string | null, id?: string) {
  const trial = useTrial();
  const token = trial ? null : accountToken;
  const [save, update] = useState(() => readSave(id, trial));
  const [sync, setSync] = useState(
    trial ? "Teste salvo somente nesta aba" : token ? "Sincronizando…" : "Visitante · salvo neste navegador",
  );
  const [loading, setLoading] = useState(Boolean(token));
  const [round, retry] = useState(0);
  const [canLeave, setCanLeave] = useState(true);
  useEffect(() => {
    if (trial) return;
    const key = saveKey(id);
    const onChange = (ev: StorageEvent) => {
      if (ev.key === key) update((old) => merge(old, readSave(id)));
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, [id, trial]);
  const payload = JSON.stringify(save);
  useEffect(() => {
    let cached = true;
    try {
      writeLocal(saveKey(id), payload, trial);
    } catch {
      cached = false;
      setSync("Sem armazenamento neste navegador");
    }
    const anyProgress =
      save.days.length || save.best || count(save) || save.sky || save.guardians || save.river;
    setCanLeave(cached || !anyProgress);
    if (!token) return;
    let alive = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    const run = async () => {
      try {
        const r = await fetch((import.meta.env.VITE_API_URL ?? "/api") + "/v1/journey", {
          method: anyProgress ? "POST" : "GET",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
          body: anyProgress ? payload : undefined,
          signal: controller.signal,
        });
        if (!r.ok) throw Error("sync");
        const remote = (await r.json()) as Save;
        if (!validStars(remote.stars)) throw Error("catalog");
        if (!alive) return;
        update((old) => {
          const combined = merge(old, remote);
          return JSON.stringify(combined) === JSON.stringify(old) ? old : combined;
        });
        setCanLeave(true);
        setSync("Salvo na sua conta");
      } catch {
        if (alive) setSync(cached ? "Salvo aqui · sincronização pendente" : "Não foi possível salvar");
      } finally {
        clearTimeout(timeout);
        if (alive) setLoading(false);
      }
    };
    void run();
    return () => {
      alive = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [payload, token, id, round, save, trial]);
  return { save, update, sync, loading, canLeave, retry: () => retry((n) => n + 1) };
}
