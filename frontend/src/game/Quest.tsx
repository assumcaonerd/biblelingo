import { useTrial } from "../trial";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronRight, Lightbulb, Map, Play, Volume2, VolumeX, X } from "lucide-react";
import PassageLink from "./PassageLink";
import { missions, type Mission } from "./missions";
import { passage, ranking, region, reward, story, xp, type Save } from "./progress";
import { chime } from "./sound";
import { useVoice } from "./useVoice";
import WatchGame from "./WatchGame";
import { watchFor } from "./watch";
import RefugeGame from "./RefugeGame";
import { refugeFor } from "./refuge";
import WindGame from "./WindGame";
import { windFor } from "./wind";
import BrookGame from "./BrookGame";
import { brookFor } from "./brook";
import MistGame from "./MistGame";
import { mistFor } from "./mist";
import RestGame from "./RestGame";
import { restFor } from "./rest";
import HarvestGame from "./HarvestGame";
import { harvestFor } from "./harvest";
import MirrorGame from "./MirrorGame";
import { mirrorFor } from "./mirror";
import SavannaGame from "./SavannaGame";
import { savannaFor } from "./savanna";
import ReefGame from "./ReefGame";
import { reefFor } from "./reef";
import DawnGame from "./DawnGame";
import { dawnFor } from "./dawn";
import GardenGame from "./Garden";
import { gardenFor } from "./garden";
import { nightFor } from "./luminaries";
import NightGame from "./NightGame";
import { shuffle, type OpeningProps } from "./opening";
import "./quest.css";

