import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
  type PointerEvent,
} from "react";
import PassageLink from "./PassageLink";
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Captions,
  Check,
  ChevronRight,
  Compass,
  Flame,
  Headphones,
  Infinity as Unlimited,
  LockKeyhole,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Star,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { dateKey, guardianTier, passage, type Save } from "./progress";
import { remember } from "./sky";
import { chime } from "./sound";
import {
  blankRun,
  crossings,
  dock,
  duration,
  openRoute,
  points,
  qualify,
  riverXP,
  routes,
  voyage,
  type Crossing,
  type RiverRecord,
} from "./river";
import { collect, launchBoat, riverView, sail, steer } from "./riverScene";
import "./river.css";

type Props = {
  save: Save;
  update: Dispatch<SetStateAction<Save>>;
  sound: boolean;
  toggle: () => void;
  exit: () => void;
  onSky: () => void;
};
type Answer = { ok: boolean; points: number; combo: number; timeout: boolean };
type Outcome = { gain: number; best: boolean; unlock: boolean };
const cover = (n: number) => "/game/river/route-" + n + ".webp";
const notes = (n: number) => (n === 1 ? "1 pérola" : n + " pérolas");
function Sign({
  text,
  side,
  choose,
  locked,
  chosen,
  correct,
}: {
  text: string;
  side: number;
  choose: () => void;
  locked: boolean;
  chosen: boolean;
  correct: boolean;
}) {
  return (
    <button
      type="button"
      className={"r-gate" + (chosen ? " chosen" : "") + (correct ? " right" : "")}
      disabled={locked}
      onClick={choose}
      aria-label={text}
    >
      <span className="r-arch">
        <i />
        <i />
        <b>{correct ? <Check /> : <Star size={16} fill="currentColor" />}</b>
      </span>
      <strong>{text}</strong>
      <kbd aria-hidden="true">{side + 1}</kbd>
    </button>
  );
}
function Logbook({
  deck,
  answers,
  play,
}: {
  deck: Crossing[];
  answers: Answer[];
  play: (key: string) => void;
}) {
  return (
    <div className="r-log">
      <h3>Diário de bordo</h3>
      <p>Ouça o comando ou abra a palavra no versículo.</p>
      {deck.map(({ line, target }, i) => (
        <div key={line.key}>
          <button aria-label={"Ouvir " + line.en} onClick={() => play(line.key)}>
            <Volume2 size={21} />
          </button>
          <span>
            <strong lang="en">{line.en}</strong>
            {line.pt}
            <PassageLink level={target.level}>
              <BookOpen size={14} />
              {passage(target.level)} <ChevronRight size={14} />
            </PassageLink>
          </span>
          {answers[i].ok ? (
            <Check size={19} color="#60f3c4" aria-label="Acerto" />
          ) : (
            <RotateCcw size={17} color="#ffcd55" aria-label="Revisão" />
          )}
        </div>
      ))}
    </div>
  );
}

