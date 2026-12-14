import { missions, type Mission } from "./missions";

type GardenMode = "sow" | "harvest" | "days";
export type GardenStep = {
  word: string;
  label: string;
  clue: string;
  feedback: string;
  frame?: string;
  reviewAs?: string;
  scene?: number;
};

export type Garden = {
  mode: GardenMode;
  name: string;
  title: string;
  destination: string;
  steps: GardenStep[];
};

const garden: Record<number, Garden> = {
  11: {
    mode: "sow",
    name: "Plantio",
    title: "Faça o jardim brotar",
    destination: "a terra",
    steps: [
      {
        word: "seeds",
        label: "Sementes",
        clue: "Antes do broto vêm as sementes.",
        feedback: "Seeds · Sementes plantadas!",
      },
      {
        word: "grass",
        label: "Relva",
        clue: "A relva cobre o chão de verde.",
        feedback: "Grass · A relva cresceu!",
      },
      {
        word: "trees",
        label: "Árvores",
        clue: "As árvores dão sombra e frutos.",
        feedback: "Trees · O pomar floresceu!",
      },
    ],
  },
  12: {
    mode: "harvest",
    name: "Colheita",
    title: "Colha o verbo certo",
    destination: "a cesta",
    steps: [
      {
        word: "yield",
        label: "yield",
        frame: "Let the earth ___ grass",
        clue: "Após “Let the earth”, use a forma básica do verbo.",
        feedback: "Yield · Que a terra produza relva.",
      },
      {
        word: "yielded",
        label: "yielded",
        frame: "The earth ___ grass",
        clue: "A terra já produziu. O passado termina em -ed.",
        feedback: "Yielded · A terra produziu relva.",
      },
      {
        word: "yielding",
        reviewAs: "yield",
        label: "yielding",
        frame: "herbs ___ seed",
        clue: "Para dizer “que produzem”, use a forma em -ing.",
        feedback: "Yielding · Ervas que produzem semente.",
      },
    ],
  },
  13: {
    mode: "days",
    name: "Dias da criação",
    title: "Recrie os três dias",
    destination: "o céu",
    steps: [
      {
        word: "first",
        label: "Luz",
        scene: 3,
        clue: "Primeiro veio a luz.",
        feedback: "First · A luz no primeiro dia.",
      },
      {
        word: "second",
        label: "Céu",
        scene: 8,
        clue: "No segundo dia, a expansão foi chamada de céu.",
        feedback: "Second · O céu no segundo dia.",
      },
      {
        word: "third",
        label: "Plantas",
        scene: 13,
        clue: "No terceiro dia, a vegetação brotou.",
        feedback: "Third · As plantas no terceiro dia.",
      },
    ],
  },
};

export const gardenFor = (m: Mission): Garden | undefined =>
  m.book === "genesis" && m.chapter === 1 ? garden[m.verse] : undefined;
export function genesisScene(verse: number) {
  return missions.findIndex((m) => m.book === "genesis" && m.chapter === 1 && m.verse === verse);
}
