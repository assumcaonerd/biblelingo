import { api } from "../api";
import psalms from "./content/psalms-kjv.json";
import psalms1 from "./content/psalms1-kjv.json";
import psalms91 from "./content/psalms91-kjv.json";
import genesis from "./content/genesis-kjv.json";
import genesis2 from "./content/genesis2-kjv.json";
import { genesis2Theme } from "./content/genesis2";
import { chapterKey, chapterKeys, chapters, type ChapterKey, type ChapterRef } from "./chapters";

export { books, type Book } from "./chapters";
export const kjvTexts: Record<ChapterKey, string[]> = {
  psalms,
  genesis,
  "genesis-2": genesis2,
  "psalms-1": psalms1,
  "psalms-91": psalms91,
};
export type Version = "web" | "kjv";
export type Place = ChapterRef & { verse: number; version: Version };
export type Entry = Place & { index?: number };

export type ChapterTheme = {
  title: string;
  chapter: number;
  subtitle: string;
  cover?: string;
  focus: (string | Record<Version, string>)[];
  history: string;
  comparison: string[];
};

export const themes: Record<ChapterKey, ChapterTheme> = {
  psalms: {
    title: "Salmos",
    chapter: 23,
    subtitle: "O bom pastor",
    focus: ["shepherd", "pastures", "soul", "valley", "table", "goodness"],
    history:
      "Nas colinas da antiga Judá, o pastor conduzia o rebanho entre pastos sazonais e fontes de água. Reis do antigo Oriente Próximo também eram chamados de pastores. O salmo aproxima essa imagem de autoridade da experiência íntima do cuidado.",
    comparison: [
      "Na KJV, “want” tem o sentido antigo de sentir falta de algo. Na WEB, “lack nothing” explicita que nada falta ao salmista.",
      "Em “maketh” e “leadeth”, a terminação -eth marca a terceira pessoa do singular. Hoje se diz “makes” e “leads”.",
      "“Restoreth” se tornou “restores”. A WEB também troca “leadeth” por “guides” na segunda frase.",
      "“Thou art” corresponde a “you are”. O inglês da KJV distingue o singular “thou” e o possessivo “thy”.",
      "“Preparest” e “anointest” acompanham “thou”. Com “you”, os verbos passam a “prepare” e “anoint”.",
      "A KJV traz “mercy”. A WEB usa duas palavras, “loving kindness”, para realçar o afeto e a lealdade.",
    ],
  },
  genesis: {
    title: "Gênesis",
    chapter: 1,
    subtitle: "A criação",
    focus: [
      "beginning", "deep", "light", "darkness", "day", "waters", "made", "called", "land", "seas",
      "grass", "fruit", "third", "seasons", "give", "greater", "set", "rule", "fourth",
      "fly", { web: "creatures", kjv: "whales" }, "fill", "fifth",
      { web: "produce", kjv: "cattle" }, { web: "creeps", kjv: "creepeth" },
      "image", "him", { web: "fill", kjv: "replenish" },
      { web: "food", kjv: "meat" }, "green", "sixth",
    ],
    history:
      "A abertura de Gênesis descreve a criação por meio de separações. Luz e trevas, águas e terra ganham nomes. No antigo Oriente Próximo, a imagem de águas primordiais também aparece em outros relatos da criação.",
    comparison: [
      "O singular “heaven” da KJV dá lugar ao plural “heavens” na WEB. Ambos se referem aos céus.",
      "“Without form, and void” e “formless and empty” retratam a mesma terra ainda sem forma.",
      "As duas versões mantêm “Let there be light”. Aqui, “let” introduz uma ordem.",
      "A WEB repete “saw” em “and saw that it was good”. A KJV liga “that it was good” diretamente à primeira oração.",
      "“The evening and the morning were” vira “There was evening and there was morning”, com duas orações paralelas.",
      "“Firmament” evoca a antiga imagem de uma abóbada. “Expanse” dá destaque à extensão do espaço.",
      "A KJV usa “firmament” três vezes. A WEB mantém a repetição com “expanse”.",
      "O “Heaven” da KJV é o “sky” da WEB, o céu visível.",
      "“Unto” indica direção. A WEB usa a forma moderna “to” em “to one place”.",
      "A ordem clássica “called he Seas” dá lugar a “he called seas”, com sujeito antes do verbo.",
      "Depois de “Let the earth”, a WEB usa “yield” e a KJV usa “bring forth”. Nos dois casos, Deus ordena que a terra faça brotar a vegetação.",
      "A ordem do versículo anterior se cumpre. Na WEB, “yield” ganha a terminação “-ed” e se torna “yielded”. Na KJV, o passado de “bring forth” é “brought forth”.",
      "A WEB traz “a third day” e a KJV, “the third day”. Compare os artigos e ouça o som de th que inicia o ordinal “third”.",
      "A KJV repete “for” em “for signs, and for seasons, and for days”. Na WEB, o verbo “mark” explica como as luzes servem de sinais para marcar a passagem do tempo.",
      "A ordem do versículo anterior continua aqui. Compare “on the earth” na WEB e “upon the earth” na KJV. As duas formas significam “sobre a terra”.",
      "Na WEB, “also” vem antes do verbo em “He also made the stars”. Na KJV, aparece no fim de “he made the stars also”. Nos dois casos, significa “também”.",
      "Em “to give light to the earth”, o primeiro “to” indica finalidade e o segundo indica destino. A KJV usa “upon the earth”, sobre a terra.",
      "As duas edições repetem “over” em “to rule over the day and over the night”. Experimente dizer o trecho inteiro e marcar “day” e “night” com a voz.",
      "A WEB diz “there was” duas vezes, uma para a tarde e outra para a manhã. A KJV junta as duas em um sujeito só e usa o plural “were”. Ouça “a fourth day” e “the fourth day”.",
      "Quem voa acima da terra? A WEB diz “let birds fly” e a KJV, “fowl that may fly”. Aqui “fowl” designa as aves em conjunto.",
      "A KJV traz “great whales”, grandes baleias. A WEB usa uma expressão mais ampla, “large sea creatures”, grandes criaturas marinhas. Compare também “moveth” com a forma atual “moves”.",
      "Ouça “multiply” duas vezes. Primeiro vem a ordem “multipliquem-se”. Depois, “let birds multiply” na WEB e “let fowl multiply” na KJV significam “que as aves se multipliquem”.",
      "A WEB encerra o dia com “a fifth day” e a KJV, com “the fifth day”. Compare “five days”, cinco dias, com “fifth day”, quinto dia.",
      "Depois de “Let the earth”, a WEB usa “produce” e a KJV, “bring forth”. As duas formas pedem que a terra produza seres vivos. Procure o gado nas duas listas, “livestock” na WEB e “cattle” na KJV.",
      "A KJV separa “every thing” e usa a forma antiga “creepeth”. A WEB junta “everything” e troca a terminação “-eth” por “-s”. Leia “everything that creeps” como “tudo o que rasteja”.",
      "A WEB contrai “Let us” em “Let’s”. Diga “Let us make” e depois “Let’s make”. As duas formas significam “façamos”. Nas duas edições, “our” acompanha tanto “image” quanto “likeness”.",
      "A KJV traz “created he him” e a WEB, “he created him”. Em ambas, “he” retoma Deus. “Him” retoma o ser humano no singular e “them” se refere ao homem e à mulher juntos.",
      "A WEB diz “fill the earth” e a KJV, “replenish the earth”. Neste uso antigo, “replenish” significa “encher”. Hoje é comum usá-lo no sentido de repor o que foi consumido.",
      "A WEB diz “your food”. A KJV usa “for meat”, expressão em que “meat” ainda significa alimento em geral. Que plantas o texto menciona antes dessa expressão?",
      "Em “wherein there is life”, a KJV reúne em “wherein” o que a WEB expressa com “in which”. As duas formas significam “em que”. Procure nas duas versões o que Deus dá aos animais.",
      "Compare “it was good”, no versículo 25, com “it was very good”, no 31. “Very” intensifica a avaliação. Ouça o final nas duas edições e observe “a sixth day” na WEB e “the sixth day” na KJV.",
    ],
  },
  "genesis-2": { ...genesis2Theme, cover: "/game/descanso.webp" },
  "psalms-1": {
    title: "Salmos",
    chapter: 1,
    subtitle: "A árvore e a palha",
    cover: "/game/ribeiros.webp",
    focus: ["counsel", "delight", { web: "streams", kjv: "rivers" }, "chaff", "judgment", "way"],
    history:
      "O primeiro salmo apresenta dois caminhos por meio de imagens do campo. A árvore junto à água cria raízes e dá fruto. Na colheita, ao lançar o cereal ao ar, o agricultor deixava o vento levar a palha leve enquanto os grãos caíam no chão. O que fica firme e o que o vento leva?",
    comparison: [
      "Ouça a sequência “walk”, “stand”, “sit” na WEB. Na KJV, os três verbos ganham a terminação da terceira pessoa do singular em “walketh”, “standeth” e “sitteth”. Como você diria “walketh not” hoje? A WEB usa “doesn’t walk”.",
      "A WEB diz “the LORD’s law” e a KJV, “the law of the LORD”. As duas formas significam “a lei do Senhor”. Procure “day and night” nas duas edições. Com que frequência ele medita?",
      "A WEB usa “streams”, riachos ou ribeiros, e a KJV, “rivers”, rios. Em “by the streams” e “by the rivers”, “by” indica onde a árvore está plantada. Diga “junto aos riachos” em inglês.",
      "Na WEB, “the wicked” são os ímpios. Na KJV, procure “the ungodly”. O vento leva a palha para longe. Ouça a mudança de “drives away” para “driveth away”.",
      "Nas duas edições, “therefore” introduz uma consequência. Em “shall not stand”, a negação se estende aos pecadores com “nor”. Quais verbos aparecem depois de “nor” no primeiro versículo?",
      "A WEB usa “knows” e a KJV usa “knoweth”. Nas duas, “the way” aparece duas vezes. Diga primeiro de quem é o caminho que o Senhor conhece e depois de quem é o caminho que perecerá.",
    ],
  },
  "psalms-91": {
    title: "Salmos",
    chapter: 91,
    subtitle: "À sombra do Altíssimo",
    cover: "/game/refugio.webp",
    focus: [
      { web: "dwells", kjv: "dwelleth" }, "refuge", "snare", "wings",
      "arrow", "noonday", { web: "near", kjv: "nigh" }, { web: "recompense", kjv: "reward" },
    ],
    history:
      "No terreno seco das colinas de Judá, uma rocha podia oferecer sombra no calor do dia. Em tempos de perigo, as muralhas de uma fortaleza davam abrigo. O salmo aproxima essas imagens de proteção de uma cena mais íntima. Uma ave acolhe os filhotes sob as asas.",
    comparison: [
      "Compare “He who dwells” na WEB com “He that dwelleth” na KJV. As duas expressões significam “quem habita”. O que muda no fim do verbo quando você passa de uma edição à outra?",
      "Na WEB, “in whom I trust” significa “em quem confio”. Na KJV, “in him will I trust” traz “in him” para a frente e põe “will” antes de “I”. Leia essa declaração como “I will trust in him”.",
      "O caçador de aves usa um laço, “a snare”. No perigo seguinte, “noisome” é uma palavra antiga para algo nocivo. A WEB diz “deadly”, mortal. Como você diria “peste mortal” em inglês?",
      "A WEB diz “under his wings you will take refuge”. Na KJV, “under his wings shalt thou trust” significa “debaixo de suas asas confiarás”. Compare o fim do versículo. A WEB fala de uma muralha, “rampart”, e a KJV de um broquel, “buckler”, um escudo pequeno.",
      "Compare “afraid of” na WEB com “afraid for” na KJV. Ouça a passagem da noite para o dia nas duas edições. O que voa de dia? Diga “the arrow that flieth” com o verbo da WEB.",
      "A imagem da noite e do dia volta nas palavras “darkness” e “noonday”. Na KJV, ouça “walketh” e “wasteth”. Na WEB, as formas “walks” e “wastes” têm uma sílaba só.",
      "A WEB apresenta uma possibilidade com “may fall”. A KJV usa o futuro “shall fall”. O final das duas versões expressa a mesma certeza. Compare “near you” com “nigh thee”.",
      "“Thine eyes” na KJV corresponde a “your eyes” na WEB. Em geral, “reward” é uma recompensa. Aqui o poeta fala da retribuição que os ímpios recebem por seus atos. A WEB usa “recompense”.",
    ],
  },
};

