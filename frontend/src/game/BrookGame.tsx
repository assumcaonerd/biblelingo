import { useEffect, useState, type PointerEvent } from "react";
import { Check, Droplet, Eye, Footprints, Moon, Sparkles, Sun, Volume2 } from "lucide-react";
import { type Brook, deal, streamTarget } from "./brook";
import type { OpeningProps } from "./opening";
import { chime } from "./sound";
import "./brook.css";

type Board = {
  rounds: ReturnType<typeof deal>;
  index: number;
  count: number;
  miss: string;
  pick: (choice: string) => void;
  locked: boolean;
};

function Paths({ rounds, index, count, miss, pick, locked, outfit }: Board & { outfit?: string }) {
  const step = rounds[index];
  const chosen = count > index ? step.options.indexOf(step.answer) : -1;
  return (
    <div className="rs-board bk-paths">
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {["M50 86 C50 60 49 55 25 40", "M50 86 C50 60 51 55 75 40"].map((d, i) => (
          <path key={d} d={d} className={i === chosen ? "flow" : ""} pathLength="1" />
        ))}
      </svg>
      <div className="bk-fork">
        {step.options.map((choice, i) => (
          <button
            key={choice}
            disabled={locked}
            className={i === chosen ? "lit" : miss === choice ? "miss" : ""}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <img src={outfit ?? "/game/lumi.webp"} alt="" className="bk-lumi" data-side={chosen} />
      <div className="bk-steps" aria-hidden="true">
        {rounds
          .filter((_, i) => i % 2 === 0)
          .map((r, i) => (
            <span key={r.word} lang="en" className={i * 2 + 2 <= count ? "earned" : ""}>
              {i * 2 + 2 <= count ? <Check /> : <Footprints />}
              {i * 2 <= index ? r.word : "?"}
            </span>
          ))}
      </div>
    </div>
  );
}

function Memory({ rounds, index, count, miss, pick, locked }: Board) {
  const [peek, setPeek] = useState(true);
  useEffect(() => {
    if (!peek || locked) return;
    const timer = window.setTimeout(() => setPeek(false), 3000);
    return () => clearTimeout(timer);
  }, [locked, peek]);
  return (
    <div className="rs-board bk-memory">
      <button className="bk-peek" aria-pressed={peek} disabled={locked} onClick={() => setPeek(!peek)}>
        <Eye />
        Espiar
      </button>
      <div className="bk-grid">
        {rounds[index].options.map((choice, i) => {
          const found = rounds.slice(0, count).some((r) => r.word === choice);
          const show = peek || found || miss === choice;
          const Face = i % 2 ? Moon : Sun;
          return (
            <button
              key={choice}
              lang="en"
              aria-label={choice}
              disabled={locked || found}
              className={found ? "lit" : miss === choice ? "miss" : peek ? "open" : ""}
              onClick={() => {
                setPeek(false);
                pick(choice);
              }}
            >
              {show ? (
                <>
                  {found ? <Check /> : <Face />}
                  {choice}
                </>
              ) : (
                <Face />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const lanes = [16.67, 50, 83.33];
const fruit = [
  [29, 21],
  [71, 18],
  [43, 10],
  [57, 23],
  [14, 30],
  [86, 30],
];
function Roots({ rounds, index, count, miss, pick, locked }: Board) {
  const [drag, setDrag] = useState<{ id: number; x: number; y: number }>();
  const step = rounds[index];
  const target = drag ? streamTarget(drag.x, drag.y) : count > index ? step.options.indexOf(step.answer) : -1;
  // Snap above the lane so the finger and the drop don't both cover the answer.
  const drop = drag && target >= 0 ? { x: lanes[target] / 100, y: 0.405 } : drag;
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      id: e.pointerId,
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };
  return (
    <div
      className="rs-board bk-roots"
      onPointerDown={(e) => {
        if (
          locked ||
          !e.isPrimary ||
          e.button !== 0 ||
          point(e).y < 0.745 ||
          (e.target as Element).closest("button")
        )
          return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(point(e));
      }}
      onPointerMove={(e) => {
        if (drag?.id === e.pointerId) setDrag(point(e));
      }}
      onPointerCancel={() => setDrag(undefined)}
      onLostPointerCapture={() => setDrag(undefined)}
      onPointerUp={(e) => {
        if (drag?.id !== e.pointerId) return;
        const { x, y } = point(e);
        setDrag(undefined);
        const lane = streamTarget(x, y);
        if (lane >= 0) pick(step.options[lane]);
      }}
    >
      <div className="bk-tree" style={{ filter: "saturate(" + (0.18 + count * 0.17) + ")" }} />
      {fruit.slice(0, count).map(([x, y]) => (
        <span key={x} className="bk-fruit" style={{ left: x + "%", top: y + "%" }} aria-hidden="true">
          ✦
        </span>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {lanes.map((x, i) => (
          <path
            key={x}
            d={"M50 86 Q" + x + " 80 " + x + " 61 T50 49"}
            className={i === target ? "flow" : ""}
            pathLength="1"
          />
        ))}
      </svg>
      <div className="bk-lanes">
        {step.options.map((choice, i) => (
          <button
            key={choice}
            lang="en"
            disabled={locked}
            className={target === i ? "lit" : miss === choice ? "miss" : ""}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <span
        className="bk-drop"
        aria-hidden="true"
        style={drop ? { left: drop.x * 100 + "%", top: drop.y * 100 + "%" } : undefined}
      >
        <Droplet />
      </span>
    </div>
  );
}

export default function BrookGame({
  game,
  title,
  sound,
  say,
  stop,
  speaking,
  paused,
  onComplete,
  onMiss,
  outfit,
}: OpeningProps & { game: Brook }) {
  const [rounds] = useState(() => deal(game));
  const [index, setIndex] = useState(0);
  const [miss, setMiss] = useState("");
  const [correct, setCorrect] = useState(false);
  const step = rounds[index];
  const count = index + Number(correct);
  const full = count === rounds.length;
  const [before, after] = step.phrase.split(step.word);
  const { kind } = game;
  useEffect(() => {
    if (sound && !paused && !correct) void say(step.word);
    return stop;
  }, [sound, paused, correct, say, stop, step.word]);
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

  function guide() {
    if (correct) return step.feedback;
    if (miss) {
      if (kind === "paths")
        return "Aqui, “" + step.word + "” significa “" + step.meaning + "”. Tente de novo.";
      if (kind === "memory")
        return "“" + step.word + "” significa “" + step.meaning + "”. Toque em Espiar para rever as cartas.";
      return "Procure “" + step.word + "” para dizer “" + step.meaning + "”.";
    }
    if (kind === "paths") return "Toque na placa com o sentido de “" + step.word + "”.";
    if (kind === "memory") return "Ache “" + step.meaning + "” em inglês. Use Espiar se precisar.";
    return "Arraste a gota ou toque em “" + step.meaning + "” em inglês.";
  }
  const board = { rounds, index, count, miss, pick, locked: paused || correct };
  const Icon = kind === "paths" ? Footprints : kind === "roots" ? Droplet : Sparkles;
  return (
    <section className="rs-game">
      <div className="rs-head">
        <small>{title}</small>
        <h1>{game.name}</h1>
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
          <mark>{kind === "paths" || correct ? step.word : "___"}</mark>
          {after}
        </strong>
      </div>
      {kind === "paths" ? (
        <Paths {...board} outfit={outfit} />
      ) : kind === "memory" ? (
        <Memory {...board} />
      ) : (
        <Roots {...board} />
      )}
      <div className={"rs-guide " + (correct ? "right" : miss ? "wrong" : "")} role="status">
        {guide()}
      </div>
    </section>
  );
}