type Props = {
  outfit?: string;
  training?: boolean;
  trainingEnd?: boolean;
  level: number;
  sound: boolean;
  toggle: () => void;
  save: Save;
  onAward: (s: number) => void;
  onNext: () => void;
  onRace: () => void;
  onExit: () => void;
  onMiss: (word: string) => void;
};
const captions = ["Descoberta", "Escuta", "Conexões", "Palavra perdida", "Frase final"];
// Keep each opening's progress label, layout and component together.
function openingFor(m: Mission) {
  const watch = watchFor(m);
  if (watch)
    return {
      name: watch.name,
      layout: "rs-quest wt-quest",
      render: (props: OpeningProps) => <WatchGame game={watch} {...props} />,
    };
  const refuge = refugeFor(m);
  if (refuge)
    return {
      name: refuge.name,
      layout: "rs-quest rf-quest",
      render: (props: OpeningProps) => <RefugeGame game={refuge} {...props} />,
    };
  const wind = windFor(m);
  if (wind)
    return {
      name: wind.name,
      layout: "rs-quest wd-quest",
      render: (props: OpeningProps) => <WindGame game={wind} {...props} />,
    };
  const brook = brookFor(m);
  if (brook)
    return {
      name: brook.name,
      layout: "rs-quest bk-quest",
      render: (props: OpeningProps) => <BrookGame game={brook} {...props} />,
    };
  const mist = mistFor(m);
  if (mist)
    return {
      name: mist.name,
      layout: "rs-quest mg-quest",
      render: (props: OpeningProps) => <MistGame game={mist} {...props} />,
    };
  const rest = restFor(m);
  if (rest)
    return {
      name: rest.name,
      layout: "rs-quest",
      render: (props: OpeningProps) => <RestGame game={rest} {...props} />,
    };
  const harvest = harvestFor(m);
  if (harvest)
    return {
      name: harvest.name,
      layout: "hv-quest",
      render: (props: OpeningProps) => <HarvestGame game={harvest} {...props} />,
    };
  const mirror = mirrorFor(m);
  if (mirror)
    return {
      name: mirror.name,
      layout: "mi-quest",
      render: (props: OpeningProps) => <MirrorGame game={mirror} {...props} />,
    };
  const savanna = savannaFor(m);
  if (savanna)
    return {
      name: savanna.name,
      layout: "sv-quest",
      render: (props: OpeningProps) => <SavannaGame game={savanna} {...props} />,
    };
  const reef = reefFor(m);
  if (reef)
    return {
      name: reef.name,
      layout: "rf-quest",
      render: (props: OpeningProps) => <ReefGame game={reef} {...props} />,
    };
  const dawn = dawnFor(m);
  if (dawn)
    return {
      name: dawn.name,
      layout: "da-quest",
      render: (props: OpeningProps) => <DawnGame game={dawn} {...props} />,
    };
  const night = nightFor(m);
  if (night)
    return {
      name: night.name,
      layout: "nc-quest",
      render: (props: OpeningProps) => <NightGame game={night} {...props} />,
    };
  const garden = gardenFor(m);
  if (garden)
    return {
      name: garden.name,
      layout: "ga-quest",
      render: (props: OpeningProps) => <GardenGame garden={garden} {...props} />,
    };
}
function makeDeck(n: number) {
  const m = missions[n];
  const terms = m.phrase.split(" ");
  const pictures = shuffle(
    missions
      .map((_, i) => i)
      .filter((i) => i !== n && region(i) <= region(n) && missions[i].pairs[0].pt !== m.pairs[0].pt),
  );
  const alt = n === 0 ? [1, 3] : pictures.slice(0, 2);
  const puzzle = shuffle([...terms, ...m.decoys]);
  if (puzzle.slice(0, terms.length).join(" ") === m.phrase) puzzle.reverse();
  const left = shuffle(m.pairs),
    right = shuffle(m.pairs);
  if (left.every((p, i) => p === right[i])) right.push(right.shift()!);
  return {
    pictures: shuffle([n, ...alt]),
    listen: shuffle(m.pairs),
    left,
    right,
    gap: shuffle([m.pairs[0].en, ...m.decoys]),
    terms,
    puzzle,
  };
}
export default function Quest({
  outfit,
  training = false,
  trainingEnd = false,
  level,
  sound,
  toggle,
  save,
  onAward,
  onNext,
  onRace,
  onExit,
  onMiss,
}: Props) {
  const trial = useTrial();
  const m = missions[level];
  const [focus, spoken] = m.pairs;
  const [deck] = useState(() => makeDeck(level));
  const opening = openingFor(m);
  const [stage, setStage] = useState(opening ? -1 : 0);
  const segments = opening ? [opening.name, ...captions] : captions;
  const inOpening = stage < 0;
  const finishOpening = useCallback(() => {
    setStage(0);
    setCombo((c) => c + 1);
  }, []);
  const last = level === missions.length - 1;
  const [combo, setCombo] = useState(0);
  const [errors, setErrors] = useState(0);
  const [tip, setTip] = useState("");
  const [good, setGood] = useState("");
  const [hit, setHit] = useState("");
  const [picked, pick] = useState<string[]>([]);
  const memory = [2, 5, 8, 10, 12, 15].includes(level);
  const [covered, cover] = useState(false);
  const [second, flip] = useState<{ en: string; side: "en" | "pt" }>();
  const [match, choose] = useState<{ en: string; side: "en" | "pt" }>();
  const [gain, setGain] = useState(0);
  const [revealed, reveal] = useState(false);
  const [showExit, askExit] = useState(false);
  const [hint, hintOn] = useState(false);
  const [retry, setRetry] = useState(false);
  const [shake, bump] = useState(0);
  const exitBox = useRef<HTMLDialogElement>(null);
  const { say, stop, failed, speaking, audio } = useVoice();
  const audioQuiz = sound && !failed && !hint;
  const finished = stage === captions.length;
  const stars = ranking(errors);
  const progress = stage + (good ? 1 : 0);
  const position = stage + Number(!!opening);
  const title =
    stage === 0
      ? "O que significa esta palavra?"
      : stage === 1
        ? audioQuiz
          ? "Que palavra você ouviu?"
          : "Qual é a palavra em inglês?"
        : stage === 2
          ? memory
            ? "Ponte da memória"
            : "Forme os três pares"
          : stage === 3
            ? "Complete o trecho"
            : retry
              ? "Reconstrua a frase"
              : "Monte a frase em inglês";
  useEffect(() => {
    if (showExit) exitBox.current?.showModal();
    else exitBox.current?.close();
  }, [showExit]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || showExit) return;
      if (finished) onExit();
      else {
        e.preventDefault();
        askExit(true);
        stop();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [finished, onExit, showExit, stop]);
  useEffect(() => {
    if (sound && !showExit && stage >= 0 && stage < 2) void say(stage === 0 ? focus.en : spoken.en);
    return stop;
  }, [sound, stage, focus.en, spoken.en, showExit, say, stop]);
  useEffect(() => {
    if (!good || showExit) return;
    const timer = window.setTimeout(
      () => {
        setGood("");
        setHit("");
        setTip("");
        pick([]);
        choose(undefined);
        hintOn(false);
        setStage(stage + 1);
      },
      stage === 4 ? 890 : 1100,
    );
    return () => clearTimeout(timer);
  }, [good, stage, showExit]);
  function fail(message: string, word?: string) {
    if (good) return;
    const target = word ?? (stage === 1 ? spoken.en : stage === 4 ? deck.terms[picked.length] : focus.en);
    if (target) onMiss(target);
    setCombo(0);
    setErrors((e) => e + 1);
    setTip(message);
    bump((n) => n + 1);
    if (sound) chime("miss");
  }
  function succeed(message: string, selected: string) {
    if (good) return;
    stop();
    setCombo((n) => n + 1);
    setTip("");
    setGood(message);
    setHit(selected);
    if (stage === 4 && !training) {
      setGain(xp(reward(save, level, stars)) - xp(save));
      onAward(stars);
    }
    if (sound) chime(stage === 4 ? "win" : "hit");
  }
  useEffect(() => {
    if (!second) return;
    const timer = window.setTimeout(() => {
      choose(undefined);
      flip(undefined);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [second]);
  function pair(en: string, side: "en" | "pt") {
    if (good || picked.includes(en) || second) return;
    if (side === "en" && sound) void say(en);
    if (!match || match.side === side) {
      if (sound) chime("tap");
      choose(match?.en === en ? undefined : { side, en });
      setTip("");
      return;
    }
    if (match.en !== en) {
      const word = side === "en" ? en : match.en;
      if (memory && covered) {
        flip({ en, side });
        if (sound) chime("miss");
        setTip(word + " = " + m.pairs.find((p) => p.en === word)!.pt + ". Vire outra carta.");
        return;
      }
      choose(undefined);
      fail(word + " = " + m.pairs.find((p) => p.en === word)!.pt + ". Tente esse par.", word);
      return;
    }
    choose(undefined);
    setTip("");
    pick([...picked, en]);
    if (picked.length === 2) succeed("Três pares completos!", en);
    else if (sound) chime("link");
  }
  function build(word: string) {
    if (good) return;
    if (word !== deck.terms[picked.length]) {
      setRetry(true);
      fail("Aqui vem “" + deck.terms[picked.length] + "”. Tente de novo.");
      return;
    }
    setTip("");
    pick([...picked, word]);
    if (picked.length + 1 === deck.terms.length) succeed(m.phrase, word);
    else if (sound) chime("link");
  }
  const common: OpeningProps = {
    title: passage(level),
    sound,
    paused: showExit,
    say,
    stop,
    speaking,
    outfit,
    onMiss(word) {
      onMiss(word);
      setCombo(0);
      setErrors((e) => e + 1);
    },
    onComplete: finishOpening,
  };
  return (
    <main className={inOpening && opening ? "quest " + opening.layout : "quest"}>
      <audio ref={audio} preload="auto" />
      {!finished && (
        <>
          <header className="q-hud">
            <button
              aria-label="Sair da fase"
              onClick={() => {
                stop();
                askExit(true);
              }}
            >
              <X />
            </button>
            <div className="q-middle">
              <b>
                {trial && "Teste · "}
                {training ? "Treino" : "Fase"} {level + 1} · {m.title}
              </b>
              <div className="q-pips">
                {segments.map((name, i) => (
                  <i
                    key={name}
                    className={position + Number(!!good) > i ? "earned" : i === position ? "current" : ""}
                  />
                ))}
              </div>
            </div>
            <div className="q-combo">
              <img src="/game/fire.webp" alt="" />
              {combo}×
            </div>
            <button
              aria-label={sound ? "Desligar som" : "Ligar som"}
              onClick={() => {
                stop();
                toggle();
              }}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
          </header>
          {inOpening && opening ? (
            opening.render(common)
          ) : (
            <div className="q-core">
              <div className="q-scene" aria-label={m.goal}>
                <div className="q-road">
                  <img
                    className={"q-lumi" + (good ? " moving" : "")}
                    alt="Lumi"
                    style={{ left: progress * 20 + "%" }}
                    src={
                      outfit ?? (good ? "/game/festa.webp" : tip ? "/game/pensar.webp" : "/game/lumi.webp")
                    }
                  />
                  {[1, 2, 3, 4, 5].map((n) => (
                    <img
                      key={n}
                      alt=""
                      className={"q-drop" + (n <= progress ? " caught" : "")}
                      src={n === 5 ? "/game/chest.webp" : "/game/star.webp"}
                      style={{ left: n * 20 + "%" }}
                    />
                  ))}
                </div>
              </div>
              <section className="q-task" aria-label={captions[stage]}>
                <div className="q-body" key={"stage" + stage}>
                  <small>
                    {position + 1} / {segments.length} · {captions[stage]}
                  </small>
                  <h1>{title}</h1>
                  {stage === 0 && (
                    <>
                      <button
                        lang="en"
                        className="q-word"
                        onClick={() => {
                          if (!sound) toggle();
                          else void say(focus.en);
                        }}
                      >
                        <Volume2 className={speaking ? "playing" : ""} />
                        {focus.en}
                      </button>
                      <div className="q-pictures">
                        {deck.pictures.map((n) => {
                          const p = missions[n].pairs[0];
                          return (
                            <button
                              className={hit === p.en ? "yes" : ""}
                              key={n}
                              disabled={!!good}
                              onClick={() =>
                                n === level
                                  ? succeed(focus.en + " = " + focus.pt, p.en)
                                  : fail("“" + p.pt + "” é " + p.en + ". Busque “" + focus.pt + "”.")
                              }
                            >
                              <img src={story(n)} alt="" />
                              <span>{p.pt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                  {stage === 1 && (
                    <>
                      <button
                        className="q-audio"
                        aria-label="Repetir palavra"
                        onClick={() => {
                          if (!sound) toggle();
                          else void say(spoken.en);
                        }}
                      >
                        <Volume2 size={34} />
                        <span className={speaking ? "playing" : ""}>
                          {[16, 27, 40, 22, 32, 44, 24, 15, 28, 19].map((n, i) => (
                            <i key={i} style={{ height: n, animationDelay: i * 0.07 + "s" }} />
                          ))}
                        </span>
                      </button>
                      <div>
                        {audioQuiz ? (
                          <button className="q-help" onClick={() => hintOn(true)}>
                            Mostrar pista escrita
                          </button>
                        ) : (
                          <b className="q-meaning">{spoken.pt}</b>
                        )}
                      </div>
                      <div className="q-options">
                        {deck.listen.map((p) => (
                          <button
                            key={p.en}
                            lang="en"
                            className={hit === p.en ? "yes" : ""}
                            disabled={!!good}
                            onClick={() =>
                              p === spoken
                                ? succeed(spoken.en + " = " + spoken.pt, p.en)
                                : fail(p.en + " = " + p.pt + ". Procure “" + spoken.pt + "”.")
                            }
                          >
                            {p.en}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {stage === 2 && (
                    <>
                      <p>
                        {memory
                          ? covered
                            ? "Vire uma carta de cada lado e encontre os pares."
                            : "Memorize as posições e depois vire as cartas."
                          : "Toque em uma palavra e na tradução dela."}
                      </p>
                      <div className="q-pairs">
                        {(["en", "pt"] as const).map((side) => (
                          <div key={side}>
                            {(side === "en" ? deck.left : deck.right).map((p, i) => {
                              const found = picked.includes(p.en);
                              const turned = [match, second].some((c) => c?.en === p.en && c.side === side);
                              const hidden = memory && covered && !found && !turned;
                              return (
                                <button
                                  key={p.en}
                                  lang={hidden ? "pt" : side}
                                  className={found ? "yes" : hidden ? "q-covered" : ""}
                                  aria-pressed={turned}
                                  disabled={found || !!second}
                                  onClick={() => (memory && !covered ? cover(true) : pair(p.en, side))}
                                >
                                  {found && <Check size={17} />}
                                  {hidden ? (
                                    <span
                                      aria-label={
                                        "Carta " + (side === "en" ? "em inglês " : "em português ") + (i + 1)
                                      }
                                    >
                                      ✦ {side === "en" ? i + 1 : String.fromCharCode(65 + i)}
                                    </span>
                                  ) : (
                                    p[side]
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                      {memory && !covered && (
                        <button
                          className="j-gold q-flip"
                          onClick={() => {
                            cover(true);
                            if (sound) chime("tap");
                          }}
                        >
                          Virar cartas
                        </button>
                      )}
                      {memory && covered && !good && (
                        <button
                          className="q-help"
                          onClick={() => {
                            cover(false);
                            choose(undefined);
                            flip(undefined);
                            setTip("");
                          }}
                        >
                          Espiar as cartas
                        </button>
                      )}
                    </>
                  )}
                  {stage === 3 && (
                    <>
                      <div className="q-phrase" lang="en">
                        {deck.terms.map((t) =>
                          t === focus.en ? <b key={t}>{hit || "____"}</b> : <span key={t}>{t}</span>,
                        )}
                      </div>
                      <p>{m.translation}</p>
                      <div className="q-options">
                        {deck.gap.map((w) => (
                          <button
                            key={w}
                            lang="en"
                            disabled={!!good}
                            className={hit === w ? "yes" : ""}
                            onClick={() =>
                              w === focus.en
                                ? succeed(m.phrase, w)
                                : fail("Falta a palavra para “" + focus.pt + "”.")
                            }
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {stage === 4 && (
                    <>
                      <p>{m.translation}</p>
                      <div className={"q-phrase q-slots" + (good ? " solved" : "")} lang="en">
                        {deck.terms.map((w, i) => (
                          <span key={w} className={picked[i] ? "placed" : ""}>
                            {picked[i] || "___"}
                          </span>
                        ))}
                      </div>
                      <div className="q-bank">
                        {deck.puzzle.map((w) => (
                          <button
                            key={w}
                            disabled={picked.includes(w) || !!good}
                            lang="en"
                            onClick={() => build(w)}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <div
                  key={"hint" + shake}
                  className={"q-feedback " + (good ? "success" : tip ? "retry" : "")}
                  role="status"
                >
                  {good ? (
                    <>
                      <Check size={21} />
                      {good}
                    </>
                  ) : tip ? (
                    <>
                      <Lightbulb size={20} />
                      {tip}
                    </>
                  ) : stage === 0 ? (
                    m.goal
                  ) : stage === 4 ? (
                    "Toque nas palavras na ordem certa."
                  ) : stage === 1 ? (
                    "Toque no alto-falante para repetir."
                  ) : (
                    passage(level)
                  )}
                </div>
              </section>
            </div>
          )}
        </>
      )}
      <dialog ref={exitBox} onCancel={() => askExit(false)} className="j-window">
        <div className="j-pane">
          <h2>Voltar ao mapa?</h2>
          <p>As fases concluídas ficam salvas. Esta rodada recomeça do início.</p>
          <button className="j-gold" onClick={() => askExit(false)}>
            Continuar jogando
          </button>
          <button className="j-text" onClick={onExit}>
            Sair da fase
          </button>
        </div>
      </dialog>
      {finished && (
        <section className="q-victory">
          <div className="q-confetti" aria-hidden="true">
            {Array.from({ length: 40 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    "--x": ((i * 31) % 101) + "%",
                    "--c": ["#ffcf37", "#34eac8", "#fff", "#ff755f"][i % 4],
                    animationDelay: (i % 11) * 0.12 + "s",
                  } as CSSProperties
                }
              />
            ))}
          </div>
          {!training && (
            <div className="q-award">
              {[1, 2, 3].map((n) => (
                <img
                  key={n}
                  alt={n <= stars ? "Estrela" : ""}
                  className={n <= stars ? "" : "off"}
                  src="/game/star.webp"
                />
              ))}
            </div>
          )}
          <h1>
            {training
              ? "Treino concluído!"
              : m.book === "genesis" && m.chapter === 1 && m.verse === 31
                ? "Gênesis 1 completo!"
                : last
                  ? "Jornada completa!"
                  : region(level) !== region(level + 1)
                    ? "Mundo completo!"
                    : errors
                      ? "Fase concluída!"
                      : "Rodada perfeita!"}
          </h1>
          <p>
            {trial && "Teste · "}
            {training ? (
              "Jogue pelo mapa para ganhar estrelas e XP."
            ) : (
              <>
                {gain > 0 ? "+" + gain + " XP de jogo" : "Seu melhor resultado foi mantido"} · {stars} de 3
                estrelas
              </>
            )}
          </p>
          {!revealed ? (
            <button
              className="q-reward"
              onClick={() => {
                reveal(true);
                if (sound) chime("win");
              }}
            >
              <img alt="" src="/game/chest.webp" />
              <span className="j-gold">Abrir baú</span>
            </button>
          ) : (
            <>
              <div className="q-card">
                <img src={story(level)} alt={m.title} />
                <div>
                  <small>{passage(level)} · WEB</small>
                  <h2 lang="en">{m.phrase}</h2>
                  <p>{m.translation}</p>
                </div>
              </div>
              <p className="q-tip">{m.tip}</p>
              <button className="j-gold" onClick={onNext}>
                {training
                  ? trainingEnd
                    ? "Concluir treino"
                    : "Próximo treino"
                  : last
                    ? "Ver coleção"
                    : region(level) !== region(level + 1)
                      ? "Próximo mundo"
                      : "Próxima fase"}
                <ChevronRight />
              </button>
              <button className="q-listen" onClick={onRace}>
                <img src="/game/trophy.webp" alt="" width="24" />
                Desafiar o relógio na corrida
              </button>
              <PassageLink className="q-listen" level={level}>
                <Play size={15} />
                Ouvir o versículo e praticar a voz
              </PassageLink>
            </>
          )}
          <button className="q-back" onClick={onExit}>
            <Map size={18} />
            Voltar ao mapa
          </button>
        </section>
      )}
    </main>
  );
}
