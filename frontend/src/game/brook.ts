import type { Mission } from "./missions";
import { shuffle } from "./opening";

type Clue = {
  word: string;
  phrase: string;
  meaning: string;
  feedback: string;
};

// Each pair follows a verb and its corresponding image in Psalm 1:1.
export const paths: Clue[] = [
  {
    word: "walk",
    phrase: "doesn’t walk",
    meaning: "andar",
    feedback: "Doesn’t walk · não anda. O l de walk é mudo.",
  },
  {
    word: "counsel",
    phrase: "in the counsel of the wicked",
    meaning: "conselho",
    feedback: "Walk in the counsel · seguir o conselho.",
  },
  {
    word: "stand",
    phrase: "nor stand",
    meaning: "ficar de pé",
    feedback: "Nor stand · nem fica de pé. Nor continua a negação.",
  },
  {
    word: "path",
    phrase: "on the path of sinners",
    meaning: "caminho",
    feedback: "On the path · no caminho. Use on com path.",
  },
  {
    word: "sit",
    phrase: "nor sit",
    meaning: "sentar-se",
    feedback: "Nor sit · nem se senta. Ouça o i curto de sit.",
  },
  {
    word: "seat",
    phrase: "in the seat of scoffers",
    meaning: "assento",
    feedback: "Sit in the seat · sentar-se no assento. Em seat, alongue a vogal.",
  },
];

export const memory: Clue[] = [
  {
    word: "delight",
    phrase: "his delight is",
    meaning: "prazer",
    feedback: "His delight · seu prazer. Delight rima com night.",
  },
  { word: "law", phrase: "in the LORD’s law", meaning: "lei", feedback: "The LORD’s law · a lei do Senhor." },
  {
    word: "meditates",
    phrase: "he meditates",
    meaning: "medita",
    feedback: "He meditates · ele medita. Com he, acrescente s.",
  },
  {
    word: "day",
    phrase: "meditates day and night",
    meaning: "dia",
    feedback: "Day and night · dia e noite.",
  },
  {
    word: "night",
    phrase: "day and night",
    meaning: "noite",
    feedback: "He meditates day and night · ele medita dia e noite.",
  },
];

export const roots: (Clue & { others: [string, string] })[] = [
  {
    word: "planted",
    phrase: "a tree planted",
    meaning: "plantada",
    others: ["plant", "plants"],
    feedback: "A tree planted · uma árvore plantada. Ouça a última sílaba de planted.",
  },
  {
    word: "streams",
    phrase: "by the streams of water",
    meaning: "riachos",
    others: ["stream", "seeds"],
    feedback: "By the streams · junto aos riachos. O s indica mais de um.",
  },
  {
    word: "fruit",
    phrase: "produces its fruit",
    meaning: "fruto",
    others: ["root", "field"],
    feedback: "Its fruit · seu fruto. Its retoma a árvore.",
  },
  {
    word: "leaf",
    phrase: "whose leaf",
    meaning: "folha",
    others: ["leaves", "life"],
    feedback: "Leaf é uma folha. No plural, diga leaves.",
  },
  {
    word: "wither",
    phrase: "does not wither",
    meaning: "murchar",
    others: ["water", "withers"],
    feedback: "Does not wither · não murcha. Depois de does, use wither.",
  },
  {
    word: "prosper",
    phrase: "shall prosper",
    meaning: "prosperar",
    others: ["prospers", "provide"],
    feedback: "Shall prosper · prosperará. A árvore deu fruto no tempo certo!",
  },
];

const games = {
  1: { kind: "paths", name: "Guie Lumi pela trilha", steps: paths },
  2: { kind: "memory", name: "Decifre o pergaminho", steps: memory },
  3: { kind: "roots", name: "Regue as raízes", steps: roots },
} as const;
export type Brook = (typeof games)[keyof typeof games];

export function brookFor({ book, chapter, verse }: Mission): Brook | undefined {
  if (book === "psalms" && chapter === 1 && (verse === 1 || verse === 2 || verse === 3)) return games[verse];
}

export function deal(game: Brook) {
  if (game.kind === "memory") {
    const options = shuffle([...game.steps.map((s) => s.word), "light"]);
    return game.steps.map((step) => ({ ...step, answer: step.word, options }));
  }
  return game.steps.map((step, index) => {
    if ("others" in step)
      return { ...step, answer: step.word, options: shuffle([step.word, ...step.others]) };
    // At the fork, contrast actions with actions, places or things with one another.
    const other = paths[(index + (Math.random() < 0.5 ? 2 : 4)) % paths.length];
    return { ...step, answer: step.meaning, options: shuffle([step.meaning, other.meaning]) };
  });
}

// The drop starts at 86% height. The whole lane above it accepts a swipe,
// including a small overshoot beyond the visible frame.
export function streamTarget(x: number, y: number) {
  if (x < -0.05 || x > 1.05 || y < -0.05 || y > 0.765) return -1;
  return Math.min(2, Math.max(0, Math.floor(x * 3)));
}
