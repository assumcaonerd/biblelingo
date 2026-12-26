import { chapterKey, type ChapterKey } from "../chapters";
import { plain, type Place, type Version } from "../library";

type Hint = [phrase: string, cue: string];
type Line = Hint | Record<Version, Hint>;

const hints: Record<ChapterKey, Line[]> = {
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
    {
      web: ["to mark seasons", "Diga “to” de leve. Marque “mark” e a primeira sílaba de “SEA-sons”."],
      kjv: ["for seasons and for days", "Diga “for” de leve nas duas vezes. Dê mais força a “SEA-sons” e “days”."],
    },
    {
      web: ["to give light on the earth", "Ligue o t final de “light” à vogal de “on”. Solte o ar no th final de “earth”."],
      kjv: ["to give light upon the earth", "Junte “light” a “upon” e marque a segunda sílaba de “up-ON”."],
    },
    {
      web: ["the greater light", "Marque a primeira sílaba de “GREAT-er”. Termine “light” com o som de t."],
      kjv: ["the lesser light", "Dê força à primeira sílaba de “LESS-er” e repita o som de l em “light”."],
    },
    ["God set them", "Destaque “set”. Passe do t ao th de “them” com a ponta da língua entre os dentes."],
    ["to rule over the day", "Ligue o l de “rule” ao início de “over”. Termine com “day” bem marcado."],
    {
      web: ["a fourth day", "Diga “a” de leve. Solte o ar no fim de “fourth” antes do d de “day”."],
      kjv: ["the fourth day", "Sinta a voz no th de “the”. No fim de “fourth”, deixe passar só o ar."],
    },
    {
      web: ["let birds fly above the earth", "Marque “birds” e “fly”. Ligue o fim de “fly” à primeira vogal de “above”."],
      kjv: ["may fly above the earth", "Junte o f e o l de “fly” sem inserir uma vogal. Dê força à segunda sílaba de “above”."],
    },
    {
      web: ["the large sea creatures", "Alongue a vogal de “sea”. Marque a primeira sílaba de “CREA-tures” e termine com som de z."],
      kjv: ["created great whales", "Diga “cre-A-ted” em três sílabas. Deixe o som de z soar no fim de “whales”."],
    },
    ["fill the waters", "Diga “fill” com a vogal curta de “sit”. Passe pelo “the” de leve e acentue “WA-ters”."],
    {
      web: ["a fifth day", "Diga “fifth” em uma sílaba. Passe do f ao th soltando o ar entre os dentes."],
      kjv: ["the fifth day", "Use a voz no th de “the”. Solte apenas o ar no th final de “fifth”."],
    },
    {
      web: ["produce living creatures", "Marque a segunda sílaba do verbo “pro-DUCE”. Passe do s final para o l de “living”."],
      kjv: ["cattle and creeping thing", "Marque o início de “CAT-tle” e “CREEP-ing”. Solte o ar entre os dentes no início de “thing”."],
    },
    {
      web: ["creeps on the ground", "Ligue o s final de “creeps” à vogal de “on”. Em “ground”, use a vogal de “sound”."],
      kjv: ["creepeth upon the earth", "Diga “CREEP-eth” em duas sílabas. Ligue o th à vogal de “upon” e marque “earth”."],
    },
    {
      web: ["Let’s make man in our image", "Diga “Let’s” em uma sílaba, com o som de ts no fim. Ligue “man” a “in” e marque “IM-age”."],
      kjv: ["Let us make man in our image", "Ligue o t de “Let” à vogal de “us”. Dê força a “make” e à primeira sílaba de “image”."],
    },
    {
      web: ["he created him", "Diga “cre-A-ted” em três sílabas. Alongue a vogal de “he” e encurte a de “him”."],
      kjv: ["created he him", "Marque a sílaba do meio de “created”. Solte o ar no h de “he” e de “him”."],
    },
    {
      web: ["fill the earth", "Use a vogal curta de “sit” em “fill”. Ligue o som de i de “the” ao início de “earth”."],
      kjv: ["replenish the earth", "Acentue “re-PLEN-ish”. Passe do som de sh ao th de “the” e termine com “earth”."],
    },
    ["I have given you", "Diga “have” de leve. Acentue a primeira sílaba de “GIV-en” e ligue o n final a “you”."],
    {
      web: ["every green herb for food", "Alongue a vogal de “green”. Ligue o n à vogal de “herb”, que começa com h mudo no inglês americano."],
      kjv: ["every green herb for meat", "Diga “for” de leve. Repita em “meat” a vogal longa de “green” e termine com um t curto."],
    },
    {
      web: ["a sixth day", "Diga “six” e solte o ar entre os dentes no th de “sixth”. Passe direto ao d de “day”."],
      kjv: ["the sixth day", "Use a voz no th de “the”. No th final de “sixth”, deixe passar só o ar antes do d de “day”."],
    },
  ],
  "genesis-2": [
    ["were finished", "Diga “FIN-ished” em duas sílabas. Passe do som de sh ao t final sem acrescentar outra vogal."],
    ["he rested on the seventh day", "Marque “REST-ed” em duas sílabas. Ligue o d ao começo de “on” e solte o ar no th de “seventh”."],
    {
      web: ["made it holy", "Ligue o d final de “made” à vogal de “it”. Dê força à primeira sílaba de “HO-ly”."],
      kjv: ["sanctified it", "Marque a primeira sílaba de “SANC-ti-fied”. Ligue o som de d no final à vogal de “it”."],
    },
    ["when they were created", "Ligue “when” a “they”. Marque a sílaba do meio de “cre-A-ted” e termine com uma sílaba curta."],
    ["to till the ground", "Diga “to” de leve e acentue “till”. Em “ground”, use a vogal de “sound”."],
    {
      web: ["a mist went up", "Diga “a” de leve. Termine “mist” com st e ligue o t de “went” a “up”."],
      kjv: ["there went up a mist", "Ligue “went” a “up”. Marque “mist” no fim e deixe o s aparecer antes do t."],
    },
    ["the breath of life", "Em “breath”, encurte a vogal e solte o ar no th, sem voz. Diga “of” de leve e marque “life”."],
  ],
  "psalms-1": [
    {
      web: ["in the counsel of the wicked", "Acentue “COUN-sel” e ligue o l à vogal de “of”. Em “WICK-ed”, pronuncie as duas sílabas."],
      kjv: ["in the counsel of the ungodly", "Marque “COUN-sel” e encurte “of the”. Dê mais força à sílaba do meio de “un-GOD-ly”."],
    },
    ["day and night", "Dê uma batida a “day” e outra a “night”. Diga “and” bem curto entre as duas."],
    {
      web: ["a tree planted by the streams of water", "Diga “PLAN-ted” em duas sílabas. Comece “streams” direto no s e ligue o z final a “of”."],
      kjv: ["a tree planted by the rivers of water", "Diga “PLAN-ted” em duas sílabas. Acentue “RIV-ers” e ligue o som de z no fim a “of”."],
    },
    {
      web: ["the wind drives away", "Diga “wind” com a vogal curta de “sit”. Ligue o z final de “drives” ao início de “away”."],
      kjv: ["the wind driveth away", "Diga “DRIV-eth” em duas sílabas. Solte o ar no th e acentue a segunda sílaba de “away”."],
    },
    ["shall not stand in the judgment", "Destaque “not” e “stand”. Ligue o d final de “stand” ao início de “in” e marque “JUDG-ment”."],
    {
      web: ["the LORD knows the way", "Em “knows”, comece com o som de n e termine com o de z. Alongue a vogal de “way”."],
      kjv: ["the LORD knoweth the way", "Diga “KNOW-eth” em duas sílabas, com o k mudo. Passe do th sem voz ao th com voz de “the”."],
    },
  ],
  "psalms-91": [
    {
      web: ["He who dwells", "Em “who”, comece com o som de h. Diga “dwells” em uma sílaba e termine com o som de z."],
      kjv: ["He that dwelleth", "Diga “DWELL-eth” em duas sílabas. No th final, deixe passar o ar entre os dentes."],
    },
    ["my refuge and my fortress", "Marque o início de “REF-uge” e “FOR-tress”. Diga “and” de leve entre as duas imagens."],
    {
      web: ["deliver you from the snare", "Marque a sílaba do meio de “de-LIV-er”. Comece “snare” direto no s, sem uma vogal antes."],
      kjv: ["deliver thee from the snare", "Diga “thee” com a mesma vogal longa de “see”. Passe do s ao n em “snare” sem separar os sons."],
    },
    {
      web: ["Under his wings", "Acentue “UN-der”. Em “wings”, deixe o som nasal de ng passar direto ao som de z."],
      kjv: ["under his wings", "Diga “his” de leve. Em “wings”, arredonde os lábios para o w e use a vogal curta de “sit”."],
    },
    {
      web: ["the arrow that flies by day", "Destaque “AR-row” e faça o som de z no fim de “flies”. Ligue “by” a “day”."],
      kjv: ["the arrow that flieth by day", "Marque “AR-row” e “FLI-eth”. Diga “flieth” em duas sílabas e solte o ar entre os dentes no final."],
    },
    {
      web: ["that wastes at noonday", "Ligue o último s de “wastes” à vogal de “at”. Alongue a primeira vogal de “NOON-day”."],
      kjv: ["that wasteth at noonday", "Faça duas sílabas em “WAST-eth” e passe do th à vogal de “at”. Marque “NOON-day”."],
    },
    {
      web: ["will not come near you", "Dê força a “not”. Em “near”, passe do som de n à vogal de “ear” e emende “you”."],
      kjv: ["shall not come nigh thee", "Diga “nigh” como “night” sem o t. Em “thee”, encoste a língua nos dentes e use a voz."],
    },
    {
      web: ["see the recompense of the wicked", "Alongue a vogal de “see”. Acentue o início de “REC-om-pense” e “WICK-ed”."],
      kjv: ["see the reward of the wicked", "Destaque a segunda sílaba de “re-WARD” e a primeira de “WICK-ed”. Diga “of the” de leve."],
    },
  ],
};

export function shadowHint(place: Place, tokens: string[]) {
  const { version, verse } = place;
  const line = hints[chapterKey(place)][verse - 1];
  if (!line) return;
  const [phrase, cue] = Array.isArray(line) ? line : line[version];
  const words = phrase.toLowerCase().split(" ");
  const first = tokens.findIndex((_, i) =>
    words.every((word, j) => plain(tokens[i + j] ?? "").toLowerCase() === word),
  );
  if (first < 0) return;
  return { phrase, cue, first, last: first + words.length - 1 };
}
