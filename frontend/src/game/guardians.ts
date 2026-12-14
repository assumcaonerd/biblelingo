import { guardianPhrases, guardianWords } from "./guardianWords";
import { missions } from "./missions";
import { isDue, type Sky } from "./sky";

export const regions = [
  {
    name: "Picos do Sol",
    boss: "Auron",
    title: "Leão do Sol",
    from: 0,
    to: 6,
    color: "#ffbf49",
    gem: "#ff9d30",
  },
  {
    name: "Bosque das Águas",
    boss: "Íris",
    title: "Coruja da Mata",
    from: 0,
    to: 11,
    color: "#66ffd6",
    gem: "#07c895",
  },
  {
    name: "Ilhas da Lua",
    boss: "Nilo",
    title: "Baleia da Lua",
    from: 6,
    to: 16,
    color: "#a5dcff",
    gem: "#658dff",
  },
];
export const forms = ["Lumi", "Lumi Solar", "Lumi Esmeralda", "Lumi Celeste"];
export const lumiArt = (tier: number) => (tier ? "/game/form-" + tier + ".webp" : "/game/lumi.webp");
export const guardianArt = (land: number) => "/game/guardian-" + land + ".webp";
export const vista = (land: number) => "/game/realm-" + land + ".webp";
export const seals = ["Cristais", "Eco", "Chefe"];
export const instructions = [
  "Toque na tradução certa para carregar os cristais.",
  "Memorize a sequência e repita em inglês.",
  "Reconstrua três trechos em inglês para vencer o guardião.",
];

type Word = (typeof guardianWords)[number][number];
export type Trial = {
  kind: "crystal" | "echo" | "verse";
  pt: string;
  answer: string[];
  choices: string[];
  level: number;
  cues: Word[];
};
function mix<T>(items: T[]) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
function scramble(answer: string[], extra: string[] = []) {
  const choices = mix([...answer, ...extra]);
  if (answer.every((s, i) => s === choices[i])) choices.push(choices.shift()!);
  return choices;
}
// Rehearse the six new words in two directions before assembling the guardian's verses.
export function challenges(stage: number, sky?: Sky): Trial[] {
  const land = Math.floor(stage / 3);
  const biome = regions[land];
  const words = guardianWords[land];
  const familiar = missions
    .slice(biome.from, biome.to)
    .flatMap((m, i) => m.pairs.map((w) => ({ ...w, level: i + biome.from })));
  const now = Date.now();
  const due = (w: Word) => isDue(sky?.words[w.en.toLowerCase()], now);
  const priority = mix(familiar).filter(due);
  const pool = [...words, ...familiar];
  if (stage % 3 === 0) {
    const ordered = mix(words).sort((a, b) => Number(due(b)) - Number(due(a)));
    if (!stage && !sky) ordered.sort((a, b) => Number(b.en === "staff") - Number(a.en === "staff"));
    const targets = ordered.slice(0, 4);
    if (priority[0]) targets.splice(1, 0, priority[0]);
    return targets.map((w) => ({
      kind: "crystal",
      pt: w.pt,
      level: w.level,
      answer: [w.en],
      cues: [w],
      choices: mix([
        w.en,
        ...mix(pool.filter((item) => item.en !== w.en))
          .slice(0, 2)
          .map((item) => item.en),
      ]),
    }));
  }
  if (stage % 3 === 1) {
    const ordered = mix(words);
    return [
      ordered.slice(0, 2),
      ordered.slice(2, 4),
      [...ordered.slice(4), priority[0] ?? mix(familiar)[0]],
    ].map((cues) => {
      const answer = cues.map((w) => w.en);
      const extra = mix(pool)
        .filter((w) => !answer.includes(w.en))
        .slice(0, 4 - answer.length);
      return {
        kind: "echo",
        pt: "",
        answer,
        level: cues[0].level,
        cues,
        choices: scramble(
          answer,
          extra.map((w) => w.en),
        ),
      };
    });
  }
  return guardianPhrases[land].map((phrase) => ({
    kind: "verse",
    pt: phrase.pt,
    answer: phrase.en,
    choices: scramble(phrase.en),
    level: phrase.level,
    cues: [],
  }));
}
