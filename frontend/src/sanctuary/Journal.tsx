import type { useJournal } from "./useJournal";
import { useEffect, useState } from "react";
import { useAudioElement } from "../useAudioElement";
import { BookOpen, Bookmark, Check, NotebookPen, Pause, Play, Volume2 } from "lucide-react";
import { useAuth } from "../auth";
import { useTrial } from "../trial";
import { api } from "../api";
import { wordRecording, idOf, plain, reference, type Entry, type Library } from "./library";
import type { ChapterKey } from "./chapters";
import { trackUrl } from "./useNarration";
import { chapterKey, insights } from "./content";
import { Wave } from "./Player";

type Clip = { peaks: number[] };
function Pronunciation({ word, chapter }: { word: string; chapter: ChapterKey }) {
  const { src, index } = wordRecording(word, chapter);
  const [clip, setClip] = useState<Clip>();
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1);
  const ref = useAudioElement();

  useEffect(() => {
    const controller = new AbortController();
    fetch(index, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        const segment = data[word.toLowerCase()];
        if (!segment) throw new Error("Sem áudio");
        setClip(segment);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => {
      controller.abort();
    };
  }, [word, index]);

  function pronounce() {
    if (!clip) return;
    const el = ref.current!;
    el.playbackRate = rate;
    el.currentTime = 0;
    setProgress(0);
    el.play().catch((err) => {
      if (err.name !== "AbortError") setError(true);
    });
  }
  return (
    <div className="pronounce flex items-center gap-4">
      <audio
        ref={ref}
        src={src}
        preload="auto"
        onTimeUpdate={(e) => {
          const { currentTime, duration } = e.currentTarget;
          if (duration > 0) setProgress(currentTime / duration);
        }}
      />
      {error ? (
        <span role="alert">Pronúncia indisponível.</span>
      ) : (
        <>
          <button className="grow gap-3" onClick={pronounce} disabled={!clip} aria-label="Ouvir palavra">
            <Volume2 size={22} />
            {clip && <Wave peaks={clip.peaks} fraction={progress} />}
          </button>
          <button
            className="speed"
            aria-label={`Velocidade da palavra, ${rate} vezes`}
            onClick={() => {
              const value = rate === 1 ? 0.75 : rate === 0.75 ? 0.5 : 1;
              ref.current!.playbackRate = value;
              setRate(value);
            }}
          >
            {String(rate).replace(".", ",")}×
          </button>
        </>
      )}
    </div>
  );
}

type Diary = ReturnType<typeof useJournal>;
type WordProps = { entry: Entry & { index: number }; library: Library; diary: Diary };
export function WordCard({ entry, library, diary }: WordProps) {
  const key = chapterKey(entry);
  const { book, version, verse, index } = entry;
  const word = plain(library[key][version].text[verse - 1].split(/\s+/)[index]);
  const insight = insights(key, version, verse)[index];
  const { token } = useAuth();
  const trial = useTrial();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const sync = trial === undefined && !!token && version === "web";
  const saved = diary.has(entry);

  async function save() {
    setStatus("");
    if (sync && !saved) {
      setBusy(true);
      try {
        const result = await api.seedChapter(token, book, entry.chapter, {
          verse_number: verse,
          words: [word],
        });
        setStatus(
          result.words_with_translation
            ? "Também no vocabulário da sua conta."
            : "No vocabulário da conta. Ainda sem exercício para este termo.",
        );
      } catch {
        setStatus("Não foi possível salvar na conta. Verifique sua sessão e tente novamente.");
        return;
      } finally {
        setBusy(false);
      }
    }
    diary.toggle(entry);
  }
  return (
    <>
      <span className="eyebrow">
        {reference(entry)} · {version}
      </span>
      <h2 id="panel-title" lang="en">
        {word} <small>{insight.ipa}</small>
      </h2>
      <Pronunciation key={idOf(entry)} word={word} chapter={key} />
      <h3>{insight.meaning}</h3>
      <p>{insight.note}</p>
      {insight.hebrew && (
        <section className="hebrew">
          <span className="eyebrow">Hebraico bíblico</span>
          <div className="flex items-center gap-3">
            <b lang="he" dir="rtl">
              {insight.hebrew}
            </b>{" "}
            <em>{insight.transliteration}</em>
          </div>
          <span>{insight.sourceMeaning}</span>
        </section>
      )}
      <button className="primary w-full" onClick={save} disabled={saved || busy}>
        {saved ? <Check size={18} /> : <NotebookPen size={18} />}
        {saved ? "Salva no diário" : busy ? "Salvando…" : "Salvar no diário"}
      </button>
      <small role="status">
        {status ||
          (trial
            ? "O diário do teste fica só nesta aba."
            : sync
              ? "O diário fica neste navegador. A palavra também vai para a sua conta."
              : "O diário fica salvo neste navegador.")}
      </small>
    </>
  );
}

function JournalItem({
  entry,
  library,
  diary,
  open,
}: {
  entry: Entry;
  library: Library;
  diary: Diary;
  open: (entry: Entry) => void;
}) {
  const key = chapterKey(entry);
  const { version, verse, index } = entry;
  const text = library[key][version].text[verse - 1];
  const words = text.split(/\s+/);
  const [reveal, setReveal] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useAudioElement();
  const [error, setError] = useState(false);
  const insight = index !== undefined && insights(key, version, verse)[index];
  return (
    <article className="entry">
      <div className="flex items-center justify-between">
        <span className="eyebrow">
          {reference(entry)} · {version}
        </span>
        <button
          title="Remover do diário local"
          aria-label="Remover do diário local"
          onClick={() => diary.toggle(entry)}
        >
          <Bookmark size={18} fill="currentColor" />
        </button>
      </div>
      <blockquote lang="en">
        {words.map((w, i) => (
          <span key={i}>{i === index ? <strong>{w}</strong> : w} </span>
        ))}
      </blockquote>
      {insight && (
        <button className="meaning" onClick={() => setReveal(!reveal)}>
          {reveal ? insight.meaning : "Ver significado"}
        </button>
      )}
      <div className="flex items-center justify-between">
        <audio
          ref={audio}
          src={trackUrl(entry)}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button
          onClick={(e) => {
            const el = audio.current!;
            if (playing) el.pause();
            else {
              e.currentTarget
                .closest("dialog")
                ?.querySelectorAll("audio")
                .forEach((other) => other.pause());
              el.play().catch(() => setError(true));
            }
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
          {error ? "Tentar de novo" : playing ? "Pausar" : "Ouvir trecho"}
        </button>
        <button onClick={() => open(entry)}>
          <BookOpen size={16} /> Abrir
        </button>
      </div>
    </article>
  );
}

export function Journal({
  library,
  diary,
  open,
}: {
  library: Library;
  diary: Diary;
  open: (entry: Entry) => void;
}) {
  const trial = useTrial();
  return (
    <>
      <span className="eyebrow">{trial ? "Teste · nesta aba" : "Neste navegador"}</span>
      <h2 id="panel-title">Meu diário</h2>
      {!diary.entries.length && (
        <p>
          Toque em uma palavra para salvar seu significado ou use o marcador para guardar o versículo
          inteiro.
        </p>
      )}
      {diary.entries.map((entry) => (
        <JournalItem key={idOf(entry)} {...{ entry, library, diary, open }} />
      ))}
    </>
  );
}
