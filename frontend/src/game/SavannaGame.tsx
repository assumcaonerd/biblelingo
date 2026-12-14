import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Camera, Check, PawPrint, Volume2 } from "lucide-react";
import { Calf, Elephant, Gecko, Sheep, Snail, Zebra } from "./SavannaArt";
import { animals, clues, crossings, safari, type Animal, type Savanna } from "./savanna";
import type { OpeningProps } from "./opening";
import { chime } from "./sound";
import "./savanna.css";

const sprites = { Bezerro: Calf, Ovelha: Sheep, Lagartixa: Gecko, Caracol: Snail, Zebra, Elefante: Elephant };

function AnimalPortrait({ animal }: { animal: Animal }) {
  const Art = sprites[animal];
  return <Art />;
}

type Shot = {
  field: Animal[];
  album: Animal[];
  wrong: string;
  capture: (animal: Animal) => void;
  right: boolean;
};

function Viewfinder({ field, album, wrong, capture, right }: Shot) {
  return (
    <div className="sv-board sv-field">
      <i className="sv-frame" aria-hidden="true" />
      <div className="sv-wildlife">
        {field.map((animal) => {
          const found = album.includes(animal);
          return (
            <button
              key={animal}
              aria-label={animal}
              disabled={found || right}
              className={found ? "taken" : animal === wrong ? "miss" : ""}
              onClick={() => capture(animal)}
            >
              <span>
                <AnimalPortrait animal={animal} />
              </span>
              {found && (
                <b>
                  <Check />
                </b>
              )}
            </button>
          );
        })}
      </div>
      {right && <div className="sv-flash" />}
    </div>
  );
}

type Crossing = ReturnType<typeof crossings>[number];
type BridgeProps = {
  family: Crossing;
  step: number;
  wrong: string;
  land: (word: string) => void;
};

