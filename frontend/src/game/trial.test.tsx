import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { hasTrial, readLocal, restartTrial, TrialContext, writeLocal } from "../trial";
import { empty, readSave, reward, saveKey, useSave } from "./progress";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

it("mantém separado o progresso atualizado em outra aba, inclusive com a conta conectada", () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  const owner = "aluno";
  const key = saveKey(owner);
  const main = reward(empty(), 0, 3, 900);
  localStorage.setItem(key, JSON.stringify(main));
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TrialContext.Provider value={owner}>{children}</TrialContext.Provider>
  );
  const { result, unmount } = renderHook(() => useSave("token", owner), { wrapper });
  expect(result.current.save).toEqual(empty());
  const updated = reward(main, 1, 3);
  localStorage.setItem(key, JSON.stringify(updated));
  act(() => window.dispatchEvent(new StorageEvent("storage", { key })));
  expect(result.current.save).toEqual(empty());
  const trial = reward(empty(), 0, 1, 140);
  act(() => result.current.update(trial));
  unmount();
  expect(readSave(owner, owner)).toEqual(trial);
  expect(readSave(owner)).toEqual(updated);
  expect(send).not.toHaveBeenCalled();
});

it("reiniciar o teste preserva as outras contas, o visitante e as demais chaves da aba", () => {
  const key = "biblelingo.game.form";
  writeLocal(key, "3");
  for (const owner of ["ana", "ana:2", "guest"]) {
    writeLocal(key, "1", owner);
    writeLocal("diary", "[]", owner);
  }
  sessionStorage.setItem("independente", "ok");
  restartTrial("ana");
  expect(hasTrial("ana")).toBe(false);
  expect(readLocal(key)).toBe("3");
  expect(readLocal(key, "guest")).toBe("1");
  expect(readLocal(key, "ana:2")).toBe("1");
  expect(sessionStorage.getItem("independente")).toBe("ok");
});

it("protege o progresso em memória do visitante quando o navegador não consegue salvar", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Quota", "QuotaExceededError");
  });
  const { result } = renderHook(() => useSave(null));
  act(() => result.current.update(reward(empty(), 0, 3)));
  expect(result.current.canLeave).toBe(false);
  expect(result.current.save.stars[0]).toBe(3);
});
