import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Delete, Lightbulb, Volume2 } from "lucide-react";
import { chime } from "./sound";
import { skyContext, tilesFor, type SkyWord } from "./sky";
import { passage } from "./progress";

type Point = { x: number; y: number };
type Props = {
  word: SkyWord;
  assisted: boolean;
  review: boolean;
  sound: boolean;
  listen: () => void;
  speaking: boolean;
  failed: boolean;
  help: () => void;
  solve: (clean: boolean) => void;
};

function point(i: number, total: number): Point {
  const angle = (2 * Math.PI * i) / total;
  return { x: 50 + 38 * Math.sin(angle), y: 50 - 38 * Math.cos(angle) };
}
function prefix(answer: string, attempt: string) {
  let n = 0;
  while (n < attempt.length && answer[n] === attempt[n]) n++;
  return n;
}
export default function StarWheel({
  word,
  assisted,
  review,
  sound,
  listen,
  speaking,
  failed,
  help,
  solve,
}: Props) {
  const [tiles] = useState(() => tilesFor(word.key));
  const [chosen, mark] = useState<number[]>([]);
  const [trail, setTrail] = useState<Point | null>(null);
  const [state, setState] = useState<"play" | "oops" | "won">("play");
  const [given, hint] = useState("");
  const gesture = useRef<number | null>(null);
  const path = useRef<number[]>([]);
  const locked = useRef(false);
  const centers = tiles.map((_, i) => point(i, tiles.length));
  const attempt = chosen.map((n) => tiles[n]).join("");
  const ok = prefix(word.key, attempt);
  const won = state === "won";
  function change(next: number[]) {
    path.current = next;
    mark(next);
  }
  useEffect(() => {
    if (state !== "oops") return;
    const timeout = window.setTimeout(() => {
      change(path.current.slice(0, ok));
      locked.current = false;
      setState("play");
    }, 720);
    return () => clearTimeout(timeout);
  }, [state, ok]);

  function play(next: number[], withHint = false) {
    if (locked.current) return;
    change(next);
    hint(withHint ? tiles[next[next.length - 1]] : "");
    const formed = next.map((n) => tiles[n]).join("");
    if (formed.length !== word.key.length) {
      if (sound) chime("tap");
      return;
    }
    locked.current = true;
    gesture.current = null;
    setTrail(null);
    if (formed === word.key) {
      setState("won");
      solve(!assisted && !withHint);
    } else {
      if (sound) chime("miss");
      setState("oops");
      help();
    }
  }
  function reveal() {
    if (locked.current) return;
    const start = chosen.slice(0, ok);
    const next = tiles.findIndex((t, i) => !start.includes(i) && t === word.key[ok]);
    if (next < 0) return;
    help();
    play([...start, next], true);
  }
  function undo() {
    if (locked.current) return;
    hint("");
    change(path.current.slice(0, -1));
    if (sound) chime("tap");
  }
  function pointer(ev: PointerEvent<HTMLDivElement>, start: boolean) {
    if (locked.current || !ev.isPrimary || ev.button > 0) return;
    if (!start && gesture.current !== ev.pointerId) return;
    const bounds = ev.currentTarget.getBoundingClientRect();
    const x = ((ev.clientX - bounds.left) * 100) / bounds.width;
    const y = ((ev.clientY - bounds.top) * 100) / bounds.height;
    const id = centers.findIndex((c) => Math.hypot(c.x - x, c.y - y) < (start ? 12 : 8.5));
    if (start) {
      if (id < 0) return;
      gesture.current = ev.pointerId;
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } else setTrail({ x, y });
    if (id >= 0 && !path.current.includes(id)) play([...path.current, id]);
  }
  function release() {
    gesture.current = null;
    setTrail(null);
  }

  const points = chosen.map((i) => centers[i]);
  if (trail && points.length) points.push(trail);
  return (
    <section className={"sky-puzzle " + state} aria-label="Monte a palavra">
      <div className="sky-prompt">
        <small>{review ? "Revisão · " : ""}Como se diz em inglês?</small>
        <h2>{word.pt}</h2>
        <div
          className="sky-slots"
          lang="en"
          role="status"
          aria-label={"Resposta com " + word.key.length + " letras"}
        >
          {Array.from(word.key).map((_, i) => (
            <span
              key={i}
              className={
                (i < chosen.length ? "typed " : "") +
                (state === "oops" && i >= ok ? "bad" : i === chosen.length ? "next" : "")
              }
            >
              {attempt[i] || ""}
            </span>
          ))}
        </div>
      </div>
      <p className="sky-guide" aria-live="polite">
        {won
          ? word.en + " · " + passage(word.level)
          : state === "oops"
            ? "Tente de novo a partir da letra " + (ok + 1) + "."
            : failed
              ? "Áudio indisponível. Use a dica."
              : given
                ? "A letra é " + given.toUpperCase() + ". Continue!"
                : (skyContext(word.key) ?? "Toque nas letras ou ligue-as com o dedo.")}
      </p>
      <div
        className="sky-board"
        style={
          { "--coin-size": tiles.length >= 9 ? "18.7%" : tiles.length > 6 ? "20.5%" : "22%" } as CSSProperties
        }
      >
        <div
          className="sky-wheel"
          onPointerDown={(e) => pointer(e, true)}
          onPointerMove={(e) => pointer(e, false)}
          onPointerCancel={release}
          onPointerUp={release}
          onLostPointerCapture={release}
        >
          <svg className="sky-trace" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="38" />
            {points.length > 1 && <polyline points={points.map((p) => p.x + "," + p.y).join(" ")} />}
          </svg>
          {tiles.map((tile, i) => (
            <button
              type="button"
              key={i}
              className="sky-coin"
              style={{ left: centers[i].x + "%", top: centers[i].y + "%" }}
              aria-pressed={chosen.includes(i)}
              disabled={state !== "play"}
              onClick={(e) => {
                if (e.detail === 0 && !chosen.includes(i)) play([...chosen, i]);
              }}
            >
              {tile.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            className={"sky-speaker" + (speaking ? " ringing" : "")}
            aria-label="Ouvir palavra"
            onClick={listen}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <Volume2 />
          </button>
        </div>
      </div>
      <div className="sky-actions">
        <button type="button" onClick={undo} disabled={!chosen.length || state !== "play"}>
          <Delete />
          Apagar
        </button>
        <button type="button" className="sky-clue" onClick={reveal} disabled={state !== "play"}>
          <Lightbulb />
          Dica
        </button>
      </div>
    </section>
  );
}