function Bridge({ family, step, wrong, land }: BridgeProps) {
  const { columns, answer, animal } = family;
  const drag = useRef<number>();
  // Use the actual stones as hit areas, so a diagonal gesture never counts a gap.
  function cross(e: PointerEvent<HTMLDivElement>, start = false) {
    if (start) {
      if (!e.isPrimary || e.button !== 0) return;
      drag.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (drag.current !== e.pointerId) return;
    const tile = document.elementFromPoint(e.clientX, e.clientY)?.closest("button");
    if (!tile || !e.currentTarget.contains(tile) || Number(tile.dataset.col) !== step) return;
    const word = tile.dataset.word!;
    if (word !== answer[step]) drag.current = undefined;
    land(word);
  }
  const trail = answer.slice(0, step).map((word, i) => {
    const row = columns[i].indexOf(word);
    return [i * 2 + 1, row * 2 + 1].join(",");
  });
  return (
    <div className="sv-board sv-bridge">
      <div className="sv-bank" aria-hidden="true">
        <span className="sv-parent">
          <AnimalPortrait animal={animal} />
        </span>
        <span className="sv-baby" style={{ left: 4 + step * 18 + "%" }}>
          <AnimalPortrait animal={animal} />
        </span>
        {step === 3 && <i>♥</i>}
      </div>
      <div className="sv-water" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <i
            key={i}
            style={{
              top: 3 + ((i * 29) % 96) + "%",
              left: ((i * 47) % 90) + "%",
              animationDelay: -i * 0.67 + "s",
            }}
          />
        ))}
      </div>
      <div
        className="sv-stones"
        onPointerDown={(e) => cross(e, true)}
        onPointerMove={(e) => cross(e)}
        onPointerUp={() => {
          drag.current = undefined;
        }}
        onPointerCancel={() => {
          drag.current = undefined;
        }}
      >
        <svg aria-hidden="true" className="sv-trail" viewBox="0 0 6 4" preserveAspectRatio="none">
          <polyline points={trail.join(" ")} />
        </svg>
        {columns.map((choices, i) =>
          choices.map((word, row) => {
            const lit = i < step && word === answer[i];
            return (
              <button
                key={word}
                data-word={word}
                data-col={i}
                style={{ gridColumn: i + 1, gridRow: row + 1 }}
                className={lit ? "lit" : wrong === word ? "miss" : i === step ? "current" : "waiting"}
                disabled={step !== i}
                onClick={(e) => {
                  if (e.detail === 0) land(word);
                }}
              >
                {lit && <PawPrint />}
                {word}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}

export default function SavannaGame({
  game,
  title,
  sound,
  speaking,
  say,
  stop,
  paused,
  onComplete,
  onMiss,
}: OpeningProps & { game: Savanna }) {
  const [photos] = useState(safari);
  const [paths] = useState(crossings);
  const [index, setIndex] = useState(0);
  const [album, setAlbum] = useState<Animal[]>([]);
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState("");
  const isSafari = game.kind === "photos";
  const group = photos.order[index];
  const clue = clues[group];
  const family = paths[index];
  const { word, cue } = isSafari ? { word: group, cue: clue.cue } : family;
  const [before, after] = cue.split(word);
  const right = isSafari ? album.length > index : step === 3;
  const total = isSafari ? photos.order.length : paths.length;
  const count = index + Number(right);
  const message = isSafari
    ? right
      ? album[index] + " · " + clue.pt + "!"
      : wrong
        ? "Procure " + clue.pt + ". " + clue.hint
        : "Toque para fotografar. " + clue.hint
    : right
      ? "after " + family.owner + " kind · conforme a sua espécie"
      : wrong
        ? family.hints[step]
        : step === 0
          ? "Forme “conforme a sua espécie”. Toque ou deslize pelas pedras."
          : step === 1
            ? family.owner === "its"
              ? "“Everything” pede o singular. Qual pedra serve?"
              : "A pista fala do grupo. Qual pedra serve?"
            : "Falta a pedra que significa “espécie”.";

  useEffect(() => {
    if (sound && !paused && !right) void say(word);
    return stop;
  }, [sound, paused, right, word, say, stop]);
  useEffect(() => {
    if (paused || !right) return;
    const timer = window.setTimeout(
      () => {
        if (count === total) onComplete();
        else {
          setIndex(count);
          setStep(0);
        }
      },
      isSafari ? 1000 : 1400,
    );
    return () => clearTimeout(timer);
  }, [count, isSafari, onComplete, paused, right, total]);

  function respond(choice: string, expected: string, correct: boolean, completed: boolean) {
    stop();
    setWrong(correct ? "" : choice);
    if (!correct) onMiss(expected);
    if (sound) chime(!correct ? "miss" : !completed ? "link" : index === total - 1 ? "combo" : "hit");
  }
  function capture(animal: Animal) {
    if (right || paused || album.includes(animal)) return;
    const ok = animals[animal] === group;
    respond(animal, group, ok, true);
    if (ok) setAlbum([...album, animal]);
  }
  function land(choice: string) {
    if (right || paused) return;
    const expected = family.answer[step];
    const ok = expected === choice;
    respond(choice, expected, ok, step === 2);
    if (ok) setStep(step + 1);
  }
  return (
    <section className="sv-game">
      <div className="sv-heading">
        <small>{title}</small>
        <h1>{isSafari ? "Álbum da savana" : "Reúna as famílias"}</h1>
        <div className="sv-album" aria-label={count + " de " + total}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < count ? "lit" : ""}>
              {i < count ? (
                <AnimalPortrait animal={isSafari ? album[i] : paths[i].animal} />
              ) : isSafari ? (
                <Camera />
              ) : (
                <PawPrint />
              )}
            </span>
          ))}
        </div>
      </div>
      <div className={"sv-cue" + (isSafari ? "" : " phrase")}>
        {sound && (
          <button
            aria-label="Ouvir palavra"
            className={speaking ? "playing" : ""}
            disabled={right}
            onClick={() => void say(word)}
          >
            <Volume2 />
          </button>
        )}
        <strong>
          {before}
          <mark>{word}</mark>
          {after}
        </strong>
      </div>
      {isSafari ? (
        <Viewfinder field={photos.field} album={album} wrong={wrong} capture={capture} right={right} />
      ) : (
        <Bridge key={index} family={family} step={step} wrong={wrong} land={land} />
      )}
      <div role="status" className={"sv-help" + (right ? " right" : wrong ? " wrong" : "")}>
        {message}
      </div>
    </section>
  );
}
