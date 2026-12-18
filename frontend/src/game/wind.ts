import type { Mission } from "./missions";
import { shuffle } from "./opening";

type Clue = {
  word: string;
  meaning: string;
  phrase: string;
  feedback: string;
};
type Choice = Clue & { other: string };

export const gust: Choice[] = [
  {
    word: "wicked",
    meaning: "ímpios",
    phrase: "The wicked are not so",
    other: "wind",
    feedback: "The wicked · os ímpios. A KJV usa the ungodly.",
  },
  {
    word: "chaff",
    meaning: "palha",
    phrase: "like the chaff",
    other: "chief",
    feedback: "Like the chaff · como a palha que se solta do grão.",
  },
  {
    word: "wind",
    meaning: "vento",
    phrase: "the wind drives away",
    other: "wing",
    feedback: "The wind · o vento. O i é curto, como em sit.",
  },
  {
    word: "drives",
    meaning: "leva",
    phrase: "the wind drives away",
    other: "drive",
    feedback: "The wind drives · o vento leva. Com wind, use drives.",
  },
  {
    word: "away",
    meaning: "para longe",
    phrase: "the wind drives away",
    other: "way",
    feedback: "Drives away · leva para longe. A KJV diz driveth away.",
  },
];

export const balance: Clue[] = [
  {
    word: "stand",
    meaning: "ficar de pé",
    phrase: "shall not stand",
    feedback: "Shall not stand · não ficarão de pé.",
  },
  { word: "judgment", meaning: "juízo", phrase: "in the judgment", feedback: "In the judgment · no juízo." },
  {
    word: "sinners",
    meaning: "pecadores",
    phrase: "nor sinners",
    feedback: "Nor sinners · nem os pecadores. O s marca o plural.",
  },
  {
    word: "congregation",
    meaning: "assembleia",
    phrase: "in the congregation",
    feedback: "Congregation · assembleia. A ênfase cai em GA.",
  },
  {
    word: "righteous",
    meaning: "justos",
    phrase: "of the righteous",
    feedback: "The righteous · os justos. A palavra não precisa de s extra.",
  },
];
export const ways: Choice[] = [
  {
    word: "knows",
    meaning: "conhece",
    phrase: "the LORD knows",
    other: "know",
    feedback: "The LORD knows · o Senhor conhece. A KJV usa knoweth.",
  },
  {
    word: "way",
    meaning: "caminho",
    phrase: "the way of the righteous",
    other: "away",
    feedback: "Way · caminho. Away é para longe.",
  },
  {
    word: "wicked",
    meaning: "ímpios",
    phrase: "the way of the wicked",
    other: "righteous",
    feedback: "The way of the wicked · o caminho dos ímpios.",
  },
  {
    word: "perish",
    meaning: "perecer",
    phrase: "shall perish",
    other: "prosper",
    feedback: "Shall perish · perecerá. Agora relembre o salmo inteiro!",
  },
];

// One distinctive word per WEB verse. Keep the same six positions throughout recall.
export const recap: Clue[] = [
  {
    word: "counsel",
    meaning: "conselho",
    phrase: "walk in the counsel",
    feedback: "1 · Ele não segue o conselho dos ímpios.",
  },
  {
    word: "delight",
    meaning: "prazer",
    phrase: "his delight is",
    feedback: "2 · Ele tem prazer na lei do Senhor.",
  },
  {
    word: "streams",
    meaning: "riachos",
    phrase: "by the streams of water",
    feedback: "3 · A árvore cresce junto aos riachos.",
  },
  { word: "chaff", meaning: "palha", phrase: "like the chaff", feedback: "4 · A palha é levada pelo vento." },
  {
    word: "judgment",
    meaning: "juízo",
    phrase: "stand in the judgment",
    feedback: "5 · Os ímpios não ficarão de pé no juízo.",
  },
  {
    word: "way",
    meaning: "caminho",
    phrase: "the way of the righteous",
    feedback: "6 · O Senhor conhece o caminho dos justos.",
  },
];

const openings = {
  4: { kind: "gust", name: "Sopre a palha", steps: gust },
  5: { kind: "balance", name: "Equilibre a balança", steps: balance },
  6: { kind: "ways", name: "Escolha o caminho", steps: ways },
} as const;
export const finale = { kind: "recap", name: "Reconstrua o salmo", steps: recap } as const;
export type Wind = (typeof openings)[keyof typeof openings];
export type Challenge = Wind | typeof finale;

export function windFor({ book, chapter, verse }: Mission): Wind | undefined {
  if (book === "psalms" && chapter === 1 && (verse === 4 || verse === 5 || verse === 6))
    return openings[verse];
}

export function deal(game: Challenge) {
  if (game.kind === "balance") {
    const options = shuffle([...game.steps.map((s) => s.meaning), "conselho"]);
    return game.steps.map((s) => ({ ...s, answer: s.meaning, options }));
  }
  if (game.kind === "recap") {
    const options = shuffle(game.steps.map((s) => s.word));
    if (options.every((word, i) => word === game.steps[i].word)) options.reverse();
    return game.steps.map((s) => ({ ...s, answer: s.word, options }));
  }
  return game.steps.map((s) => ({ ...s, answer: s.word, options: shuffle([s.word, s.other]) }));
}

export function gustLane(dx: number) {
  return dx <= -0.14 ? 0 : dx >= 0.14 ? 1 : -1;
}
