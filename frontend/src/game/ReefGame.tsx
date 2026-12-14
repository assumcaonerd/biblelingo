import { useEffect, useState, type PointerEvent } from "react";
import { Check, CopyPlus, Radar, Sparkles, Star, Volume2, Waves } from "lucide-react";
import { reefRounds, type Reef } from "./reef";
import { Boat, Fish, Islet, Parrot, Shell, Whale } from "./ReefArt";
import type { OpeningProps } from "./opening";
import { chime } from "./sound";
import "./reef.css";

type BoardProps = {
  options: string[];
  collected: string[];
  wrong: string;
  right: boolean;
  choose: (answer: string) => void;
};

function Flight({ options, wrong, right, collected, choose }: BoardProps) {
  const [drag, setDrag] = useState<{ x: number; y: number }>();
  const [hover, setHover] = useState("");
  const selected = right ? collected[collected.length - 1] : "";
  function move(e: PointerEvent<HTMLDivElement>, drop: boolean) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const board = e.currentTarget.parentElement!;
    const rect = board.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const target = x >= 0.5 && x <= 1 && y >= 0 && y < 1 ? options[Math.floor(y * 3)] : "";
    if (drop) {
      setDrag(undefined);
      setHover("");
      if (target) choose(target);
    } else {
      setHover(target);
      setDrag({ x: 100 * Math.max(0.1, Math.min(0.91, x)), y: 100 * Math.max(0.1, Math.min(0.9, y)) });
    }
  }
  return (
    <>
      <div className="rf-hoops">
        {options.map((answer, i) => (
          <button
            key={i}
            aria-label={answer}
            disabled={right}
            className={
              selected === answer ? "hit" : wrong === answer ? "miss" : hover === answer ? "aim" : ""
            }
            onClick={() => choose(answer)}
          >
            <i />
            <b>{answer}</b>
          </button>
        ))}
      </div>
      <div
        className={"rf-parrot" + (drag ? " dragging" : selected ? " soaring" : "")}
        aria-hidden="true"
        style={
          drag
            ? { left: drag.x + "%", top: drag.y + "%" }
            : selected
              ? { top: ((options.indexOf(selected) + 0.5) * 100) / 3 + "%" }
              : {}
        }
        onPointerDown={(e) => {
          if (e.isPrimary && !right) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => move(e, false)}
        onPointerUp={(e) => move(e, true)}
        onLostPointerCapture={() => {
          setDrag(undefined);
          setHover("");
        }}
      >
        <Parrot />
      </div>
    </>
  );
}

function Sonar({
  options,
  wrong,
  right,
  collected,
  choose,
  paused,
  sound,
}: BoardProps & Pick<OpeningProps, "paused" | "sound">) {
  const [pulse, setPulse] = useState(1);
  useEffect(() => {
    if (paused || !pulse) return;
    const timer = window.setTimeout(() => setPulse(0), 4200);
    return () => clearTimeout(timer);
  }, [pulse, paused]);
  return (
    <>
      <div className="rf-whale">
        <Whale />
      </div>
      <button
        className="rf-sonar-btn"
        aria-pressed={!!pulse}
        onClick={() => {
          if (sound) chime("link");
          setPulse((n) => n + 1);
        }}
      >
        <Radar />
        Sonar
      </button>
      {pulse > 0 && <i className="rf-pulse" key={pulse} />}
      <div className="rf-shells">
        {options.map((answer, i) => {
          const found = collected.includes(answer);
          return (
            <button
              key={answer}
              disabled={right || found}
              aria-label={answer}
              className={found ? "hit" : wrong === answer ? "miss" : ""}
              onClick={() => choose(answer)}
            >
              <Shell />
              <b>
                {found && <Check />}
                {pulse || found || wrong ? answer : i + 1}
              </b>
            </button>
          );
        })}
      </div>
    </>
  );
}

const shoal = [
  [18, 39],
  [36, 46],
  [54, 38],
  [69, 47],
  [20, 59],
  [38, 30],
  [49, 60],
  [75, 29],
  [84, 57],
  [8, 26],
  [60, 22],
  [30, 53],
];
const commands = [Sparkles, CopyPlus, Waves];

function School({ options, collected, right, wrong, choose }: BoardProps) {
  const n = collected.length;
  return (
    <>
      {n >= 3 && (
        <div className="rf-flock">
          {Array.from({ length: n === 3 ? 2 : 5 }, (_, i) => (
            <span key={i}>
              <Parrot />
            </span>
          ))}
        </div>
      )}
      {n === 0 && (
        <div className="rf-eggs">
          <i />
          <i />
        </div>
      )}
      {shoal.slice(0, [0, 2, 4, 12, 12][n]).map(([x, y], i) => (
        <div className="rf-fish" key={i} style={{ left: x + "%", top: y + "%" }}>
          <span style={{ animationDelay: -i * 0.37 + "s" }}>
            <Fish />
          </span>
        </div>
      ))}
      <div className="rf-actions">
        {options.map((answer, i) => {
          const Icon = commands[i];
          return (
            <button
              key={answer}
              disabled={right}
              onClick={() => choose(answer)}
              className={right && answer === collected[n - 1] ? "hit" : wrong === answer ? "miss" : ""}
            >
              <Icon />
              {answer}
            </button>
          );
        })}
      </div>
    </>
  );
}

