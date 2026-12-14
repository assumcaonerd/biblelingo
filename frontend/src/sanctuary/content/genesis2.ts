import type { ChapterTheme } from "../library";
import { grammar, word, type ChapterInsights } from "./word";

export const genesis2Translations: string[] = [
  "Assim foram concluídos os céus e a terra, com o vasto conjunto de tudo o que há neles.",
  "No sétimo dia, Deus concluiu sua obra. Nesse sétimo dia, descansou de toda a obra que havia feito.",
  "Deus abençoou o sétimo dia e o tornou santo, porque nele descansou de toda a obra de criação que havia realizado.",
];

export const genesis2Theme: ChapterTheme = {
  title: "Gênesis",
  chapter: 2,
  subtitle: "O sétimo dia",
  focus: [{ web: "array", kjv: "host" }, "rested", { web: "holy", kjv: "sanctified" }],
  history:
    "O relato dos seis dias se fecha com o descanso no sétimo. A expressão “os céus e a terra” retoma a abertura de Gênesis. O verbo hebraico shavat indica cessar uma atividade e tem a mesma raiz de shabbat, sábado.",
  comparison: [
    "A WEB usa “their vast array” e a KJV, “the host of them”. As duas expressões reúnem tudo o que há nos céus e na terra. Na WEB, “their” vem antes de “array”. Na KJV, “of them” vem depois de “host”.",
    "Para falar do fim da obra, a WEB usa “finished” e a KJV, “ended”. Ouça a diferença no final dos verbos. Em “finished”, o som final é de t. Em “ended” e “rested”, a terminação forma uma sílaba.",
    "A WEB diz “made it holy”, tornou o dia santo. Na KJV, “sanctified it” expressa a mesma ação em um só verbo. Procure o que vem depois de “because” para descobrir o motivo.",
  ],
};

const and = word("e", "A repetição de “and” liga os elementos da lista ou as ações em sequência.", "וְ", "ve", "e", "/ænd/");
const the = grammar("o", "O artigo “the” identifica algo que o texto já apresentou.", "/ðə/");
const heavens = [
  { ...the, meaning: "os", note: "Em “the heavens”, o artigo acompanha um nome no plural." },
  word("céus", "“Heavens” retoma a abertura de Gênesis. Ao pronunciar o plural, faça o s final soar como z.", "שָׁמַיִם", "shamayim", "céus", "/ˈhɛvənz/"),
];
const earth = [
  grammar("a", "Antes da vogal de “earth”, diga “the” com som de i.", "/ði/"),
  word("terra", "Os céus e a terra voltam a aparecer juntos. Para terminar “earth”, solte o ar entre a língua e os dentes.", "אֶרֶץ", "erets", "terra", "/ɝθ/"),
];
const all = word("todo", "“All” abrange o conjunto por inteiro. Na WEB vem antes de “their” e na KJV, antes de “the”.", "כֹּל", "kol", "todo, tudo", "/ɔl/");
const array = word("conjunto", "Leia “their vast array” como o vasto conjunto de tudo o que há nos céus e na terra. Acentue a segunda sílaba de “ar-RAY”.", "צָבָא", "tsava", "multidão, conjunto organizado", "/əˈreɪ/");
const finished = word("concluídos", "Em “were finished”, os céus e a terra recebem a ação. O final “-ed” de “finished” soa como t depois de sh.", "כָּלָה", "kalah", "completar, chegar ao fim", "/ˈfɪnɪʃt/");
const wereFinished = [
  grammar("foram", "Use “were” no plural com “the heavens” e “the earth”. Junto com “finished”, o verbo forma a voz passiva.", "/wɝ/"),
  finished,
];
const vastArray = [
  grammar("seu", "O possessivo “their” retoma os céus e a terra juntos. A KJV usa “of them”, deles.", "/ðer/"),
  grammar("vasto", "“Vast” indica grande extensão ou quantidade. Na WEB, o adjetivo vem antes de “array”.", "/væst/"),
  array,
];
const hostOfThem = [
  the,
  { ...array, note: "“Host” pode significar anfitrião. Em “all the host of them”, a palavra designa a multidão de tudo o que há nos céus e na terra.", ipa: "/hoʊst/" },
  grammar("de", "“Of” liga “host” ao pronome “them”, que vem depois dele.", "/əv/"),
  grammar("eles", "“Of them” significa “deles” e retoma os céus e a terra. A WEB usa “their” antes do nome.", "/ðɛm/"),
];

