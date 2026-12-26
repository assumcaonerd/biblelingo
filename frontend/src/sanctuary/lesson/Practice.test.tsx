import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TrialContext } from "../../trial";
import type { Library, Place } from "../library";
import { Practice } from "./Practice";
import { coverage, loadPractice, recordListen, submit, type Lesson } from "./progress";

const place: Place = { book: "psalms", chapter: 23, verse: 1, version: "web" };
const text = "Yahweh is my shepherd: I shall lack nothing.";
const answer = "Nada me faltará.";
const question = {
  ...place,
  question: "O que quer dizer “I shall lack nothing”?",
  options: [answer, "Nada esquecerei."],
  answer,
};
const sample = { text: [text], tracks: [{ duration: 4, starts: [0], ends: [4], peaks: [0.5] }] };
const book = { web: sample, kjv: sample, complete: true };
const partial = { ...book, complete: false };
const library: Library = {
  psalms: book, genesis: book, "genesis-2": partial, "psalms-1": book, "psalms-91": partial,
};
const day = 86400000;
const result = (items: unknown[]) => Promise.resolve(Response.json({ items }));
const get = (name: string) => screen.findByRole("button", { name });

const auth = vi.hoisted(() => ({ token: null as string | null }));
vi.mock("../../auth", () => ({ useAuth: () => auth }));
vi.mock("../coach/Coach", () => ({
  Coach: ({ onAssessed }: { onAssessed: (score: number) => void }) => (
    <button onClick={() => onAssessed(70)}>Concluir treino</button>
  ),
}));

beforeEach(() => {
  auth.token = null;
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(() => result([question])),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

it("soma só intervalos reproduzidos e mantém progresso separado por edição", async () => {
  const audio = document.createElement("audio");
  Object.defineProperties(audio, {
    duration: { value: 10 },
    played: { value: { length: 2, start: (i: number) => [0, 5][i], end: (i: number) => [2, 10][i] } },
  });
  expect(coverage(audio)).toBe(0.7);
  await recordListen(place, null, coverage(audio));
  expect((await loadPractice(null)).progress).toHaveLength(0);
  await recordListen(place, null, 0.9);
  await recordListen({ ...place, version: "kjv" }, null, 1);
  await recordListen(place, null, 1);
  const { progress } = await loadPractice(null);
  expect(progress).toHaveLength(2);
  expect(progress.map((p) => p.version).sort()).toEqual(["kjv", "web"]);
});

it.each(["guest", "aluno"])("isola a escuta e o Altar do teste de %s mesmo com a sessão ativa", async (id) => {
  auth.token = id === "guest" ? null : "token";
  await recordListen(place, null, 1);
  const original = (await loadPractice(null)).progress;
  expect((await loadPractice(auth.token, id)).progress).toEqual([]);

  await recordListen(place, auth.token, 1, id);
  render(
    <TrialContext.Provider value={id}>
      <Practice place={place} library={library} onRead={vi.fn()} />
    </TrialContext.Provider>,
  );
  fireEvent.click(await get("Nada esquecerei."));
  expect(await screen.findByText(/Tente outra opção/)).toBeVisible();
  expect((await loadPractice(auth.token, id)).progress).toMatchObject([{ stage: "heard", due: true }]);
  expect((await loadPractice(null, "outra-conta")).progress).toEqual([]);
  expect((await loadPractice(null)).progress).toEqual(original);
  for (const [url, options] of vi.mocked(fetch).mock.calls) {
    expect(url).toMatch(/\/mastery\/lessons$/);
    expect(options).toMatchObject({ method: "GET", headers: {} });
    expect(options?.headers).not.toHaveProperty("Authorization");
  }
});

it("leva um erro ao Altar, permite retomada, exige espera e faz recuperação sem pistas", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 0, 1));
  await recordListen(place, null, 1);
  const component = <Practice place={place} library={library} onRead={vi.fn()} />;
  const first = render(component);
  fireEvent.click(await get("Nada esquecerei."));
  expect(await screen.findByText(/Tente outra opção/)).toBeVisible();
  await recordListen(place, null, 1);
  expect((await loadPractice(null)).progress[0].due).toBe(true);
  fireEvent.click(await get("Altar de revisão"));
  fireEvent.click(await screen.findByRole("button", { name: /Salmos 23:1/ }));
  fireEvent.click(await get(answer));
  fireEvent.click(await get("Praticar a pronúncia"));
  fireEvent.click(await get("Concluir treino"));
  fireEvent.click(await get("Ver próxima revisão"));
  const pending = (await loadPractice(null)).progress[0];
  fireEvent.click(await get("Treinar a voz novamente"));
  expect(await screen.findByText(/Treino livre/)).toBeVisible();
  fireEvent.click(await get("Concluir treino"));
  fireEvent.click(await get("Ver próxima revisão"));
  expect((await loadPractice(null)).progress[0]).toEqual(pending);
  expect(pending).toMatchObject({
    stage: "pronounced",
    due: false,
    needs_review: false,
    next_review: "2026-01-02T00:00:00.000Z",
  });
  const recall = { kind: "recall" as const, evidence: { answer: text } };
  await expect(submit(place, null, recall, "too-early", text)).rejects.toThrow();
  first.unmount();
  clock.mockReturnValue(Date.UTC(2026, 0, 2));
  render(component);
  const field = await screen.findByRole("textbox");
  expect(screen.queryByText(text)).not.toBeInTheDocument();
  fireEvent.change(field, { target: { value: "Yahweh is my shepherd" } });
  fireEvent.click(await get("Conferir versículo"));
  expect(await screen.findByText(/Confira as palavras/)).toBeVisible();
  fireEvent.change(field, { target: { value: "Yahweh is my shepherd I shall lack NOTHING" } });
  fireEvent.click(await get("Conferir versículo"));
  expect(await screen.findByRole("heading", { name: "Próxima revisão" })).toBeVisible();
  expect((await loadPractice(null)).progress[0]).toMatchObject({
    stage: "memorized",
    review_count: 1,
    due: false,
    next_review: "2026-01-05T00:00:00.000Z",
  });
});

