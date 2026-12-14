import type { Mission } from "./missions";

const games = {
  17: { kind: "flight", name: "Pilote o balão" },
  18: { kind: "split", name: "Separe o dia da noite" },
  19: { kind: "echo", name: "Eco da Aurora" },
} as const;
export type Dawn = (typeof games)[keyof typeof games];

export function dawnFor({ book, chapter, verse }: Mission): Dawn | undefined {
  if (book === "genesis" && chapter === 1 && (verse === 17 || verse === 18 || verse === 19))
    return games[verse];
}

export type Round = {
  word: string;
  cue: string;
  targets: string[];
  answer: string;
  feedback: string;
};

export const flight: Round[] = [
  {
    word: "set",
    cue: "God set them",
    targets: ["colocou", "chamou", "viu"],
    answer: "colocou",
    feedback: "Set · Deus colocou as luzes no céu.",
  },
  {
    word: "them",
    cue: "God set them",
    targets: ["as águas", "as luzes", "as plantas"],
    answer: "as luzes",
    feedback: "“Them” retoma as luzes e as estrelas.",
  },
  {
    word: "sky",
    cue: "of the sky",
    targets: ["terra", "céu", "mar"],
    answer: "céu",
    feedback: "“Sky” é o céu onde as luzes brilham.",
  },
  {
    word: "earth",
    cue: "to the earth",
    targets: ["luz", "céu", "terra"],
    answer: "terra",
    feedback: "Earth · a terra que recebe a luz.",
  },
];

const gates = ["Dia", "Noite"];
export const split: Round[] = [
  {
    word: "day",
    cue: "over the day",
    targets: gates,
    answer: "Dia",
    feedback: "Over the day · sobre o dia.",
  },
  {
    word: "night",
    cue: "over the night",
    targets: gates,
    answer: "Noite",
    feedback: "Over the night · sobre a noite.",
  },
  { word: "light", cue: "the light", targets: gates, answer: "Dia", feedback: "The light · a luz do dia." },
  {
    word: "darkness",
    cue: "the darkness",
    targets: gates,
    answer: "Noite",
    feedback: "The darkness · a escuridão da noite.",
  },
  {
    word: "greater",
    cue: "the greater light",
    targets: gates,
    answer: "Dia",
    feedback: "A luz maior governa o dia.",
  },
  {
    word: "lesser",
    cue: "the lesser light",
    targets: gates,
    answer: "Noite",
    feedback: "A luz menor governa a noite.",
  },
];

export const pads = {
  evening: { label: "tarde", note: "do" },
  morning: { label: "manhã", note: "mi" },
  fourth: { label: "quarto", note: "sol" },
  day: { label: "dia", note: "highDo" },
} as const;
export type Beat = keyof typeof pads;
export const melodies: Beat[][] = [
  ["evening", "morning"],
  ["morning", "fourth", "day"],
  ["evening", "morning", "fourth", "day"],
];

// A drop on a portal uses its actual side, even if the finger started at the edge of the scroll.
// A short horizontal flick also works, so a player can keep their thumb at the bottom.
export function destination(
  flying: boolean,
  targets: string[],
  x: number,
  y: number,
  dx: number,
  dy: number,
) {
  if (flying) {
    if (dy >= -20 || y < 0 || y > 0.43) return;
    return targets[Math.floor(x * targets.length)];
  }
  if (dy < -20 && y >= 0 && y <= 0.67 && Math.abs(x - 0.5) > 0.03)
    return targets[Math.floor(x * targets.length)];
  if (Math.abs(dx) > 30) return targets[Number(dx > 0)];
}
