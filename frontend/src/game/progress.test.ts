import { readFileSync } from "node:fs";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { missions } from "./missions";
import {
  count,
  dateKey,
  empty,
  merge,
  passage,
  linkTo,
  practiceWorld,
  ranking,
  readSave,
  region,
  reward,
  saveKey,
  streak,
  total,
  useSave,
  worlds,
  xp,
} from "./progress";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("distribui o catálogo inteiro em mundos de até seis fases e mantém as posições já publicadas", () => {
  expect(worlds[0].first).toBe(0);
  for (const [index, world] of worlds.entries()) {
    expect(world.size).toBeGreaterThan(0);
    expect(world.size).toBeLessThanOrEqual(6);
    for (let n = world.first; n < world.first + world.size; n++) {
      expect(region(n)).toBe(index);
      expect(passage(n)).toBe(world.chapter + ":" + missions[n].verse);
    }
  }
  expect([15, 16, 17, 18].map(passage)).toEqual([
    "Gênesis 1:10",
    "Gênesis 1:11",
    "Gênesis 1:12",
    "Gênesis 1:13",
  ]);
  expect(worlds[region(16)]).toMatchObject({
    name: "Jardim da Criação",
    image: "jardim",
    chapter: "Gênesis 1",
    first: 16,
    size: 3,
  });
});

it("mantém o treino de cada mundo nas suas próprias fases", () => {
  expect(practiceWorld("jardim")).toBe(worlds[region(16)]);
  const sky = practiceWorld("luminares");
  expect(sky).toMatchObject({ first: 19, size: 3, name: "Céu dos Luminares" });
  expect([19, 20, 21].map(passage)).toEqual(["Gênesis 1:14", "Gênesis 1:15", "Gênesis 1:16"]);
  for (const n of [19, 20, 21]) expect(worlds[region(n)]).toBe(sky);
  const dawn = practiceWorld("aurora");
  expect(dawn).toMatchObject({ first: 22, size: 3, name: "Vale da Aurora" });
  expect([22, 23, 24].map(passage)).toEqual(["Gênesis 1:17", "Gênesis 1:18", "Gênesis 1:19"]);
  for (const n of [22, 23, 24]) expect(worlds[region(n)]).toBe(dawn);
  const reef = practiceWorld("arquipelago");
  expect(reef).toMatchObject({ first: 25, size: 4, name: "Arquipélago da Vida" });
  for (const n of [25, 26, 27, 28]) {
    expect(worlds[region(n)]).toBe(reef);
    expect(passage(n)).toBe("Gênesis 1:" + (n - 5));
  }
  const savanna = practiceWorld("savana");
  expect(savanna).toMatchObject({ first: 29, size: 2, name: "Savana das Pegadas" });
  expect([29, 30].map(passage)).toEqual(["Gênesis 1:24", "Gênesis 1:25"]);
  for (const n of [29, 30]) expect(worlds[region(n)]).toBe(savanna);
  const mirror = practiceWorld("reflexos");
  expect(mirror).toMatchObject({ first: 31, size: 3, name: "Vale dos Reflexos" });
  expect([31, 32, 33].map(passage)).toEqual(["Gênesis 1:26", "Gênesis 1:27", "Gênesis 1:28"]);
  for (const n of [31, 32, 33]) expect(worlds[region(n)]).toBe(mirror);
  const harvest = practiceWorld("colheita");
  expect(harvest).toMatchObject({ first: 34, size: 3, name: "Colina da Colheita" });
  expect([34, 35, 36].map(passage)).toEqual(["Gênesis 1:29", "Gênesis 1:30", "Gênesis 1:31"]);
  for (const n of [34, 35, 36]) expect(worlds[region(n)]).toBe(harvest);
  const rest = practiceWorld("descanso");
  expect(rest).toMatchObject({ first: 37, size: 3, name: "Vale do Descanso" });
  expect([37, 38, 39].map(passage)).toEqual(["Gênesis 2:1", "Gênesis 2:2", "Gênesis 2:3"]);
  expect(linkTo(0)).toBe("/santuario?livro=psalms&verso=1");
  for (let i = 0; i < 3; i++) {
    expect(worlds[region(37 + i)]).toBe(rest);
    expect(linkTo(6 + i)).toBe("/santuario?livro=genesis&verso=" + (i + 1));
    expect(linkTo(37 + i)).toBe("/santuario?livro=genesis&capitulo=2&verso=" + (i + 1));
  }
  const mist = practiceWorld("neblina");
  expect(mist).toMatchObject({ first: 40, size: 4, name: "Vale da Neblina" });
  for (let i = 0; i < 4; i++) {
    expect(worlds[region(40 + i)]).toBe(mist);
    expect(passage(40 + i)).toBe("Gênesis 2:" + (i + 4));
    expect(linkTo(40 + i)).toBe("/santuario?livro=genesis&capitulo=2&verso=" + (i + 4));
  }
  const brook = practiceWorld("ribeiros");
  expect(brook).toMatchObject({ first: 44, size: 3, name: "Vale dos Riachos" });
  for (let i = 0; i < 3; i++) {
    expect(worlds[region(44 + i)]).toBe(brook);
    expect(passage(44 + i)).toBe("Salmos 1:" + (i + 1));
    expect(linkTo(44 + i)).toBe("/santuario?livro=psalms&capitulo=1&verso=" + (i + 1));
    expect(linkTo(i)).toBe("/santuario?livro=psalms&verso=" + (i + 1));
  }
  const wind = practiceWorld("ventos");
  expect(wind).toMatchObject({ first: 47, size: 3, name: "Colina dos Ventos" });
  for (let i = 0; i < 3; i++) {
    expect(worlds[region(47 + i)]).toBe(wind);
    expect(passage(47 + i)).toBe("Salmos 1:" + (i + 4));
    expect(linkTo(47 + i)).toBe("/santuario?livro=psalms&capitulo=1&verso=" + (i + 4));
    expect(linkTo(i + 3)).toBe("/santuario?livro=psalms&verso=" + (i + 4));
  }
  const refuge = practiceWorld("refugio");
  expect(refuge).toMatchObject({ first: 50, size: 4, name: "Monte do Refúgio" });
  for (let i = 0; i < 4; i++) {
    expect(worlds[region(50 + i)]).toBe(refuge);
    expect(passage(50 + i)).toBe("Salmos 91:" + (i + 1));
    expect(linkTo(50 + i)).toBe("/santuario?livro=psalms&capitulo=91&verso=" + (i + 1));
  }
  const watch = practiceWorld("vigilia");
  expect(watch).toMatchObject({ first: 54, size: 4, name: "Torre da Vigília" });
  for (let i = 0; i < 4; i++) {
    expect(worlds[region(54 + i)]).toBe(watch);
    expect(passage(54 + i)).toBe("Salmos 91:" + (i + 5));
    expect(linkTo(54 + i)).toBe("/santuario?livro=psalms&capitulo=91&verso=" + (i + 5));
  }
  for (const mode of [null, "", "mar", "estrelas", "corrida", "inexistente"]) {
    expect(practiceWorld(mode)).toBeUndefined();
  }
});

