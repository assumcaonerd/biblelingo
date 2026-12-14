import type { Mission } from "./missions";
import { shuffle } from "./opening";

const games = {
  20: { kind: "flight", name: "Guie a arara", hint: "Arraste a arara até a tradução ou toque no aro." },
  21: {
    kind: "sonar",
    name: "Sonar de pérolas",
    hint: "Toque na concha da tradução. Use o sonar para espiar.",
  },
  22: { kind: "school", name: "Povoe o recife", hint: "Toque na ação que combina com o comando em inglês." },
  23: {
    kind: "islands",
    name: "Rota dos cinco dias",
    hint: "Toque na ilha que corresponde à posição em inglês.",
  },
} as const;
export type Reef = (typeof games)[keyof typeof games];

export function reefFor({ book, chapter, verse }: Mission): Reef | undefined {
  if (book === "genesis" && chapter === 1 && (verse === 20 || verse === 21 || verse === 22 || verse === 23))
    return games[verse];
}

type Clue = {
  word: string;
  cue: string;
  answer: string;
  feedback: string;
};

export const rings = [
  {
    word: "fly",
    cue: "let birds fly",
    answer: "voar",
    decoys: ["nadar", "cair"],
    feedback: "Fly · a arara aprendeu a voar!",
  },
  {
    word: "birds",
    cue: "let birds fly",
    answer: "aves",
    decoys: ["peixes", "árvores"],
    feedback: "Birds · as aves ganharam o céu!",
  },
  {
    word: "above",
    cue: "above the earth",
    answer: "acima de",
    decoys: ["abaixo de", "dentro de"],
    feedback: "Above · lá no alto, acima da terra!",
  },
  {
    word: "sky",
    cue: "of the sky",
    answer: "céu",
    decoys: ["terra", "mar"],
    feedback: "Sky · voo completo pelo céu!",
  },
];
export const pearls = [
  {
    word: "creatures",
    cue: "sea creatures",
    answer: "criaturas",
    feedback: "Sea creatures · criaturas marinhas.",
  },
  { word: "winged", cue: "winged bird", answer: "com asas", feedback: "Winged bird · ave com asas." },
  { word: "moves", cue: "that moves", answer: "se move", feedback: "That moves · que se move." },
  { word: "waters", cue: "the waters", answer: "águas", feedback: "The waters · as águas." },
];

export const actions = ["Gerar filhotes", "Multiplicar", "Encher"];
export const growth = [
  {
    word: "fruitful",
    cue: "Be fruitful",
    answer: actions[0],
    feedback: "Sejam fecundos! Nasceram dois peixinhos.",
  },
  {
    word: "multiply",
    cue: "and multiply",
    answer: actions[1],
    feedback: "Multipliquem-se! De dois para quatro.",
  },
  {
    word: "fill",
    cue: "fill the waters",
    answer: actions[2],
    feedback: "Encham as águas! O recife ganhou vida.",
  },
  {
    word: "multiply",
    cue: "let birds multiply",
    answer: actions[1],
    feedback: "Agora as aves se multiplicam!",
  },
];

export const route = ["first", "second", "third", "fourth", "fifth"].map((word, index) => {
  const day = ["Primeiro", "Segundo", "Terceiro", "Quarto", "Quinto"][index];
  return {
    word,
    cue: (index === 0 ? "the " : "a ") + word + " day",
    answer: "Ilha " + (index + 1),
    feedback: day + " dia · " + ["luz", "céu", "plantas", "luminares", "peixes e aves"][index] + "!",
  };
});

export function reefRounds(kind: Reef["kind"]): (Clue & { options: string[] })[] {
  switch (kind) {
    case "flight":
      return rings.map((r) => ({ ...r, options: shuffle([r.answer, ...r.decoys]) }));
    case "school":
      return growth.map((r) => ({ ...r, options: actions }));
    case "sonar": {
      const options = shuffle(pearls.map((p) => p.answer));
      return shuffle(pearls).map((r) => ({ ...r, options }));
    }
    case "islands": {
      const options = route.map((r) => r.answer);
      return [...shuffle(route.slice(0, 4)), route[4]].map((r) => ({ ...r, options }));
    }
  }
}
