import type { Mission } from "./missions";
import { shuffle } from "./opening";

type Hint = {
  word: string;
  meaning: string;
  phrase: string;
  feedback: string;
  decoys?: string[];
};

const shade: Hint[] = [
  {
    word: "dwells",
    meaning: "habita",
    phrase: "He who dwells",
    decoys: ["dwell", "wells"],
    feedback: "He dwells · ele habita. A KJV usa dwelleth.",
  },
  {
    word: "secret",
    meaning: "secreto",
    phrase: "the secret place",
    decoys: ["second", "sacred"],
    feedback: "Secret place · lugar secreto. O adjetivo vem antes.",
  },
  {
    word: "rest",
    meaning: "descansar",
    phrase: "will rest",
    decoys: ["rests", "rested"],
    feedback: "Will rest · descansará. Depois de will, use rest.",
  },
  {
    word: "shadow",
    meaning: "sombra",
    phrase: "in the shadow",
    decoys: ["shallow", "shelter"],
    feedback: "In the shadow · à sombra. Na KJV, under the shadow.",
  },
];

const gate: Hint[] = [
  { word: "say", meaning: "dizer", phrase: "I will say", feedback: "I will say · eu direi. Say é dizer." },
  {
    word: "refuge",
    meaning: "refúgio",
    phrase: "He is my refuge",
    feedback: "My refuge · meu refúgio, onde me abrigo.",
  },
  {
    word: "fortress",
    meaning: "fortaleza",
    phrase: "and my fortress",
    feedback: "And my fortress · e minha fortaleza.",
  },
  {
    word: "trust",
    meaning: "confio",
    phrase: "in whom I trust",
    feedback: "In whom I trust · em quem confio.",
  },
];

const snare: Hint[] = [
  {
    word: "deliver",
    meaning: "livrar",
    phrase: "will deliver you",
    feedback: "Will deliver you · livrará você.",
  },
  {
    word: "snare",
    meaning: "laço",
    phrase: "from the snare",
    feedback: "From the snare · do laço, uma armadilha.",
  },
  {
    word: "fowler",
    meaning: "caçador de aves",
    phrase: "of the fowler",
    feedback: "Of the fowler · do caçador de aves.",
  },
  {
    word: "deadly",
    meaning: "mortal",
    phrase: "the deadly pestilence",
    feedback: "Deadly descreve o perigo da peste. Ela é mortal.",
  },
  {
    word: "pestilence",
    meaning: "peste",
    phrase: "the deadly pestilence",
    feedback: "Deadly pestilence · peste mortal. A ave está livre!",
  },
];

const shield: Hint[] = [
  {
    word: "cover",
    meaning: "cobrir",
    phrase: "will cover you",
    decoys: ["covers"],
    feedback: "Will cover you · cobrirá você.",
  },
  {
    word: "feathers",
    meaning: "penas",
    phrase: "with his feathers",
    decoys: ["fathers"],
    feedback: "With his feathers · com suas penas.",
  },
  {
    word: "wings",
    meaning: "asas",
    phrase: "Under his wings",
    decoys: ["winds"],
    feedback: "Under his wings · debaixo de suas asas.",
  },
  {
    word: "faithfulness",
    meaning: "fidelidade",
    phrase: "His faithfulness",
    decoys: ["faithful"],
    feedback: "Faithful é fiel. Faithfulness é fidelidade.",
  },
  {
    word: "shield",
    meaning: "escudo",
    phrase: "is your shield",
    decoys: ["field"],
    feedback: "Your shield · seu escudo. O som de sh lembra o de chá.",
  },
  {
    word: "rampart",
    meaning: "muralha",
    phrase: "shield and rampart",
    decoys: ["ramp"],
    feedback: "Shield and rampart · escudo e muralha.",
  },
];

// Keep the four pictures in place so that each successful recall reveals another verse number.
const memory: Hint[] = [
  { word: "shadow", meaning: "sombra", phrase: "in the shadow", feedback: "1 · À sombra do Todo-Poderoso." },
  {
    word: "fortress",
    meaning: "fortaleza",
    phrase: "and my fortress",
    feedback: "2 · Meu refúgio e minha fortaleza.",
  },
  { word: "snare", meaning: "laço", phrase: "from the snare", feedback: "3 · Do laço do caçador de aves." },
  { word: "wings", meaning: "asas", phrase: "Under his wings", feedback: "4 · Debaixo de suas asas." },
];

const games = [
  { kind: "shade", name: "Encontre a sombra", steps: shade },
  { kind: "gate", name: "Abra o portão", steps: gate },
  { kind: "snare", name: "Liberte a ave", steps: snare },
  { kind: "shield", name: "Forje o escudo", steps: shield },
] as const;
export type Refuge = (typeof games)[number];
export const recall = { kind: "memory", name: "Lembre as quatro cenas", steps: memory } as const;

export function refugeFor({ book, chapter, verse }: Mission): Refuge | undefined {
  if (book === "psalms" && chapter === 91) return games[verse - 1];
}

export function deal({ kind, steps }: Refuge | typeof recall) {
  const fixed =
    kind === "gate"
      ? shuffle([...steps.map((s) => s.meaning), "descansar", "muralha"])
      : kind === "snare"
        ? shuffle([...steps.map((s) => s.word), "shadow"])
        : kind === "memory"
          ? shuffle(steps.map((s) => s.word))
          : null;
  if (fixed?.every((choice, i) => choice === steps[i]?.word)) fixed.reverse();
  return steps.map((step) => ({
    ...step,
    options: fixed ?? shuffle([step.word, ...(step.decoys ?? [])]),
    answer: kind === "gate" ? step.meaning : step.word,
  }));
}

// Dropping anywhere in a lane is easier than aiming at the text on a small screen.
export function dropLane(x: number, y: number, lanes: number) {
  if (x < 0 || x > 1 || y < 0 || y > 0.6) return -1;
  return Math.min(lanes - 1, Math.floor(x * lanes));
}
