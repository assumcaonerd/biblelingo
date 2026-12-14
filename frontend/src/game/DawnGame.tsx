import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Music2,
  RotateCcw,
  Star,
  Sunrise,
  Sunset,
  Volume2,
} from "lucide-react";
import { flight, melodies, pads, destination, split, type Beat, type Dawn } from "./dawn";
import { shuffle, type OpeningProps } from "./opening";
import { Orb, SkyPaint } from "./SkyArt";
import { chime } from "./sound";
import "./dawn.css";

type Props = OpeningProps & { game: Dawn };

function Balloon({ face }: { face: string }) {
  return (
    <>
      <svg viewBox="0 0 160 235" aria-hidden="true">
        <defs>
          <radialGradient id="da-silk" cx=".32" cy=".24" r=".78">
            <stop stopColor="#ff9673" />
            <stop offset=".5" stopColor="#ff463b" />
            <stop offset="1" stopColor="#ae1c56" />
          </radialGradient>
          <linearGradient id="da-gold" x2=".25" y2="1">
            <stop stopColor="#fffcee" />
            <stop offset=".7" stopColor="#ffdf88" />
            <stop offset="1" stopColor="#ff992e" />
          </linearGradient>
        </defs>
        <path
          d="M26 106L49 210M134 106L111 210M58 132L55 218M102 132L105 218"
          stroke="#6b2d34"
          strokeWidth="4"
          fill="none"
        />
        <path
          d="M80 5 C-6 5 -21 94 51 143 Q80 152 109 143 C181 94 166 5 80 5Z"
          fill="url(#da-silk)"
          stroke="#992444"
          strokeWidth="4"
        />
        <path
          d="M80 5 C27 7 6 80 56 144 L70 146 Q43 39 80 5 Q117 39 90 146 L104 144 C154 80 133 7 80 5"
          fill="url(#da-gold)"
        />
        <path d="M13 90 Q49 129 80 85 Q111 129 147 90" fill="none" stroke="#ffef9a" strokeWidth="4" />
        <path
          d="M80 57L89 77L111 81L95 97L100 119L80 108L60 119L65 97L49 81L71 77Z"
          fill="url(#nc-gold)"
          stroke="#fff5cc"
          strokeWidth="4"
        />
        <path
          d="M24 48 Q30 34 44 26"
          stroke="white"
          strokeOpacity=".7"
          strokeLinecap="round"
          strokeWidth="7"
          fill="none"
        />
        <rect
          x="48"
          y="136"
          width="64"
          height="12"
          rx="6"
          fill="url(#da-gold)"
          stroke="#a13434"
          strokeWidth="3"
        />
        <path d="M46 196L53 224Q80 233 107 224L114 196Z" stroke="#803625" fill="#d47120" strokeWidth="4" />
      </svg>
      <img src={face} alt="" />
      <span />
    </>
  );
}

function Guide({
  title,
  game,
  current,
  length,
  right,
}: Props & { current: number; length: number; right: boolean }) {
  return (
    <div className="da-guide">
      <small>
        {title} · {current + 1}/{length}
      </small>
      <h1>{game.name}</h1>
      <div className="da-stars" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <Star key={i} className={i < current + Number(right) ? "lit" : ""} />
        ))}
      </div>
    </div>
  );
}

function useRound(count: number, { paused, onComplete }: Props) {
  const [current, setCurrent] = useState(0);
  const [right, setRight] = useState(false);
  useEffect(() => {
    if (!right || paused) return;
    const timer = window.setTimeout(() => {
      if (current + 1 === count) onComplete();
      else {
        setRight(false);
        setCurrent(current + 1);
      }
    }, 1250);
    return () => clearTimeout(timer);
  }, [right, current, count, paused, onComplete]);
  return { current, right, win: () => setRight(true) };
}

