import type { Mission } from "./missions";
import { shuffle } from "./opening";

type Clue = {
  word: string;
  meaning: string;
  phrase: string;
  feedback: string;
  decoys?: string[];
};

const bow: Clue[] = [
  {
    word: "night",
    meaning: "noite",
    phrase: "the terror by night",
    decoys: ["day"],
    feedback: "By night · de noite. By indica o período.",
  },
  {
    word: "terror",
    meaning: "terror",
    phrase: "the terror by night",
    decoys: ["arrow"],
    feedback: "The terror by night · o terror da noite.",
  },
  {
    word: "arrow",
    meaning: "flecha",
    phrase: "the arrow that flies",
    decoys: ["arrows"],
    feedback: "The arrow · a flecha. Arrows seria o plural.",
  },
  {
    word: "flies",
    meaning: "voa",
    phrase: "the arrow that flies",
    decoys: ["fly"],
    feedback: "Uma flecha só! Fly muda para flies com the arrow.",
  },
  {
    word: "day",
    meaning: "dia",
    phrase: "flies by day",
    decoys: ["night"],
    feedback: "Flies by day · voa de dia. Na KJV, flieth by day.",
  },
];

const dial: Clue[] = [
  {
    word: "walks",
    meaning: "anda",
    phrase: "the pestilence that walks",
    decoys: ["voa", "cai", "olha"],
    feedback: "Walks · anda. O salmo descreve a peste como alguém que anda.",
  },
  {
    word: "darkness",
    meaning: "escuridão",
    phrase: "walks in darkness",
    decoys: ["meio-dia", "manhã", "tarde"],
    feedback: "In darkness · na escuridão. Dark é escuro.",
  },
  {
    word: "wastes",
    meaning: "devasta",
    phrase: "the destruction that wastes",
    decoys: ["protege", "descansa", "cobre"],
    feedback: "Aqui wastes é devasta. A KJV usa wasteth.",
  },
  {
    word: "noonday",
    meaning: "meio-dia",
    phrase: "at noonday",
    decoys: ["meia-noite", "amanhecer", "entardecer"],
    feedback: "At noonday · ao meio-dia. Hoje também se diz at noon.",
  },
];

const stars: Clue[] = [
  {
    word: "thousand",
    meaning: "mil",
    phrase: "A thousand may fall",
    feedback: "A thousand · mil. May indica possibilidade.",
  },
  { word: "side", meaning: "lado", phrase: "at your side", feedback: "At your side · ao seu lado." },
  {
    word: "ten",
    meaning: "dez",
    phrase: "and ten thousand",
    feedback: "Ten thousand · dez mil. Thousand fica sem s.",
  },
  {
    word: "right",
    meaning: "direita",
    phrase: "at your right hand",
    feedback: "At your right hand · à sua direita.",
  },
  {
    word: "near",
    meaning: "perto",
    phrase: "come near you",
    feedback: "Near · perto. A KJV usa nigh no mesmo sentido.",
  },
];

const lens: Clue[] = [
  {
    word: "look",
    meaning: "olhar",
    phrase: "You will only look",
    decoys: ["looks", "looked"],
    feedback: "Will look · olhará. Use o verbo sem s depois de will.",
  },
  {
    word: "eyes",
    meaning: "olhos",
    phrase: "with your eyes",
    decoys: ["ears", "arms"],
    feedback: "With your eyes · com seus olhos. Um olho é eye.",
  },
  {
    word: "recompense",
    meaning: "retribuição",
    phrase: "see the recompense",
    decoys: ["refuge", "repentance"],
    feedback: "Recompense · retribuição. Aqui a KJV usa reward.",
  },
  {
    word: "wicked",
    meaning: "ímpios",
    phrase: "of the wicked",
    decoys: ["weak", "wind"],
    feedback: "The wicked · os ímpios. Wicked tem duas sílabas.",
  },
];

const memory: Clue[] = [
  {
    word: "arrow",
    meaning: "flecha",
    phrase: "the arrow that flies",
    feedback: "5 · A flecha que voa de dia.",
  },
  {
    word: "noonday",
    meaning: "meio-dia",
    phrase: "at noonday",
    feedback: "6 · A destruição que devasta ao meio-dia.",
  },
  { word: "right", meaning: "direita", phrase: "at your right hand", feedback: "7 · Dez mil à sua direita." },
  { word: "eyes", meaning: "olhos", phrase: "with your eyes", feedback: "8 · Com seus olhos você verá." },
];

const games = [
  { kind: "bow", name: "Mire a flecha", steps: bow },
  { kind: "dial", name: "Gire o relógio", steps: dial },
  { kind: "stars", name: "Ligue as estrelas", steps: stars },
  { kind: "lens", name: "Ajuste a luneta", steps: lens },
] as const;
export type Watch = (typeof games)[number];
export const recall = { kind: "memory", name: "Memória da torre", steps: memory } as const;
export function watchFor({ book, chapter, verse }: Mission): Watch | undefined {
  if (book === "psalms" && chapter === 91) return games[verse - 5];
}

export function deal({ kind, steps }: Watch | typeof recall) {
  const cards = kind === "memory" ? shuffle(steps.map((s) => s.word)) : null;
  if (cards?.every((w, i) => w === steps[i].word)) cards.reverse();
  // Close a ring around Lumi, starting at a different star and in either direction.
  const sky = steps.map((s) => s.word);
  if (kind === "stars") {
    sky.push(...sky.splice(0, Math.floor(Math.random() * sky.length)));
    if (Math.random() < 0.5) sky.reverse();
  }
  return steps.map((s) => {
    const answer = kind === "dial" ? s.meaning : s.word;
    return {
      ...s,
      answer,
      options: cards ?? (kind === "stars" ? sky : shuffle([answer, ...(s.decoys ?? [])])),
    };
  });
}
