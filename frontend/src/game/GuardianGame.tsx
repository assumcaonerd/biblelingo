import { useEffect, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Gem,
  Lightbulb,
  LockKeyhole,
  Play,
  RotateCcw,
  Shield,
  Star,
  Volume2,
  VolumeX,
  AudioLines,
  X,
  Zap,
} from "lucide-react";
import {
  challenges,
  forms,
  guardianArt,
  instructions,
  lumiArt,
  regions,
  seals,
  vista,
  type Trial,
} from "./guardians";
import {
  dateKey,
  grantSeal,
  guardianCount,
  guardianTier,
  linkTo,
  passage,
  ranking,
  xp,
  type Save,
} from "./progress";
import { lookup, remember } from "./sky";
import { chime } from "./sound";
import { wordAudio } from "../sanctuary/library";
import { useVoice } from "./useVoice";
import "./guardians.css";

type Props = {
  save: Save;
  update: Dispatch<SetStateAction<Save>>;
  sound: boolean;
  toggle: () => void;
  form: number;
  wear: (form: number) => void;
  exit: () => void;
};
const sealIcons = [Gem, AudioLines, Crown];
type Victory = {
  score: number;
  gain: number;
  upgrade: boolean;
  combo: number;
  mistakes: number;
  level: number;
};
type Hit = { n: number; ok: boolean; power: boolean };
type View = "gate" | "fight" | "prize";
function Pips({ score }: { score: number }) {
  return (
    <span className="g-stars" aria-label={score + " de 3 estrelas"}>
      {[1, 2, 3].map((n) => (
        <Star key={n} className={n <= score ? "lit" : ""} fill="currentColor" />
      ))}
    </span>
  );
}

