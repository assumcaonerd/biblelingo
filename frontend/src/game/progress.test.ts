import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  count,
  dateKey,
  empty,
  merge,
  ranking,
  readSave,
  reward,
  saveKey,
  streak,
  total,
  useSave,
  xp,
} from "./progress";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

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
