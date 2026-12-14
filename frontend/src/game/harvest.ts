import type { Mission } from "./missions";
import { shuffle } from "./opening";

const games = {
  29: { kind: "orchard", name: "Pomar", title: "Encha a cesta" },
  30: { kind: "trails", name: "Trilhas", title: "Siga as trilhas" },
  31: { kind: "memory", name: "Memória", title: "Os seis dias" },
} as const;

export type Harvest = (typeof games)[keyof typeof games];

export function harvestFor({ book, chapter, verse }: Mission): Harvest | undefined {
  if (book === "genesis" && chapter === 1 && (verse === 29 || verse === 30 || verse === 31))
    return games[verse];
}

export const crops = [
  {
    word: "seed",
    phrase: "every herb yielding seed",
    pt: "semente",
    feedback: "Yielding seed · que produz semente.",
  },
  { word: "tree", phrase: "every tree", pt: "árvore", feedback: "Every tree · toda árvore." },
  { word: "fruit", phrase: "bears fruit", pt: "fruto", feedback: "Bears fruit · dá fruto." },
  {
    word: "food",
    phrase: "It will be your food",
    pt: "alimento",
    feedback: "Food · alimento. Na KJV, aqui se lê “meat”.",
  },
];

export const creatures = [
  {
    word: "animal",
    phrase: "every animal of the earth",
    pt: "bezerro",
    feedback: "Animal of the earth · animal da terra.",
  },
  { word: "bird", phrase: "every bird of the sky", pt: "arara", feedback: "Bird of the sky · ave do céu." },
  {
    word: "creeps",
    phrase: "everything that creeps",
    pt: "lagarto",
    feedback: "Everything that creeps · tudo o que rasteja.",
  },
];

export const trails = [
  ...creatures,
  {
    word: "green",
    phrase: "every green herb",
    pt: "verde",
    feedback: "Every green herb · toda erva verde.",
  },
];

export function orchardChoices() {
  return crops.map((target) => {
    const other = shuffle(crops.filter((c) => c !== target));
    return shuffle([target, ...other.slice(0, 2)]);
  });
}

// The cyclic shift crosses the streams without ever assigning two animals the same leaf.
export function routes() {
  const shift = Math.random() < 0.5 ? 1 : 2;
  return shuffle(creatures).map((animal, i) => ({ ...animal, lane: (i + shift) % creatures.length }));
}

// Each day is represented by one English word and a scene from an earlier verse.
export const days = [
  {
    day: 1,
    ordinal: "First",
    word: "light",
    meaning: "luz",
    verse: 3,
    detail: "Deus separou a luz da escuridão.",
  },
  {
    day: 2,
    ordinal: "Second",
    word: "sky",
    meaning: "céu",
    verse: 8,
    detail: "Deus chamou a expansão de céu.",
  },
  {
    day: 3,
    ordinal: "Third",
    word: "seed",
    meaning: "semente",
    verse: 12,
    detail: "A terra produziu plantas e árvores.",
  },
  {
    day: 4,
    ordinal: "Fourth",
    word: "stars",
    meaning: "estrelas",
    verse: 16,
    detail: "Deus fez os luminares e as estrelas.",
  },
  {
    day: 5,
    ordinal: "Fifth",
    word: "birds",
    meaning: "aves",
    verse: 20,
    detail: "As águas ganharam vida e as aves voaram.",
  },
  {
    day: 6,
    ordinal: "Sixth",
    word: "man",
    meaning: "ser humano",
    verse: 27,
    detail: "Deus criou os animais da terra e o ser humano.",
  },
];

export function memoryDeck() {
  const deck = shuffle(days);
  if (deck.every((card, i) => card === days[i])) deck.push(deck.shift()!);
  return deck;
}
