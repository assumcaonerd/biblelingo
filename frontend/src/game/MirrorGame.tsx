import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Apple, Check, CopyPlus, Expand, Globe2, Lightbulb, Sparkles, Volume2 } from "lucide-react";
import { Gem, FruitTree, Plot, Man, Woman } from "./MirrorArt";
import { Fish, Parrot } from "./ReefArt";
import { commands, mirrorRounds, rayTarget, recallTiles, type Mirror } from "./mirror";
import type { OpeningProps } from "./opening";
import { chime } from "./sound";
import "./mirror.css";

type Round = ReturnType<typeof mirrorRounds>[number];
type PanelProps = {
  round: Round;
  count: number;
  right: boolean;
  wrong: string;
  choose: (choice: string) => void;
};
const points = [
  [50, 15],
  [81, 50],
  [50, 85],
  [19, 50],
];

function Prism({ round, right, wrong, choose, lit }: PanelProps & { lit: string[] }) {
  const [aim, setAim] = useState(-1);
  function direct(e: PointerEvent<HTMLDivElement>, release = false) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.parentElement!.getBoundingClientRect();
    const target = rayTarget(
      (e.clientX - box.left) / box.width - 0.5,
      (e.clientY - box.top) / box.height - 0.5,
    );
    if (!release) {
      setAim(target);
      return;
    }
    setAim(-1);
    if (target >= 0) choose(round.options[target]);
  }
  return (
    <>
      <div aria-hidden="true" className="mi-halo" />
      <svg className="mi-rays" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {points.map(([x, y], i) => (
          <line
            key={i}
            x1="50"
            y1="50"
            x2={x}
            y2={y}
            className={lit.includes(round.options[i]) ? "lit" : aim === i ? "aim" : ""}
          />
        ))}
      </svg>
      {round.options.map((option, i) => (
        <button
          key={option}
          aria-label={option}
          disabled={right}
          style={{ left: points[i][0] + "%", top: points[i][1] + "%" }}
          className={
            "mi-lens " + (option === wrong ? "miss" : aim === i ? "aim" : lit.includes(option) ? "lit" : "")
          }
          onClick={() => choose(option)}
        >
          {lit.includes(option) && <Check />}
          {option}
        </button>
      ))}
      <div
        className="mi-gem"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (e.isPrimary && !right) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => direct(e)}
        onPointerUp={(e) => direct(e, true)}
        onLostPointerCapture={() => setAim(-1)}
      >
        <Gem />
      </div>
    </>
  );
}

function Glass({ round, count, right, wrong, choose }: PanelProps) {
  const dropped = useRef(false);
  const [moving, setMoving] = useState<{ word: string; x: number; y: number }>();
  function move(e: PointerEvent<HTMLButtonElement>, word: string, drop = false) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const board = e.currentTarget.closest(".mi-board")!.getBoundingClientRect();
    const x = (e.clientX - board.x) / board.width;
    const y = (e.clientY - board.y) / board.height;
    if (!drop) {
      setMoving({ word, x, y });
      return;
    }
    setMoving(undefined);
    dropped.current = y >= 0 && y <= 0.72 && x >= 0 && x <= 1;
    if (dropped.current) choose(word);
  }
  return (
    <>
      <div className="mi-window" aria-hidden="true">
        <div className="mi-sun" />
        <div className="mi-portraits">
          <Man />
          <Woman />
        </div>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={count > i ? "clear" : ""} />
        ))}
        <i>
          <Sparkles />
        </i>
      </div>
      <div className="mi-pieces">
        {round.options.map((option) => (
          <button
            disabled={right}
            key={option}
            className={option === wrong ? "miss" : right && option === round.answer ? "lit" : ""}
            onPointerDown={(e) => {
              if (e.isPrimary) {
                dropped.current = false;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => move(e, option)}
            onPointerUp={(e) => move(e, option, true)}
            onLostPointerCapture={() => setMoving(undefined)}
            onClick={(e) => {
              if (!dropped.current || e.detail === 0) choose(option);
            }}
          >
            {option}
          </button>
        ))}
      </div>
      {moving && moving.y < 0.73 && (
        <span className="mi-shard" style={{ left: moving.x * 100 + "%", top: moving.y * 100 + "%" }}>
          {moving.word}
        </span>
      )}
    </>
  );
}

function Landscape({ stage }: { stage: number }) {
  return (
    <div className="mi-world" aria-hidden="true">
      {stage >= 1 && (
        <span className="mi-tree">
          <FruitTree />
        </span>
      )}
      {stage >= 2 && (
        <span className="mi-tree second">
          <FruitTree />
        </span>
      )}
      {stage >= 3 && (
        <>
          <span className="mi-bird">
            <Parrot />
          </span>
          <span className="mi-fish">
            <Fish />
          </span>
          <span className="mi-fish second">
            <Fish />
          </span>
        </>
      )}
      {stage === 4 && (
        <span className="mi-plot">
          <Plot />
        </span>
      )}
    </div>
  );
}

