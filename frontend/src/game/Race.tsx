import { useCallback, useEffect, useState, type CSSProperties } from "react";
import {
  Check,
  Flag,
  Flame,
  Infinity as Unlimited,
  Pause,
  Play,
  RotateCcw,
  Star,
  X,
  Zap,
} from "lucide-react";
import { chime } from "./sound";
import "./Race.css";

type Pair = { en: string; pt: string };
type Props = {
  outfit?: string;
  pairs: Pair[];
  best: number;
  onFinish: (score: number) => void;
  onExit: () => void;
  sound: boolean;
  onMiss: (word: string) => void;
  onSky: () => void;
};

const rounds = 10;

function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function turn(target: Pair, pairs: Pair[]) {
  const others = shuffle(pairs.filter((p) => p.pt !== target.pt && p.en !== target.en));
  return { target, choices: shuffle([target.pt, ...[...new Set(others.map((p) => p.pt))].slice(0, 2)]) };
}

function makeDeck(pool: Pair[]) {
  // A word repeated in a later mission should not occupy two lanes or turns.
  const pairs = [...new Map(pool.map((p) => [p.en.toLowerCase(), p])).values()];
  const deck: Pair[] = [];
  while (deck.length < rounds) {
    const pack = shuffle(pairs);
    if (deck.length && pack[0].en === deck[deck.length - 1].en) {
      [pack[0], pack[1]] = [pack[1], pack[0]];
    }
    deck.push(...pack);
  }
  return deck.slice(0, rounds).map((pair) => turn(pair, pairs));
}

type RaceState = {
  deck: ReturnType<typeof makeDeck>;
  training: boolean;
  previousBest: number;
  started: number;
  pausedAt: number | null;
  stage: "play" | "feedback" | "done" | 3 | 2 | 1;
  lane: number;
  answer: number;
  travel: number;
  results: number[];
  combo: number;
  maxCombo: number;
  score: number;
  index: number;
};

// The approaching signs accelerate gently from 6 s to just under 4 s per word.
function timeFor(index: number) {
  return 6000 - index * 240;
}

function duration(run: RaceState) {
  if (run.stage === "play") return run.training ? Infinity : timeFor(run.index);
  if (run.stage === "feedback") {
    if (run.combo) return 1150;
    return run.training ? Infinity : 2450;
  }
  return run.stage === "done" ? Infinity : 630;
}