it("aceita os mesmos tamanhos históricos do manifesto da API, sem aceitar listas truncadas", () => {
  const { journey_legacy_sizes } = JSON.parse(readFileSync("../data/content_manifest.json", "utf8"));
  const sizes = [...journey_legacy_sizes, missions.length];
  for (let size = 0; size <= missions.length + 1; size++) {
    localStorage.setItem(saveKey(), JSON.stringify({ ...empty(), best: 54, stars: Array(size).fill(0) }));
    expect(readSave().best, size.toString()).toBe(sizes.includes(size) ? 54 : 0);
  }
});

it.each([16, 19, 22, 25, 29, 31, 34, 37, 40, 44, 47, 50, 54])(
  "migra os %i resultados locais sem tocar nos recordes, revisões e dias do visitante",
  (size) => {
    const legacy = {
      stars: Array(size).fill(3),
      days: ["2024-01-01", "2024-01-02"],
      best: 2300,
      guardians: [3, 2, 1, 0, 0, 0, 0, 0, 0],
      sky: { words: { evening: { at: 1234, box: 2 } }, charts: { "2024-01-01": 4 } },
      river: [
        { hits: 6, score: 900, pearls: 4 },
        { hits: 0, score: 0, pearls: 0 },
        { hits: 0, score: 0, pearls: 0 },
      ],
    };
    localStorage.setItem(saveKey(), JSON.stringify(legacy));
    const { result } = renderHook(() => useSave(null));
    const save = result.current.save;
    expect(save).toEqual({ ...legacy, stars: [...legacy.stars, ...Array(missions.length - size).fill(0)] });
    expect(JSON.parse(localStorage.getItem(saveKey())!)).toEqual(save);
    expect(xp(save)).toBe(xp(legacy));
    expect(count(save)).toBe(size);
    expect(reward(save, size + 1, 3).stars[size + 1]).toBe(0);
    const unlocked = reward(save, size, 2);
    expect(merge(legacy, unlocked)).toEqual(unlocked);
    expect(merge(unlocked, legacy)).toEqual(unlocked);
    expect(xp(unlocked)).toBe(xp(legacy) + 40);
  },
);

it.each([16, 19, 22, 25, 29, 31, 34, 37, 40, 44, 47, 50, 54])(
  "sincroniza uma conta de %i fases sem sobrescrever novas estrelas com respostas antigas",
  async (size) => {
    const previous = { ...empty(), stars: Array(size).fill(2) };
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(Response.json(previous)));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useSave("token", "conta"));
    await waitFor(() => expect(count(result.current.save)).toBe(size));
    act(() => result.current.update((s) => reward(s, size, 3)));
    await waitFor(() => expect(result.current.sync).toBe("Salvo na sua conta"));
    expect(readSave("conta").stars[size]).toBe(3);
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/v1\/journey$/),
      expect.objectContaining({ method: "POST", body: JSON.stringify(readSave("conta")) }),
    );
  },
);

