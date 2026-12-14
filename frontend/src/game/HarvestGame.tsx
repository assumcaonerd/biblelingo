import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ChevronRight, Eye, Layers, Leaf, Sparkles, Sun, Volume2 } from "lucide-react";
import { Basket, Token } from "./GardenArt";
import { Calf, Gecko } from "./SavannaArt";
import { Parrot } from "./ReefArt";
import { crops, days, memoryDeck, orchardChoices, routes, trails, type Harvest } from "./harvest";
import { missions } from "./missions";
import { type OpeningProps, shuffle } from "./opening";
import { story } from "./progress";
import { chime } from "./sound";
import "./harvest.css";

type Props = OpeningProps & { game: Harvest };
type Panel = {
  index: number;
  correct: boolean;
  miss: string;
  pick: (answer: string) => void;
};

function Header({
  title,
  heading,
  done,
  total,
}: {
  title: string;
  heading: string;
  done: number;
  total: number;
}) {
  return (
    <div className="hv-head">
      <small>{title}</small>
      <h1>{heading}</h1>
      <div className="hv-progress" aria-label={done + " de " + total}>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < done ? "lit" : ""}>
            <Sun />
          </i>
        ))}
      </div>
    </div>
  );
}

function Cue({
  children,
  word,
  voice,
  blocked,
}: {
  children: ReactNode;
  word: string;
  voice: OpeningProps;
  blocked: boolean;
}) {
  const { sound, speaking, paused, say, stop } = voice;
  useEffect(() => {
    if (sound && word && !blocked && !paused) void say(word);
    return stop;
  }, [word, sound, blocked, paused, say, stop]);
  return (
    <div className="hv-cue">
      {sound && word && (
        <button
          aria-label="Ouvir palavra"
          disabled={blocked}
          className={speaking ? "playing" : ""}
          onClick={() => void say(word)}
        >
          <Volume2 />
        </button>
      )}
      <strong lang="en">{children}</strong>
    </div>
  );
}

function HarvestItem({ word }: { word: string }) {
  if (word === "food") return <Basket count={3} />;
  return <Token word={word === "tree" ? "trees" : word === "seed" ? "seeds" : "fruit"} />;
}

function Orchard({ index, correct, miss, pick }: Panel) {
  const [lanes] = useState(orchardChoices);
  const options = lanes[index];
  const picked = correct ? crops[index].word : miss;
  const pos = picked ? options.findIndex((c) => c.word === picked) : 1;
  return (
    <div className="hv-board hv-orchard">
      <div key={index} className="hv-branches">
        {options.map((item) => {
          const active = item.word === picked;
          return (
            <button
              key={item.word}
              aria-label={item.pt}
              disabled={correct}
              className={active ? (correct ? "caught" : "miss") : ""}
              onClick={() => pick(item.word)}
            >
              <span className="hv-fruit">
                <HarvestItem word={item.word} />
              </span>
              <b>{item.pt}</b>
            </button>
          );
        })}
      </div>
      <div className="hv-basket" style={{ left: ((pos + 0.5) * 100) / 3 + "%" }}>
        <Basket count={index + Number(correct)} />
        {correct && (
          <span key={index}>
            <Sparkles />
          </span>
        )}
      </div>
    </div>
  );
}

