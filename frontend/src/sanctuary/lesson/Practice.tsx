import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CalendarClock,
  Check,
  ChevronRight,
  CircleCheck,
  Ear,
  Lightbulb,
  Mic,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { useAuth } from "../../auth";
import { useTrial } from "../../trial";
import { Coach } from "../coach/Coach";
import { chapterKey } from "../chapters";
import { idOf, reference, type Library, type Place, type Track } from "../library";
import { Wave } from "../Player";
import { trackUrl } from "../useNarration";
import {
  coverage,
  loadPractice,
  stages,
  submit,
  type Attempt,
  type Lesson,
  type Progress,
} from "./progress";
import "./practice.css";

type Props = { place: Place; library: Library; onRead: (place: Place) => void };
type Step = Attempt["kind"] | "scheduled";
const titles = {
  listen: "Escuta atenta",
  understand: "Compreensão",
  pronounce: "Voz e ritmo",
  recall: "De memória",
  scheduled: "Próxima revisão",
};

function stepFor(item?: Progress): Step {
  switch (item?.stage) {
    case "heard":
      return "understand";
    case "understood":
      return "pronounce";
    case "pronounced":
    case "memorized":
      return item.due ? "recall" : "scheduled";
    default:
      return "listen";
  }
}

function dateLabel(time: string) {
  return new Date(time).toLocaleString("pt-BR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Milestones({ item }: { item?: Progress }) {
  const completed = stages.indexOf(item?.stage ?? "new");
  const icons = [Ear, Lightbulb, Mic, Brain];
  const names = ["Ouvido", "Compreendido", "Pronunciado", "Memorizado"];
  return (
    <ol className="milestones" aria-label="Maestria do versículo">
      {names.map((name, i) => {
        const done = i < completed;
        const Icon = done ? Check : icons[i];
        return (
          <li key={name} data-done={done} aria-current={i === completed ? "step" : undefined}>
            <span>
              <Icon aria-hidden size={17} />
            </span>
            {name}
            {done && <span className="sr-only"> concluído</span>}
          </li>
        );
      })}
    </ol>
  );
}

function Listen({
  place,
  track,
  done,
  disabled,
}: {
  place: Place;
  track: Track;
  done: (coverage: number) => void;
  disabled: boolean;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [fraction, setFraction] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const el = audio.current!;
    return () => el.pause();
  }, []);
  return (
    <>
      <p>Ouça até o fim. Perceba as pausas e as palavras que o narrador destaca.</p>
      <audio
        ref={audio}
        preload="auto"
        src={trackUrl(place)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError(true)}
        onTimeUpdate={(e) => setFraction(e.currentTarget.currentTime / track.duration)}
        onEnded={(e) => done(coverage(e.currentTarget))}
      />
      <button
        className="practice-listen"
        disabled={disabled}
        aria-label={playing ? "Pausar versículo" : "Ouvir versículo"}
        onClick={() => {
          const el = audio.current!;
          setError(false);
          if (playing) el.pause();
          else void el.play().catch(() => setError(true));
        }}
      >
        {playing ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
        <Wave peaks={track.peaks} fraction={fraction} />
        <span>{Math.ceil(track.duration)} s</span>
      </button>
      {error && <p role="alert">Áudio indisponível. Tente novamente.</p>}
    </>
  );
}

type StudyProps = Props & {
  token: string | null;
  trial?: string;
  lesson: Lesson;
  item?: Progress;
  saved: (item: Progress) => void;
  setBusy: (value: boolean) => void;
  busy: boolean;
};

function Study({ place, library, onRead, token, trial, item, lesson, saved, busy, setBusy }: StudyProps) {
  const { text, tracks } = library[chapterKey(place)][place.version];
  const verse = text[place.verse - 1];
  const track = tracks[place.verse - 1];
  const [step, setStep] = useState(() => stepFor(item));
  const [correct, setCorrect] = useState<boolean>();
  const [answer, setAnswer] = useState("");
  const [retry, setRetry] = useState<{ attempt: Attempt; eventId: string; reason: string }>();
  const blocked = busy || !!retry;
  const freePractice = stepFor(item) === "scheduled" && step === "pronounce" && !correct;

  function proceed(next: Step) {
    setCorrect(undefined);
    setAnswer("");
    setStep(next);
  }

  async function grade(attempt: Attempt, eventId: string = crypto.randomUUID()) {
    if (busy) return;
    setBusy(true);
    setCorrect(undefined);
    setRetry(undefined);
    try {
      const target = attempt.kind === "recall" ? verse : lesson.answer;
      const result = await submit(place, token, attempt, eventId, target, trial);
      saved(result.item);
      if (result.correct && (step === "listen" || step === "recall")) {
        proceed(stepFor(result.item));
      } else {
        setCorrect(result.correct);
      }
    } catch (err) {
      const reason =
        !token && err instanceof DOMException
          ? "Ative o armazenamento do navegador para salvar a prática."
          : err instanceof Error && !(err instanceof TypeError)
            ? err.message
            : "Sem conexão. Tente salvar novamente.";
      setRetry({ attempt, eventId, reason });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <span className="eyebrow">
        {reference(place)} · {place.version}
      </span>
      <h2 id="panel-title" aria-live="polite">
        {titles[step]}
      </h2>
      <Milestones item={item} />
      {(step === "listen" || step === "understand") && <blockquote lang="en">{verse}</blockquote>}
      {step === "listen" && (
        <Listen
          place={place}
          track={track}
          disabled={blocked}
          done={(coverage) => void grade({ kind: "listen", evidence: { coverage } })}
        />
      )}
      {step === "understand" && (
        <>
          <p>{lesson.question}</p>
          <div className="choices">
            {lesson.options.map((option) => (
              <button
                key={option}
                disabled={blocked || correct}
                aria-pressed={answer === option}
                data-correct={answer === option ? correct : undefined}
                onClick={() => {
                  setAnswer(option);
                  void grade({ kind: "understand", evidence: { answer: option } });
                }}
              >
                <span aria-hidden>
                  {answer === option && correct === true && <Check size={15} />}
                  {answer === option && correct === false && <X size={15} />}
                </span>
                {option}
              </button>
            ))}
          </div>
          {correct && (
            <>
              <span role="status" className="sr-only">
                Resposta correta.
              </span>
              <button className="primary w-full" onClick={() => proceed("pronounce")}>
                Praticar a pronúncia <ArrowRight size={16} />
              </button>
            </>
          )}
        </>
      )}
      {step === "pronounce" && (
        <>
          {freePractice && <small>Treino livre. Sua próxima revisão continua marcada.</small>}
          <Coach
            key={idOf(place)}
            place={place}
            text={verse}
            track={track}
            onAssessed={(score) => {
              if (!blocked && !correct && !freePractice)
                void grade({ kind: "pronounce", evidence: { score } });
            }}
          />
          {(correct || freePractice) && (
            <button className="primary w-full" onClick={() => proceed("scheduled")}>
              Ver próxima revisão <ArrowRight size={16} />
            </button>
          )}
        </>
      )}
      {step === "recall" && (
        <form
          className="recall"
          onSubmit={(e) => {
            e.preventDefault();
            if (!blocked && answer.trim()) void grade({ kind: "recall", evidence: { answer } });
          }}
        >
          <label>
            Escreva o versículo em inglês, sem consultar o texto.
            <textarea
              rows={4}
              required
              maxLength={512}
              value={answer}
              lang="en"
              disabled={blocked}
              autoComplete="off"
              spellCheck={false}
              autoCorrect="off"
              onChange={(e) => setAnswer(e.target.value)}
            />
          </label>
          <small>Use a ordem original das palavras. Maiúsculas e pontuação são livres.</small>
          <button className="primary" disabled={blocked || !answer.trim()}>
            Conferir versículo
          </button>
        </form>
      )}
      {step === "scheduled" && item?.next_review && (
        <section className="practice-schedule">
          <CalendarClock size={24} />
          <h3>{dateLabel(item.next_review)}</h3>
          <p>
            {item.stage === "memorized"
              ? "Você se lembrou de todo o versículo. Volte para reforçar a memória."
              : "Pronúncia concluída. Na próxima revisão, escreva o versículo de memória."}
          </p>
          <button className="return-reading" onClick={() => proceed("pronounce")}>
            <Mic size={16} /> Treinar a voz novamente
          </button>
        </section>
      )}
      {correct === false && !retry && (
        <p role="status" className="practice-notice">
          {step === "understand"
            ? "Tente outra opção."
            : step === "recall"
              ? "Confira as palavras e a ordem."
              : step === "listen"
                ? "Ouça o trecho inteiro."
                : "Experimente repetir o trecho."}{" "}
          O versículo ficou no Altar de revisão.
        </p>
      )}
      {retry && (
        <div className="practice-notice" role="alert">
          <p>{retry.reason}</p>
          <button onClick={() => void grade(retry.attempt, retry.eventId)}>
            <RotateCcw size={16} /> Tentar salvar de novo
          </button>
        </div>
      )}
      {busy && <small role="status">Salvando…</small>}
      <button className="return-reading" disabled={busy} onClick={() => onRead(place)}>
        <BookOpen size={16} /> Voltar à leitura
      </button>
    </>
  );
}

type Data = Awaited<ReturnType<typeof loadPractice>>;

export function Practice({ place, library, onRead }: Props) {
  const { token: accountToken } = useAuth();
  const trial = useTrial();
  const token = trial ? null : accountToken;
  const [selected, setSelected] = useState(place);
  const [data, setData] = useState<Data>();
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setError(false);
    loadPractice(token, trial)
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [token, trial, reload]);

  const lesson = data?.lessons.find((q) => idOf(q) === idOf(selected));
  if (error || (data && !lesson))
    return (
      <>
        <h2 id="panel-title">Prática</h2>
        <p role="alert">
          Não foi possível abrir os exercícios. Confira a conexão e o acesso ao armazenamento.
        </p>
        <button onClick={() => setReload(reload + 1)}>Tentar novamente</button>
      </>
    );
  if (!data || !lesson) return <h2 id="panel-title">Preparando a prática…</h2>;

  const item = data.progress.find((p) => idOf(p) === idOf(selected));
  const due = data.progress
    .filter((p) => p.due)
    .sort(
      (a, b) =>
        Number(b.needs_review) - Number(a.needs_review) || a.updated_at.localeCompare(b.updated_at),
    );
  const scheduled = data.progress
    .filter((p) => p.next_review && !p.due)
    .sort((a, b) => a.next_review!.localeCompare(b.next_review!));

  return (
    <div className="practice">
      {review ? (
        <>
          <span className="eyebrow">Maestria por versículo</span>
          <h2 id="panel-title">Altar de revisão</h2>
          <p>
            {due.length
              ? "Escolha um trecho para retomar de onde parou."
              : "Tudo em dia. Quando um trecho precisar de atenção, ele aparecerá aqui."}
          </p>
          {due.map((p) => (
            <button
              key={idOf(p)}
              className="review-row"
              onClick={() => {
                setSelected({ book: p.book, chapter: p.chapter, verse: p.verse, version: p.version });
                setReview(false);
              }}
            >
              <span>
                {reference(p)} · {p.version.toUpperCase()}
                <small>{titles[stepFor(p)]}</small>
              </span>
              <ChevronRight size={18} />
            </button>
          ))}
          {!!scheduled.length && <h3>Agendados</h3>}
          {scheduled.map((p) => (
            <div className="review-row" key={idOf(p)}>
              <span>
                {reference(p)} · {p.version.toUpperCase()}
              </span>
              <small>{dateLabel(p.next_review!)}</small>
            </div>
          ))}
        </>
      ) : (
        <Study
          key={idOf(selected)}
          {...{ place: selected, library, onRead, token, trial, item, lesson, busy, setBusy }}
          saved={(next) =>
            setData({
              ...data,
              progress: [next, ...data.progress.filter((p) => idOf(p) !== idOf(next))],
            })
          }
        />
      )}
      <button className="review-link" disabled={busy} onClick={() => setReview(!review)}>
        {review ? (
          <>
            <ArrowLeft size={18} /> Retomar prática
          </>
        ) : (
          <>
            <CircleCheck size={17} /> Altar de revisão <span aria-hidden>{due.length}</span>
          </>
        )}
      </button>
      {!token && (
        <small className="guest">
          {trial ? "Progresso do teste salvo só nesta aba." : "Progresso de visitante salvo neste navegador."}
        </small>
      )}
    </div>
  );
}
