import { useEffect, useState } from "react";
import { Check, Gem, MoonStar, Sparkles, Volume2 } from "lucide-react";
import type { OpeningProps } from "./opening";
import { boardFor, type Rest } from "./rest";
import { chime } from "./sound";
import "./rest.css";

type Point = [number, number];
const sky: Point[] = [
  [50, 16],
  [18, 42],
  [82, 42],
  [30, 78],
  [70, 78],
];
const rays: Point[] = [
  [50, 11],
  [80, 26],
  [84, 57],
  [66.5, 85],
  [33.5, 85],
  [16, 57],
  [20, 26],
];
function point([x, y]: Point) {
  return { left: x + "%", top: y + "%" };
}

type Board = {
  choices: string[];
  lit: string[];
  miss: string;
  pick: (word: string) => void;
  locked: boolean;
};

function Sky({ choices, lit, miss, pick, locked, game }: Board & { game: Rest }) {
  const path = lit.map((word) => sky[choices.indexOf(word)]);
  return (
    <div className="rs-board rs-sky">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {path.slice(1).map(([x, y], i) => (
          <line key={i} x1={path[i][0]} y1={path[i][1]} x2={x} y2={y} pathLength="1" />
        ))}
      </svg>
      {choices.map((word, i) => {
        const selected = lit.includes(word);
        const label = game.steps.find((s) => s.word === word)!.meaning;
        return (
          <button
            key={word}
            style={point(sky[i])}
            className={"rs-star " + (selected ? "lit" : miss === word ? "miss" : "")}
            disabled={locked || selected}
            onClick={() => pick(word)}
          >
            <img alt="" src="/game/star.webp" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Boat({ outfit }: { outfit?: string }) {
  return (
    <div className="rs-boat" aria-hidden="true">
      <img src={outfit ?? "/game/lumi.webp"} alt="" />
      <svg viewBox="0 0 142 120" fill="none">
        <defs>
          <linearGradient id="rs-canoe" x2="0" y2="1">
            <stop stopColor="#ffd97d" />
            <stop offset=".21" stopColor="#d96639" />
            <stop offset=".6" stopColor="#a63035" />
            <stop offset="1" stopColor="#622139" />
          </linearGradient>
        </defs>
        <ellipse cx="71" cy="104" rx="64" ry="8" fill="#00305e" opacity=".55" />
        <path
          d="M5 71Q64 84 137 71L119 98Q70 115 23 98Z"
          fill="url(#rs-canoe)"
          stroke="#461638"
          strokeWidth="4"
        />
        <path
          d="M6 70Q64 83 136 70M23 94Q70 108 119 94"
          stroke="#ffe08c"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M71 76L81 87L71 99L61 87Z" stroke="#fff4b0" fill="#38d4dc" />
        <path
          d="M5 100q19 9 37 6m9 6q38 3 54-2m10-6q13-1 22-7"
          stroke="#bcffff"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function Lake({ choices, lit, miss, pick, locked, outfit }: Board & { outfit?: string }) {
  const lane = choices.indexOf(locked ? lit[lit.length - 1] : miss);
  return (
    <div className={"rs-board rs-lake" + (lit.length === 4 ? " still" : "")}>
      <div className="rs-waves" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{ top: 7 * i + 1 + "%", left: ((i * 37) % 84) + "%", animationDelay: -i * 0.32 + "s" }}
          />
        ))}
      </div>
      <div className="rs-gates">
        {choices.map((word) => (
          <button
            key={word}
            disabled={locked}
            className={miss === word ? "miss" : locked && lit[lit.length - 1] === word ? "lit" : ""}
            onClick={() => pick(word)}
          >
            <Gem aria-hidden="true" />
            <span lang="en">{word}</span>
          </button>
        ))}
      </div>
      <div
        className={"rs-sail" + (locked ? " sailing" : miss ? " bump" : "")}
        style={{ left: lane < 0 ? "50%" : ((lane + 0.5) * 100) / 3 + "%" }}
      >
        <Boat outfit={outfit} />
      </div>
    </div>
  );
}

function Seal({ choices, lit, miss, pick, locked, finish }: Board & { finish: () => void }) {
  const full = lit.length === choices.length;
  return (
    <div className={"rs-board rs-seal" + (full ? " full" : "")}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="50" cy="50" rx="36" ry="39" />
        <ellipse cx="50" cy="50" rx="30" ry="33" />
        {rays.map(([x, y], i) => (
          <line
            key={i}
            className={lit.includes(choices[i]) ? "lit" : ""}
            x1="50"
            y1="50"
            x2={x}
            y2={y}
            pathLength="1"
          />
        ))}
      </svg>
      {choices.map((word, i) => {
        const selected = lit.includes(word);
        return (
          <button
            lang="en"
            key={word}
            className={"rs-ray " + (selected ? "lit" : miss === word ? "miss" : "")}
            style={point(rays[i])}
            disabled={locked || selected}
            onClick={() => pick(word)}
          >
            {selected ? <Check aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
            {word}
          </button>
        );
      })}
      <button className="rs-medal" aria-label="Recolher selo do sétimo dia" disabled={!full} onClick={finish}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + (i * 360) / 14 + " 50 50)"}
              fill="currentColor"
              d="M50 0L54 8 50 13 46 8Z"
            />
          ))}
        </svg>
        <b>7</b>
      </button>
    </div>
  );
}

export default function RestGame(props: OpeningProps & { game: Rest }) {
  const { game, sound, speaking, paused, say, stop, onComplete, onMiss, title, outfit } = props;
  const [deck] = useState(() => boardFor(game));
  const [index, setIndex] = useState(0);
  const [miss, setMiss] = useState("");
  const [correct, setCorrect] = useState(false);
  const { steps, kind } = game;
  const step = steps[index];
  const count = index + Number(correct);
  const full = count === steps.length;
  const medal = full && kind === "seal";
  const [before, after] = step.phrase.split(step.word);
  const auto = kind === "stars";
  useEffect(() => {
    if (auto && sound && !paused && !correct) void say(step.word);
    return stop;
  }, [sound, paused, auto, correct, step.word, say, stop]);
  useEffect(() => {
    if (!correct || paused || medal) return;
    const timer = window.setTimeout(
      () => {
        if (full) onComplete();
        else {
          setIndex(index + 1);
          setCorrect(false);
        }
      },
      full ? 1600 : 1250,
    );
    return () => clearTimeout(timer);
  }, [correct, paused, medal, full, onComplete, index]);

  function pick(word: string) {
    if (paused || correct) return;
    stop();
    if (word !== step.word) {
      setMiss(word);
      onMiss(step.word);
      if (sound) chime("miss");
      return;
    }
    setMiss("");
    setCorrect(true);
    if (sound) chime(count + 1 === steps.length ? "combo" : "link");
  }

  function guide() {
    if (medal) return "A bênção está completa! Toque no 7 para recolher o selo.";
    if (correct) return step.feedback;
    if (miss) return "Tente “" + (auto ? step.meaning : step.word) + "”. " + step.feedback;
    if (auto) return "Toque na estrela com a tradução da palavra em destaque.";
    if (kind === "lake") return "Toque no cristal que significa “" + step.meaning + "”.";
    return "Encontre “" + step.meaning + "” no selo para completar o trecho.";
  }

  const board = {
    choices: deck[index],
    lit: steps.slice(0, count).map((s) => s.word),
    miss,
    pick,
    locked: correct || paused,
  };
  return (
    <section className="rs-game">
      <div className="rs-head">
        <small>{title}</small>
        <h1>{medal ? "Sétimo dia!" : game.name}</h1>
        <div className="rs-meter" aria-label={count + " de " + steps.length}>
          {steps.map((s, i) => (
            <MoonStar key={s.word} className={i < count ? "lit" : ""} />
          ))}
        </div>
      </div>
      <div className="rs-cue">
        {sound && (
          <button
            onClick={() => void say(step.word)}
            aria-label="Ouvir palavra"
            className={speaking ? "playing" : ""}
            disabled={correct && !medal}
          >
            <Volume2 />
          </button>
        )}
        <strong lang="en">
          {before}
          <mark>{auto || correct ? step.word : "___"}</mark>
          {after}
        </strong>
      </div>
      {kind === "stars" ? (
        <Sky {...board} game={game} />
      ) : kind === "lake" ? (
        <Lake {...board} outfit={outfit} />
      ) : (
        <Seal
          {...board}
          finish={() => {
            if (paused || !medal) return;
            stop();
            if (sound) chime("evolve");
            onComplete();
          }}
        />
      )}
      <div role="status" className={"rs-guide " + (correct ? "right" : miss ? "wrong" : "")}>
        {guide()}
      </div>
    </section>
  );
}
