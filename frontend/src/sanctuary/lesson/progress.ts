import { readLocal, writeLocal } from "../../trial";
import { chapters } from "../chapters";
import { idOf, type Place } from "../library";

export const stages = ["new", "heard", "understood", "pronounced", "memorized"] as const;
type Stage = (typeof stages)[number];

export type Progress = Place & {
  stage: Stage;
  review_count: number;
  needs_review: boolean;
  next_review: string | null;
  due: boolean;
  updated_at: string;
};

export type Lesson = Place & {
  question: string;
  options: string[];
  answer: string;
};

export type Attempt =
  | { kind: "listen"; evidence: { coverage: number } }
  | { kind: "understand" | "recall"; evidence: { answer: string } }
  | { kind: "pronounce"; evidence: { score: number } };

type Result = { item: Progress; correct: boolean };
const base = (import.meta.env.VITE_API_URL ?? "/api") + "/v1/mastery";
const guestKey = "biblelingo.mastery.guest.v1";
const day = 86400000;

async function request<T>(path: string, token?: string | null, payload?: object): Promise<T> {
  const response = await fetch(base + path, {
    method: payload ? "POST" : "GET",
    headers: {
      ...(token && { Authorization: "Bearer " + token }),
      ...(payload && { "Content-Type": "application/json" }),
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (response.status === 401) throw new Error("Entre novamente para continuar a prática.");
  if (!response.ok) throw new Error("Não foi possível sincronizar a prática.");
  return response.json() as Promise<T>;
}

const normalized = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}_]+/gu, " ")
    .trim();

function readGuest(trial?: string): Progress[] {
  const items: Progress[] = JSON.parse(readLocal(guestKey, trial) ?? "[]");
  return items.map((item) => ({
    ...item,
    chapter: item.chapter ?? chapters[item.book].chapter,
    due: item.needs_review || (!!item.next_review && Date.parse(item.next_review) <= Date.now()),
  }));
}

// Guest progress mirrors the server rules. Signed-in attempts are graded by the API.
export function gradeGuest(
  place: Place,
  current: Progress | undefined,
  attempt: Attempt,
  target: string,
): Result {
  const { book, verse, version } = place;
  const now = Date.now();
  const item: Progress = current
    ? { ...current }
    : {
        book,
        verse,
        version,
        chapter: place.chapter,
        stage: "new",
        review_count: 0,
        needs_review: false,
        due: false,
        next_review: null,
        updated_at: new Date(now).toISOString(),
      };
  const { stage } = item;
  const expected =
    stage === "new"
      ? "listen"
      : stage === "heard"
        ? "understand"
        : stage === "understood"
          ? "pronounce"
          : "recall";

  // Replaying audio cannot clear a pending exercise or move a review date.
  if (attempt.kind === "listen" && stage !== "new")
    return { item, correct: attempt.evidence.coverage >= 0.9 };
  if (attempt.kind !== expected || (attempt.kind === "recall" && !item.due)) {
    throw new Error("Reabra a prática para atualizar o seu progresso.");
  }
  const correct =
    attempt.kind === "listen"
      ? attempt.evidence.coverage >= 0.9
      : attempt.kind === "understand"
        ? attempt.evidence.answer === target
        : attempt.kind === "pronounce"
          ? attempt.evidence.score >= 70
          : normalized(attempt.evidence.answer) === normalized(target);
  item.updated_at = new Date(now).toISOString();
  item.needs_review = item.due = !correct;
  if (attempt.kind === "recall") {
    if (correct) {
      const days = [3, 7, 14, 30][Math.min(3, item.review_count)];
      item.next_review = new Date(now + days * day).toISOString();
      item.review_count += 1;
      item.stage = "memorized";
    } else {
      item.review_count = 0;
    }
  } else if (correct) {
    item.stage = stages[stages.indexOf(stage) + 1];
    if (item.stage === "pronounced") item.next_review = new Date(now + day).toISOString();
  }
  return { item, correct };
}

export async function submit(
  place: Place,
  token: string | null,
  attempt: Attempt,
  eventId: string,
  target = "",
  trial?: string,
): Promise<Result> {
  if (token && trial === undefined) {
    const { book, verse, version } = place;
    return request<Result>("", token, {
      event_id: eventId,
      book,
      verse,
      version,
      chapter: place.chapter,
      ...attempt,
    });
  }
  const items = readGuest(trial);
  const other = items.filter((item) => idOf(item) !== idOf(place));
  const result = gradeGuest(
    place,
    items.find((item) => idOf(item) === idOf(place)),
    attempt,
    target,
  );
  writeLocal(guestKey, JSON.stringify([result.item, ...other]), trial);
  return result;
}

export function coverage(audio: HTMLAudioElement): number {
  if (!audio.duration || !Number.isFinite(audio.duration)) return 0;
  const spans = audio.played;
  let total = 0;
  for (let i = 0; i < spans.length; i++) total += spans.end(i) - spans.start(i);
  return Math.min(1, total / audio.duration);
}

export async function recordListen(
  place: Place,
  token: string | null,
  coverage: number,
  trial?: string,
): Promise<void> {
  if (coverage >= 0.9) {
    await submit(place, token, { kind: "listen", evidence: { coverage } }, crypto.randomUUID(), "", trial);
  }
}

export async function loadPractice(token: string | null, trial?: string) {
  const [lessons, progress] = await Promise.all([
    request<{ items: Lesson[] }>("/lessons"),
    token && trial === undefined ? request<{ items: Progress[] }>("", token) : { items: readGuest(trial) },
  ]);
  return { lessons: lessons.items, progress: progress.items };
}