const animals = { animal: Calf, bird: Parrot, creeps: Gecko };
const colors = ["#ffbd32", "#6bf2fd", "#f993ff"];
const column = (i: number) => ((i + 0.5) * 100) / 3;
function Trails({ index, correct, miss, pick }: Panel) {
  const [paths] = useState(routes);
  const [options] = useState(() => shuffle(["good", "great", "green"]));
  const step = trails[index];
  const gap = step.word === "green";
  const lit = (word: string) => trails.slice(0, index + Number(correct)).some((t) => t.word === word);
  return (
    <div className={"hv-board hv-trails" + (gap ? " gap" : "")}>
      <div className="hv-animals">
        {paths.map(({ word, pt }) => {
          const Animal = animals[word as keyof typeof animals];
          return (
            <div key={word} data-word={word} className={"hv-animal" + (lit(word) ? " lit" : "")}>
              <Animal />
              <b>
                {lit(word) && <Check />}
                {pt}
              </b>
            </div>
          );
        })}
      </div>
      <svg className="hv-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {paths.map(({ word, lane }, i) => {
          const a = column(i),
            b = column(lane);
          const line = "M" + a + " 0 C" + a + " 42 " + b + " 58 " + b + " 100";
          return (
            <g key={word} className={lit(word) ? "lit" : ""}>
              <path className="hv-bank" d={line} />
              <path className="hv-route" data-lane={lane} data-word={word} stroke={colors[lane]} d={line} />
              <path className="hv-dots" d={line} pathLength={100} />
            </g>
          );
        })}
      </svg>
      <div className="hv-leaves">
        {gap
          ? options.map((word) => (
              <button
                key={word}
                className={"hv-fill " + (word === miss ? "miss" : correct && word === step.word ? "lit" : "")}
                disabled={correct}
                onClick={() => pick(word)}
              >
                {word}
              </button>
            ))
          : colors.map((color, lane) => {
              const { word, pt } = paths.find((p) => p.lane === lane)!;
              return (
                <button
                  key={lane}
                  className={"hv-leaf " + (word === miss ? "miss" : lit(word) ? "lit" : "")}
                  style={{ "--rim": color } as CSSProperties}
                  aria-label={
                    "Folha " + (lane + 1) + ", trilha " + (word === "bird" ? "da arara" : "do " + pt)
                  }
                  data-lane={lane}
                  disabled={correct || lit(word)}
                  onClick={() => pick(word)}
                >
                  {lit(word) ? <Check /> : <Leaf />}
                </button>
              );
            })}
      </div>
    </div>
  );
}

