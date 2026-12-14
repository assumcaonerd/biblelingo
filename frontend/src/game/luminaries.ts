import type { Mission } from "./missions";

export type IconName = "sun" | "moon" | "seasons" | "years" | "stars";
export type Target = {
  label: string;
  icon?: IconName;
  x: number;
  y: number;
};
type Step = {
  word: string;
  cue: string;
  answer: string;
  hint: string;
  feedback: string;
};
export type NightGame = {
  kind: "clock" | "trail" | "eclipse";
  name: string;
  title: string;
  action: string;
  targets: Target[];
  steps: Step[];
};

const clock: NightGame = {
  kind: "clock",
  name: "Relógio do céu",
  title: "Acerte o relógio do céu",
  action: "Toque na figura ou gire o ponteiro.",
  targets: [
    { label: "Dia", icon: "sun", x: 50, y: 14 },
    { label: "Anos", icon: "years", x: 85, y: 50 },
    { label: "Noite", icon: "moon", x: 50, y: 86 },
    { label: "Estações", icon: "seasons", x: 15, y: 50 },
  ],
  steps: [
    {
      word: "day",
      cue: "day",
      answer: "Dia",
      hint: "Procure o sol que ilumina o dia.",
      feedback: "Day · O dia começou!",
    },
    {
      word: "night",
      cue: "night",
      answer: "Noite",
      hint: "Qual figura mostra a noite?",
      feedback: "Night · A noite chegou!",
    },
    {
      word: "seasons",
      cue: "seasons",
      answer: "Estações",
      hint: "Primavera e verão são duas das quatro estações.",
      feedback: "Seasons · As estações do ano.",
    },
    {
      word: "years",
      cue: "years",
      answer: "Anos",
      hint: "Cada volta completa no calendário marca um ano.",
      feedback: "Years · Os anos passam!",
    },
  ],
};
const trail: NightGame = {
  kind: "trail",
  name: "Constelação",
  title: "Ligue as estrelas",
  action: "Toque ou deslize na ordem da frase.",
  targets: [
    { label: "to", x: 18, y: 27 },
    { label: "give", x: 50, y: 12 },
    { label: "light", x: 82, y: 27 },
    { label: "on", x: 82, y: 73 },
    { label: "the", x: 50, y: 88 },
    { label: "earth", x: 18, y: 73 },
  ],
  steps: [
    {
      word: "to",
      cue: "para",
      answer: "to",
      hint: "Para indicar a finalidade, comece com “to”.",
      feedback: "To · para",
    },
    {
      word: "give",
      cue: "dar",
      answer: "give",
      hint: "O verbo que vem depois de “to” é “give”.",
      feedback: "To give · para dar",
    },
    {
      word: "light",
      cue: "luz",
      answer: "light",
      hint: "Lembre-se de “Let there be light”.",
      feedback: "To give light · para iluminar",
    },
    {
      word: "on",
      cue: "sobre",
      answer: "on",
      hint: "“On” é a preposição que indica “sobre”.",
      feedback: "On · sobre",
    },
    {
      word: "the",
      cue: "a",
      answer: "the",
      hint: "Use o artigo “the” antes de “earth”.",
      feedback: "The · a",
    },
    {
      word: "earth",
      cue: "terra",
      answer: "earth",
      hint: "Nosso planeta em inglês é “Earth”.",
      feedback: "To give light on the earth · para iluminar a terra!",
    },
  ],
};
const eclipse: NightGame = {
  kind: "eclipse",
  name: "Eclipse",
  title: "Desfaça o eclipse",
  action: "Toque no astro que o trecho descreve.",
  targets: [
    { label: "Sol", icon: "sun", x: 17, y: 77 },
    { label: "Estrelas", icon: "stars", x: 50, y: 84 },
    { label: "Lua", icon: "moon", x: 83, y: 77 },
  ],
  steps: [
    {
      word: "greater",
      cue: "the greater light",
      answer: "Sol",
      hint: "“Greater” indica a luz maior, que governa o dia.",
      feedback: "Greater · A luz maior governa o dia.",
    },
    {
      word: "lesser",
      cue: "the lesser light",
      answer: "Lua",
      hint: "“Lesser” indica a luz menor, que governa a noite.",
      feedback: "Lesser · A luz menor governa a noite.",
    },
    {
      word: "night",
      cue: "to rule the night",
      answer: "Lua",
      hint: "Qual luz governa a noite?",
      feedback: "To rule the night · governar a noite.",
    },
    {
      word: "day",
      cue: "to rule the day",
      answer: "Sol",
      hint: "Qual luz governa o dia?",
      feedback: "To rule the day · governar o dia.",
    },
    {
      word: "stars",
      cue: "the stars",
      answer: "Estrelas",
      hint: "Procure um grupo de estrelas.",
      feedback: "Stars · O céu voltou a brilhar!",
    },
  ],
};

const sky: Record<number, NightGame> = { 14: clock, 15: trail, 16: eclipse };
export const nightFor = (m: Mission): NightGame | undefined =>
  m.book === "genesis" && m.chapter === 1 ? sky[m.verse] : undefined;

// Clockwise angle, starting at noon. Leave a dead zone at the central pivot.
export function clockTime(x: number, y: number) {
  const dx = x - 50,
    dy = y - 50;
  if (Math.hypot(dx, dy) < 16) return;
  const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
  return { angle, target: clock.targets[Math.round(angle / 90) % 4] };
}

// Change the constellation on replays while keeping generous distances between the nodes.
export function layout(game: NightGame) {
  if (game.kind === "clock") return game.targets;
  const deck = game.targets.slice();
  for (let i = deck.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return game.targets.map((p, i) => ({ ...deck[i], x: p.x, y: p.y }));
}