it("preserva o melhor resultado de cada fase e corrida ao combinar dispositivos", () => {
  const phone = { ...empty(), days: ["2024-02-28", "2024-02-29"], best: 1200 };
  phone.stars.splice(0, 2, 3, 1);
  const desktop = { ...empty(), days: ["2024-02-29", "2024-03-01"], best: 900 };
  desktop.stars.splice(0, 3, 1, 2, 3);

  const combined = merge(phone, desktop);
  expect(combined.stars.slice(0, 3)).toEqual([3, 2, 3]);
  expect(combined.best).toBe(1200);
  expect(combined.days).toEqual(["2024-02-28", "2024-02-29", "2024-03-01"]);
  expect(merge(desktop, phone)).toEqual(combined);
  expect(merge(combined, phone)).toEqual(combined);
  expect(phone.stars.slice(0, 3)).toEqual([3, 1, 0]);
});

it("só libera a próxima missão e só concede o XP adicional ao melhorar estrelas", () => {
  expect([0, 1, 2, 3, 7].map(ranking)).toEqual([3, 2, 2, 1, 1]);
  const first = reward(empty(), 0, 1);
  expect(xp(first)).toBe(30);
  const skipped = reward(first, 2, 3);
  expect(count(skipped)).toBe(1);
  expect(skipped.stars[2]).toBe(0);
  expect(xp(skipped)).toBe(30);

  const upgraded = reward(first, 0, 3);
  expect(xp(upgraded)).toBe(50);
  const replay = reward(upgraded, 0, 2);
  expect(replay.stars[0]).toBe(3);
  expect(xp(replay)).toBe(50);
  const second = reward(replay, 1, 2);
  expect(count(second)).toBe(2);
  expect(total(second)).toBe(5);
  expect(xp(second)).toBe(90);
});

it("uma corrida mantém o recorde e conta um dia sem conceder estrelas no mapa", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2024, 1, 29, 23, 58));
  const best = reward(empty(), -1, 0, 1024);
  const replay = reward(best, -1, 0, 620);
  expect(replay.best).toBe(1024);
  expect(xp(replay)).toBe(0);
  expect(replay.days).toEqual(["2024-02-29"]);
  vi.setSystemTime(new Date(2024, 2, 1, 0, 1));
  const next = reward(replay, -1, 0, 1100);
  expect(next.best).toBe(1100);
  expect(streak(next.days)).toBe(2);
});

it("conta dias civis consecutivos entre meses e anos e preserva a sequência até o fim de hoje", () => {
  const days = ["2023-12-28", "2023-12-31", "2023-12-30", "2024-01-01", "2024-01-01"];
  expect(streak(days, new Date(2024, 0, 1))).toBe(3);
  expect(streak(days, new Date(2024, 0, 2, 23, 59))).toBe(3);
  expect(streak(days, new Date(2024, 0, 3))).toBe(0);
});

it("guarda as 365 datas mais recentes como a API", () => {
  const days = Array.from({ length: 366 }, (_, i) => dateKey(new Date(2024, 0, 1 + i)));
  const saved = merge({ ...empty(), days: days.slice(0, 365) }, { ...empty(), days: days.slice(-2) });
  expect(saved.days).toEqual(days.slice(1));
});

it("retoma a fase do visitante no mesmo navegador sem enviar o progresso a uma conta", () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const first = renderHook(() => useSave(null));
  act(() => first.result.current.update((save) => reward(save, 0, 2, 800)));
  first.unmount();
  const resumed = renderHook(() => useSave(null));
  expect(count(resumed.result.current.save)).toBe(1);
  expect(resumed.result.current.save.best).toBe(800);
  expect(readSave("outro-jogador")).toEqual(empty());
  expect(fetchMock).not.toHaveBeenCalled();
});

it("descarta dados locais corrompidos ou que pulam uma fase", () => {
  const skipped = empty();
  skipped.stars[1] = 3;
  for (const raw of ["{", "null", JSON.stringify(skipped), JSON.stringify({ ...empty(), best: -1 })]) {
    localStorage.setItem(saveKey(), raw);
    expect(readSave()).toEqual(empty());
  }
});

it("recupera a conta em um navegador novo e mantém os melhores resultados em caso de falha de rede", async () => {
  const remote = reward(empty(), 0, 3, 1100);
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json(remote))
    .mockRejectedValue(new TypeError("offline"));
  vi.stubGlobal("fetch", fetchMock);

  const { result } = renderHook(() => useSave("token", "aluno"));
  await waitFor(() => expect(readSave("aluno")).toEqual(remote));
  expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "GET" });
  act(() => result.current.update((save) => reward(save, 1, 2, 400)));
  await waitFor(() => expect(result.current.sync).toMatch(/pendente/i));
  const saved = readSave("aluno");
  expect(saved.stars.slice(0, 2)).toEqual([3, 2]);
  expect(saved.best).toBe(1100);
  expect(readSave()).toEqual(empty());
  expect(fetchMock).toHaveBeenLastCalledWith(
    expect.stringMatching(/\/v1\/journey$/),
    expect.objectContaining({ method: "POST", body: JSON.stringify(saved) }),
  );
});