export function focusWord(place: Place) {
  const focus = themes[chapterKey(place)].focus[place.verse - 1];
  return typeof focus === "string" ? focus : focus[place.version];
}
export const versions: Version[] = ["web", "kjv"];
export const editions = { web: "World English Bible", kjv: "King James Version" };
export const audioRoot = "/sanctuary/audio/";
// Refresh cached clips and waveforms together when the catalog expands.
const audioEdition = chapterKeys.map((key) => kjvTexts[key].length).join("-");
export function wordRecording(word: string, chapter: ChapterKey) {
  // Psalm 1 opens with the two-syllable adjective. Genesis uses the verb.
  if (chapter === "psalms-1" && word.toLowerCase() === "blessed") {
    const prefix = audioRoot + "psalms-1-blessed";
    return { src: prefix + ".mp3", index: prefix + ".json" };
  }
  return { src: wordAudio(word), index: `${audioRoot}words.json?v=${audioEdition}` };
}
export function wordAudio(word: string) {
  const key = word.toLowerCase().replace(/['’]/g, "");
  return `${audioRoot}words/${encodeURIComponent(key)}.mp3?v=${audioEdition}`;
}
export const reference = (place: Place) =>
  `${themes[chapterKey(place)].title} ${place.chapter}:${place.verse}`;
export const idOf = ({ book, chapter, version, verse, index }: Entry) =>
  `${book}-${chapter}-${version}-${verse}-${index ?? "verse"}`;
export const plain = (word: string) => word.replace(/^[^a-z]+|[^a-z]+$/gi, "");

export type Track = {
  duration: number;
  starts: number[];
  ends: number[];
  peaks: number[];
};
type Reading = { text: string[]; tracks: Track[] };
export type Library = Record<ChapterKey, Record<Version, Reading> & { complete: boolean }>;

export async function loadLibrary(): Promise<Library> {
  async function loadChapter(key: ChapterKey) {
    const ref = chapters[key];
    const [chapter, web, kjv] = await Promise.all([
      api.chapter(ref.book, ref.chapter),
      ...versions.map(async (version) => {
        const res = await fetch(`${audioRoot}${key}-${version}.json`, { cache: "no-cache" });
        if (!res.ok) throw new Error("Áudio indisponível");
        return res.json() as Promise<Track[]>;
      }),
    ]);
    const aligned = (text: string, track: Track) => {
      const count = text.trim().split(/\s+/).length;
      return count === track.starts.length && count === track.ends.length;
    };
    const size = chapter.verses.length;
    if (
      chapter.book !== ref.book ||
      chapter.chapter !== ref.chapter ||
      !size ||
      size !== web.length ||
      size !== kjv.length ||
      size !== kjvTexts[key].length ||
      chapter.verses.some((v, i) =>
        v.verse_number !== i + 1 || !aligned(v.text, web[i]) || !aligned(kjvTexts[key][i], kjv[i])
      )
    ) {
      throw new Error("O áudio não corresponde ao texto deste capítulo.");
    }
    return {
      complete: chapter.complete === true,
      web: { text: chapter.verses.map((v) => v.text), tracks: web },
      kjv: { text: kjvTexts[key], tracks: kjv },
    };
  }
  const entries = await Promise.all(chapterKeys.map(async (key) => [key, await loadChapter(key)] as const));
  return Object.fromEntries(entries) as Library;
}