export default function RiverGame({ save, update, sound, toggle, exit, onSky }: Props) {
  const [route, setRoute] = useState(() => openRoute(save.river));
  const [calm, setCalm] = useState(false);
  const [captions, setCaptions] = useState(false);
  const [music, setMusic] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [paused, setPaused] = useState(false);
  const [deck, setDeck] = useState<Crossing[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [record, setRecord] = useState<RiverRecord>(blankRun);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [pearls, setPearls] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const world = useRef<HTMLDivElement>(null);
  const voice = useRef<HTMLAudioElement>(null);
  const theme = useRef<HTMLAudioElement>(null);
  const boat = useRef(launchBoat());
  const bar = useRef<HTMLDivElement>(null);
  const audioId = useRef(0);
  const delay = useRef(0);
  const prize = useRef<Outcome | null>(null);
  const tick = useRef<(dt: number) => void>(() => {});
  const stage = deck[index];
  const result = answers[index];
  const intro = !stage;
  const playing = !!stage && !outcome;
  const active = playing && !paused && choice === null;
  const tier = guardianTier(save);
  const last = index === crossings - 1;
  const combo = answers[answers.length - 1]?.combo ?? 0;
  const subtitles = captions || !sound || fallback;
  const unlocked = openRoute(save.river);
  const passed = record.hits >= qualify;

  function hear(key: string) {
    const el = voice.current!;
    const id = ++audioId.current;
    el.src = "/game/river/" + key + ".mp3";
    void el.play().catch(() => {
      if (id === audioId.current) setFallback(true);
    });
  }
  function scoreMusic() {
    void theme.current?.play().catch((err: DOMException) => {
      if (err.name !== "AbortError") setMusic(false);
    });
  }
  function silence() {
    ++audioId.current;
    voice.current?.pause();
    theme.current?.pause();
  }
  function audioToggle() {
    if (sound) silence();
    else if (playing && !paused) {
      if (music) scoreMusic();
      if (!result) hear(stage.line.key);
    }
    toggle();
  }
  function begin(n: number) {
    const rounds = voyage(save, n, Date.now());
    setRoute(n);
    setDeck(rounds);
    setIndex(0);
    setAnswers([]);
    setRecord(blankRun());
    setOutcome(null);
    setChoice(null);
    setPearls(0);
    setWaiting(false);
    setPaused(false);
    setFallback(false);
    boat.current = launchBoat();
    silence();
    if (sound) {
      chime("tap");
      if (music) scoreMusic();
      hear(rounds[0].line.key);
    }
  }
  function home() {
    silence();
    setDeck([]);
    setPaused(false);
    setOutcome(null);
    setChoice(null);
    boat.current = launchBoat();
  }
  function pause() {
    if (!playing) return;
    if (!paused) silence();
    else if (sound) {
      if (music) scoreMusic();
      if (!result) hear(stage.line.key);
    }
    setPaused(!paused);
  }
  function choose(n: number) {
    if (!active) return;
    setChoice(n);
    if (sound && n >= 0) chime("tap");
  }
  function resolve() {
    const ok = choice === stage.side;
    const chain = ok ? combo + 1 : 0;
    const earned = points(ok, chain, pearls);
    const run = {
      score: record.score + earned,
      hits: record.hits + Number(ok),
      pearls: record.pearls + pearls,
    };
    setRecord(run);
    setAnswers([...answers, { ok, points: earned, combo: chain, timeout: choice === -1 }]);
    if (sound) chime(ok ? (chain === 3 ? "evolve" : chain > 1 ? "combo" : "hit") : "miss");
    boat.current.golden = chain >= 3;
    const now = Date.now();
    const day = dateKey();
    update((prev) => {
      const next = ok ? prev : remember(prev, stage.line.key, false, now);
      return last ? dock(next, route, run, day) : next;
    });
    if (last) {
      const next = dock(save, route, run, day);
      prize.current = {
        gain: riverXP(next.river) - riverXP(save.river),
        best: run.score > (save.river?.[route]?.score ?? 0),
        unlock: openRoute(next.river) > unlocked,
      };
    }
  }
  function next() {
    if (!result || paused) return;
    if (last) {
      silence();
      setOutcome(prize.current);
      if (sound) chime(passed ? "win" : "seal");
    } else {
      const { x, time } = boat.current;
      boat.current = { ...launchBoat(), x, time, golden: combo >= 3 };
      setIndex(index + 1);
      setChoice(null);
      setPearls(0);
      setWaiting(false);
      if (sound) hear(deck[index + 1].line.key);
    }
  }
  // Animation owns the clock, so a hidden tab or a long frame cannot cost a turn.
  useLayoutEffect(() => {
    tick.current = (dt) => {
      const b = boat.current;
      sail(b, dt, choice);
      if (!playing) return;
      if (result) {
        delay.current += dt;
        if (delay.current > (result.ok ? 1.8 : 2.65)) next();
      } else if (choice !== null) {
        if (b.boost === 1) {
          delay.current = 0;
          resolve();
        }
      } else {
        b.progress = Math.min(1, b.progress + dt / duration(route));
        if (collect(b, stage.path, tier)) {
          setPearls((p) => p + 1);
          if (sound) chime("link");
        }
        if (bar.current) bar.current.style.transform = "scaleX(" + (1 - b.progress) + ")";
        if (b.progress >= 1) {
          if (!calm) choose(-1);
          else if (!waiting) setWaiting(true);
        }
      }
    };
  });
  const path = stage?.path;
  useLayoutEffect(() => {
    if (outcome || paused) return;
    const scene = riverView(world.current!, route, intro);
    let frame = 0,
      then = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - then) / 1000));
      then = now;
      tick.current(dt);
      scene.draw(boat.current, choice === null ? path : undefined);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      scene.disconnect();
    };
  }, [intro, route, outcome, paused, path, choice]);
  useEffect(() => {
    const v = voice.current,
      m = theme.current;
    return () => {
      v?.pause();
      m?.pause();
    };
  }, []);
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (!playing || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (["p", "P", "Escape"].includes(e.key)) {
        pause();
        return;
      }
      if (!active) return;
      if (e.key === "1" || e.key === "2") choose(Number(e.key) - 1);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        const b = boat.current;
        steer(b, 0.5 + 0.28 * (Math.round((b.aim - 0.5) / 0.28) + dir));
      }
    }
    function hide() {
      if (document.hidden) {
        silence();
        if (playing) setPaused(true);
      }
    }
    document.addEventListener("keydown", press);
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("keydown", press);
      document.removeEventListener("visibilitychange", hide);
    };
  });
  function guide(e: PointerEvent<HTMLDivElement>) {
    if (!active || !e.isPrimary) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    steer(boat.current, (e.clientX - bounds.left) / bounds.width);
  }
  const soundButton = (
    <button className="r-icon" onClick={audioToggle} aria-label={sound ? "Desligar som" : "Ligar som"}>
      {sound ? <Volume2 /> : <VolumeX />}
    </button>
  );
  const musicButton = (
    <button
      className="r-icon r-music"
      aria-label="Música"
      aria-pressed={music}
      disabled={!sound}
      onClick={() => {
        setMusic(!music);
        if (music) theme.current?.pause();
        else if (!paused) scoreMusic();
      }}
    >
      <Music2 size={21} />
    </button>
  );
  const back = (
    <button className="r-icon" onClick={exit} aria-label="Voltar ao mapa">
      <ArrowLeft />
    </button>
  );
  return (
    <main
      className={"r-game r-zone-" + route + (intro ? " intro" : "") + (paused ? " paused" : "")}
      aria-label="Rio de Luz"
    >
      <audio ref={voice} preload="none" />
      <audio ref={theme} src="/game/river/theme.mp3" preload="none" loop />
      <div className="r-world" ref={world}>
        <canvas aria-hidden="true" />
        <img className="r-view" alt="" src={cover(route)} />
        <div className="r-track" onPointerDown={guide} onPointerMove={guide} aria-hidden="true" />
        <img className="r-boat" alt="" src="/game/river/boat.webp" />
      </div>
      {intro && (
        <>
          <div className="r-top">
            {back}
            <div>
              {musicButton}
              {soundButton}
            </div>
          </div>
          <div className="r-logo">
            <small>
              <Star fill="currentColor" /> Aventura de escuta <Star fill="currentColor" />
            </small>
            <h1>
              Rio de <em>Luz</em>
            </h1>
          </div>
          <div className="r-harbor">
            <div className="r-routes">
              {routes.map((name, i) => (
                <button
                  key={name}
                  aria-label={name}
                  disabled={i > unlocked}
                  aria-pressed={route === i}
                  onClick={() => {
                    setRoute(i);
                    if (sound) chime("tap");
                  }}
                >
                  <img src={cover(i)} alt="" />
                  <b>
                    {i > unlocked ? (
                      <LockKeyhole size={17} />
                    ) : (save.river?.[i].hits ?? 0) >= qualify ? (
                      <Check size={18} />
                    ) : (
                      i + 1
                    )}
                  </b>
                </button>
              ))}
            </div>
            <div className="r-detail">
              <small>Trecho {route + 1} de 3</small>
              <h2>{routes[route]}</h2>
              <p>
                Ouça o inglês e toque no portal que traduz a <strong>última palavra</strong>. Deslize para
                pegar pérolas.
              </p>
              <div className="r-goal">
                {save.river?.[route].score ? (
                  <>
                    <Trophy size={16} />
                    {save.river[route].score} pts · {save.river[route].hits}/6 ·{" "}
                    {notes(save.river[route].pearls)}
                  </>
                ) : (
                  <>
                    <Compass size={16} />
                    {route === 2 ? "Acerte 4 de 6 para concluir" : "Acerte 4 de 6 para avançar"}
                  </>
                )}
              </div>
            </div>
            <div className="r-start">
              <div className="r-modes">
                <button aria-pressed={!calm} onClick={() => setCalm(false)}>
                  <Timer size={17} />
                  Correnteza
                </button>
                <button aria-pressed={calm} onClick={() => setCalm(true)}>
                  <Unlimited size={19} />
                  Sem pressa
                </button>
              </div>
              <button className="r-gold" onClick={() => begin(route)}>
                Zarpar <ArrowRight />
              </button>
            </div>
          </div>
        </>
      )}
      {playing && !paused && (
        <>
          {result?.ok && (
            <div className={"r-shine" + (choice ? " east" : "")} aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => (
                <i key={i} style={{ transform: "rotate(" + i * 22.5 + "deg)" }}>
                  <Star fill="currentColor" size={i % 2 ? 12 : 18} />
                </i>
              ))}
            </div>
          )}
          <header className="r-top">
            <button className="r-icon" aria-label="Pausar" onClick={pause}>
              <Pause fill="currentColor" size={19} />
            </button>
            <div className="r-score">
              <span>
                <Star fill="currentColor" />
                {record.score + (result ? 0 : pearls * 25)}
              </span>
              <span>
                <i />
                {record.pearls + (result ? 0 : pearls)}
              </span>
              <span>
                <Flame fill="currentColor" />
                {combo}×
              </span>
            </div>
            {soundButton}
          </header>
          <div className="r-cue">
            <button
              aria-label="Ouvir de novo"
              disabled={!sound}
              onClick={() => {
                if (result) delay.current = -2;
                hear(stage.line.key);
              }}
            >
              <AudioLines />
            </button>
            <div>
              <small>
                Portal {index + 1} de {crossings}
              </small>
              <h2 lang={subtitles || result ? "en" : "pt"} aria-live="polite">
                {subtitles || result ? stage.line.en : "Ouça a última palavra"}
              </h2>
            </div>
            <button
              aria-label={subtitles ? "Ocultar legenda" : "Mostrar legenda"}
              disabled={!sound || fallback}
              aria-pressed={subtitles}
              onClick={() => setCaptions(!captions)}
            >
              <Captions />
            </button>
            {!calm && (
              <div className="r-timer">
                <div ref={bar} />
              </div>
            )}
          </div>
          <div className="r-portals">
            {stage.choices.map((text, i) => (
              <Sign
                text={text}
                key={text}
                side={i}
                locked={!active}
                chosen={choice === i}
                correct={!!result && stage.side === i}
                choose={() => choose(i)}
              />
            ))}
          </div>
          {!result ? (
            <div className="r-hint">
              <b>{choice !== null ? "Lá vamos nós!" : "Toque na tradução da última palavra"}</b>
              <span>
                {choice === null &&
                  (waiting
                    ? "Sem pressa · Ouça de novo se quiser"
                    : combo >= 3
                      ? "Rastro de luz · Você atrai mais pérolas!"
                      : calm
                        ? "Deslize para pegar pérolas · Sem pressa"
                        : "Deslize na água para pegar pérolas")}
              </span>
            </div>
          ) : (
            <section role="status" className={"r-feedback" + (result.ok ? " hit" : "")}>
              <small>
                {result.ok
                  ? result.combo === 3 && !last
                    ? "Rastro de luz ativado!"
                    : result.combo > 1
                      ? result.combo + " acertos seguidos!"
                      : "Rumo certo!"
                  : result.timeout
                    ? "O tempo acabou"
                    : "Para revisar"}{" "}
                {result.points > 0 && " · +" + result.points}
              </small>
              <h2>
                <span lang="en">{stage.line.key}</span> <ArrowRight size={21} /> {stage.target.pt}
              </h2>
              <p>{stage.line.pt}</p>
              <button onClick={next}>
                {last ? "Ver resultado" : "Próxima"} <ChevronRight size={18} />
              </button>
            </section>
          )}
        </>
      )}
      {paused && (
        <div className="r-veil">
          <section className="r-pause">
            <small>Travessia em pausa</small>
            <h2>{routes[route]}</h2>
            <p>
              Toque no portal que traduz a última palavra. Para pegar pérolas antes de responder, deslize o
              dedo na água.
            </p>
            <p>Acerte três seguidas para acender o rastro de luz e atrair mais pérolas.</p>
            <p>
              {tier
                ? "As suas evoluções aumentaram o alcance da coleta em " + tier * 2 + "% da pista."
                : "Vença os Guardiões para atrair pérolas de mais longe."}
            </p>
            <p className="r-keys">Use as setas para navegar, 1 ou 2 para escolher e P para pausar.</p>
            <div>
              {musicButton}
              {soundButton}
            </div>
            <button className="r-gold" onClick={pause}>
              <Play size={20} fill="currentColor" />
              Continuar
            </button>
            <button className="r-flat" onClick={home}>
              <X size={17} /> Abandonar partida
            </button>
          </section>
        </div>
      )}
      {outcome && (
        <div className="r-veil">
          <section className="r-summary">
            <div className="r-won">
              <div>
                {back}
                <small>{routes[route]}</small>
                <button className="r-icon" aria-label="Escolher trecho" onClick={home}>
                  <Compass />
                </button>
              </div>
              <Trophy size={46} fill="#ffbd30" />
              <h2>
                {outcome.unlock
                  ? "Novo trecho liberado!"
                  : passed
                    ? route === 2
                      ? "Rio conquistado!"
                      : "Travessia completa!"
                    : "Quase lá!"}
              </h2>
              <p>
                {outcome.unlock
                  ? routes[route + 1] + " à vista!"
                  : passed
                    ? outcome.best
                      ? "Você bateu seu recorde!"
                      : "Você chegou ao outro lado."
                    : "Acerte 4 dos 6 portais para passar."}
              </p>
              <div className="r-loot">
                <b>
                  <Check />
                  {record.hits}/6<small>Acertos</small>
                </b>
                <b>
                  <i />
                  {record.pearls}
                  <small>Pérolas</small>
                </b>
                <b>
                  <Star fill="currentColor" />
                  {record.score}
                  <small>{outcome.best ? "Recorde" : "Pontos"}</small>
                </b>
                <b>
                  <Zap fill="currentColor" />+{outcome.gain}
                  <small>XP</small>
                </b>
              </div>
              {passed && route < 2 ? (
                <button className="r-gold" onClick={() => begin(route + 1)}>
                  Próximo trecho <ArrowRight />
                </button>
              ) : (
                <button className="r-gold" onClick={() => begin(route)}>
                  <RotateCcw size={21} /> Jogar de novo
                </button>
              )}
              {record.hits < crossings && (
                <button className="r-flat" onClick={onSky}>
                  <Headphones size={18} /> Revisar no Céu
                </button>
              )}
              {passed && route < 2 && (
                <button className="r-flat" onClick={() => begin(route)}>
                  <RotateCcw size={16} /> Repetir trecho
                </button>
              )}
              {route === 2 && passed && (
                <button className="r-flat" onClick={exit}>
                  Voltar ao mapa
                </button>
              )}
            </div>
            <Logbook
              deck={deck}
              answers={answers}
              play={(key) => {
                if (!sound) toggle();
                hear(key);
              }}
            />
          </section>
        </div>
      )}
    </main>
  );
}