it("limita intervalos a trinta dias e reinicia o intervalo após uma falha sem retirar maestria", async () => {
  const start = Date.UTC(2026, 0, 1);
  const clock = vi.spyOn(Date, "now").mockReturnValue(start);
  await recordListen(place, null, 1);
  await submit(place, null, { kind: "understand", evidence: { answer } }, "answer-id", answer);
  const miss = await submit(place, null, { kind: "pronounce", evidence: { score: 69 } }, "miss-score");
  expect(miss.item).toMatchObject({ stage: "understood", due: true });
  await submit(place, null, { kind: "pronounce", evidence: { score: 70 } }, "pass-score");
  let now = start + day;
  for (const days of [3, 7, 14, 30, 30]) {
    clock.mockReturnValue(now);
    const ok = await submit(
      place,
      null,
      { kind: "recall", evidence: { answer: text } },
      String(now),
      text,
    );
    now += days * day;
    expect(ok.item.next_review).toBe(new Date(now).toISOString());
  }
  clock.mockReturnValue(now);
  const retry = await submit(
    place,
    null,
    { kind: "recall", evidence: { answer: "my shepherd" } },
    "miss-recall",
    text,
  );
  expect(retry.item).toMatchObject({ stage: "memorized", review_count: 0, due: true });
});

it.each([[1, 20, 23], [1, 24, 25], [1, 26, 28], [1, 29, 31], [2, 1, 3], [2, 4, 7]])("preserva a revisão anterior e separa a memória de Gênesis %i:%i–%i por edição", async (chapter, first, last) => {
  const catalog: (Lesson & { text: string })[] = JSON.parse(readFileSync("../data/phase2.json", "utf8"));
  const next = catalog.filter((l) => l.book === "genesis" && l.chapter === chapter && l.verse >= first && l.verse <= last);
  expect(next).toHaveLength((last - first + 1) * 2);
  const start = Date.UTC(2026, 0, 1);
  const clock = vi.spyOn(Date, "now").mockReturnValue(start);
  await recordListen(place, null, 1);
  await submit(place, null, { kind: "understand", evidence: { answer } }, "understand", answer);
  await submit(place, null, { kind: "pronounce", evidence: { score: 70 } }, "pronounce");
  clock.mockReturnValue(start + day);
  const previous = await submit(place, null, { kind: "recall", evidence: { answer: text } }, "recall", text);
  for (const lesson of next) {
    await recordListen(lesson, null, 1);
    await submit(lesson, null, { kind: "understand", evidence: { answer: lesson.answer } }, "answer", lesson.answer);
    const result = await submit(lesson, null, { kind: "pronounce", evidence: { score: 70 } }, "score");
    expect(result.item.next_review).toBe(new Date(start + 2 * day).toISOString());
  }
  clock.mockReturnValue(start + 2 * day);
  for (const lesson of next) {
    if (lesson.chapter === 2 && lesson.verse === 7) {
      const wrong = { kind: "recall" as const, evidence: { answer: lesson.text.replace("the breath of life", "the breathed of life") } };
      expect((await submit(lesson, null, wrong, "wrong-noun", lesson.text)).correct).toBe(false);
    }
    if (lesson.verse === 31) {
      const wrong = { kind: "recall" as const, evidence: { answer: lesson.text.replace("sixth", "fifth") } };
      expect((await submit(lesson, null, wrong, "wrong-day", lesson.text)).correct).toBe(false);
    }
    if (lesson.verse === 27) {
      const wrong = { kind: "recall" as const, evidence: { answer: lesson.text.replace("him", "them") } };
      expect((await submit(lesson, null, wrong, "wrong-pronoun", lesson.text)).correct).toBe(false);
    }
    const attempt = { kind: "recall" as const, evidence: { answer: lesson.text.replace(/’/g, "'") } };
    const { item } = await submit(lesson, null, attempt, "recall", lesson.text);
    expect(item).toMatchObject({ stage: "memorized", next_review: new Date(start + 5 * day).toISOString() });
  }
  const { progress } = await loadPractice(null);
  expect(progress).toHaveLength(next.length + 1);
  expect(progress).toContainEqual(previous.item);
});

