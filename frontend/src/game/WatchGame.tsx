import { useCallback, useState, type CSSProperties, type PointerEvent } from "react";
import { Check, Clock3, Crosshair, Eye, Moon, Sparkles, Star, Sun, Target, Telescope } from "lucide-react";
import { dropLane, type OpeningProps } from "./opening";
import PsalmRounds, { type Board } from "./PsalmRounds";
import PsalmMemory from "./PsalmMemory";
import { deal, recall, type Watch } from "./watch";
import "./watch.css";

const icons = { bow: Target, dial: Clock3, stars: Star, lens: Telescope, memory: Sparkles };

function aim(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return dropLane((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 2);
}

function Bow({ rounds, index, count, miss, pick, locked }: Board) {
  const [drag, setDrag] = useState<{ id: number; lane: number }>();
  const { answer, options } = rounds[index];
  const won = count > index;
  const focus = won ? options.indexOf(answer) : (drag?.lane ?? -1);
  return (
    <div
      className="rs-board wt-bow"
      onPointerDown={(e) => {
        if (locked || !e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ id: e.pointerId, lane: aim(e) });
      }}
      onPointerMove={(e) => {
        if (drag?.id === e.pointerId) setDrag({ id: drag.id, lane: aim(e) });
      }}
      onPointerUp={(e) => {
        if (drag?.id !== e.pointerId) return;
        setDrag(undefined);
        const lane = aim(e);
        if (lane !== -1) pick(options[lane]);
      }}
      onPointerCancel={() => setDrag(undefined)}
      onLostPointerCapture={() => setDrag(undefined)}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {options.map((choice, i) => (
          <path
            key={choice}
            d={`M50 78 L${25 + i * 50} 29`}
            pathLength="1"
            className={focus === i ? (won ? "hit" : "aim") : ""}
          />
        ))}
      </svg>
      {options.map((choice, i) => (
        <button
          key={choice}
          lang="en"
          style={{ left: 25 + i * 50 + "%" }}
          disabled={locked}
          className={focus === i ? (won ? "lit" : "aim") : miss === choice ? "miss" : ""}
          onClick={() => pick(choice)}
        >
          {won && focus === i ? <Check /> : <Crosshair />}
          <span>{choice}</span>
        </button>
      ))}
      {won && (
        <i
          aria-hidden="true"
          className="wt-spark"
          style={{ "--target": focus === 0 ? "25%" : "75%" } as CSSProperties}
        />
      )}
      <svg
        className="wt-arch"
        viewBox="0 0 120 108"
        aria-hidden="true"
        style={{ rotate: focus === 0 ? "-27deg" : focus === 1 ? "27deg" : "0deg" }}
      >
        <path
          d={drag ? "M6 75 L60 103 L114 75" : "M6 75 H114"}
          stroke="#fff3bd"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M6 75 Q21 69 27 59 Q37 44 60 48 Q83 44 93 59 Q99 69 114 75"
          fill="none"
          stroke="#562261"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M6 75 Q21 69 27 59 Q37 44 60 48 Q83 44 93 59 Q99 69 114 75"
          fill="none"
          stroke="#ffbc41"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {!won && (
          <g transform={drag ? "translate(0 12)" : undefined} fill="#ffcd5d" stroke="#fff4ad" strokeWidth="2">
            <path d="M60 10 L49 31 L58 28 V77 L52 71 V85 L60 90 L68 85 V71 L62 77 V28 L71 31 Z" />
          </g>
        )}
      </svg>
    </div>
  );
}

function Dial({ rounds, index, count, pick, locked, miss }: Board) {
  const { options, answer } = rounds[index];
  const selected = count > index ? answer : miss;
  return (
    <div className="rs-board wt-dial">
      <div className="wt-dusk" style={{ opacity: 1 - count / rounds.length }} />
      <div className="wt-clock" aria-hidden="true">
        <i style={{ rotate: (selected ? options.indexOf(selected) * 90 : -45) + "deg" }} />
        {count < 2 ? <Moon /> : <Sun />}
      </div>
      {options.map((choice, i) => (
        <button
          key={choice}
          style={{ left: [50, 80, 50, 20][i] + "%", top: [15, 50, 85, 50][i] + "%" }}
          disabled={locked}
          className={choice === selected ? (miss ? "miss" : "lit") : ""}
          onClick={() => pick(choice)}
        >
          {choice}
        </button>
      ))}
    </div>
  );
}

