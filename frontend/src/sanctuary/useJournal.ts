import { useState } from "react";
import { useAuth } from "../auth";
import { idOf, type Entry, type Library } from "./library";

function readEntries(key: string, library: Library): Entry[] {
  try {
    const list: Entry[] = JSON.parse(localStorage.getItem(key) ?? "[]");
    return list.filter(({ book, verse, version, index }) => {
      const verseText = library[book]?.[version]?.text[verse - 1];
      return verseText && (index === undefined || !!verseText.split(/\s+/)[index]);
    });
  } catch {
    return [];
  }
}

export function useJournal(library: Library) {
  const { user } = useAuth();
  const key = "biblelingo.sanctuary.v1." + (user?.id ?? "guest");
  const [entries, setEntries] = useState(() => readEntries(key, library));
  const [localError, setLocalError] = useState(false);
  const has = (entry: Entry) => entries.some((other) => idOf(other) === idOf(entry));
  function toggle(entry: Entry) {
    const next = has(entry)
      ? entries.filter((other) => idOf(other) !== idOf(entry))
      : [entry, ...entries];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setLocalError(false);
    } catch {
      setLocalError(true);
    }
    setEntries(next);
  }
  return { entries, toggle, has, localError };
}