it.each([undefined, "guest", "aluno"])("separa Salmos 1 e 91 do registro antigo de Salmos 23 e mantém os intervalos em modo %s", async (trial) => {
  const catalog: (Lesson & { text: string })[] = JSON.parse(readFileSync("../data/phase2.json", "utf8"));
  const psalms = catalog.filter((l) => l.book === "psalms" && (l.chapter === 1 || l.chapter === 91));
  expect(psalms.filter((l) => l.chapter === 1)).toHaveLength(12);
  expect(psalms.filter((l) => l.chapter === 91)).toHaveLength(16);
  const start = Date.UTC(2026, 0, 1);
  const clock = vi.spyOn(Date, "now").mockReturnValue(start);
  const key = "biblelingo.mastery.guest.v1";
  const legacy = {
    book: "psalms", verse: 1, version: "web", stage: "memorized", review_count: 3,
    updated_at: new Date(start).toISOString(), next_review: new Date(start + 14 * day).toISOString(),
    needs_review: false, due: false,
  };
  localStorage.setItem(key, JSON.stringify([legacy]));
  const token = trial === "aluno" ? "account-token" : null;
  for (const lesson of psalms) {
    await recordListen(lesson, token, 1, trial);
    await submit(lesson, token, { kind: "understand", evidence: { answer: lesson.answer } }, "answer", lesson.answer, trial);
    const result = await submit(lesson, token, { kind: "pronounce", evidence: { score: 79 } }, "score", "", trial);
    expect(result.item.next_review).toBe(new Date(start + day).toISOString());
    await expect(submit(lesson, token, { kind: "recall", evidence: { answer: lesson.text } }, "early", lesson.text, trial)).rejects.toThrow();
  }
  let now = start + day;
  for (const interval of [3, 7, 14, 30]) {
    clock.mockReturnValue(now);
    for (const lesson of psalms) {
      if (interval === 3 && (lesson.chapter === 91 || lesson.verse === 3 || lesson.verse === 6)) {
        const web = lesson.version === "web";
        const swapped = lesson.chapter === 91
          ? psalms.find((l) => l.chapter === 91 && l.verse === lesson.verse && l.version !== lesson.version)!.text
          : lesson.verse === 3
            ? lesson.text.replace(/streams|rivers/, web ? "rivers" : "streams")
            : lesson.text.replace(/knows|knoweth/, web ? "knoweth" : "knows");
        const miss = await submit(lesson, token, { kind: "recall", evidence: { answer: swapped } }, "swap", lesson.text, trial);
        expect(miss.correct).toBe(false);
        expect(miss.item.next_review).toBe(new Date(now).toISOString());
      }
      const attempt = { kind: "recall", evidence: { answer: lesson.text.replace(/’/g, "'") } } as const;
      const { item } = await submit(lesson, token, attempt, "recall", lesson.text, trial);
      expect(item).toMatchObject({ stage: "memorized", next_review: new Date(now + interval * day).toISOString() });
    }
    now += interval * day;
  }
  const { progress } = await loadPractice(token, trial);
  expect(progress).toHaveLength(psalms.length + (trial ? 0 : 1));
  expect((await loadPractice(null)).progress).toContainEqual({ ...legacy, chapter: 23, due: true });
  if (trial) expect(localStorage.getItem(key)).toBe(JSON.stringify([legacy]));
  for (const [, options] of vi.mocked(fetch).mock.calls) expect(options?.method).toBe("GET");
});

