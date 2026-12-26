import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { api } from "../api";
import { TrialContext } from "../trial";
import { idOf, loadLibrary, reference, type Place } from "./library";
import { useJournal } from "./useJournal";
import { linkedPlace, trackUrl } from "./useNarration";

const auth = vi.hoisted(() => ({ user: null as { id: string } | null }));
vi.mock("../auth", () => ({ useAuth: () => auth }));

const lessons: (Place & { text: string })[] = JSON.parse(readFileSync("../data/phase2.json", "utf8"));

beforeEach(() => {
  vi.spyOn(api, "chapter").mockImplementation(async (book, chapter) => ({
    book,
    chapter,
    complete: chapter === 1 || (book === "psalms" && chapter === 23),
    verses: lessons
      .filter((l) => l.book === book && l.chapter === chapter && l.version === "web")
      .map((l) => ({ verse_number: l.verse, text: l.text })),
  }));
  vi.stubGlobal("fetch", async (url: string) => new Response(readFileSync("public" + url, "utf8")));
});

afterEach(() => {
  auth.user = null;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("abre links antigos e limita a leitura e o áudio ao capítulo selecionado", async () => {
  const library = await loadLibrary();
  const open = (params: string) => linkedPlace(new URLSearchParams(params), library);
  const first = open("livro=genesis&verso=1");
  const second = open("livro=genesis&capitulo=2&verso=1");
  const psalm = open("livro=psalms&verso=1");
  expect(reference(first)).toBe("Gênesis 1:1");
  expect(reference(second)).toBe("Gênesis 2:1");
  expect(reference(psalm)).toBe("Salmos 23:1");
  expect(open("livro=genesis&capitulo=1&verso=1")).toEqual(first);
  expect(open("livro=psalms&capitulo=23&verso=1")).toEqual(psalm);
  const tree = open("livro=psalms&capitulo=1&verso=1");
  expect(reference(tree)).toBe("Salmos 1:1");
  expect(open("livro=psalms&capitulo=1&verso=3")).toEqual({ ...tree, verse: 3 });
  for (const verse of [4, 5, 6]) {
    expect(open("livro=psalms&capitulo=1&verso=" + verse)).toEqual({ ...tree, verse });
    expect(open("livro=psalms&verso=" + verse)).toEqual({ ...psalm, verse });
  }
  expect(open("livro=psalms&capitulo=1&verso=7")).toEqual(psalm);
  expect(library["psalms-1"].complete).toBe(true);
  expect(library["psalms-1"].web.text).toHaveLength(6);
  expect(library["psalms-1"].kjv.text).toHaveLength(6);
  expect(library["psalms-1"].web.text[5]).toContain("the LORD knows the way");
  expect(library["psalms-1"].kjv.text[5]).toContain("the LORD knoweth the way");
  expect(library["psalms-1"].web.text[2]).toContain("the streams of water");
  expect(library["psalms-1"].kjv.text[2]).toContain("the rivers of water");
  expect(library.psalms.complete).toBe(true);
  const shelter = open("livro=psalms&capitulo=91&verso=1");
  expect(reference(shelter)).toBe("Salmos 91:1");
  expect(library["psalms-91"].complete).toBe(false);
  expect(library["psalms-91"].web.text).toHaveLength(8);
  expect(library["psalms-91"].kjv.text).toHaveLength(8);
  for (const verse of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const place = open("livro=psalms&capitulo=91&verso=" + verse);
    expect(place).toEqual({ ...shelter, verse });
    for (const version of ["web", "kjv"] as const) {
      expect(trackUrl({ ...place, version })).toBe(`/sanctuary/audio/psalms-91-${version}-${verse}.mp3`);
    }
  }
  expect(open("livro=psalms&capitulo=91&verso=9")).toEqual(psalm);
  expect(trackUrl(tree)).toBe("/sanctuary/audio/psalms-1-web-1.mp3");
  expect(trackUrl({ ...tree, version: "kjv", verse: 3 })).toBe("/sanctuary/audio/psalms-1-kjv-3.mp3");
  expect(open("livro=genesis&capitulo=2&verso=3")).toEqual({ ...second, verse: 3 });
  expect(open("livro=genesis&capitulo=2&verso=4")).toEqual({ ...second, verse: 4 });
  const last = open("livro=genesis&capitulo=2&verso=7");
  expect(reference(last)).toBe("Gênesis 2:7");
  expect(open("livro=genesis&capitulo=2&verso=8")).toEqual(psalm);
  expect(open("livro=genesis&capitulo=3&verso=1")).toEqual(psalm);
  expect(library.genesis.complete).toBe(true);
  expect(library["genesis-2"].complete).toBe(false);
  expect(library["genesis-2"].web.text).toHaveLength(7);
  expect(library["genesis-2"].web.text[0]).toContain("their vast array");
  expect(library["genesis-2"].kjv.text[0]).toContain("the host of them");
  expect(trackUrl(last)).toBe("/sanctuary/audio/genesis-2-web-7.mp3");
  expect(trackUrl({ ...last, version: "kjv" })).toBe("/sanctuary/audio/genesis-2-kjv-7.mp3");
  expect(trackUrl(first)).toBe("/sanctuary/audio/genesis-web-1.mp3");
  expect(trackUrl(psalm)).toBe("/sanctuary/audio/psalms-web-1.mp3");
  expect(trackUrl(second)).toBe("/sanctuary/audio/genesis-2-web-1.mp3");
  expect(trackUrl({ ...second, version: "kjv" })).toBe("/sanctuary/audio/genesis-2-kjv-1.mp3");
});

it.each(["guest", "aluno"])("mantém o diário do teste de %s nesta aba", async (id) => {
  const library = await loadLibrary();
  auth.user = id === "guest" ? null : { id };
  const key = "biblelingo.sanctuary.v1." + id;
  const original = { book: "genesis", chapter: 2, verse: 7, version: "web" } as const;
  const trialWord = { book: "psalms", chapter: 1, verse: 3, version: "web", index: 8 } as const;
  localStorage.setItem(key, JSON.stringify([original]));
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(TrialContext.Provider, { value: id }, children);
  const trial = renderHook(() => useJournal(library), { wrapper });
  expect(trial.result.current.entries).toEqual([]);
  act(() => trial.result.current.toggle(trialWord));
  trial.unmount();
  const resumed = renderHook(() => useJournal(library), { wrapper });
  expect(resumed.result.current.entries).toEqual([trialWord]);
  expect(renderHook(() => useJournal(library)).result.current.entries).toEqual([original]);
});

it.each(["guest", "aluno"])("migra o diário de %s e separa capítulos, edições e posições", async (id) => {
  const library = await loadLibrary();
  auth.user = id === "guest" ? null : { id };
  const storage = "biblelingo.sanctuary.v1." + id;
  const old = { book: "genesis", verse: 1, version: "web" } as const;
  const psalm = { ...old, book: "psalms", index: 3 } as const;
  localStorage.setItem(storage, JSON.stringify([old, { ...old, index: 0 }, psalm, { ...old, chapter: 99 }]));
  const first = { ...old, chapter: 1 };
  const second = { ...old, chapter: 2 };
  const initial = [first, { ...first, index: 0 }, { ...psalm, chapter: 23 }];
  const view = renderHook(() => useJournal(library));
  expect(view.result.current.entries).toEqual(initial);
  const added = [
    second, { ...second, index: 0 }, { ...second, index: 1 }, { ...second, version: "kjv" as const },
    { ...second, verse: 7, index: 17 }, { ...second, verse: 7, index: 18, version: "kjv" as const },
    { ...psalm, chapter: 1 }, { ...psalm, chapter: 1, version: "kjv" as const },
    { ...psalm, chapter: 1, verse: 3, index: 8 },
    { ...psalm, chapter: 1, verse: 6, index: 5 }, { ...psalm, chapter: 1, verse: 6, index: 11 },
    { ...psalm, chapter: 91 }, { ...psalm, chapter: 91, version: "kjv" as const },
    { ...psalm, chapter: 91, verse: 4, index: 5 }, { ...psalm, chapter: 91, verse: 4, index: 7 },
    { ...psalm, chapter: 91, verse: 7, index: 1 }, { ...psalm, chapter: 91, verse: 7, index: 9 },
    { ...psalm, chapter: 91, verse: 8, index: 10 }, { ...psalm, chapter: 91, verse: 8, index: 10, version: "kjv" as const },
  ];
  for (const entry of added) {
    expect(view.result.current.has(entry)).toBe(false);
    act(() => view.result.current.toggle(entry));
  }
  view.unmount();
  const { result } = renderHook(() => useJournal(library));
  expect(new Set(result.current.entries.map(idOf)).size).toBe(initial.length + added.length);
  for (const entry of added) act(() => result.current.toggle(entry));
  expect(result.current.entries).toEqual(initial);
  expect(JSON.parse(localStorage.getItem(storage)!)).toEqual(initial);
  expect(localStorage.length).toBe(1);
});
