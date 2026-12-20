import { useCallback, useState, type PointerEvent } from "react";
import {
  Bird,
  Check,
  Feather,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
  Scissors,
  Shield,
  Sparkles,
  Star,
  Trees,
} from "lucide-react";
import type { OpeningProps } from "./opening";
import PsalmRounds, { type Board } from "./PsalmRounds";
import PsalmMemory from "./PsalmMemory";
import { deal, dropLane, recall, type Refuge } from "./refuge";
import "./refuge.css";

const icons = { shade: Trees, gate: KeyRound, snare: Bird, shield: Feather, memory: Star };

function point(e: PointerEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
}

// Either move the piece into a lane or choose the same destination with a button.
function Lanes({
  rounds,
  index,
  count,
  miss,
  pick,
  locked,
  shield,
  outfit,
}: Board & { shield: boolean; outfit?: string }) {
  const [drag, setDrag] = useState<{ id: number; x: number; y: number }>();
  const { options, answer } = rounds[index];
  const won = count > index;
  const active = won ? options.indexOf(answer) : drag ? dropLane(drag.x, drag.y, options.length) : -1;
  const target = (active + 0.5) / options.length;
  const x = won ? target : (drag?.x ?? 0.5);
  const y = won ? 0.48 : (drag?.y ?? 0.76);
  return (
    <div
      className={"rs-board " + (shield ? "rf-shield" : "rf-shade")}
      onPointerDown={(e) => {
        if (locked || !e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ id: e.pointerId, ...point(e) });
      }}
      onPointerMove={(e) => {
        if (drag?.id === e.pointerId) setDrag({ id: drag.id, ...point(e) });
      }}
      onPointerUp={(e) => {
        if (drag?.id !== e.pointerId) return;
        const { x, y } = point(e);
        setDrag(undefined);
        const destination = dropLane(x, y, options.length);
        if (destination >= 0) pick(options[destination]);
      }}
      onPointerCancel={() => setDrag(undefined)}
      onLostPointerCapture={() => setDrag(undefined)}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {options.map((word, i) => (
          <path
            key={word}
            d={`M50 76 Q50 54 ${(100 * (i + 0.5)) / options.length} 32`}
            pathLength="1"
            className={active === i ? "glow" : ""}
          />
        ))}
      </svg>
      <div className="rf-lanes">
        {options.map((word, i) => (
          <button
            key={word}
            lang="en"
            disabled={locked}
            className={active === i ? (won ? "lit" : "aim") : miss === word ? "miss" : ""}
            onClick={() => pick(word)}
          >
            {won && active === i ? <Sparkles /> : shield ? <Feather /> : <Trees />}
            {word}
          </button>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="rf-piece"
        data-drag={!!drag}
        data-won={won}
        style={{
          left: Math.min(89, Math.max(11, x * 100)) + "%",
          top: Math.min(80, Math.max(18, y * 100)) + "%",
        }}
      >
        {shield ? (
          <>
            <Shield />
            {rounds.map((r, i) => (
              <Feather
                key={r.word}
                className={count > i ? "set" : ""}
                style={{ transform: `rotate(${i * 60}deg) translateY(-175%) rotate(-45deg)` }}
              />
            ))}
            {count === rounds.length ? <Check /> : <Star />}
          </>
        ) : (
          <img src={outfit ?? "/game/lumi.webp"} alt="" />
        )}
      </div>
    </div>
  );
}

function Unlock({ rounds, index, count, miss, pick, locked, gate }: Board & { gate: boolean }) {
  const options = rounds[index].options;
  const used = (choice: string) => rounds.slice(0, count).some((r) => r.answer === choice);
  const done = count === rounds.length;
  return (
    <div className={"rs-board " + (gate ? "rf-gate" : "rf-snare")} data-done={done}>
      {gate ? (
        <div className="rf-lock" aria-hidden="true">
          {done ? <LockKeyholeOpen /> : <LockKeyhole />}
          {rounds.map((s, i) => (
            <i
              key={s.word}
              className={count > i ? "set" : ""}
              style={{ transform: `rotate(${i * 90}deg) translateY(-305%)` }}
            />
          ))}
        </div>
      ) : (
        <>
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
            {options.map((word, i) => (
              <path
                key={word}
                pathLength="1"
                d={`M${i % 2 ? 77 : 23} ${18 + 32 * Math.floor(i / 2)} Q50 47 ${i % 2 ? 45 : 55} ${i < 2 ? 58 : 43}`}
                className={done || used(word) ? "cut" : ""}
              />
            ))}
          </svg>
          <div className="rf-bird" aria-hidden="true">
            <Bird />
          </div>
        </>
      )}
      <div className="rf-options">
        {options.map((choice) => {
          const found = used(choice);
          return (
            <button
              key={choice}
              disabled={locked || found}
              className={found ? "lit" : choice === miss ? "miss" : ""}
              lang={gate ? "pt-BR" : "en"}
              onClick={() => pick(choice)}
            >
              {found ? <Check /> : gate ? <KeyRound /> : <Scissors />}
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function RefugeGame({ game, ...props }: OpeningProps & { game: Refuge }) {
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
      onComplete={kind === "shield" ? startRecall : props.onComplete}
      auto={!remember}
      reveal={kind === "gate"}
      deal={() => deal(challenge)}
      label={remember ? (i) => "Salmo 91 · Versículo " + (i + 1) + " de 4" : undefined}
      guide={(step, miss) => {
        if (miss) return "“" + step.word + "” significa “" + step.meaning + "”. Tente de novo.";
        if (kind === "memory") return "Complete o trecho de memória. Escolha a carta.";
        if (kind === "gate") return "Qual chave traduz “" + step.word + "”?";
        if (kind === "snare") return "Corte o laço. Toque em “" + step.meaning + "” em inglês.";
        return (
          (kind === "shade" ? "Arraste Lumi" : "Arraste o escudo") +
          " ou toque em “" +
          step.meaning +
          "” em inglês."
        );
      }}
    >
      {(board) =>
        kind === "memory" ? (
          <PsalmMemory {...board} chapter={91} className="rf-memory" />
        ) : kind === "gate" || kind === "snare" ? (
          <Unlock {...board} gate={kind === "gate"} />
        ) : (
          <Lanes {...board} shield={kind === "shield"} outfit={props.outfit} />
        )
      }
    </PsalmRounds>
  );
}