const islands = [
  [20, 79],
  [73, 75],
  [40, 52],
  [80, 30],
  [22, 16],
];
function Islands({ options, collected, wrong, right, choose }: BoardProps) {
  const last = options.indexOf(collected[collected.length - 1]);
  const [x, y] = islands[last] ?? [48, 87];
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="rf-course" aria-hidden="true">
        <path d="M20 79 Q52 94 73 75 T40 52 Q18 28 80 30 Q49 19 22 16" />
      </svg>
      {options.map((answer, i) => {
        const found = collected.includes(answer);
        return (
          <button
            key={answer}
            disabled={right || found}
            aria-label={answer}
            style={{ left: islands[i][0] + "%", top: islands[i][1] + "%" }}
            className={"rf-islet " + (found ? "hit" : wrong === answer ? "miss" : "")}
            onClick={() => choose(answer)}
          >
            <Islet />
            <b>
              {found && <Check />}
              {i + 1}
            </b>
          </button>
        );
      })}
      <div
        className="rf-boat"
        style={{ left: (last < 0 ? x : x < 50 ? x + 20 : x - 20) + "%", top: y + "%" }}
      >
        <Boat />
      </div>
    </>
  );
}

export default function ReefGame({
  game,
  title,
  say,
  stop,
  sound,
  speaking,
  paused,
  onMiss,
  onComplete,
}: OpeningProps & { game: Reef }) {
  const [rounds] = useState(() => reefRounds(game.kind));
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(false);
  const [wrong, setWrong] = useState("");
  const { word, cue, answer, options, feedback } = rounds[index];
  const [before, after] = cue.split(word);
  const count = index + Number(right);

  useEffect(() => {
    if (sound && !paused && !right) void say(word);
    return stop;
  }, [paused, right, say, sound, stop, word]);
  useEffect(() => {
    if (!right || paused) return;
    const timer = window.setTimeout(() => {
      if (index === rounds.length - 1) onComplete();
      else {
        setIndex(index + 1);
        setRight(false);
      }
    }, 1150);
    return () => clearTimeout(timer);
  }, [index, onComplete, paused, right, rounds.length]);

  function choose(value: string) {
    if (paused || right) return;
    stop();
    if (value !== answer) {
      setWrong(value);
      onMiss(word);
      if (sound) chime("miss");
      return;
    }
    setWrong("");
    setRight(true);
    if (sound) chime(index === rounds.length - 1 ? "combo" : "hit");
  }
  const board = { options, choose, wrong, right, collected: rounds.slice(0, count).map((r) => r.answer) };
  return (
    <section className="rf-game">
      <div className="rf-guide">
        <small>{title}</small>
        <h1>{game.name}</h1>
        <div className="rf-score" aria-label={count + " de " + rounds.length}>
          {rounds.map((_, i) => (
            <Star key={i} className={i < count ? "lit" : ""} />
          ))}
        </div>
      </div>
      <div className="rf-cue">
        {sound && (
          <button
            aria-label="Ouvir palavra"
            disabled={right}
            className={speaking ? "playing" : ""}
            onClick={() => void say(word)}
          >
            <Volume2 />
          </button>
        )}
        <strong>
          {before}
          <mark>{word}</mark>
          {after}
        </strong>
      </div>
      <div className={"rf-board rf-" + game.kind}>
        <div className="rf-glints" aria-hidden="true">
          {Array.from({ length: 17 }, (_, i) => (
            <i key={i} style={{ left: ((7 + i * 38) % 100) + "%", animationDelay: -i * 0.67 + "s" }} />
          ))}
        </div>
        {game.kind === "flight" ? (
          <Flight {...board} />
        ) : game.kind === "sonar" ? (
          <Sonar {...board} paused={paused} sound={sound} />
        ) : game.kind === "school" ? (
          <School {...board} />
        ) : (
          <Islands {...board} />
        )}
        {right && (
          <div className="rf-burst" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + i * 36 + "deg)" }}>
                <Star />
              </i>
            ))}
          </div>
        )}
      </div>
      <div role="status" className={"rf-help" + (right ? " right" : wrong ? " wrong" : "")}>
        {right ? feedback : wrong ? word + " → " + answer + ". Tente de novo!" : game.hint}
      </div>
    </section>
  );
}