function SortGame(props: Props) {
  const { game, paused, sound, speaking, say, stop, onMiss, outfit } = props;
  const flying = game.kind === "flight";
  const [rounds] = useState(() =>
    flying ? flight.map((r) => ({ ...r, targets: shuffle(r.targets) })) : shuffle(split),
  );
  const { current, right, win } = useRound(rounds.length, props);
  const { word, cue, targets, answer, feedback } = rounds[current];
  const [before, after] = cue.split(word);
  const [hint, setHint] = useState(false);
  const [wrong, setWrong] = useState("");
  const [drag, setDrag] = useState<{ x: number; y: number; target?: string }>();
  const board = useRef<HTMLDivElement>(null);
  const start = useRef<{ id: number; x: number; y: number }>();
  useEffect(() => {
    if (!paused && sound && !right) void say(word);
    return stop;
  }, [paused, right, sound, say, stop, word]);

  function choose(label: string) {
    if (paused || right) return;
    setHint(false);
    stop();
    if (label === answer) {
      setWrong("");
      win();
      if (sound) chime(current === rounds.length - 1 ? "combo" : "seal");
    } else {
      setWrong(label);
      if (sound) chime("miss");
      onMiss(word);
    }
  }
  function position(e: PointerEvent) {
    const origin = start.current;
    if (origin?.id !== e.pointerId || !board.current) return;
    const rect = board.current.getBoundingClientRect();
    const x = e.clientX - origin.x;
    const y = e.clientY - origin.y;
    const target = destination(
      flying,
      targets,
      (e.clientX - rect.left) / rect.width,
      (e.clientY - rect.top) / rect.height,
      x,
      y,
    );
    return { x, y: flying ? y : Math.min(y, 0), target };
  }
  function release() {
    start.current = undefined;
    setDrag(undefined);
  }
  const action = flying
    ? word === "them"
      ? "A que se refere “them”? Toque na nuvem."
      : "Arraste Lumi até a nuvem certa ou toque nela."
    : "Deslize a carta ou toque no lado certo.";
  return (
    <>
      <Guide {...props} current={current} length={rounds.length} right={right} />
      <div className="da-cue">
        <button
          aria-label="Ouvir palavra"
          className={speaking ? "speaking" : ""}
          disabled={!sound || right}
          onClick={() => void say(word)}
        >
          <Volume2 />
        </button>
        <strong lang="en">
          {before}
          <mark>{word}</mark>
          {after}
        </strong>
        <button aria-label="Mostrar dica" disabled={right} onClick={() => setHint(true)}>
          <Lightbulb />
        </button>
      </div>
      <div className="da-board" ref={board}>
        <div className="da-targets">
          {targets.map((target, i) => (
            <button
              key={target}
              disabled={right}
              onClick={() => choose(target)}
              className={
                right && answer === target
                  ? "won"
                  : drag?.target === target
                    ? "hover"
                    : target === wrong
                      ? "miss"
                      : ""
              }
            >
              {!flying && <Orb kind={i ? "moon" : "sun"} />}
              <span>{target}</span>
            </button>
          ))}
        </div>
        <div
          key={word}
          className={(flying ? "da-balloon" : "da-scroll") + (right ? " launch" : "")}
          aria-hidden="true"
          style={
            drag
              ? { transform: `translate(calc(-50% + ${drag.x}px), ${drag.y}px)`, transition: "none" }
              : right
                ? { left: ((targets.indexOf(answer) + 0.5) / targets.length) * 100 + "%" }
                : undefined
          }
          onPointerDown={(e) => {
            if (paused || right || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (start.current?.id === e.pointerId) setDrag(position(e));
          }}
          onPointerUp={(e) => {
            const result = position(e);
            release();
            if (result?.target) choose(result.target);
          }}
          onLostPointerCapture={release}
          onPointerCancel={release}
        >
          {flying ? (
            <Balloon
              face={outfit ?? (right ? "/game/festa.webp" : wrong ? "/game/pensar.webp" : "/game/lumi.webp")}
            />
          ) : (
            <>
              <ArrowLeft />
              <b lang="en">{word}</b>
              <ArrowRight />
            </>
          )}
        </div>
      </div>
      <div role="status" className={"da-help" + (right ? " right" : wrong ? " wrong" : "")}>
        {wrong ? feedback + " Tente de novo." : right || hint ? feedback : action}
      </div>
    </>
  );
}

function EchoGame(props: Props) {
  const { sound, paused, say, stop, onMiss } = props;
  const { current, right, win } = useRound(melodies.length, props);
  const song = melodies[current];
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [mistake, setMistake] = useState<Beat>();
  const playing = right ? undefined : song[index];
  const expected = song[typed];
  useEffect(() => {
    if (paused || !playing) return;
    if (sound) {
      chime(pads[playing].note);
      void say(playing);
    }
    const timer = window.setTimeout(() => setIndex(index + 1), 1390);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [index, playing, paused, sound, say, stop]);

  function play(beat: Beat) {
    if (playing || paused || right) return;
    if (beat !== expected) {
      setMistake(expected);
      if (sound) chime("miss");
      onMiss(expected);
      return;
    }
    setMistake(undefined);
    if (sound) chime(pads[beat].note);
    if (typed + 1 === song.length) {
      setTyped(0);
      setIndex(0);
      win();
    } else setTyped(typed + 1);
  }
  return (
    <>
      <Guide {...props} current={current} length={melodies.length} right={right} />
      <div className="da-cue">
        <Music2 />
        <strong aria-live="polite">
          {right ? "Na ordem certa!" : playing ? <mark lang="en">{playing}</mark> : "Sua vez"}
        </strong>
        <button
          disabled={right || !!playing}
          aria-label="Repetir sequência"
          onClick={() => {
            setMistake(undefined);
            setTyped(0);
            setIndex(0);
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <div className="da-board">
        <div className="da-echo" data-state={right ? "won" : playing ? "listen" : "ready"}>
          {(Object.keys(pads) as Beat[]).map((beat) => (
            <button
              key={beat}
              disabled={right || !!playing}
              onClick={() => play(beat)}
              className={
                beat === playing ? "pulse" : !playing && song.slice(0, typed).includes(beat) ? "played" : ""
              }
            >
              {beat === "evening" ? (
                <Sunset />
              ) : beat === "morning" ? (
                <Sunrise />
              ) : beat === "day" ? (
                <Orb kind="sun" />
              ) : (
                <b aria-hidden="true">4º</b>
              )}
              {pads[beat].label}
            </button>
          ))}
        </div>
        <div className="da-notes" aria-hidden="true">
          {song.map((beat, i) => (
            <i key={beat} className={right || i < typed || (playing && index === i) ? "on" : ""}>
              <Music2 />
            </i>
          ))}
        </div>
      </div>
      <div role="status" className={"da-help" + (right ? " right" : mistake ? " wrong" : "")}>
        {right
          ? current === melodies.length - 1
            ? "Quarto dia completo!"
            : "Melodia completa!"
          : playing
            ? "Memorize as palavras e as notas."
            : mistake
              ? "Agora toque “" + pads[mistake].label + "” para " + mistake + "."
              : "Repita a sequência em português. " + typed + "/" + song.length}
      </div>
    </>
  );
}

export default function DawnGame(props: Props) {
  return (
    <section className={"da-game da-mode-" + props.game.kind}>
      <SkyPaint />
      {props.game.kind === "echo" ? <EchoGame {...props} /> : <SortGame {...props} />}
    </section>
  );
}
