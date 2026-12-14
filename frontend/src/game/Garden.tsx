import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, Lightbulb, Volume2, ArrowUp, Sparkles } from "lucide-react";
import { Basket, Plant, Token } from "./GardenArt";
import { genesisScene, type Garden, type GardenStep } from "./garden";
import { story } from "./progress";
import { chime } from "./sound";
import "./garden.css";

type Props = {
  garden: Garden;
  title: string;
  paused: boolean;
  sound: boolean;
  say: (word: string) => Promise<void>;
  speaking: boolean;
  stop: () => void;
  onMiss: (word: string) => void;
  onComplete: () => void;
  outfit?: string;
};
function shuffle(items: GardenStep[]) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export default function GardenGame({
  garden,
  title,
  paused,
  sound,
  say,
  speaking,
  stop,
  onMiss,
  onComplete,
  outfit,
}: Props) {
  const { mode, steps } = garden;
  const [cards] = useState(() => shuffle(steps));
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(false);
  const [wrong, setWrong] = useState("");
  const [hint, setHint] = useState(false);
  const [aimed, setAimed] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const motion = useRef<{ x: number; y: number; pointer: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const step = steps[index];
  const harvested = mode === "harvest";
  const count = index + Number(correct);
  const complete = count === steps.length;
  const cue = step.frame ?? step.word + (mode === "days" ? " day" : "");
  // Wait for the answer before pronouncing a missing verb.
  const readAloud = harvested ? correct : !correct;
  useEffect(() => {
    if (!paused && sound && readAloud) void say(step.word);
    return stop;
  }, [paused, sound, say, stop, step, readAloud]);
  useEffect(() => {
    if (!correct || paused) return;
    const id = window.setTimeout(
      () => {
        if (complete) {
          onComplete();
          return;
        }
        setIndex((i) => i + 1);
        setHint(false);
        setCorrect(false);
      },
      complete ? 1670 : 1380,
    );
    return () => window.clearTimeout(id);
  }, [complete, correct, paused, onComplete]);
  function answer(card: GardenStep) {
    if (correct || paused) return;
    if (card !== step) {
      setWrong(card.word);
      onMiss(step.reviewAs ?? step.word);
      if (sound) chime("miss");
      return;
    }
    setWrong("");
    setCorrect(true);
    if (sound) chime(index === steps.length - 1 ? "combo" : "seal");
  }
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || correct || paused) return;
    ignoreClick.current = false;
    motion.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function inside(x: number, y: number) {
    const rect = field.current!.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const p = motion.current;
    if (!p || e.pointerId !== p.pointer) return;
    const x = e.clientX - p.x,
      y = e.clientY - p.y;
    if (Math.hypot(x, y) < 9 && !p.moved) return;
    p.moved = true;
    e.currentTarget.style.transform = "translate(" + x + "px," + y + "px) scale(.86)";
    e.currentTarget.classList.add("carrying");
    setAimed(inside(e.clientX, e.clientY));
  }
  function release(e: PointerEvent<HTMLButtonElement>, card: GardenStep) {
    const p = motion.current;
    if (!p || e.pointerId !== p.pointer) return;
    ignoreClick.current = p.moved;
    e.currentTarget.style.removeProperty("transform");
    e.currentTarget.classList.remove("carrying");
    motion.current = null;
    setAimed(false);
    if (p.moved && e.type === "pointerup" && inside(e.clientX, e.clientY)) answer(card);
  }
  return (
    <section className={"ga-game ga-" + mode} aria-label={garden.name}>
      <div className="ga-heading">
        <small>
          {title} · {index + 1} de {steps.length}
        </small>
        <h1>{garden.title}</h1>
        <div className="ga-request">
          <button
            className={speaking ? "speaking" : ""}
            disabled={!sound}
            aria-label="Ouvir palavra"
            onClick={() => void say(step.word)}
          >
            <Volume2 />
          </button>
          <strong lang="en" aria-live="polite">
            {correct ? cue.replace("___", step.word) : cue}
          </strong>
          <button aria-label="Mostrar dica" aria-pressed={hint} onClick={() => setHint(!hint)}>
            <Lightbulb />
          </button>
        </div>
      </div>
      <div
        ref={field}
        className={"ga-field" + (aimed ? " aimed" : "") + (correct ? " blooming" : "")}
        aria-label={garden.destination}
      >
        <img
          className="ga-lumi"
          src={outfit ?? (complete ? "/game/festa.webp" : wrong ? "/game/pensar.webp" : "/game/lumi.webp")}
          alt="Lumi"
        />
        <div className="ga-target">
          {mode === "sow" ? (
            <Plant count={count} />
          ) : harvested ? (
            <Basket count={count} />
          ) : (
            <div className="ga-sky">
              {steps.map((d, i) => (
                <div key={d.word} className={i < count ? "filled" : i === index ? "now" : ""}>
                  {i < count ? <img src={story(genesisScene(d.scene!))} alt={d.label} /> : null}
                  <b>{i + 1}º</b>
                </div>
              ))}
            </div>
          )}
          {correct ? (
            <div className="ga-sparks" aria-hidden="true">
              {Array.from({ length: 12 }, (_, n) => (
                <i key={n} style={{ transform: "rotate(" + n * 30 + "deg)" }}>
                  <img src="/game/star.webp" alt="" />
                </i>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="ga-bottom">
        <div className={"ga-hint" + (correct ? " right" : wrong ? " wrong" : "")} role="status">
          {correct ? (
            <>
              <Sparkles size={18} />
              {step.feedback}
            </>
          ) : wrong || hint ? (
            <>
              <Lightbulb size={18} />
              {step.clue}
            </>
          ) : (
            <>
              <ArrowUp size={18} />
              Toque ou arraste para {garden.destination}
            </>
          )}
        </div>
        <div className="ga-tray">
          {cards.map((card) => {
            const used = !harvested && steps.indexOf(card) < count;
            return (
              <button
                key={card.word}
                aria-label={card.label}
                className={
                  "ga-piece" +
                  (used || (correct && card === step) ? " selected" : wrong === card.word ? " rejected" : "")
                }
                disabled={used || correct}
                onPointerDown={start}
                onPointerMove={move}
                onPointerUp={(e) => release(e, card)}
                onPointerCancel={(e) => release(e, card)}
                onLostPointerCapture={(e) => release(e, card)}
                onClick={(e) => {
                  if (e.detail === 0 || !ignoreClick.current) answer(card);
                  ignoreClick.current = false;
                }}
              >
                {card.scene ? (
                  <img src={story(genesisScene(card.scene))} alt="" />
                ) : (
                  <Token word={card.word} />
                )}
                <span lang={harvested ? "en" : "pt"}>{card.label}</span>
                {used && (
                  <i>
                    <Check size={17} />
                  </i>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
