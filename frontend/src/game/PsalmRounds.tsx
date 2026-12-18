import { useEffect, useState, type ReactNode } from "react";
import { Volume2, type LucideIcon } from "lucide-react";
import type { OpeningProps } from "./opening";
import { chime } from "./sound";

type Round = {
  word: string;
  phrase: string;
  meaning: string;
  feedback: string;
  options: string[];
  answer: string;
};
export type Board = {
  rounds: Round[];
  index: number;
  count: number;
  miss: string;
  pick: (choice: string) => void;
  locked: boolean;
};

type Props = OpeningProps & {
  name: string;
  icon: LucideIcon;
  auto?: boolean;
  reveal?: boolean;
  deal: () => Round[];
  label?: (index: number) => string;
  guide: (step: Round, miss: string) => string;
  children: (board: Board) => ReactNode;
};

// Deal once per challenge. Changing an answer or the board animation must never replay the audio.
export default function PsalmRounds({
  title,
  sound,
  say,
  stop,
  speaking,
  paused,
  onComplete,
  onMiss,
  name,
  icon: Icon,
  auto = true,
  reveal = false,
  deal,
  label,
  guide,
  children,
}: Props) {
  const [rounds] = useState(deal);
  const [index, setIndex] = useState(0);
  const [miss, setMiss] = useState("");
  const [correct, setCorrect] = useState(false);
  const step = rounds[index];
  const count = index + Number(correct);
  const full = count === rounds.length;
  const [before, after] = step.phrase.split(step.word);
  useEffect(() => {
    if (auto && sound && !paused && !correct) void say(step.word);
    return stop;
  }, [auto, sound, paused, correct, say, stop, step.word]);
  useEffect(() => {
    if (!correct || paused) return;
    const timer = window.setTimeout(
      () => {
        if (full) onComplete();
        else {
          setIndex(index + 1);
          setCorrect(false);
        }
      },
      full ? 2650 : step.feedback.length > 50 ? 2250 : 1750,
    );
    return () => clearTimeout(timer);
  }, [correct, paused, index, full, onComplete, step.feedback.length]);

  function pick(choice: string) {
    if (paused || correct) return;
    stop();
    if (choice !== step.answer) {
      setMiss(choice);
      onMiss(step.word);
      if (sound) chime("miss");
    } else {
      setMiss("");
      setCorrect(true);
      if (sound) chime(index === rounds.length - 1 ? "combo" : "link");
    }
  }

  const board = { rounds, index, count, miss, pick, locked: paused || correct };
  return (
    <section className="rs-game">
      <div className="rs-head">
        <small>{typeof label === "function" ? label(index) : title}</small>
        <h1>{name}</h1>
        <div className="rs-meter" aria-label={count + " de " + rounds.length}>
          {rounds.map((r, i) => (
            <Icon key={r.word} className={i < count ? "lit" : ""} />
          ))}
        </div>
      </div>
      <div className="rs-cue">
        {sound && (
          <button
            aria-label="Ouvir palavra"
            disabled={board.locked}
            className={speaking ? "playing" : ""}
            onClick={() => void say(step.word)}
          >
            <Volume2 />
          </button>
        )}
        <strong lang="en">
          {before}
          <mark>{reveal || correct ? step.word : "___"}</mark>
          {after}
        </strong>
      </div>
      {children(board)}
      <div className={"rs-guide " + (correct ? "right" : miss ? "wrong" : "")} role="status">
        {correct ? step.feedback : guide(step, miss)}
      </div>
    </section>
  );
}
