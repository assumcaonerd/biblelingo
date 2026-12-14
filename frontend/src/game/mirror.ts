import type { Mission } from "./missions";
import { shuffle } from "./opening";

const games = {
  26: { kind: "prism", name: "Prisma de luz", title: "Acenda os reflexos" },
  27: { kind: "glass", name: "Vitral da criação", title: "Restaure o vitral" },
  28: { kind: "valley", name: "A bênção", title: "Dê vida ao vale" },
} as const;
export type Mirror = (typeof games)[keyof typeof games];

export function mirrorFor({ book, chapter, verse }: Mission): Mirror | undefined {
  if (book === "genesis" && chapter === 1 && (verse === 26 || verse === 27 || verse === 28))
    return games[verse];
}

type Clue = { word: string; phrase: string; answer: string; feedback: string };
export const reflections: Clue[] = [
  { word: "image", phrase: "in our image", answer: "imagem", feedback: "In our image · à nossa imagem." },
  { word: "our", phrase: "in our image", answer: "nossa", feedback: "Our image · nossa imagem." },
  {
    word: "likeness",
    phrase: "after our likeness",
    answer: "semelhança",
    feedback: "After our likeness · conforme a nossa semelhança.",
  },
  {
    word: "dominion",
    phrase: "have dominion over",
    answer: "domínio",
    feedback: "Have dominion over · ter domínio sobre.",
  },
];

export const panes = [
  {
    word: "his",
    phrase: "in his own image",
    hint: "De quem é a imagem? Complete com o possessivo de “he”.",
    decoys: ["he", "him"],
    feedback: "His · sua. A imagem é de Deus.",
  },
  {
    word: "own",
    phrase: "in his own image",
    hint: "Dê ênfase ao sentido de “sua própria imagem”.",
    decoys: ["owns", "our"],
    feedback: "His own image · sua própria imagem.",
  },
  {
    word: "him",
    phrase: "he created him",
    hint: "“Ele o criou.” Escolha o pronome para um só ser.",
    decoys: ["them", "his"],
    feedback: "Him · o. O texto retoma o ser humano no singular.",
  },
  {
    word: "them",
    phrase: "male and female he created them",
    hint: "“Ele os criou.” Agora o pronome retoma o homem e a mulher.",
    decoys: ["him", "they"],
    feedback: "Them · os. Aqui o pronome se refere aos dois.",
  },
];

export const commands: Clue[] = [
  { word: "fruitful", phrase: "Be fruitful", answer: "Dar fruto", feedback: "Be fruitful · sejam fecundos." },
  { word: "multiply", phrase: "multiply", answer: "Multiplicar", feedback: "Multiply · multipliquem-se." },
  { word: "fill", phrase: "fill the earth", answer: "Encher", feedback: "Fill the earth · encham a terra." },
  {
    word: "subdue",
    phrase: "subdue it",
    answer: "Sujeitar",
    feedback: "Subdue it · sujeitem-na. “It” retoma a terra.",
  },
];

export function mirrorRounds(kind: Mirror["kind"]) {
  if (kind === "glass")
    return panes.map((p) => ({ ...p, answer: p.word, options: shuffle([p.word, ...p.decoys]) }));
  const pool = kind === "prism" ? reflections : commands;
  const options = shuffle(pool.map((c) => c.answer));
  const hint =
    kind === "prism"
      ? "Arraste a luz até a tradução ou toque nela."
      : "Escolha a ação em português e guarde a ordem.";
  return pool.map((c) => ({ ...c, options, hint }));
}

export function recallTiles() {
  const words = commands.map((c) => c.word);
  const mixed = shuffle(words);
  if (mixed.every((word, i) => word === words[i])) mixed.reverse();
  return mixed;
}

// Normalised offsets keep the four light targets equally reachable on a wide or tall board.
export function rayTarget(x: number, y: number) {
  if (Math.hypot(x, y) < 0.16) return -1;
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 1 : 3;
  return y > 0 ? 2 : 0;
}