function Garments({
  form,
  tier,
  wear,
  back,
}: {
  form: number;
  tier: number;
  wear: (f: number) => void;
  back: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="g-wardrobe" onCancel={back} aria-label="Evoluções de Lumi">
      <header>
        <div>
          <small>Nível {tier + 1} de 4</small>
          <h2>Evoluções de Lumi</h2>
        </div>
        <button className="g-circle" aria-label="Fechar evoluções" onClick={back}>
          <X />
        </button>
      </header>
      <p>
        Vença cada guardião para ganhar uma forma e mais uma dica de luz por etapa. As dicas são suas com
        qualquer visual.
      </p>
      <div className="g-skins">
        {forms.map((label, i) => (
          <button
            key={label}
            disabled={i > tier}
            aria-pressed={form === i}
            onClick={() => {
              wear(i);
              back();
            }}
          >
            <img alt="" src={lumiArt(i)} />
            <b>{label}</b>
            <span>
              {i > tier ? (
                <>
                  <LockKeyhole />
                  Vença {regions[i - 1].boss}
                </>
              ) : i === form ? (
                <>
                  <Check />
                  Em uso
                </>
              ) : (
                "Usar"
              )}
            </span>
          </button>
        ))}
      </div>
    </dialog>
  );
}
type RoundProps = Pick<Props, "sound" | "toggle"> & {
  trials: Trial[];
  next: (completed: number) => void;
  strike: (success: boolean, combo: number) => void;
  finish: (mistakes: number, best: number, level: number) => void;
  miss: (word: string) => void;
  paused: boolean;
  lights: number;
  spend: () => void;
};
function Battle({ trials, next, finish, strike, miss, sound, toggle, paused, lights, spend }: RoundProps) {
  const [index, setIndex] = useState(0);
  const [position, setPosition] = useState(0);
  const trial = trials[index];
  const echo = trial.kind === "echo";
  const verse = trial.kind === "verse";
  const [pulse, setPulse] = useState<number | null>(echo ? 0 : null);
  const [wrong, setWrong] = useState("");
  const [hint, setHint] = useState(false);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [errors, setErrors] = useState(0);
  const [tries, setTries] = useState(0);
  const [win, setWin] = useState(false);
  const expected = trial.answer[position];
  const { audio, say, stop, failed, speaking } = useVoice();
  const mic = useRef(sound);
  mic.current = sound;
  const complete = useRef(finish);
  complete.current = finish;
  const final = index === trials.length - 1;
  const preview = pulse !== null;
  const cue = trial.cues[pulse ?? position];
  const count = trial.answer.length;
  const waiting = paused || preview || win;
  const powered = combo > 0 && combo % 3 === 0;

  useEffect(() => {
    if (!sound || paused) stop();
  }, [sound, paused, stop]);
  useEffect(() => {
    if (paused || pulse === null) return;
    if (mic.current) void say(trial.cues[pulse].en);
    const timer = window.setTimeout(() => {
      stop();
      setPulse(pulse + 1 === trial.cues.length ? null : pulse + 1);
    }, 1400);
    return () => clearTimeout(timer);
  }, [pulse, paused, trial, say, stop]);
  useEffect(() => {
    if (!win || paused) return;
    const el = audio.current;
    let timer: number;
    function advance() {
      stop();
      if (final) {
        complete.current(errors, best, trial.level);
        return;
      }
      setPosition(0);
      setWin(false);
      setIndex((i) => i + 1);
      setPulse(echo ? 0 : null);
    }
    function done() {
      window.clearTimeout(timer);
      el?.removeEventListener("ended", done);
      advance();
    }
    timer = window.setTimeout(
      () => {
        // Allow a spoken phrase to finish without blocking play if the recording stalls.
        if (verse && el && !el.paused && !el.ended) {
          el.addEventListener("ended", done, { once: true });
          timer = window.setTimeout(done, 2700);
        } else advance();
      },
      verse ? 1550 : 1150,
    );
    return () => {
      window.clearTimeout(timer);
      el?.removeEventListener("ended", done);
    };
  }, [win, paused, final, echo, errors, best, trial, verse, stop, audio]);

  const [silentClip, setSilentClip] = useState(false);
  function speakVerse() {
    const el = audio.current;
    if (!el) return;
    setSilentClip(false);
    el.currentTime = 0;
    void el.play().catch((e) => {
      if (e.name !== "AbortError") setSilentClip(true);
    });
  }
  function answer(choice: string) {
    if (waiting || wrong === choice || trial.answer.slice(0, position).includes(choice)) return;
    if (choice !== expected) {
      const target = verse ? expected.split(" ").find((w) => lookup.has(w.toLowerCase())) : expected;
      if (target) miss(target);
      setTries((n) => n + 1);
      setWrong(choice);
      setErrors((n) => n + 1);
      setCombo(0);
      strike(false, 0);
      if (tries >= 1) setHint(true);
      if (sound) chime("miss");
      return;
    }
    const streak = combo + 1;
    setTries(0);
    setWrong("");
    setHint(false);
    setCombo(streak);
    setBest((n) => Math.max(n, streak));
    strike(true, streak);
    if (sound) {
      chime(streak % 3 === 0 ? "combo" : "seal");
      if (!verse) void say(expected);
      else if (position === count - 1) speakVerse();
    }
    if (position === count - 1) {
      setWin(true);
      next(index + 1);
    } else setPosition(position + 1);
  }
  function replay() {
    setWrong("");
    if (!sound) toggle();
    if (echo) setPulse(0);
    else if (verse) speakVerse();
    else void say(expected);
  }
  function illuminate() {
    if (!lights || hint || waiting) return;
    spend();
    setHint(true);
    if (sound) chime("link");
  }
  const solved = win ? count : position;
  const text = win
    ? verse
      ? trial.answer.join(" ")
      : echo
        ? "Sequência completa!"
        : expected + " · " + trial.pt
    : preview
      ? cue.pt
      : verse
        ? trial.pt
        : echo
          ? "Repita a sequência"
          : trial.pt;
  return (
    <div className={"g-battle " + trial.kind + (win ? " correct" : "")}>
      <audio
        ref={audio}
        src={verse ? "/game/phrase-" + trial.level + ".mp3" : wordAudio}
        preload="auto"
      />
      <div className="g-trial-top">
        <span>
          {verse ? "Escudo" : echo ? "Eco" : "Cristal"} {index + 1} de {trials.length}
        </span>
        <span className={powered ? "charged" : ""}>
          <Flame fill="currentColor" />
          Combo ×{combo}
        </span>
      </div>
      <div className="g-prompt" aria-live="polite">
        <small>
          {win
            ? passage(trial.level)
            : preview
              ? "Memorize · " + (pulse + 1) + " de " + count
              : verse
                ? "Monte o trecho em inglês"
                : echo
                  ? "Toque nas palavras na ordem"
                  : "Como se diz em inglês?"}
        </small>
        <h2 lang={win && !echo ? "en" : "pt"}>{text}</h2>
      </div>
      {trial.kind !== "crystal" && (
        <div className="g-slots" lang="en">
          {trial.answer.map((part, n) => (
            <span key={n} className={n < solved ? "done" : n === (pulse ?? position) ? "cursor" : ""}>
              {n < solved || n === pulse ? part : n + 1}
            </span>
          ))}
        </div>
      )}
      <div className="g-choices" lang="en">
        {trial.choices.map((choice, i) => {
          const taken = trial.answer.slice(0, solved).includes(choice);
          const peek = preview && cue.en === choice;
          return (
            <button
              key={choice}
              className={
                taken
                  ? "used"
                  : peek
                    ? "peek"
                    : !preview && hint && choice === expected
                      ? "hint"
                      : choice === wrong
                        ? "oops"
                        : ""
              }
              disabled={waiting || taken || choice === wrong}
              onClick={() => answer(choice)}
            >
              {!verse && !echo && (
                <Gem aria-hidden="true" style={{ "--hue": [203, 275, 154][i] } as CSSProperties} />
              )}
              {choice}
            </button>
          );
        })}
      </div>
      <p className="g-help" role="status">
        {win
          ? powered
            ? "Combo de luz!"
            : verse
              ? final
                ? "Guardião vencido!"
                : "Escudo rompido!"
              : final
                ? "Selo aceso!"
                : "Muito bem!"
          : preview
            ? "Observe a ordem das luzes."
            : hint
              ? "Toque na luz dourada."
              : wrong
                ? verse
                  ? "Tente outro bloco."
                  : echo
                    ? "Tente de novo ou repita o eco."
                    : wrong + " = " + lookup.get(wrong.toLowerCase())?.pt + ". Tente de novo."
                : failed || silentClip
                  ? "Use a pista visual."
                  : verse
                    ? "Toque nos blocos na ordem certa."
                    : echo
                      ? "Pode ouvir de novo se precisar."
                      : "Toque no cristal com a palavra certa."}
      </p>
      <div className="g-tools">
        <button onClick={replay} disabled={waiting} className={speaking ? "active" : ""}>
          {echo ? <RotateCcw /> : <Volume2 />}
          {echo ? "Repetir eco" : verse ? "Ouvir trecho" : "Ouvir"}
        </button>
        <button onClick={illuminate} disabled={waiting || !lights || hint}>
          <Lightbulb />
          Dica de luz <b>{lights}</b>
        </button>
      </div>
    </div>
  );
}

