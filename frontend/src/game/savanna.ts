import type { Mission } from "./missions";
import { shuffle } from "./opening";

const games = {
  24: { kind: "photos", name: "Safári de fotos" },
  25: { kind: "bridge", name: "Ponte dos filhotes" },
} as const;
export type Savanna = (typeof games)[keyof typeof games];
export function savannaFor({ book, chapter, verse }: Mission): Savanna | undefined {
  if (book === "genesis" && chapter === 1 && (verse === 24 || verse === 25)) return games[verse];
}

export const animals = {
  Bezerro: "livestock",
  Ovelha: "livestock",
  Lagartixa: "creeping",
  Caracol: "creeping",
  Zebra: "animals",
  Elefante: "animals",
} as const;
export type Animal = keyof typeof animals;
export type Group = (typeof animals)[Animal];

export const clues = {
  livestock: { cue: "livestock", pt: "gado", hint: "Procure os animais de criação." },
  creeping: {
    cue: "creeping things",
    pt: "seres que rastejam",
    hint: "Procure os bichos que se arrastam pelo chão.",
  },
  animals: {
    cue: "animals of the earth",
    pt: "animais da terra",
    hint: "Nesta lista, procure os animais selvagens.",
  },
};

export function safari() {
  const field = shuffle(Object.keys(animals) as Animal[]);
  const first: Group[] = ["livestock", ...shuffle<Group>(["creeping", "animals"])];
  const second = shuffle(first);
  // Two passes over all three groups, with a different sound on every new shot.
  if (second[0] === first[2]) second.push(second.shift()!);
  return { field, order: [...first, ...second] };
}

export const families = [
  {
    animal: "Zebra",
    word: "animals",
    cue: "the animals of the earth",
    owner: "their",
    tip: "O grupo de animais pede “their”.",
  },
  {
    animal: "Lagartixa",
    word: "creeps",
    cue: "everything that creeps on the ground",
    owner: "its",
    tip: "“Everything” pede o singular “its”.",
  },
  {
    animal: "Bezerro",
    word: "livestock",
    cue: "the livestock",
    owner: "their",
    tip: "Aqui, “livestock” indica o rebanho. A WEB usa “their”.",
  },
] as const;

export function crossings() {
  return families.map((family) => ({
    ...family,
    columns: [shuffle(["after", "before"]), shuffle(["their", "its"]), shuffle(["kind", "kinds"])],
    answer: ["after", family.owner, "kind"],
    hints: ["“After” aqui significa “conforme”.", family.tip, "O texto usa “kind”, espécie, no singular."],
  }));
}
