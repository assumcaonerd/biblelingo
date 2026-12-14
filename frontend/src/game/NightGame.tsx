import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, Lightbulb, Volume2 } from "lucide-react";
import { clockTime, layout, type Target, type NightGame as Activity } from "./luminaries";
import { Dial, Orb, Planet, SkyPaint } from "./SkyArt";
import { chime } from "./sound";
import type { OpeningProps } from "./opening";
import "./night-game.css";

type Props = OpeningProps & { game: Activity };

export default function NightGame({
  game,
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
  const { kind, steps } = game;
  const trail = kind === "trail";
  const clock = kind === "clock";
  const [targets] = useState(() => layout(game));
  const [index, advance] = useState(0);
  const [right, mark] = useState(false);
  const [wrong, reject] = useState("");
  const [hint, show] = useState(false);
  const [angle, rotate] = useState(-45);
  const [aim, point] = useState("");
  const gesture = useRef<{ id: number; x: number; y: number; drag: boolean; last?: string } | null>(null);
  const step = steps[index];
  const count = index + Number(right);
  const complete = count === steps.length;
  const lit = steps.slice(0, count).map((s) => s.answer);
  const path = lit.map((label) => targets.find((t) => t.label === label)!);

  useEffect(() => {
    if (!paused && sound && !trail && !right) void say(step.word);
    return stop;
  }, [paused, sound, trail, step.word, say, stop, right]);
  useEffect(() => {
    if (paused || !right) return;
    const timer = window.setTimeout(
      () => {
        if (complete) onComplete();
        else {
          advance((i) => i + 1);
          mark(false);
        }
      },
      complete ? 1800 : 1330,
    );
    return () => window.clearTimeout(timer);
  }, [paused, right, complete, onComplete]);

  function answer(label: string) {
    if (paused || right || (kind !== "eclipse" && lit.includes(label))) return;
    if (clock) rotate(game.targets.findIndex((t) => t.label === label) * 90);
    if (label !== step.answer) {
      onMiss(step.word);
      reject(label);
      if (sound) chime("miss");
      return;
    }
    reject("");
    show(false);
    const last = index === steps.length - 1;
    if (sound) chime(last ? "combo" : trail ? "link" : "seal");
    // Instantly accept the next star during a continuous finger stroke.
    if (trail && !last) advance(index + 1);
    else mark(true);
  }
  function at(e: PointerEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    return clockTime(
      (100 * (e.clientX - rect.left)) / rect.width,
      (100 * (e.clientY - rect.top)) / rect.height,
    );
  }
  function star(e: PointerEvent) {
    const node = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-astro]");
    const g = gesture.current;
    if (!g || !node || !e.currentTarget.contains(node)) return;
    const key = node.dataset.astro;
    if (key && key !== g.last) {
      g.last = key;
      answer(key);
    }
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (!(trail || clock) || !e.isPrimary || e.button !== 0 || right || paused) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false };
    if (trail) star(e);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || right) return;
    if (trail) {
      star(e);
      return;
    }
    if (!g.drag && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 8) return;
    g.drag = true;
    const hit = at(e);
    point(hit?.target.label ?? "");
    if (hit) rotate(hit.angle);
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (e.type === "pointerup" && !right) {
      if (trail || !g.drag) star(e);
      else {
        const hit = at(e);
        if (hit) answer(hit.target.label);
      }
    }
    point("");
    gesture.current = null;
  }
  function target({ label, x, y, icon }: Target) {
    const used = kind !== "eclipse" && lit.includes(label);
    const active = right && step.answer === label;
    const style = active || used ? "lit" : wrong === label ? "wrong" : aim === label ? "aim" : "";
    return (
      <button
        key={label}
        className={"nc-target " + style}
        aria-label={label}
        data-astro={label}
        aria-disabled={right || used}
        style={{ left: x + "%", top: y + "%" }}
        onClick={(e) => {
          // A captured pointer has already answered. AT and keyboard clicks still work.
          if (kind === "eclipse" || e.detail === 0) answer(label);
        }}
      >
        {icon ? <Orb kind={icon} /> : <img src="/game/star.webp" alt="" />}
        <span lang={trail ? "en" : "pt"}>{label}</span>
        {(used || active) && (
          <i>
            <Check size={17} />
          </i>
        )}
      </button>
    );
  }
  return (
    <section className={"nc-game nc-" + kind} aria-label={game.name}>
      <SkyPaint />
      <div className="nc-top">
        <small>
          {title} · {index + 1} de {steps.length}
        </small>
        <h1>{game.title}</h1>
        <div className="nc-cue">
          <button
            type="button"
            className={speaking ? "playing" : ""}
            disabled={!sound}
            aria-label="Ouvir palavra"
            onClick={() => void say(step.word)}
          >
            <Volume2 />
          </button>
          <strong aria-live="polite" lang={trail ? "pt" : "en"}>
            {trail ? "para iluminar a terra" : step.cue}
          </strong>
          <button type="button" aria-label="Mostrar dica" aria-pressed={hint} onClick={() => show(!hint)}>
            <Lightbulb />
          </button>
        </div>
      </div>
      <div className="nc-area">
        <div
          className={"nc-board" + (complete ? " complete" : "")}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
        >
          {clock ? (
            <Dial angle={angle} />
          ) : trail ? (
            <>
              <div className="nc-planet" style={{ filter: `brightness(${0.48 + 0.11 * count})` }}>
                <Planet />
              </div>
              <svg className="nc-links" viewBox="0 0 100 100" aria-hidden="true">
                {path.slice(1).map((p, i) => (
                  <line key={p.label} pathLength="1" x1={path[i].x} y1={path[i].y} x2={p.x} y2={p.y} />
                ))}
              </svg>
            </>
          ) : (
            <div className="nc-eclipsed" aria-hidden="true">
              <div className="nc-flare" style={{ opacity: 0.42 + 0.115 * count }} />
              <div className="nc-disk">
                <div style={{ transform: `translateX(${21 * count}%)` }} />
              </div>
            </div>
          )}
          {targets.map(target)}
          {right && (
            <div className="nc-fireworks" key={index} aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => (
                <i key={i} style={{ transform: `rotate(${i * 22.5}deg)` }}>
                  ✦
                </i>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="nc-bottom">
        {trail ? (
          <div className="nc-phrase" lang="en">
            {lit.join(" ")}
            {!complete && <b> ___</b>}
          </div>
        ) : (
          <div className="nc-chain" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s.word} className={i < count ? "lit" : ""}>
                ✦
              </span>
            ))}
          </div>
        )}
        <div className={"nc-help " + (right ? "right" : wrong ? "retry" : "")}>
          <img
            src={outfit ?? (right ? "/game/festa.webp" : wrong ? "/game/pensar.webp" : "/game/lumi.webp")}
            alt="Lumi"
          />
          <div role="status">
            {right
              ? step.feedback
              : wrong || hint
                ? step.hint
                : trail && index > 0
                  ? "Agora encontre “" + step.cue + "”."
                  : game.action}
          </div>
        </div>
      </div>
    </section>
  );
}
