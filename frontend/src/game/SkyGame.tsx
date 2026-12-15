import { readLocal, removeLocal, useTrial, writeLocal } from "../trial";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import PassageLink from "./PassageLink";
import { BookOpen, ChevronRight, Sparkles, Star, Volume2, VolumeX, X } from "lucide-react";
import { dateKey, passage, saveKey, type Save } from "./progress";
import { chartDays, finishSky, isDue, lookup, playlist, remember, signOf, type SkyWord } from "./sky";
import { signs } from "./constellations";
import Constellation from "./Constellation";
import StarWheel from "./StarWheel";
import { chime } from "./sound";
import { useVoice } from "./useVoice";
import "./sky.css";

type Props = {
  save: Save;
  id?: string;
  update: Dispatch<SetStateAction<Save>>;
  sound: boolean;
  toggle: () => void;
  exit: () => void;
};
type Round = { day: string; keys: string[]; scores: boolean[]; assisted: boolean };

function begin(
  save: Save,
  key: string,
  trial: string | undefined,
  replay = false,
  skip: string[] = [],
): Round {
  const day = dateKey();
  if (!replay) {
    try {
      const data = JSON.parse(readLocal(key, trial) ?? "null") as Round;
      if (
        data?.day === day &&
        Array.isArray(data.keys) &&
        data.keys.length === 5 &&
        new Set(data.keys).size === 5 &&
        data.keys.every((w) => lookup.has(w)) &&
        Array.isArray(data.scores) &&
        data.scores.length < 5 &&
        data.scores.every((x) => typeof x === "boolean") &&
        typeof data.assisted === "boolean"
      )
        return data;
    } catch {
      /* Storage is optional for a visitor. */
    }
  }
  return { day, keys: playlist(save, day, Date.now(), skip).map((w) => w.key), scores: [], assisted: false };
}
function keep(key: string, round: Round, trial?: string) {
  try {
    if (round.scores.length >= 5) removeLocal(key, trial);
    else writeLocal(key, JSON.stringify(round), trial);
  } catch {
    /* Leave the in-memory game active. */
  }
}
function Gallery({ save, leave }: { save: Save; leave: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const dates = chartDays(save.sky);
  const unlocked = new Set(dates.map(signOf));
  return (
    <dialog ref={ref} aria-label="Meu céu" className="sky-gallery" onCancel={leave}>
      <header>
        <div>
          <small>{unlocked.size} de 7 descobertas</small>
          <h2>Meu céu</h2>
        </div>
        <button className="sky-round" aria-label="Fechar coleção" onClick={leave}>
          <X />
        </button>
      </header>
      <p>
        Complete cinco palavras para acender a constelação do dia. Uma figura diferente a cada dia da semana.
      </p>
      <div className="sky-shelf">
        {signs.map((sign, i) => {
          const done = unlocked.has(i);
          const best = Math.max(0, ...dates.filter((d) => signOf(d) === i).map((d) => save.sky!.charts[d]));
          return (
            <div key={i} className={done ? "earned" : ""}>
              <Constellation index={i} steps={done ? 5 : 0} />
              <b>{done ? sign.line : sign.name}</b>
              <span>
                {["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][i] +
                  (done ? " · " + best + "/5" : "")}
              </span>
            </div>
          );
        })}
      </div>
    </dialog>
  );
}

export default function SkyGame({ save, id, update, sound, toggle, exit }: Props) {
  const trial = useTrial();
  const key = saveKey(id) + ".sky.round";
  const [round, setRound] = useState(() => begin(save, key, trial));
  const [gallery, show] = useState(false);
  const [pending, setPending] = useState<Round | null>(null);
  const won = pending !== null;
  const { say, stop, audio, failed, speaking } = useVoice();
  const index = round.scores.length;
  const sign = signOf(round.day);
  const figure = signs[sign];
  const words = round.keys.map((k) => lookup.get(k)!);
  const points = round.scores.filter(Boolean).length;
  const finished = index === 5;
  const active = words[Math.min(index, 4)];
  const review = isDue(save.sky?.words[active.key], Date.now());
  const steps = Math.min(5, index + Number(won));
  const leaving = useRef(false);
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape" && !gallery) exit();
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [gallery, exit]);
  function help() {
    if (round.assisted) return;
    const data = { ...round, assisted: true };
    keep(key, data, trial);
    setRound(data);
  }
  function solve(clean: boolean) {
    if (leaving.current) return;
    leaving.current = true;
    const scores = [...round.scores, clean];
    const at = Date.now();
    const next = { ...round, scores, assisted: false };
    keep(key, next, trial);
    update((prev) => {
      const logged = remember(prev, active.key, clean, at);
      return scores.length === 5 ? finishSky(logged, round.day, scores.filter(Boolean).length) : logged;
    });
    if (sound) {
      chime(index === 4 ? "win" : "hit");
      void say(active.en);
    }
    setPending(next);
  }
  useEffect(() => {
    if (!pending || gallery) return;
    const timer = window.setTimeout(() => {
      stop();
      leaving.current = false;
      setPending(null);
      setRound(pending);
    }, 1650);
    return () => clearTimeout(timer);
  }, [pending, gallery, stop]);
  function listen(word: SkyWord) {
    if (!sound) toggle();
    void say(word.en);
  }
  return (
    <main className={"sky" + (finished ? " sky-final" : "")}>
      <audio ref={audio} preload="auto" />
      <div className="sky-sparks" aria-hidden="true">
        {Array.from({ length: 56 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 73) % 101) + "%",
              top: ((i * i * 13 + i * 23) % 83) + "%",
              animationDelay: -i * 0.41 + "s",
            }}
          />
        ))}
      </div>
      <header className="sky-top">
        <div>
          <button className="sky-round" aria-label="Voltar ao mapa" onClick={exit}>
            <X />
          </button>
          <button
            className="sky-round"
            aria-label={sound ? "Desligar som" : "Ligar som"}
            onClick={() => {
              stop();
              toggle();
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
        <h1>Céu de Lumi</h1>
        <button
          className="sky-diary"
          aria-label="Meu céu"
          onClick={() => {
            stop();
            show(true);
          }}
        >
          <Sparkles />
          <span>Meu céu</span>
        </button>
      </header>
      <div className="sky-stage">
        <div className="sky-art">
          <div className="sky-emblem">
            <Constellation index={sign} steps={steps} />
          </div>
          <div className="sky-ribbon">
            <strong>{figure.name}</strong>
            <span>
              <Star fill="currentColor" />
              {steps} / 5
            </span>
          </div>
        </div>
        {finished ? (
          <section className="sky-result">
            <small>Constelação completa</small>
            <h2>{figure.line}</h2>
            <p>
              {points === 5 ? "Cinco de primeira!" : points + " de 5 de primeira"} · Melhor de hoje{" "}
              {save.sky?.charts[round.day] ?? points}/5
            </p>
            <div className="sky-notes">
              {words.map((w, i) => (
                <div key={w.key}>
                  <button aria-label={"Ouvir " + w.en} onClick={() => listen(w)}>
                    <Volume2 />
                    <b lang="en">{w.en}</b>
                    <span>{w.pt}</span>
                  </button>
                  <PassageLink level={w.level} aria-label={"Ler " + passage(w.level)}>
                    <BookOpen />
                  </PassageLink>
                  <span
                    className={round.scores[i] ? "direct" : "again"}
                    aria-label={round.scores[i] ? "De primeira" : "Revisar"}
                  >
                    {round.scores[i] ? <Star fill="currentColor" /> : "Revisar"}
                  </span>
                </div>
              ))}
            </div>
            <button
              className="j-gold"
              onClick={() => {
                stop();
                setRound(
                  begin(
                    save,
                    key,
                    trial,
                    true,
                    round.keys.filter((_, i) => round.scores[i]),
                  ),
                );
                if (sound) chime("tap");
              }}
            >
              Mais cinco palavras
              <ChevronRight />
            </button>
            <button className="sky-return" onClick={exit}>
              Voltar à jornada
            </button>
          </section>
        ) : (
          <StarWheel
            key={index + "-" + active.key}
            word={active}
            review={review}
            assisted={round.assisted}
            sound={sound}
            failed={failed}
            listen={() => listen(active)}
            speaking={speaking}
            help={help}
            solve={solve}
          />
        )}
      </div>
      {gallery && <Gallery save={save} leave={() => show(false)} />}
    </main>
  );
}
