import { guardianWords } from "./guardianWords";
import { missions, type Pair } from "./missions";
import type { Save } from "./progress";

type Review = { box: number; at: number };
export type Sky = { words: Record<string, Review>; charts: Record<string, number> };
export type SkyWord = Pair & { key: string; level: number };

// Revisions in later verses keep the original card, verse link and spelling history.
export const lookup = new Map<string, SkyWord>();
const cards = missions.flatMap((m, level) =>
  [...m.pairs, ...(m.review ?? [])].map((pair) => ({ ...pair, level })),
);
for (const card of cards.concat(guardianWords.flat())) {
  const key = card.en.toLowerCase();
  const original = lookup.get(key);
  if (!original || card.level < original.level) lookup.set(key, { ...card, key });
}
export const vocabulary = [...lookup.values()];
// Different target words can share a translation, e.g. yield and produce.
// Keep pronoun clues tied to the saved passage when later verses change the referent.
const contexts = new Map<string, string>([
  ["path", "on the ___ of sinners"],
  ["created", "God ___ the heavens · criou (1:1)"],
  ["finished", "were ___ · foram concluídos (2:1)"],
  ["made", "God ___ the expanse · fez (1:7)"],
  ["them", "God set ___ · as luzes (1:17)"],
  ["him", "he created ___ · o ser humano (1:27)"],
]);
for (const card of vocabulary) {
  if (!vocabulary.some((other) => other.key !== card.key && other.pt === card.pt)) continue;
  const terms = missions[card.level].phrase.split(" ");
  if (terms.some((term) => term.toLowerCase() === card.key)) {
    contexts.set(card.key, terms.map((term) => (term.toLowerCase() === card.key ? "___" : term)).join(" "));
  }
}
export const skyContext = (key: string) => contexts.get(key);

const dayMs = 86400000;
const intervals = [0, 1, 3, 7, 14, 30];
export const signOf = (day: string) => new Date(day + "T12:00:00Z").getUTCDay();
export const chartDays = (sky?: Sky) => Object.keys(sky?.charts ?? {}).sort();
export const isDue = (word: Review | undefined, at: number) =>
  !!word && (word.box === 0 || at - word.at >= intervals[word.box] * dayMs);

function validDay(day: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day &&
    Date.parse(day) <= Date.now() + dayMs
  );
}
// A missing or outdated sky cannot invalidate stars from an older client.
export function mergeSky(a?: Sky, b?: Sky): Sky | undefined {
  if (!a && !b) return undefined;
  const words: Sky["words"] = {};
  const charts: Sky["charts"] = {};
  for (const value of [a, b]) {
    if (!value) continue;
    for (const [key, review] of Object.entries(value.words ?? {})) {
      if (
        !lookup.has(key) ||
        !Number.isInteger(review?.box) ||
        review.box < 0 ||
        review.box > 5 ||
        !Number.isSafeInteger(review.at) ||
        review.at < 1 ||
        review.at > 9999999999999
      )
        continue;
      const prev = words[key];
      if (!prev || review.at > prev.at || (prev.at === review.at && review.box < prev.box)) {
        words[key] = { at: review.at, box: review.box };
      }
    }
    for (const [day, score] of Object.entries(value.charts ?? {})) {
      if (validDay(day) && Number.isInteger(score) && score >= 0 && score <= 5)
        charts[day] = Math.max(score, charts[day] ?? 0);
    }
  }
  return {
    words: Object.fromEntries(
      Object.keys(words)
        .sort()
        .map((k) => [k, words[k]]),
    ),
    charts: Object.fromEntries(
      Object.keys(charts)
        .sort()
        .slice(-365)
        .map((d) => [d, charts[d]]),
    ),
  };
}
export function remember(save: Save, english: string, clean: boolean, at: number): Save {
  const key = english.toLowerCase();
  if (!lookup.has(key)) return save;
  const prev = save.sky?.words[key];
  // Replaying in the same sitting does not count as long-term recall.
  if (clean && prev && !isDue(prev, at)) return save;
  const box = clean ? Math.min(5, (prev?.box ?? 0) + 1) : 0;
  const sky = mergeSky(save.sky, { words: { [key]: { box, at } }, charts: {} });
  return { ...save, sky };
}
export function finishSky(save: Save, day: string, score: number): Save {
  if (!validDay(day) || !Number.isInteger(score) || score < 0 || score > 5) return save;
  return {
    ...save,
    days: [...new Set([...save.days, day])].sort().slice(-365),
    sky: mergeSky(save.sky, { words: {}, charts: { [day]: score } }),
  };
}
function tie(day: string, key: string) {
  let h = 2166136261;
  for (const c of day + key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
export function playlist(save: Save, day: string, at: number, skip: string[] = []): SkyWord[] {
  const state = save.sky?.words ?? {};
  const ordered = vocabulary.slice().sort((a, b) => tie(day, a.key) - tie(day, b.key));
  const queue = ordered
    .filter((w) => isDue(state[w.key], at) && !skip.includes(w.key))
    .sort((a, b) => {
      const x = state[a.key],
        y = state[b.key];
      if (!x.box && !y.box) return y.at - x.at;
      if (!x.box || !y.box) return x.box - y.box;
      return x.at + intervals[x.box] * dayMs - (y.at + intervals[y.box] * dayMs);
    })
    .slice(0, 5);
  // A first visit starts with a short word. Then mix lengths and learnt vocabulary.
  const pool = ordered
    .filter((w) => !queue.includes(w) && !skip.includes(w.key))
    .sort(
      (a, b) =>
        Number(!!state[a.key]) - Number(!!state[b.key]) ||
        Number(!!save.stars[b.level]) - Number(!!save.stars[a.level]),
    );
  while (queue.length < 5 && pool.length) {
    const length = [3, 4, 5, 5, 7][queue.length];
    const k = pool.findIndex((w) => !state[w.key] && w.key.length === length);
    const fresh = pool.findIndex((w) => !state[w.key] && w.key.length <= length + 1);
    queue.push(pool.splice(k !== -1 ? k : fresh !== -1 ? fresh : 0, 1)[0]);
  }
  for (const w of ordered) if (queue.length < 5 && !queue.includes(w)) queue.push(w);
  return queue;
}
export function tilesFor(key: string) {
  const tiles = Array.from(key);
  const alphabet = "aeioutlrsnmp";
  const offset = Math.floor(Math.random() * alphabet.length);
  let i = offset;
  while (tiles.length < Math.max(5, Math.min(8, key.length + 1))) {
    const letter = alphabet[i++ % alphabet.length];
    if (!tiles.includes(letter)) tiles.push(letter);
  }
  for (let j = tiles.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [tiles[j], tiles[k]] = [tiles[k], tiles[j]];
  }
  if (tiles.join("").startsWith(key)) tiles.reverse();
  return tiles;
}
