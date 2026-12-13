export type WordInsight = {
  meaning: string;
  note: string;
  hebrew?: string;
  transliteration?: string;
  sourceMeaning?: string;
  ipa?: string;
};

export type ChapterInsights = Record<"web" | "kjv", WordInsight[][]>;

export function word(
  meaning: string,
  note: string,
  hebrew: string,
  transliteration: string,
  sourceMeaning: string,
  ipa: string,
): WordInsight {
  return { meaning, note, hebrew, transliteration, sourceMeaning, ipa };
}

export function grammar(meaning: string, note: string, ipa: string) {
  return { meaning, note, ipa };
}