export default function Race({ outfit, pairs, best, onFinish, onExit, sound, onMiss, onSky }: Props) {
  const [run, setRun] = useState<RaceState | null>(null);
  const ping = useCallback(
    (tone: "tap" | "hit" | "miss" | "win") => {
      if (sound) chime(tone);
    },
    [sound],
  );

  function start(training: boolean) {
    ping("tap");
    setRun({
      deck: makeDeck(pairs),
      training,
      previousBest: best,
      started: performance.now(),
      pausedAt: null,
      stage: 3,
      lane: 1,
      answer: -1,
      travel: 0,
      results: [],
      score: 0,
      combo: 0,
      maxCombo: 0,
      index: 0,
    });
  }

  const answer = useCallback(
    (lane: number) => {
      if (!run || run.pausedAt !== null || run.stage !== "play") return;
      const now = performance.now();
      const { target, choices } = run.deck[run.index];
      const left = 1 - (now - run.started) / duration(run);
      const selected = left > 0 ? lane : -1;
      const correct = choices[selected] === target.pt;
      const combo = correct ? run.combo + 1 : 0;
      const speed = run.training ? 0 : Math.round(Math.max(0, left) * 100);
      const points = correct ? 100 + Math.min(run.combo, 5) * 20 + speed : 0;
      const deck = [...run.deck];
      // Bring a missed word back after one intervening prompt when possible.
      const retry = run.index + 2;
      if (
        !correct &&
        deck[retry] &&
        deck[retry - 1].target.en !== target.en &&
        deck[retry + 1]?.target.en !== target.en
      ) {
        deck[retry] = turn(target, pairs);
      }
      if (!correct) onMiss(target.en);
      ping(correct ? "hit" : "miss");
      setRun({
        ...run,
        deck,
        started: now,
        stage: "feedback",
        answer: selected,
        travel: Math.min(1, 1 - left),
        lane: selected < 0 ? choices.indexOf(target.pt) : selected,
        results: [...run.results, points],
        combo,
        maxCombo: Math.max(combo, run.maxCombo),
        score: run.score + points,
      });
    },
    [run, pairs, ping, onMiss],
  );

  const advance = useCallback(() => {
    if (!run || run.pausedAt !== null || run.stage === "done") return;
    const started = performance.now();
    if (typeof run.stage === "number") {
      ping("tap");
      setRun({ ...run, started, stage: run.stage === 3 ? 2 : run.stage === 2 ? 1 : "play" });
    } else if (run.stage === "play") {
      answer(-1);
    } else if (run.index === rounds - 1) {
      ping("win");
      setRun({ ...run, stage: "done" });
      if (!run.training) onFinish(run.score);
    } else {
      setRun({ ...run, started, stage: "play", index: run.index + 1, answer: -1, travel: 0 });
    }
  }, [run, answer, onFinish, ping]);

  // One deadline for the whole round. Parent renders cannot restart its clock.
  useEffect(() => {
    if (!run || run.pausedAt !== null || !Number.isFinite(duration(run))) return;
    const id = window.setTimeout(advance, run.started + duration(run) - performance.now());
    return () => window.clearTimeout(id);
  }, [run, advance]);

  const togglePause = useCallback(() => {
    const now = performance.now();
    setRun((state) => {
      if (!state || state.stage === "done") return state;
      return state.pausedAt === null
        ? { ...state, pausedAt: now }
        : { ...state, pausedAt: null, started: state.started + now - state.pausedAt };
    });
  }, []);

  useEffect(() => {
    function visibility() {
      if (document.hidden && run?.pausedAt === null) togglePause();
    }
    function keyboard(event: KeyboardEvent) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") {
        if (!run || run.stage === "done") onExit();
        else togglePause();
      } else if (event.key.toLowerCase() === "p") {
        togglePause();
      } else if (/^[123]$/.test(event.key)) {
        answer(Number(event.key) - 1);
      }
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", keyboard);
    };
  }, [run, answer, onExit, togglePause]);

  const finished = run?.stage === "done";
  const paused = run?.pausedAt != null;
  const feedback = run?.stage === "feedback";
  const question = run?.deck[run.index];
  const earned = run?.results[run.index] ?? 0;
  const active = run && !finished;
  const record = finished && !run.training && run.score > run.previousBest;
  const showNext = feedback && !earned && run.training;
  const waiting = typeof run?.stage === "number";
  return (
    <section aria-label="Corrida de Lumi" className="bl-race" data-paused={paused}>
      <div className="run-hud">
        <button aria-label="Sair da corrida" onClick={onExit}>
          <X />
        </button>
        {active ? (
          <div className="run-counters">
            <span>
              <Flag />
              {run.index + 1}/{rounds}
            </span>
            <span aria-label={run.score + " pontos"}>
              <img src="/game/star.webp" alt="" />
              {run.score}
            </span>
            <span key={run.combo} aria-label={run.combo + " acertos em sequência"}>
              <img src="/game/fire.webp" alt="" />
              {run.combo}×
            </span>
          </div>
        ) : (
          <div className="run-counters">
            <img src="/game/trophy.webp" alt="" /> Recorde {best}
          </div>
        )}
        {active ? (
          <button aria-label={paused ? "Continuar corrida" : "Pausar corrida"} onClick={togglePause}>
            {paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}
          </button>
        ) : (
          <i />
        )}
      </div>

      {active && question && (
        <div
          className="run-scene"
          data-combo={run.combo >= 3}
          data-feedback={feedback}
          data-free={run.training}
          style={{ "--run-limit": timeFor(run.index) + "ms", "--run-travel": run.travel } as CSSProperties}
        >
          <div className="run-question" key={run.index} aria-live="polite">
            <small>{waiting ? "Prepare-se" : "Toque na tradução"}</small>
            <strong lang="en">{waiting ? "Ready?" : question.target.en}</strong>
            {!waiting && !run.training && (
              <span className="run-time">
                <i />
              </span>
            )}
            {run.training && <Unlimited size={17} aria-label="Treino sem tempo" />}
          </div>
          <div className="run-tracks">
            {question.choices.map((pt, i) => (
              <button
                key={i}
                className="run-lane"
                disabled={run.stage !== "play" || paused}
                aria-label={pt}
                aria-keyshortcuts={String(i + 1)}
                data-state={
                  !feedback ? "" : pt === question.target.pt ? "hit" : i === run.answer ? "miss" : "off"
                }
                onClick={() => answer(i)}
              >
                <span className="run-platform" aria-hidden="true" />
                {!waiting && (
                  <span key={run.index} className="run-gate">
                    <span className="run-plaque">
                      <b>
                        {feedback && pt === question.target.pt ? (
                          <Check />
                        ) : feedback && i === run.answer ? (
                          <X />
                        ) : (
                          i + 1
                        )}
                      </b>
                      {pt}
                    </span>
                  </span>
                )}
              </button>
            ))}
            <div className="run-lumi" style={{ top: (run.lane * 100) / 3 + "%" }} aria-hidden="true">
              <div
                key={run.index + run.stage.toString()}
                className={feedback ? (earned ? "run-jump" : "run-stop") : ""}
              >
                <img
                  src={outfit ?? (earned ? "/game/festa.webp" : "/game/lumi.webp")}
                  alt=""
                  draggable={false}
                />
                {earned > 0 && (
                  <>
                    <strong>+{earned}</strong>
                    {Array.from({ length: 9 }, (_, i) => (
                      <i key={i} style={{ transform: "rotate(" + i * 40 + "deg)" }}>
                        <Star fill="#ffdc49" />
                      </i>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="run-message" aria-live="polite">
            {showNext ? (
              <button onClick={advance} title="Avançar">
                {question.target.en} = {question.target.pt} <Play fill="currentColor" size={17} />
              </button>
            ) : feedback ? (
              <span>
                {earned ? <Check /> : run.answer < 0 ? "Tempo! " : "Quase! "}
                {question.target.en} = {question.target.pt}
              </span>
            ) : run.combo >= 3 ? (
              <span>
                <Flame fill="#ff7e19" /> Combo {run.combo}× · +{Math.min(run.combo, 5) * 20} por acerto
              </span>
            ) : run.training ? (
              <span>
                <Unlimited /> Treino sem tempo
              </span>
            ) : (
              <span>
                <Zap fill="#ffcd45" /> Mais rápido, mais pontos
              </span>
            )}
          </div>
        </div>
      )}

      {waiting && !paused && (
        <div className="run-count" role="status">
          <strong key={run.stage}>{run.stage}</strong>
        </div>
      )}

      {(!active || paused) && (
        <div className="run-cover">
          <div className="run-card">
            <img
              src={outfit ?? (finished ? "/game/festa.webp" : "/game/lumi.webp")}
              alt=""
              draggable={false}
            />
            {paused && run ? (
              <>
                <h2>Corrida pausada</h2>
                <p>
                  {run.score} pontos · Palavra {run.index + 1} de {rounds}
                </p>
                <button onClick={togglePause}>
                  <Play fill="currentColor" /> Continuar
                </button>
                <button className="run-alt" onClick={() => start(run.training)}>
                  <RotateCcw /> Recomeçar
                </button>
                <button className="run-back" onClick={onExit}>
                  Sair da corrida
                </button>
              </>
            ) : finished ? (
              <>
                <h2>{record ? "Novo recorde!" : run.training ? "Treino completo!" : "Linha de chegada!"}</h2>
                <strong className="run-total">
                  <Star fill="#ffc72e" /> {run.score} pontos
                </strong>
                <p>
                  {run.results.filter(Boolean).length}/{rounds} acertos · Melhor combo {run.maxCombo}×
                </p>
                <button onClick={() => start(run.training)}>
                  <RotateCcw /> Jogar de novo
                </button>
                <button className="run-alt" onClick={() => start(!run.training)}>
                  {run.training ? (
                    <>
                      <Flag /> Correr valendo
                    </>
                  ) : (
                    <>
                      <Unlimited /> Treinar sem tempo
                    </>
                  )}
                </button>
                {run.results.some((n) => n === 0) && (
                  <button className="run-back run-sky" onClick={onSky}>
                    <Star size={18} />
                    Praticar no Céu de Lumi
                  </button>
                )}
                <button className="run-back" onClick={onExit}>
                  Voltar ao mapa
                </button>
              </>
            ) : (
              <>
                <h2>Corrida de Lumi</h2>
                <p>Toque na tradução antes que a placa chegue até Lumi. Acerte em sequência e ganhe bônus!</p>
                <small>10 rodadas · Toque ou teclas 1, 2 e 3</small>
                <button onClick={() => start(false)}>
                  <Flag fill="currentColor" /> Começar corrida
                </button>
                <button className="run-alt" onClick={() => start(true)}>
                  <Unlimited /> Treinar sem tempo
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
