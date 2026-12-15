import { useState } from "react";
import { useAuth } from "../auth";
import { readLocal, useTrial, writeLocal } from "../trial";
import { chapters, findChapter } from "./chapters";
import { idOf, type Entry, type Library } from "./library";

function readEntries(key: string, library: Library, trial?: string): Entry[] {
  try {
    const list: Entry[] = JSON.parse(readLocal(key, trial) ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.flatMap((entry) => {
      if (!entry) return [];
      const { book, verse, version, index } = entry;
      const chapter = findChapter(book, entry.chapter);
      if (!chapter || !Number.isInteger(verse) || (version !== "web" && version !== "kjv")) return [];
      const text = library[chapter][version].text[verse - 1];
      if (!text || (index !== undefined && (!Number.isInteger(index) || !text.split(/\s+/)[index]))) return [];
      return [{ ...entry, chapter: chapters[chapter].chapter }];
    });
  } catch {
    return [];
  }
}

export function useJournal(library: Library) {
  const { user } = useAuth();
  const trial = useTrial();
  const key = "biblelingo.sanctuary.v1." + (user?.id ?? "guest");
  const [entries, setEntries] = useState(() => readEntries(key, library, trial));
  const [localError, setLocalError] = useState(false);
  const has = (entry: Entry) => entries.some((other) => idOf(other) === idOf(entry));
  function toggle(entry: Entry) {
    const next = has(entry)
      ? entries.filter((other) => idOf(other) !== idOf(entry))
      : [entry, ...entries];
    try {
      writeLocal(key, JSON.stringify(next), trial);
      setLocalError(false);
    } catch {
      setLocalError(true);
    }
    setEntries(next);
  }
  return { entries, toggle, has, localError };
}