function Badge({
  num,
  score,
  locked,
  active,
  click,
}: {
  num: number;
  score: number;
  locked: boolean;
  active: boolean;
  click: () => void;
}) {
  const Icon = locked ? LockKeyhole : sealIcons[num];
  return (
    <button
      className={"g-node" + (active ? " active" : "") + (score ? " earned" : "")}
      disabled={locked}
      onClick={click}
      aria-pressed={active}
      aria-label={seals[num] + (locked ? ", bloqueado" : score ? ", " + score + " estrelas" : "")}
    >
      <span>
        <Icon />
      </span>
      <b>{seals[num]}</b>
      {score > 0 && <Pips score={score} />}
    </button>
  );
}

export default function GuardianGame({ save, update, sound, toggle, form, wear, exit }: Props) {
  const done = guardianCount(save);
  const tier = guardianTier(save);
  const [stage, choose] = useState(Math.min(done, 8));
  const [view, setView] = useState<View>("gate");
  const [wardrobe, dress] = useState(false);
  const [victory, setVictory] = useState<Victory>();
  const [lights, setLights] = useState(1 + tier);
  const [progress, setProgress] = useState(0);
  const [hit, setHit] = useState<Hit>({ n: 0, ok: true, power: false });
  const [deck, deal] = useState<Trial[]>([]);
  const total = deck.length;
  const land = Math.floor(stage / 3);
  const area = regions[land];
  const index = stage % 3;
  const locked = stage > done;
  const medals = save.guardians ?? [];
  const gate = view === "gate";
  const fighting = view === "fight";
  const won = view === "prize" && victory;
  const touch = useRef<number | null>(null);
  function pageTo(i: number) {
    if (i < 0 || i >= 3) return;
    choose(Math.max(3 * i, Math.min(done, 3 * i + 2)));
    if (sound) chime("tap");
  }
  function back() {
    if (gate) exit();
    else {
      if (won) choose(Math.min(done, 8));
      setView("gate");
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (wardrobe) return;
      if (e.key === "Escape") back();
      if (gate && e.key === "ArrowLeft") pageTo(land - 1);
      if (gate && e.key === "ArrowRight") pageTo(land + 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function play(i: number) {
    if (i < 0 || i > done || i > 8) return;
    choose(i);
    setView("fight");
    setProgress(0);
    deal(challenges(i, save.sky));
    setVictory(undefined);
    setHit({ n: 0, ok: true, power: false });
    setLights(tier + 1);
    if (sound) chime(i % 3 === 2 ? "roar" : "link");
  }
  function finish(mistakes: number, combo: number, level: number) {
    const score = ranking(mistakes);
    const day = dateKey();
    const result = grantSeal(save, stage, score, day);
    const upgrade = guardianTier(result) > tier;
    update((prev) => grantSeal(prev, stage, score, day));
    setVictory({ score, gain: xp(result) - xp(save), upgrade, combo, mistakes, level });
    if (upgrade) wear(guardianTier(result));
    setView("prize");
    if (sound) chime(upgrade ? "evolve" : "win");
  }
  const destination = stage + 1;
  const final = stage === 8;
  const evolution = !!won && victory.upgrade;
  return (
    <main
      className={"guardian g-" + view + " g-world-" + land + (evolution ? " g-evolving" : "")}
      style={
        { "--vista": "url(" + vista(land) + ")", "--light": area.color, "--gem": area.gem } as CSSProperties
      }
    >
      <div className="g-landscape" key={land} />
      <header className="g-hud">
        <div>
          <button
            className="g-circle"
            aria-label={gate ? "Voltar ao mapa" : "Voltar aos Guardiões"}
            onClick={back}
          >
            {gate ? <X /> : <ArrowLeft />}
          </button>
          <button className="g-circle" aria-label={sound ? "Desligar som" : "Ligar som"} onClick={toggle}>
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
        <h1>Guardiões</h1>
        <button
          className="g-level"
          onClick={() => dress(true)}
          aria-label={"Evoluções de Lumi, nível " + (tier + 1)}
        >
          <img src={lumiArt(form)} alt="" />
          <b>Nv. {tier + 1}</b>
        </button>
      </header>
      <div className="g-layout">
        <section
          className="g-arena"
          aria-label={area.name}
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (gate && touch.current !== null) {
              const delta = e.changedTouches[0].clientX - touch.current;
              if (Math.abs(delta) > 60) pageTo(land + (delta < 0 ? 1 : -1));
            }
            touch.current = null;
          }}
        >
          <div className="g-title">
            <small>
              {gate
                ? "Região " + (land + 1) + " de 3"
                : fighting
                  ? seals[index] + " · " + area.name
                  : evolution
                    ? "Nova evolução"
                    : "Etapa concluída"}
            </small>
            <h2>
              {gate
                ? area.name
                : fighting
                  ? area.boss
                  : evolution
                    ? forms[land + 1]
                    : index === 2
                      ? "Guardião vencido!"
                      : "Selo conquistado!"}
            </h2>
            {fighting && (
              <div className="g-health" aria-label={progress + " de " + total + " selos"}>
                {Array.from({ length: total }, (_, n) => (
                  <i key={n} className={n < progress ? "lit" : ""} />
                ))}
              </div>
            )}
          </div>
          <div className="g-dust" aria-hidden="true">
            {Array.from({ length: 28 }, (_, n) => (
              <i
                key={n}
                style={{
                  left: ((n * 63) % 101) + "%",
                  top: ((n * n * 31) % 81) + 15 + "%",
                  animationDelay: -n * 0.41 + "s",
                }}
              />
            ))}
          </div>
          <div className="g-beast" key={land + view}>
            <div className="g-halo" />
            <img
              className="g-portrait"
              key={hit.n}
              src={won ? lumiArt(evolution ? land + 1 : form) : guardianArt(land)}
              alt={won ? forms[evolution ? land + 1 : form] : area.title}
              data-hit={hit.n && fighting ? (hit.ok ? (hit.power ? "combo" : "hit") : "miss") : ""}
            />
          </div>
          {fighting && index === 2 && (
            <div className="g-shields" aria-label={total - progress + " escudos restantes"}>
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={i < progress ? "broken" : i === progress ? "target" : ""}>
                  <Shield fill="currentColor" />
                  <b>{i + 1}</b>
                </span>
              ))}
            </div>
          )}
          {fighting && (
            <>
              <img className="g-friend" src={lumiArt(form)} alt="Lumi" />
              {hit.n > 0 && hit.ok && (
                <div className={"g-shot" + (hit.power ? " power" : "")} key={hit.n} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
              )}
            </>
          )}
          {won && (
            <div className="g-fireworks" aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <i
                  key={i}
                  style={
                    { "--angle": i * 137 + "deg", animationDelay: (i % 5) * 0.09 + "s" } as CSSProperties
                  }
                />
              ))}
            </div>
          )}
          {gate && (
            <>
              {land > 0 && (
                <button
                  className="g-circle g-prev"
                  aria-label="Região anterior"
                  onClick={() => pageTo(land - 1)}
                >
                  <ChevronLeft />
                </button>
              )}
              {land < 2 && (
                <button
                  className="g-circle g-next"
                  aria-label="Próxima região"
                  onClick={() => pageTo(land + 1)}
                >
                  <ChevronRight />
                </button>
              )}
              <div className="g-tag">
                <Crown />
                {area.boss} · {area.title}
              </div>
            </>
          )}
        </section>
        <section className="g-panel">
          {gate && (
            <>
              <div className="g-trail">
                {seals.map((seal, n) => {
                  const i = land * 3 + n;
                  return (
                    <Badge
                      key={seal}
                      num={n}
                      score={medals[i]}
                      locked={i > done}
                      active={i === stage}
                      click={() => {
                        choose(i);
                        if (sound) chime("tap");
                      }}
                    />
                  );
                })}
              </div>
              <p className="g-info">
                {locked
                  ? "Vença " + regions[land - 1].boss + " para liberar esta região."
                  : instructions[index]}
              </p>
              {locked ? (
                <button className="g-main" onClick={() => pageTo(Math.floor(done / 3))}>
                  <LockKeyhole />
                  Voltar à região atual
                </button>
              ) : (
                <button className="g-main" onClick={() => play(stage)}>
                  <Play fill="currentColor" />
                  {medals[stage] ? "Rejogar" : index === 2 ? "Enfrentar " + area.boss : "Jogar"}
                  {index !== 2 && " · " + seals[index]}
                </button>
              )}
              <div className="g-pages">
                {regions.map((r, i) => (
                  <button
                    key={r.name}
                    aria-label={"Ir para " + r.name}
                    aria-pressed={land === i}
                    onClick={() => pageTo(i)}
                  >
                    <span />
                  </button>
                ))}
              </div>
            </>
          )}
          {fighting && (
            <Battle
              trials={deck}
              sound={sound}
              toggle={toggle}
              next={(n) => setProgress(n)}
              strike={(ok, combo) =>
                setHit((old) => ({ n: old.n + 1, ok, power: combo > 0 && combo % 3 === 0 }))
              }
              paused={wardrobe}
              lights={lights}
              spend={() => setLights((x) => x - 1)}
              miss={(word) => {
                const at = Date.now();
                update((prev) => remember(prev, word, false, at));
              }}
              finish={finish}
            />
          )}
          {won && (
            <>
              <Pips score={victory.score} />
              <div className="g-summary">
                <span>
                  <Zap fill="currentColor" />+{victory.gain} XP
                </span>
                <span>
                  <Flame fill="currentColor" />
                  Combo ×{victory.combo}
                </span>
              </div>
              <p className="g-info">
                {evolution
                  ? (final
                      ? "Você venceu os três guardiões!"
                      : "Região liberada · " + regions[land + 1].name) +
                    " · Você tem " +
                    (tier + 1) +
                    " dicas por etapa."
                  : victory.mistakes === 0
                    ? "Perfeito! Você acertou tudo de primeira."
                    : victory.mistakes === 1
                      ? "Só um erro. Falta pouco para três estrelas!"
                      : victory.mistakes + " erros. Jogue sem errar para ganhar três estrelas."}
              </p>
              <button
                className="g-main"
                onClick={() => {
                  if (final || index === 2) {
                    choose(Math.min(destination, 8));
                    setView("gate");
                  } else play(destination);
                }}
              >
                {final
                  ? "Ver regiões"
                  : index === 2
                    ? "Explorar próxima região"
                    : index === 1
                      ? "Enfrentar " + area.boss
                      : "Próximo selo"}
                <ChevronRight />
              </button>
              <div className="g-tools">
                <button onClick={() => play(stage)}>
                  <RotateCcw />
                  Rejogar
                </button>
                <Link to={linkTo(victory.level)}>
                  <BookOpen />
                  {passage(victory.level)}
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
      {wardrobe && <Garments form={form} tier={tier} wear={wear} back={() => dress(false)} />}
    </main>
  );
}
