import { useCallback, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Feather, Footprints, Scale, Star, Wheat } from "lucide-react";
import type { OpeningProps } from "./opening";
import PsalmRounds, { type Board } from "./PsalmRounds";
import { deal, finale, gustLane, type Wind } from "./wind";
import { missions } from "./missions";
import { story } from "./progress";
import "./wind.css";

function Gust({ rounds, index, count, locked, pick, miss }: Board) {
  const [drag, setDrag] = useState<{ id: number; start: number; dx: number }>();
  const step = rounds[index];
  const won = count > index;
  const lane = won ? step.options.indexOf(step.answer) : gustLane(drag?.dx ?? 0);
  const shift = (e: PointerEvent<HTMLDivElement>) =>
    (e.clientX - drag!.start) / e.currentTarget.getBoundingClientRect().width;
  const position = won ? (lane ? 100 : 0) : 50 + Math.max(-36, Math.min(36, (drag?.dx ?? 0) * 100));
  return (
    <div
      className="rs-board wd-gust"
      onPointerDown={(e) => {
        if (locked || !e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ id: e.pointerId, start: e.clientX, dx: 0 });
      }}
      onPointerMove={(e) => {
        if (drag?.id === e.pointerId) setDrag({ ...drag, dx: shift(e) });
      }}
      onPointerCancel={() => setDrag(undefined)}
      onLostPointerCapture={() => setDrag(undefined)}
      onPointerUp={(e) => {
        if (drag?.id !== e.pointerId) return;
        const side = gustLane(shift(e));
        setDrag(undefined);
        if (side >= 0) pick(step.options[side]);
      }}
    >
      <div className="wd-flurry" aria-hidden="true" data-won={won}>
        {Array.from({ length: 17 }, (_, i) => (
          <i
            key={i}
            style={{
              top: 9 + ((i * 31) % 80) + "%",
              animationDelay: -i * 0.67 + "s",
              animationDuration: 3 + (i % 4) + "s",
            }}
          />
        ))}
      </div>
      <div className="wd-stream" aria-hidden="true">
        <ArrowLeft />
        <ArrowRight />
      </div>
      <span
        aria-hidden="true"
        className="wd-sheaf"
        data-flight={won}
        style={{ left: position + "%", rotate: (position - 50) * 1.25 + "deg" }}
      >
        <Wheat />
      </span>
      <div className="wd-pair">
        {step.options.map((choice, i) => (
          <button
            key={choice}
            disabled={locked}
            lang="en"
            className={lane === i ? "lit" : miss === choice ? "miss" : ""}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}

function Weigh({ rounds, index, count, locked, pick, miss }: Board) {
  const step = rounds[index];
  const balanced = count > index;
  const right = balanced ? step.answer : miss;
  return (
    <div className="rs-board wd-balance">
      <div className="wd-beam" aria-hidden="true" data-tilt={balanced ? "even" : miss ? "right" : "left"}>
        <span lang="en">{step.word}</span>
        <span>{right || "?"}</span>
        <b>{balanced ? <Check /> : <Scale />}</b>
      </div>
      <div className="wd-weights">
        {step.options.map((choice) => {
          const used = rounds.slice(0, count).some((s) => s.answer === choice);
          return (
            <button
              key={choice}
              disabled={locked || used}
              className={used ? "lit" : miss === choice ? "miss" : ""}
              onClick={() => pick(choice)}
            >
              {used && <Check aria-hidden="true" />}
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Roads({ rounds, index, miss, pick, count, locked, outfit }: Board & { outfit?: string }) {
  const step = rounds[index];
  const chosen = count > index ? step.options.indexOf(step.answer) : -1;
  return (
    <div className="rs-board wd-ways">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {["M50 86 Q53 73 25 48", "M50 86 Q47 73 75 48"].map((d, i) => (
          <path key={d} pathLength="1" className={chosen === i ? "active" : ""} d={d} />
        ))}
      </svg>
      <div className="wd-pair">
        {step.options.map((choice, i) => (
          <button
            lang="en"
            key={choice}
            className={chosen === i ? "lit" : miss === choice ? "miss" : ""}
            disabled={locked}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <img className="wd-lumi" alt="" src={outfit ?? "/game/lumi.webp"} data-side={chosen} />
    </div>
  );
}

const psalm = missions.findIndex((m) => m.book === "psalms" && m.chapter === 1 && m.verse === 1);

function Recall({ rounds, index, count, miss, pick, locked }: Board) {
  return (
    <div className="rs-board wd-recap">
      {rounds[index].options.map((choice) => {
        const n = rounds.findIndex((c) => c.word === choice);
        const found = n < count;
        return (
          <button
            key={choice}
            aria-label={choice}
            lang="en"
            disabled={locked || found}
            className={found ? "lit" : miss === choice ? "miss" : ""}
            style={{ "--picture": "url(" + story(psalm + n) + ")" } as CSSProperties}
            onClick={() => pick(choice)}
          >
            {found && (
              <b>
                {n + 1}
                <Check />
              </b>
            )}
            <span>{choice}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function WindGame({ game, ...props }: OpeningProps & { game: Wind }) {
  const [remember, setRemember] = useState(false);
  const startRecall = useCallback(() => setRemember(true), []);
  const challenge = remember ? finale : game;
  const { kind } = challenge;
  return (
    <PsalmRounds
      key={kind}
      {...props}
      onComplete={kind === "ways" ? startRecall : props.onComplete}
      label={remember ? (i) => "Salmo 1 · Versículo " + (i + 1) + " de 6" : undefined}
      name={challenge.name}
      deal={() => deal(challenge)}
      icon={kind === "gust" ? Feather : kind === "balance" ? Scale : kind === "ways" ? Footprints : Star}
      reveal={kind === "balance"}
      auto={!remember}
      guide={(step, miss) => {
        if (miss) return "“" + step.word + "” significa “" + step.meaning + "”. Tente outra vez.";
        if (kind === "gust") return "Deslize a palha ou toque em “" + step.meaning + "” em inglês.";
        if (kind === "balance") return "Toque no peso com o sentido de “" + step.word + "”.";
        if (kind === "ways") return "Leve Lumi até “" + step.meaning + "” em inglês.";
        return "Complete o verso de memória. Escolha a carta certa.";
      }}
    >
      {(board) =>
        kind === "gust" ? (
          <Gust key={board.index} {...board} />
        ) : kind === "balance" ? (
          <Weigh {...board} />
        ) : kind === "ways" ? (
          <Roads {...board} outfit={props.outfit} />
        ) : (
          <Recall {...board} />
        )
      }
    </PsalmRounds>
  );
}
