import type { Mission } from "./missions";
import { shuffle } from "./opening";

type Clue = {
  word: string;
  phrase: string;
  meaning: string;
  feedback: string;
};

export const mosaic: Clue[] = [
  {
    word: "history",
    phrase: "This is the history",
    meaning: "relato",
    feedback: "History · relato. A NLT usa “account”.",
  },
  { word: "heavens", phrase: "of the heavens", meaning: "céus", feedback: "Heavens · céus, no plural." },
  { word: "earth", phrase: "of the earth", meaning: "terra", feedback: "The earth · a terra." },
  {
    word: "created",
    phrase: "when they were created",
    meaning: "criados",
    feedback: "They were created · eles foram criados.",
  },
];

// These are quiz statements about the scene. Only the speaker plays a word from the verse.
export const field: (Clue & { trueInStory: boolean })[] = [
  {
    word: "plant",
    phrase: "A plant of the field was already growing.",
    meaning: "Uma planta do campo já estava crescendo.",
    trueInStory: false,
    feedback: "Ainda não havia planta do campo.",
  },
  {
    word: "rain",
    phrase: "God had not sent rain yet.",
    meaning: "Deus ainda não tinha enviado chuva.",
    trueInStory: true,
    feedback: "Not yet · ainda não. A chuva ainda não tinha vindo.",
  },
  {
    word: "till",
    phrase: "A man was there to till the soil.",
    meaning: "Havia um homem ali para cultivar o solo.",
    trueInStory: false,
    feedback: "Não havia quem cultivasse o solo. Till é cultivar.",
  },
  {
    word: "field",
    phrase: "No herb of the field had sprung up.",
    meaning: "Nenhuma erva do campo tinha brotado.",
    trueInStory: true,
    feedback: "Field · campo. As ervas ainda não tinham brotado.",
  },
];

type Missing = Clue & { others: string[] };
export const trail: Missing[] = [
  {
    word: "mist",
    phrase: "a mist went up",
    meaning: "névoa",
    others: ["storm"],
    feedback: "Mist é névoa. Na NLT, springs são nascentes.",
  },
  {
    word: "up",
    phrase: "went up from the earth",
    meaning: "para cima",
    others: ["down"],
    feedback: "Went up · subiu da terra.",
  },
  {
    word: "watered",
    phrase: "watered the whole surface",
    meaning: "regou",
    others: ["dried"],
    feedback: "Watered · regou. A névoa umedeceu o solo.",
  },
  {
    word: "ground",
    phrase: "surface of the ground",
    meaning: "solo",
    others: ["sky"],
    feedback: "Surface of the ground · superfície do solo.",
  },
];
export const breath: Missing[] = [
  {
    word: "formed",
    phrase: "God formed man",
    meaning: "formou",
    others: ["filled", "found"],
    feedback: "Formed · deu forma, formou.",
  },
  {
    word: "dust",
    phrase: "the dust of the ground",
    meaning: "pó",
    others: ["mist", "rain"],
    feedback: "Dust · pó. O homem foi formado do pó do solo.",
  },
  {
    word: "breathed",
    phrase: "breathed into his nostrils",
    meaning: "soprou",
    others: ["breath", "breathe"],
    feedback: "Breathed é o verbo no passado. Deus soprou.",
  },
  {
    word: "breath",
    phrase: "the breath of life",
    meaning: "fôlego",
    others: ["breathe", "breathed"],
    feedback: "Breath é um substantivo. Breath of life · fôlego de vida.",
  },
  {
    word: "soul",
    phrase: "a living soul",
    meaning: "alma",
    others: ["soil", "sun"],
    feedback: "A living soul · um ser vivente.",
  },
];

export const decides = ["Não", "Sim"];
const games = {
  4: { kind: "mosaic", name: "Revele as origens", steps: mosaic },
  5: { kind: "field", name: "É o que diz o texto?", steps: field },
  6: { kind: "trail", name: "Eleve a névoa", steps: trail },
  7: { kind: "breath", name: "Guie o sopro", steps: breath },
} as const;
export type Mist = (typeof games)[keyof typeof games];

export function mistFor({ book, chapter, verse }: Mission): Mist | undefined {
  if (book === "genesis" && chapter === 2 && (verse === 4 || verse === 5 || verse === 6 || verse === 7))
    return games[verse];
}

export function deal(game: Mist) {
  const steps: (Clue | Missing | (typeof field)[number])[] =
    game.kind === "field" ? shuffle(game.steps) : game.steps;
  const tiles = shuffle(mosaic.map((s) => s.meaning));
  return steps.map((step) => ({
    ...step,
    options:
      "others" in step ? shuffle([step.word, ...step.others]) : "trueInStory" in step ? decides : tiles,
    answer:
      "trueInStory" in step ? decides[Number(step.trueInStory)] : "others" in step ? step.word : step.meaning,
  }));
}
export type Rounds = ReturnType<typeof deal>;

// Use fractions of the whole board. Allow an upward flick and a generous margin around the targets.
export function windTarget(x: number, y: number) {
  if (x < -0.04 || x > 1.04 || y < -0.04 || y > 0.54) return -1;
  return Math.max(0, Math.min(2, Math.floor(x * 3)));
}
