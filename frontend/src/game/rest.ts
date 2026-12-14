import type { Mission } from "./missions";
import { shuffle } from "./opening";

export type Step = {
  word: string;
  phrase: string;
  meaning: string;
  feedback: string;
};

export const stars: Step[] = [
  { word: "heavens", phrase: "The heavens", meaning: "céus", feedback: "Heavens · os céus, no plural." },
  { word: "earth", phrase: "the earth", meaning: "terra", feedback: "The earth · a terra." },
  {
    word: "vast",
    phrase: "their vast array",
    meaning: "vasto",
    feedback: "Vast descreve o tamanho do conjunto.",
  },
  {
    word: "array",
    phrase: "their vast array",
    meaning: "conjunto",
    feedback: "Vast array · vasto conjunto.",
  },
  {
    word: "finished",
    phrase: "were finished",
    meaning: "concluídos",
    feedback: "Were finished · foram concluídos.",
  },
];

export const lake: (Step & { others: string[] })[] = [
  {
    word: "seventh",
    phrase: "On the seventh day",
    meaning: "sétimo",
    others: ["sixth", "third"],
    feedback: "On the seventh day · no sétimo dia.",
  },
  {
    word: "finished",
    phrase: "God finished his work",
    meaning: "concluiu",
    others: ["rested", "created"],
    feedback: "God finished · Deus concluiu.",
  },
  {
    word: "work",
    phrase: "his work",
    meaning: "obra",
    others: ["day", "word"],
    feedback: "His work · sua obra.",
  },
  {
    word: "rested",
    phrase: "he rested",
    meaning: "descansou",
    others: ["finished", "made"],
    feedback: "He rested · ele descansou.",
  },
];

export const blessing: Step[] = [
  { word: "blessed", phrase: "God blessed", meaning: "abençoou", feedback: "God blessed · Deus abençoou." },
  {
    word: "seventh",
    phrase: "the seventh day",
    meaning: "sétimo",
    feedback: "Seventh indica a posição do dia.",
  },
  { word: "day", phrase: "the seventh day", meaning: "dia", feedback: "The seventh day · o sétimo dia." },
  {
    word: "made",
    phrase: "and made it holy",
    meaning: "tornou",
    feedback: "Aqui, “made” liga o dia à palavra “holy”.",
  },
  {
    word: "holy",
    phrase: "and made it holy",
    meaning: "santo",
    feedback: "Made it holy · tornou o dia santo.",
  },
  {
    word: "rested",
    phrase: "he rested in it",
    meaning: "descansou",
    feedback: "He rested in it · nele descansou.",
  },
  {
    word: "creation",
    phrase: "his work of creation",
    meaning: "criação",
    feedback: "His work of creation · sua obra de criação.",
  },
];

const games = {
  1: { kind: "stars", name: "Ligue as estrelas", steps: stars },
  2: { kind: "lake", name: "Guie o barco", steps: lake },
  3: { kind: "seal", name: "Acenda os sete raios", steps: blessing },
} as const;
export type Rest = (typeof games)[keyof typeof games];

export function restFor({ book, chapter, verse }: Mission): Rest | undefined {
  if (book === "genesis" && chapter === 2 && (verse === 1 || verse === 2 || verse === 3)) return games[verse];
}

// The stars and the seven rays keep their places throughout the round.
export function boardFor(game: Rest) {
  if (game.kind === "lake") return game.steps.map(({ word, others }) => shuffle([word, ...others]));
  const words = game.steps.map((s) => s.word);
  const deck = shuffle(words);
  if (deck.every((w, i) => w === words[i])) deck.reverse();
  return game.steps.map(() => deck);
}
