import { plain, type Book, type Place, type Version } from "../library";

type Hint = [phrase: string, cue: string];
type Line = Hint | Record<Version, Hint>;

const hints: Record<Book, Line[]> = {
  psalms: [
    {
      web: ["I shall lack nothing", "Destaque “lack” e a primeira sílaba de “nothing”."],
      kjv: ["I shall not want", "Diga “I shall” de leve e marque “not” e “want”."],
    },
    ["lie down in green pastures", "Ligue o n de “down” ao i de “in”. Dê mais força a “green”."],
    [
      "in the paths of righteousness",
      "Diga “of” de leve e marque a primeira sílaba de “righteousness”.",
    ],
    ["the valley of the shadow", "Alterne duas batidas fortes, “VAL-ley” e “SHA-dow”."],
    {
      web: ["My cup runs over", "Ligue o som de z no fim de “runs” ao início de “over”."],
      kjv: ["my cup runneth over", "Acentue “RUN-neth” e ligue o th à vogal de “over”."],
    },
    ["all the days of my life", "Marque “days” e “life”. Deixe “of my” passar mais depressa."],
  ],
  genesis: [
    ["In the beginning", "Diga “in the” suavemente e marque a sílaba central de “beginning”."],
    {
      web: ["formless and empty", "Acentue “FORM-less” e “EMP-ty”. Encurte “and”."],
      kjv: ["the face of the deep", "Ligue o s final de “face” à vogal de “of”. Destaque “deep”."],
    },
    ["Let there be light", "Mantenha “there be” leve entre as batidas de “let” e “light”."],
    ["that it was good", "Junte “that it” em um só impulso e termine com “good” forte."],
    ["the first day", "Passe do t final de “first” ao d de “day” sem inserir uma vogal."],
    {
      web: [
        "an expanse in the middle",
        "Ligue “an” a “expanse” e destaque a sílaba final de “expanse”.",
      ],
      kjv: ["a firmament in the midst", "Acentue “FIR-ma-ment” e ligue o t ao início de “in”."],
    },
    ["and divided the waters", "Marque “di-VI-ded” e a primeira sílaba de “waters”."],
    {
      web: ["a second day", "Diga “a” de leve e marque “SEC-ond” e “day”."],
      kjv: ["the second day", "Diga “the” de leve e marque “SEC-ond” e “day”."],
    },
    ["let the dry land appear", "Ligue o d de “land” a “appear” e acentue a sílaba final."],
    ["the gathering together", "Alterne a sílaba forte em “GATH-er-ing” e “to-GETH-er”."],
    {
      web: ["Let the earth yield grass", "Aproxime “the” de “earth”. Marque “yield” em uma só sílaba."],
      kjv: ["bring forth grass", "Marque “forth” e solte o ar entre os dentes antes de “grass”."],
    },
    {
      web: ["The earth yielded grass", "Diga “YIELD-ed” em duas sílabas. Dê mais força à primeira."],
      kjv: ["the earth brought forth grass", "Junte “the earth” e pronuncie “brought” em uma só sílaba."],
    },
    {
      web: ["a third day", "Diga “a” de leve e deixe o ar passar entre os dentes no início de “third”."],
      kjv: ["the third day", "Use a voz no início de “the”. Em “third”, deixe passar só o ar no som de th."],
    },
  ],
};

export function shadowHint({ book, version, verse }: Place, tokens: string[]) {
  const line = hints[book][verse - 1];
  if (!line) return;
  const [phrase, cue] = Array.isArray(line) ? line : line[version];
  const words = phrase.toLowerCase().split(" ");
  const first = tokens.findIndex((_, i) =>
    words.every((word, j) => plain(tokens[i + j] ?? "").toLowerCase() === word),
  );
  if (first < 0) return;
  return { phrase, cue, first, last: first + words.length - 1 };
}