const god = word("Deus", "“God” é o sujeito das ações de concluir a obra e abençoar o dia. O nome vem com inicial maiúscula.", "אֱלֹהִים", "elohim", "Deus", "/ɡɑd/");
const seventhDay = [
  the,
  word("sétimo", "“Seven” conta os dias. “Seventh” indica a posição depois de “sixth”, sexto. Solte o ar no th final.", "שְׁבִיעִי", "shevi'i", "sétimo", "/ˈsɛvənθ/"),
  word("dia", "Em “the seventh day”, o ordinal “seventh” vem antes do nome “day”.", "יוֹם", "yom", "dia", "/deɪ/"),
];
const onDay = [
  word("em", "Para situar uma ação em certo dia, o inglês usa “on”. Em português, “on the seventh day” vira “no sétimo dia”.", "בְּ", "be", "em", "/ɑn/"),
  ...seventhDay,
];
const hisWork = [
  grammar("sua", "“His” indica de quem é a obra. Em “his work”, o possessivo remete a Deus.", "/hɪz/"),
  word("obra", "“Work” reúne tudo o que Deus fez. Neste uso, o inglês mantém “work” no singular.", "מְלָאכָה", "melakhah", "trabalho, obra", "/wɝk/"),
];
const which = word("que", "“Which” retoma a obra e introduz o que foi feito.", "אֲשֶׁר", "asher", "que, a qual", "/wɪtʃ/");
const he = grammar("ele", "O pronome “he” retoma Deus. Em português é possível deixar o sujeito subentendido.", "/hiː/");
const had = grammar("havia", "“Had” junto a um particípio indica que algo já tinha acontecido antes de outra ação passada.", "/hæd/");
const done = word("feito", "“Done” é o particípio de “do”. Diga “had done”, havia feito. A vogal de “done” soa como a de “sun”.", "עָשָׂה", "asah", "fazer", "/dʌn/");
const hadDone = [which, he, had, done];
const hadMade = [
  which, he, had,
  { ...done, note: "“Made” é o particípio de “make”. Aqui a KJV diz “had made” e a WEB, “had done”. Ambos significam “havia feito”.", ipa: "/meɪd/" },
];
const rested = word("descansou", "“Rested” indica que Deus cessou seu trabalho. A terminação “-ed” acrescenta uma sílaba depois do t de “rest”.", "שָׁבַת", "shavat", "cessar, descansar", "/ˈrɛstɪd/");
const fromWork = [
  word("de", "“From” apresenta a atividade que chegou ao fim. Leia “rested from” como “descansou de”.", "מִן", "min", "de, a partir de", "/frəm/"),
  { ...all, meaning: "toda", note: "“All his work” inclui a obra inteira. Coloque “all” antes do possessivo “his”." }, ...hisWork,
];
const restOnDay = [and, he, rested, ...onDay, ...fromWork];

const blessing = [
  god,
  word("abençoou", "Em Gênesis 1:28, Deus abençoou as pessoas. Aqui, o objeto do mesmo verbo é “the seventh day”. Como verbo no passado, “blessed” tem uma sílaba.", "בָּרַךְ", "barakh", "abençoar", "/blɛst/"),
  ...seventhDay, and,
];
const holy = word("santo", "Em “made it holy”, o adjetivo indica como o dia passou a ser. A expressão completa equivale ao verbo “sanctified” na KJV.", "קִדֵּשׁ", "qiddesh", "santificou, tornou santo", "/ˈhoʊli/");
const it = word("o", "“It” retoma “the seventh day”. Em português, o pronome “o” vem antes do verbo, como em “o santificou”.", "אֹתוֹ", "oto", "a ele, o", "/ɪt/");
const because = word("porque", "A palavra “because” introduz o motivo da bênção e da santificação do dia.", "כִּי", "ki", "pois, porque", "/bɪˈkʌz/");
const inIt = [
  grammar("em", "Junte “in” e “it” para dizer “nele”, referindo-se ao dia.", "/ɪn/"),
  word("ele", "O segundo “it” volta a indicar o sétimo dia. A expressão “in it” significa “nesse dia”.", "בּוֹ", "bo", "nele", "/ɪt/"),
];
const created = word("criou", "“Created” é o passado de “create”. A WEB expressa essa ideia com o nome “creation”.", "בָּרָא", "bara", "criar", "/kriˈeɪtɪd/");

export const genesis2: ChapterInsights = {
  web: [
    [...heavens, ...earth, and, all, ...vastArray, ...wereFinished],
    [...onDay, god, { ...finished, meaning: "concluiu", note: "Em “God finished his work”, Deus realiza a ação. Compare com “were finished”, foram concluídos, no versículo anterior." },
      ...hisWork, ...hadDone, ...restOnDay, ...hadDone],
    [...blessing, { ...holy, meaning: "tornou", note: "“Made” com um objeto e um adjetivo indica mudança. Leia “made it holy” como “o tornou santo”.", ipa: "/meɪd/" },
      it, holy, because, he, rested, ...inIt, ...fromWork, grammar("de", "“Of” especifica de que obra se trata em “work of creation”.", "/əv/"),
      { ...created, meaning: "criação", note: "Compare o verbo “create”, criar, com o nome “creation”, criação. Na KJV, procure o verbo no passado “created”.", ipa: "/kriˈeɪʃən/" }, ...hadDone],
  ],
  kjv: [
    [grammar("assim", "“Thus” liga esta frase ao relato dos seis dias e anuncia o resultado.", "/ðʌs/"), ...heavens, and, ...earth, ...wereFinished, and, all, ...hostOfThem],
    [and, ...onDay, god, { ...finished, meaning: "concluiu", note: "“Ended” é o passado de “end”. A WEB usa “finished” para dizer que Deus concluiu sua obra.", ipa: "/ˈɛndɪd/" },
      ...hisWork, ...hadMade, ...restOnDay, ...hadMade],
    [and, ...blessing, { ...holy, meaning: "santificou", note: "O verbo “sanctify” troca o y por i antes de receber “-ed”. A WEB usa “made it holy” para expressar a mesma ação.", ipa: "/ˈsæŋktəfaɪd/" },
      it, because, grammar("que", "A forma antiga “because that” corresponde a “because” no inglês atual. Em português, basta “porque”.", "/ðæt/"),
      ...inIt, he, had, { ...rested, meaning: "descansado", note: "“He had rested” equivale a “ele havia descansado”. A WEB usa o passado simples, “he rested”." },
      ...fromWork, which, god, created, and, { ...done, meaning: "fez", note: "Em “created and made”, os dois verbos estão no passado. “Made” vem de “make”.", ipa: "/meɪd/" }],
  ],
};
