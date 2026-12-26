import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import type { Board } from "./PsalmRounds";
import { missions } from "./missions";
import { story } from "./progress";
import "./psalmMemory.css";

export default function PsalmMemory({
  rounds,
  index,
  count,
  miss,
  pick,
  locked,
  chapter,
  firstVerse = 1,
  className,
}: Board & { chapter: number; firstVerse?: number; className: string }) {
  const first = missions.findIndex(
    (m) => m.book === "psalms" && m.chapter === chapter && m.verse === firstVerse,
  );
  return (
    <div className={"rs-board psalm-cards " + className}>
      {rounds[index].options.map((choice) => {
        const n = rounds.findIndex((c) => c.word === choice);
        const found = n < count;
        return (
          <button
            key={choice}
            aria-label={choice}
            lang="en"
            disabled={locked || found}
            className={found ? "lit" : miss === choice ? "miss" : ""}
            style={{ "--picture": "url(" + story(first + n) + ")" } as CSSProperties}
            onClick={() => pick(choice)}
          >
            {found && (
              <b>
                {n + firstVerse}
                <Check />
              </b>
            )}
            <span>{choice}</span>
          </button>
        );
      })}
    </div>
  );
}