const signs = [Apple, CopyPlus, Expand, Globe2];
function Valley({ round, count, right, wrong, choose }: PanelProps) {
  return (
    <>
      <Landscape stage={count} />
      <div className="mi-choices">
        {round.options.map((option) => {
          const Icon = signs[commands.findIndex((c) => c.answer === option)];
          return (
            <button
              key={option}
              disabled={right}
              className={option === wrong ? "miss" : right && option === round.answer ? "lit" : ""}
              onClick={() => choose(option)}
            >
              <Icon />
              {option}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Recall({ sound, onMiss, paused, onComplete }: OpeningProps) {
  const [tiles] = useState(recallTiles);
  const [step, advance] = useState(0);
  const [hint, showHint] = useState(false);
  const [wrong, setWrong] = useState("");
  const complete = step === commands.length;
  useEffect(() => {
    if (!complete || paused) return;
    const timer = window.setTimeout(onComplete, 1450);
    return () => clearTimeout(timer);
  }, [complete, paused, onComplete]);
  function play(word: string) {
    if (paused || complete) return;
    const answer = commands[step].word;
    if (word !== answer) {
      setWrong(word);
      onMiss(answer);
      if (sound) chime("miss");
      return;
    }
    setWrong("");
    showHint(false);
    advance(step + 1);
    if (sound) chime(step === commands.length - 1 ? "combo" : "link");
  }
  return (
    <>
      <div className="mi-cue">
        <strong>Qual é a ordem da bênção?</strong>
        <button aria-label="Dica da sequência" disabled={complete} onClick={() => showHint(true)}>
          <Lightbulb />
        </button>
      </div>
      <div className="mi-board mi-recall">
        <Landscape stage={commands.length} />
        <div className="mi-track">
          {commands.map((item, i) => (
            <span key={item.word} className={step > i ? "lit" : ""}>
              {i < step ? item.word : i + 1}
            </span>
          ))}
        </div>
        <div className="mi-choices">
          {tiles.map((word) => {
            const used = commands.slice(0, step).some((c) => c.word === word);
            return (
              <button
                key={word}
                disabled={used}
                className={used ? "lit" : wrong === word ? "miss" : ""}
                onClick={() => play(word)}
              >
                {used && <Check />}
                {word}
              </button>
            );
          })}
        </div>
      </div>
      <div role="status" className={"mi-help" + (complete ? " right" : wrong ? " wrong" : "")}>
        {complete
          ? "Sequência completa! O vale floresceu."
          : wrong || hint
            ? "Agora vem “" + commands[step].word + "”. " + commands[step].feedback
            : "Toque nas quatro palavras na ordem em que aparecem no versículo."}
      </div>
    </>
  );
}

export default function MirrorGame(props: OpeningProps & { game: Mirror }) {
  const { game, title, sound, paused, speaking, say, stop, onMiss, onComplete } = props;
  const [rounds] = useState(() => mirrorRounds(game.kind));
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(false);
  const [wrong, setWrong] = useState("");
  const recall = index === rounds.length;
  const round = rounds[index];
  const word = round?.word;
  const count = index + Number(right);
  useEffect(() => {
    if (word && sound && !paused && !right) void say(word);
    return stop;
  }, [sound, word, right, paused, say, stop]);
  useEffect(() => {
    if (paused || !right) return;
    const timer = window.setTimeout(() => {
      if (count === rounds.length && game.kind !== "valley") onComplete();
      else {
        setIndex(count);
        setRight(false);
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [paused, right, count, rounds.length, game.kind, onComplete]);
  function choose(choice: string) {
    if (right || paused) return;
    stop();
    if (choice !== round.answer) {
      setWrong(choice);
      onMiss(word);
      if (sound) chime("miss");
      return;
    }
    setWrong("");
    setRight(true);
    if (sound) chime(index === rounds.length - 1 ? "combo" : "hit");
  }
  const panel = { round, count, right, wrong, choose };
  const [before, after] = round?.phrase.split(word) ?? [];
  const missing = game.kind === "glass" && !right;
  return (
    <section className="mi-game">
      <div className="mi-heading">
        <small>{title}</small>
        <h1>{recall ? "Eco da bênção" : game.title}</h1>
        <div className="mi-gems" aria-label={count + " de " + rounds.length}>
          {rounds.map((r, i) => (
            <span key={r.word} className={i < count ? "lit" : ""}>
              <Gem />
            </span>
          ))}
        </div>
      </div>
      {recall ? (
        <Recall {...props} />
      ) : (
        <>
          <div className="mi-cue">
            {sound && (
              <button
                className={speaking ? "playing" : ""}
                disabled={right}
                aria-label="Ouvir palavra"
                onClick={() => void say(word)}
              >
                <Volume2 />
              </button>
            )}
            <strong>
              {before}
              <mark>{missing ? "___" : word}</mark>
              {after}
            </strong>
          </div>
          <div className={"mi-board mi-" + game.kind + (right ? " success" : "")}>
            {game.kind === "prism" ? (
              <Prism {...panel} lit={rounds.slice(0, count).map((r) => r.answer)} />
            ) : game.kind === "glass" ? (
              <Glass {...panel} />
            ) : (
              <Valley {...panel} />
            )}
          </div>
          <div role="status" className={"mi-help" + (right ? " right" : wrong ? " wrong" : "")}>
            {right ? round.feedback : wrong ? "Tente “" + round.answer + "”. " + round.feedback : round.hint}
          </div>
        </>
      )}
    </section>
  );
}