function Provision(props: Props) {
  const { game, paused, sound, stop, onComplete, onMiss } = props;
  const orchard = game.kind === "orchard";
  const rounds = orchard ? crops : trails;
  const [index, advance] = useState(0);
  const [correct, score] = useState(false);
  const [miss, warn] = useState("");
  const step = rounds[index];
  const gap = step.word === "green";
  const [before, after] = step.phrase.split(step.word);

  useEffect(() => {
    if (!correct || paused) return;
    const timer = window.setTimeout(() => {
      if (index + 1 === rounds.length) onComplete();
      else {
        advance(index + 1);
        score(false);
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [correct, paused, index, rounds.length, onComplete]);

  function pick(choice: string) {
    if (correct || paused) return;
    stop();
    if (choice !== step.word) {
      warn(choice);
      if (sound) chime("miss");
      onMiss(step.word);
      return;
    }
    warn("");
    score(true);
    if (sound) chime(index + 1 === rounds.length ? "combo" : "hit");
  }

  function guide() {
    if (correct) return step.feedback;
    if (gap)
      return miss ? "A palavra que significa “verde” é green." : "Complete o trecho com a cor da erva.";
    if (orchard)
      return miss ? "Leve a cesta até “" + step.pt + "”." : "Toque na tradução para levar a cesta até ela.";
    if (miss)
      return "Siga a trilha " + (step.word === "bird" ? "da arara" : "do " + step.pt) + " até a folha.";
    if (step.word === "animal") return "Toque na folha que alimenta o animal da terra que muge.";
    return "Siga a trilha do bicho indicado e toque na folha no fim dela.";
  }
  const panel = { index, correct, miss, pick };
  return (
    <section className="hv-game">
      <Header
        title={props.title}
        heading={gap ? "Qual é a cor?" : game.title}
        done={index + Number(correct)}
        total={rounds.length}
      />
      <Cue word={step.word} voice={props} blocked={correct}>
        {before}
        <mark>{gap && !correct ? "___" : step.word}</mark>
        {after}
      </Cue>
      {orchard ? <Orchard {...panel} /> : <Trails {...panel} />}
      <div role="status" className={"hv-help" + (correct ? " right" : miss ? " wrong" : "")}>
        {guide()}
      </div>
    </section>
  );
}

type Day = (typeof days)[number];

function Memory(props: Props) {
  const { sound, paused, say, stop, onMiss, onComplete } = props;
  const [deck] = useState(memoryDeck);
  const [study, show] = useState(true);
  const [preview, inspect] = useState<Day>();
  const [step, advance] = useState(0);
  const [picked, turn] = useState<Day>();
  const done = step === days.length;
  const goal = days[Math.min(step, days.length - 1)];
  const correct = picked === goal;
  const solved = step + Number(correct);

  useEffect(() => {
    if (!picked || paused || done) return;
    const timer = window.setTimeout(
      () => {
        if (correct) advance(step + 1);
        turn(undefined);
      },
      correct ? 1200 : 1800,
    );
    return () => clearTimeout(timer);
  }, [picked, correct, step, paused, done]);

  function reveal(card: Day) {
    if (paused || picked) return;
    stop();
    if (study || done) {
      inspect(card);
      if (sound) void say(card.word);
      return;
    }
    if (card.day <= step) return;
    turn(card);
    if (card !== goal) onMiss(goal.word);
    if (sound) chime(card !== goal ? "miss" : card.day === days.length ? "evolve" : "combo");
  }
  function toggle() {
    if (paused) return;
    stop();
    if (done) {
      onComplete();
      return;
    }
    if (picked) return;
    inspect(undefined);
    show(!study);
    if (sound) chime("seal");
  }
  function guide() {
    if (preview) return preview.word + " · " + preview.meaning + ". " + preview.detail;
    if (done) return "Tudo era muito bom! Toque nos dias para rever.";
    if (study) return "Toque nas cenas para ouvir. Memorize onde está cada dia.";
    if (correct) return goal.meaning + " · " + goal.detail;
    if (picked)
      return (
        picked.word + " é do " + picked.day + "º dia. Encontre " + goal.word + " (" + goal.meaning + ")."
      );
    return "Em qual carta está " + goal.word + "? Toque para revelar.";
  }
  return (
    <section className="hv-game hv-six">
      <Header
        title={props.title}
        heading={done ? "Seis dias completos!" : props.game.title}
        done={solved}
        total={days.length}
      />
      <Cue word={study || done ? "" : goal.word} voice={props} blocked={!!picked}>
        {done ? (
          <>
            It was <mark>very good</mark>
          </>
        ) : study ? (
          preview ? (
            <>
              {preview.ordinal} day · <mark>{preview.word}</mark>
            </>
          ) : (
            <span lang="pt-BR">Memorize as posições</span>
          )
        ) : (
          <>
            {goal.ordinal} day · <mark>{goal.word}</mark>
          </>
        )}
      </Cue>
      <div className={"hv-board hv-memory" + (done ? " complete" : "")}>
        {(done ? days : deck).map((card, i) => {
          const found = card.day <= solved;
          const face = study || found || card === picked;
          const image = missions.findIndex(
            (m) => m.book === "genesis" && m.chapter === 1 && m.verse === card.verse,
          );
          const state = preview === card ? "focus" : found ? "lit" : picked === card ? "miss" : "";
          return (
            <button
              key={card.word}
              disabled={!!picked || (!study && !done && found)}
              className={"hv-card " + (face ? "face " : "back ") + state}
              onClick={() => reveal(card)}
              aria-label={face ? card.day + "º dia, " + card.word : "Carta virada " + (i + 1)}
            >
              {face ? (
                <>
                  <img src={story(image)} alt="" />
                  <b>{found && !done ? <Check /> : card.day}</b>
                  <strong lang="en">{card.word}</strong>
                </>
              ) : (
                <span aria-hidden="true">
                  <Sun />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div role="status" className={"hv-help" + (done || correct ? " right" : picked ? " wrong" : "")}>
        {guide()}
      </div>
      <button className={"hv-flip " + (study || done ? "j-gold" : "")} disabled={!!picked} onClick={toggle}>
        {done ? (
          <>
            <ChevronRight /> Continuar
          </>
        ) : study ? (
          <>
            <Layers /> Virar cartas
          </>
        ) : (
          <>
            <Eye /> Rever cartas
          </>
        )}
      </button>
    </section>
  );
}

export default function HarvestGame(props: Props) {
  return props.game.kind === "memory" ? <Memory {...props} /> : <Provision {...props} />;
}
