import { api } from "../api";
import psalms from "./content/psalms-kjv.json";
import genesis from "./content/genesis-kjv.json";

export type Book = "psalms" | "genesis";
export type Version = "web" | "kjv";
export type Place = { book: Book; verse: number; version: Version };
export type Entry = Place & { index?: number };

export type ChapterTheme = {
  title: string;
  chapter: number;
  subtitle: string;
  focus: string[];
  history: string;
  comparison: string[];
};

export const themes: Record<Book, ChapterTheme> = {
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
    focus: ["beginning", "deep", "light", "darkness", "day", "waters", "made", "called", "land", "seas"],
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
    ],
  },
};

export const books: Book[] = ["psalms", "genesis"];
export const versions: Version[] = ["web", "kjv"];
export const editions = { web: "World English Bible", kjv: "King James Version" };
export const audioRoot = "/sanctuary/audio/";
export const reference = ({ book, verse }: Place) =>
  `${themes[book].title} ${themes[book].chapter}:${verse}`;
export const idOf = ({ book, version, verse, index }: Entry) =>
  `${book}-${version}-${verse}-${index ?? "verse"}`;
export const plain = (word: string) => word.replace(/^[^a-z]+|[^a-z]+$/gi, "");

export type Track = {
  duration: number;
  starts: number[];
  ends: number[];
  peaks: number[];
};
export type Library = Record<Book, Record<Version, { text: string[]; tracks: Track[] }>>;

export async function loadLibrary(): Promise<Library> {
  async function loadBook(book: Book) {
    const [chapter, web, kjv] = await Promise.all([
      api.chapter(book, themes[book].chapter),
      ...versions.map(async (version) => {
        const res = await fetch(`${audioRoot}${book}-${version}.json`);
        if (!res.ok) throw new Error("Áudio indisponível");
        return res.json() as Promise<Track[]>;
      }),
    ]);
    if (
      chapter.verses.length !== web.length ||
      chapter.verses.some(
        (v, i) => v.verse_number !== i + 1 || v.text.trim().split(/\s+/).length !== web[i].starts.length,
      )
    ) {
      throw new Error("O áudio não corresponde ao texto deste capítulo.");
    }
    return {
      web: { text: chapter.verses.map((v) => v.text), tracks: web },
      kjv: { text: book === "psalms" ? psalms : genesis, tracks: kjv },
    };
  }
  const [p, g] = await Promise.all(books.map(loadBook));
  return { psalms: p, genesis: g };
}