const points = [
  [50, 14],
  [81, 40],
  [73, 84],
  [27, 84],
  [19, 40],
];
function Stars({ rounds, index, count, miss, pick, locked, outfit }: Board & { outfit?: string }) {
  const { options } = rounds[index];
  const trail = rounds.slice(0, count).map((r) => options.indexOf(r.answer));
  const done = count === rounds.length;
  if (done) trail.push(trail[0]);
  return (
    <div className="rs-board wt-stars" data-done={done}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {trail.slice(1).map((end, i) => (
          <line
            key={i}
            x1={points[trail[i]][0]}
            y1={points[trail[i]][1]}
            x2={points[end][0]}
            y2={points[end][1]}
            pathLength="1"
          />
        ))}
      </svg>
      <img src={outfit ?? (done ? "/game/festa.webp" : "/game/lumi.webp")} alt="" />
      {options.map((choice, i) => {
        const lit = trail.includes(i);
        return (
          <button
            key={choice}
            lang="en"
            disabled={locked || lit}
            style={{ left: points[i][0] + "%", top: points[i][1] + "%" }}
            className={lit ? "lit" : choice === miss ? "miss" : ""}
            onClick={() => pick(choice)}
          >
            <Star />
            {choice}
          </button>
        );
      })}
    </div>
  );
}

function Lens({ rounds, index, count, pick, locked, miss }: Board) {
  const { options, answer } = rounds[index];
  const won = count > index;
  return (
    <div className="rs-board wt-lens">
      <div className="wt-view" aria-hidden="true" style={{ width: 26 + count * 11 + "%" }}>
        <div style={{ filter: "blur(" + (rounds.length - count) * 1.4 + "px)" }} />
        {won ? <Sparkles /> : <Eye />}
      </div>
      <div className="wt-focus">
        {options.map((choice) => (
          <button
            key={choice}
            lang="en"
            disabled={locked}
            className={won && choice === answer ? "lit" : choice === miss ? "miss" : ""}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function WatchGame({ game, ...props }: OpeningProps & { game: Watch }) {
  const [remember, setRemember] = useState(false);
  const startRecall = useCallback(() => setRemember(true), []);
  const challenge = remember ? recall : game;
  const { kind } = challenge;
  return (
    <PsalmRounds
      key={kind}
      {...props}
      name={challenge.name}
      icon={icons[kind]}
      onComplete={kind === "lens" ? startRecall : props.onComplete}
      reveal={kind === "dial"}
      auto={!remember}
      deal={() => deal(challenge)}
      label={remember ? (i) => "Salmo 91 · Versículo " + (5 + i) : undefined}
      guide={(step, miss) => {
        if (miss) return "“" + step.word + "” significa “" + step.meaning + "”. Tente de novo.";
        if (kind === "memory") return "Complete o trecho de memória. Toque na cena.";
        if (kind === "dial") return "Gire o ponteiro. Toque na tradução de “" + step.word + "”.";
        if (kind === "stars") return "Acenda a estrela que significa “" + step.meaning + "”.";
        if (kind === "bow") return "Arraste a flecha ou toque no alvo de “" + step.meaning + "”.";
        return "Para focar, toque em “" + step.meaning + "” em inglês.";
      }}
    >
      {(board) => {
        switch (kind) {
          case "bow":
            return <Bow {...board} />;
          case "dial":
            return <Dial {...board} />;
          case "stars":
            return <Stars {...board} outfit={props.outfit} />;
          case "lens":
            return <Lens {...board} />;
          case "memory":
            return <PsalmMemory {...board} chapter={91} firstVerse={5} className="wt-memory" />;
        }
      }}
    </PsalmRounds>
  );
}
