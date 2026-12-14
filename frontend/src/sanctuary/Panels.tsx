import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, CloudRain, Music2, VolumeX, Wind, X } from "lucide-react";
import { chapterKey, chapterKeys, chapters } from "./chapters";
import { editions, reference, themes, versions, type Library, type Place } from "./library";
import type { useAmbience } from "./useAmbience";

export function Panel({ children, close, wide }: { children: ReactNode; close: () => void; wide?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className={wide ? "wide" : undefined}
      aria-labelledby="panel-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <motion.div
        className="panel"
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.22 }}
      >
        <button className="close" aria-label="Fechar" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </motion.div>
    </dialog>
  );
}

export function Collection({
  place,
  library,
  go,
}: {
  place: Place;
  library: Library;
  go: (place: Place) => void;
}) {
  const current = chapterKey(place);
  return (
    <>
      <span className="eyebrow">Antigo Testamento</span>
      <h2 id="panel-title">Biblioteca</h2>
      {chapterKeys.map((key) => {
        const theme = themes[key];
        const chapter = chapters[key];
        return (
          <section key={key} className="collection">
            <button onClick={() => go({ ...place, ...chapter, verse: 1 })}>
              <img src={key === "genesis-2" ? "/game/descanso.webp" : `/sanctuary/${chapter.book}.webp`} alt="" />
              <span>
                {theme.title} {chapter.chapter}
                <small>
                  {theme.subtitle}
                  {!library[key].complete && ` · Amostra 1–${library[key].web.text.length}`}
                </small>
              </span>
            </button>
            <div className="flex flex-wrap gap-1">
              {library[key].web.text.map((_, i) => (
                <button
                  key={i}
                  aria-pressed={current === key && place.verse === i + 1}
                  aria-label={reference({ ...place, ...chapter, verse: i + 1 })}
                  onClick={() => go({ ...place, ...chapter, verse: i + 1 })}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

export function Comparison({ place, library }: { place: Place; library: Library }) {
  const key = chapterKey(place);
  const theme = themes[key];
  return (
    <>
      <span className="eyebrow">{reference(place)}</span>
      <h2 id="panel-title">Notas de leitura</h2>
      {versions.map((v) => (
        <section key={v}>
          <span className="eyebrow">{editions[v]}</span>
          <blockquote lang="en">{library[key][v].text[place.verse - 1]}</blockquote>
        </section>
      ))}
      <p>{theme.comparison[place.verse - 1]}</p>
      <h3>Contexto histórico</h3>
      <p>{theme.history}</p>
    </>
  );
}

export function Sounds({ ambience }: { ambience: ReturnType<typeof useAmbience> }) {
  const options = { Silêncio: VolumeX, Vento: Wind, Chuva: CloudRain, Harpa: Music2 };
  return (
    <>
      <span className="eyebrow">Santuário</span>
      <h2 id="panel-title">Sons de ambiente</h2>
      <div className="sound-options grid grid-cols-2 gap-2">
        {(Object.keys(options) as (keyof typeof options)[]).map((name) => {
          const Icon = options[name];
          return (
            <button
              key={name}
              aria-pressed={name === ambience.name}
              onClick={() => ambience.select(name)}
            >
              <Icon size={19} />
              {name}
              {name === ambience.name && <Check size={15} />}
            </button>
          );
        })}
      </div>
      <label>
        Volume
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={ambience.level}
          onChange={(e) => ambience.volume(+e.target.value)}
        />
      </label>
    </>
  );
}
