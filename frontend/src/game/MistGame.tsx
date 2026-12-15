import { useEffect, useState, type PointerEvent } from "react";
import { BookOpen, Check, Compass, Droplet, Sparkles, Volume2, Wind, X } from "lucide-react";
import { deal, windTarget, type Mist, type Rounds } from "./mist";
import type { OpeningProps } from "./opening";
import { chime } from "./sound";
import "./rest.css";
import "./mist.css";

type Board = {
  rounds: Rounds;
  index: number;
  count: number;
  miss: string;
  locked: boolean;
  pick: (choice: string) => void;
};

function Mosaic({ rounds, count, locked, miss, pick }: Board) {
  return (
    <div className="rs-board mg-mosaic">
      {rounds[0].options.map((choice) => {
        const open = rounds.slice(0, count).some((r) => r.answer === choice);
        return (
          <button
            key={choice}
            disabled={locked || open}
            className={open ? "open" : choice === miss ? "miss" : ""}
            onClick={() => pick(choice)}
          >
            <Compass aria-hidden="true" />
            <span>{choice}</span>
          </button>
        );
      })}
    </div>
  );
}

function Field({ rounds, index, locked, miss, count, pick }: Board) {
  const [show, setShow] = useState(false);
  const [start, setStart] = useState<number>();
  const [shift, setShift] = useState(0);
  const step = rounds[index];
  const [before, after] = step.phrase.split(step.word);
  const done = count > index;
  const offset = done ? (step.answer === "Sim" ? 18 : -18) : shift;
  return (
    <div className="rs-board mg-field">
      <div
        className="mg-paper"
        style={{ transform: "translateX(" + offset + "px) rotate(" + offset / 7 + "deg)" }}
        onPointerDown={(e) => {
          if (locked || !e.isPrimary || (e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setStart(e.clientX);
        }}
        onPointerMove={(e) => {
          if (start !== undefined && e.isPrimary) setShift(Math.min(68, Math.max(-68, e.clientX - start)));
        }}
        onPointerUp={(e) => {
          if (start === undefined || !e.isPrimary) return;
          const dx = e.clientX - start;
          setStart(undefined);
          setShift(0);
          if (Math.abs(dx) >= 40) pick(step.options[Number(dx > 0)]);
        }}
        onPointerCancel={() => {
          setStart(undefined);
          setShift(0);
        }}
      >
        <BookOpen aria-hidden="true" />
        <strong lang="en">
          {before}
          <mark>{step.word}</mark>
          {after}
        </strong>
        {show || done || miss ? (
          <span>{step.meaning}</span>
        ) : (
          <button disabled={locked} onClick={() => setShow(true)}>
            Ver tradução
          </button>
        )}
      </div>
      <div className="mg-votes">
        {step.options.map((choice, i) => (
          <button
            key={choice}
            disabled={locked}
            className={choice === miss ? "miss" : done && choice === step.answer ? "lit" : ""}
            onClick={() => pick(choice)}
          >
            {i ? <Check /> : <X />}
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}

function Trail({ rounds, index, count, locked, miss, pick }: Board) {
  const y = (i: number) => 86 - 24 * i;
  const x = (j: number) => 24 + 52 * j;
  return (
    <div className="rs-board mg-trail">
      <div className="mg-fog" style={{ bottom: count * 22 - 12 + "%" }} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {rounds.slice(0, count).map((step, i) => {
          const prev = rounds[i - 1];
          const from = i ? x(prev.options.indexOf(prev.answer)) : 50;
          const to = x(step.options.indexOf(step.answer));
          return (
            <path
              key={step.word}
              pathLength="1"
              d={`M ${from} ${y(i - 1)} Q 50 ${y(i) + 12} ${to} ${y(i)}`}
            />
          );
        })}
      </svg>
      {rounds.map((step, i) =>
        step.options.map((choice, j) => {
          const lit = i < count && step.answer === choice;
          return (
            <button
              key={choice}
              disabled={locked || i !== index}
              lang="en"
              style={{ left: x(j) + "%", top: y(i) + "%" }}
              className={lit ? "lit" : miss === choice ? "miss" : !locked && i === count ? "active" : ""}
              onClick={() => pick(choice)}
            >
              {lit && <Check />}
              {choice}
            </button>
          );
        }),
      )}
    </div>
  );
}

function point(e: PointerEvent) {
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
  return { x: (e.clientX - left) / width, y: (e.clientY - top) / height };
}

function Breath({ rounds, index, count, locked, miss, pick }: Board) {
  const [drag, setDrag] = useState<{ x: number; y: number }>();
  const step = rounds[index];
  const done = count > index;
  const target = done ? step.options.indexOf(step.answer) : drag ? windTarget(drag.x, drag.y) : -1;
  const tip = target >= 0 ? { x: (target + 0.5) / 3, y: 0.13 } : drag;
  return (
    <div
      className="rs-board mg-wind"
      onPointerDown={(e) => {
        if (locked || !e.isPrimary || (e.target as Element).closest("button")) return;
        const pos = point(e);
        if (pos.y < 0.54) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(pos);
      }}
      onPointerMove={(e) => {
        if (drag && e.isPrimary) setDrag(point(e));
      }}
      onPointerUp={(e) => {
        if (!drag || !e.isPrimary) return;
        setDrag(undefined);
        const pos = point(e);
        const lane = windTarget(pos.x, pos.y);
        if (lane >= 0) pick(step.options[lane]);
      }}
      onPointerCancel={() => setDrag(undefined)}
    >
      {tip && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d={`M50 85 C18 53 76 65 ${tip.x * 100} ${tip.y * 100}`} />
        </svg>
      )}
      <div className="mg-lanes">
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
        className="mg-orb"
        aria-hidden="true"
        style={drag ? { left: drag.x * 100 + "%", top: drag.y * 100 + "%" } : undefined}
      >
        <Wind />
      </span>
      {done && (
        <div className="mg-burst" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ rotate: i * 30 + "deg" }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MistGame({
  game,
  title,
  paused,
  sound,
  say,
  stop,
  speaking,
  onComplete,
  onMiss,
}: OpeningProps & { game: Mist }) {
  const [rounds] = useState(() => deal(game));
  const [index, setIndex] = useState(0);
  const [miss, setMiss] = useState("");
  const [correct, setCorrect] = useState(false);
  const { kind } = game;
  const step = rounds[index];
  const count = index + Number(correct);
  const full = count === rounds.length;
  const [before, after] = step.phrase.split(step.word);
  const auto = kind === "mosaic" || kind === "breath";
  useEffect(() => {
    if (auto && sound && !paused && !correct) void say(step.word);
    return stop;
  }, [sound, paused, correct, auto, say, stop, step.word]);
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
      full ? 2000 : 1450,
    );
    return () => clearTimeout(timer);
  }, [correct, paused, full, index, onComplete]);

  function pick(choice: string) {
    if (paused || correct) return;
    stop();
    if (choice !== step.answer) {
      setMiss(choice);
      onMiss(step.word);
      if (sound) chime("miss");
      return;
    }
    setMiss("");
    setCorrect(true);
    if (sound) chime(index === rounds.length - 1 ? "combo" : "link");
  }

  function guide() {
    if (correct) return step.feedback;
    if (miss) return "Tente “" + step.answer + "”. " + step.feedback;
    if (kind === "mosaic") return "Toque na tradução para revelar o mosaico.";
    if (kind === "field") return "Sem chuva, plantas ou lavrador. Deslize a carta ou toque em Não ou Sim.";
    if (kind === "trail") return "Suba pela pedra que significa “" + step.meaning + "”.";
    return "Arraste a luz até “" + step.meaning + "” em inglês ou toque na palavra.";
  }
  const board = { rounds, index, count, miss, pick, locked: paused || correct };
  const Icon = kind === "trail" ? Droplet : Sparkles;
  return (
    <section className="rs-game">
      <div className="rs-head">
        <small>{title}</small>
        <h1>{game.name}</h1>
        <div className="rs-meter" aria-label={count + " de " + rounds.length}>
          {rounds.map((s, i) => (
            <Icon key={s.word} className={i < count ? "lit" : ""} />
          ))}
        </div>
      </div>
      <div className="rs-cue">
        {sound && (
          <button
            onClick={() => void say(step.word)}
            aria-label="Ouvir palavra"
            className={speaking ? "playing" : ""}
            disabled={board.locked}
          >
            <Volume2 />
          </button>
        )}
        <strong lang="en">
          {kind !== "field" && before}
          <mark>{kind === "mosaic" || kind === "field" || correct ? step.word : "___"}</mark>
          {kind !== "field" && after}
        </strong>
      </div>
      {kind === "mosaic" ? (
        <Mosaic {...board} />
      ) : kind === "field" ? (
        <Field key={index} {...board} />
      ) : kind === "trail" ? (
        <Trail {...board} />
      ) : (
        <Breath key={index} {...board} />
      )}
      <div role="status" className={"rs-guide " + (correct ? "right" : miss ? "wrong" : "")}>
        {guide()}
      </div>
    </section>
  );
}