it("envia somente a nota e o identificador da tentativa para a conta", async () => {
  const event = { kind: "pronounce" as const, evidence: { score: 81 } };
  const reply = { item: { ...place, stage: "pronounced" }, correct: true };
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(reply));
  expect(await submit(place, "user-token", event, "stable-id")).toMatchObject(reply);
  const [path, options] = vi.mocked(fetch).mock.calls[0];
  expect(path).toContain("/v1/mastery");
  expect(options?.headers).toMatchObject({ Authorization: "Bearer user-token" });
  expect(JSON.parse(String(options?.body))).toEqual({
    ...place,
    chapter: 23,
    event_id: "stable-id",
    ...event,
  });
  expect(localStorage.length).toBe(0);
});

it("repete o mesmo evento se uma resposta da API se perder", async () => {
  auth.token = "account-token";
  const api = vi.mocked(fetch);
  api.mockResolvedValueOnce(Response.json({ items: [question] }))
    .mockResolvedValueOnce(Response.json({ items: [{ ...place, stage: "heard" }] }))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValueOnce(
      Response.json({ item: { ...place, stage: "understood" }, correct: true, already_processed: true }),
    );
  render(<Practice place={place} library={library} onRead={vi.fn()} />);
  fireEvent.click(await get(answer));
  fireEvent.click(await get("Tentar salvar de novo"));
  expect(await get("Praticar a pronúncia")).toBeEnabled();
  expect(api.mock.calls[2][1]?.body).toBe(api.mock.calls[3][1]?.body);
  expect(localStorage.length).toBe(0);
});

it("mantém a data de revisão de Gênesis 1:1 ao estudar 2:1 com um registro antigo", async () => {
  const first: Place = { book: "genesis", chapter: 1, verse: 1, version: "web" };
  const second = { ...first, chapter: 2 };
  const legacy = {
    book: "genesis", verse: 1, version: "web",
    stage: "memorized", review_count: 3, needs_review: false, due: false,
    updated_at: "2026-01-02T00:00:00.000Z", next_review: "2026-01-16T00:00:00.000Z",
  };
  vi.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 0, 3));
  localStorage.setItem("biblelingo.mastery.guest.v1", JSON.stringify([legacy]));
  await recordListen(second, null, 1);
  await recordListen(first, null, 1);
  const { progress } = await loadPractice(null);
  expect(progress).toHaveLength(2);
  expect(progress).toContainEqual({ ...legacy, chapter: 1 });
  expect(progress).toContainEqual(expect.objectContaining({ ...second, stage: "heard", next_review: null }));
});

it("abre no Altar da conta a pergunta de Gênesis 2:1 sem enviar a resposta para 1:1", async () => {
  auth.token = "account-token";
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const first: Place = { book: "genesis", chapter: 1, verse: 1, version: "web" };
  const second = { ...first, chapter: 2 };
  const lessons: Lesson[] = JSON.parse(readFileSync("../data/phase2.json", "utf8"));
  const target = lessons.find((l) => l.book === "genesis" && l.chapter === 2 && l.verse === 1 && l.version === "web")!;
  const api = vi.mocked(fetch);
  api.mockResolvedValueOnce(Response.json({ items: lessons }))
    .mockResolvedValueOnce(Response.json({ items: [{ ...second, stage: "heard", due: true }] }))
    .mockResolvedValueOnce(Response.json({ item: { ...second, stage: "understood" }, correct: true }));
  render(<Practice place={first} library={library} onRead={vi.fn()} />);
  expect(await screen.findByText("Escuta atenta")).toBeVisible();
  fireEvent.click(await get("Altar de revisão"));
  fireEvent.click(await screen.findByRole("button", { name: /Gênesis 2:1/ }));
  expect(await screen.findByText(target.question)).toBeVisible();
  fireEvent.click(await get(target.answer));
  expect(await get("Praticar a pronúncia")).toBeEnabled();
  expect(JSON.parse(String(api.mock.calls[2][1]?.body))).toMatchObject({
    ...second, kind: "understand", evidence: { answer: target.answer },
  });
  expect(localStorage.length).toBe(0);
});
