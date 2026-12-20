// The keys double as audio prefixes. Keep the first two prefixes and links
// without a chapter compatible with the original catalog.
export const chapters = {
  psalms: { book: "psalms", chapter: 23 },
  genesis: { book: "genesis", chapter: 1 },
  "genesis-2": { book: "genesis", chapter: 2 },
  "psalms-1": { book: "psalms", chapter: 1 },
  "psalms-91": { book: "psalms", chapter: 91 },
} as const;

export type ChapterKey = keyof typeof chapters;
export type Book = (typeof chapters)[ChapterKey]["book"];
export type ChapterRef = { book: Book; chapter: number };
export const chapterKeys = Object.keys(chapters) as ChapterKey[];
export const books = [...new Set(chapterKeys.map((key) => chapters[key].book))];

export function findChapter(book: unknown, chapter?: unknown) {
  return chapterKeys.find((key) =>
    chapters[key].book === book && (chapter === undefined ? key === book : chapters[key].chapter === chapter),
  );
}

export function chapterKey({ book, chapter }: ChapterRef): ChapterKey {
  const key = findChapter(book, chapter);
  if (!key) throw new Error("Capítulo indisponível.");
  return key;
}
