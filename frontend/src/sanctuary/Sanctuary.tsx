import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import {
  BookOpen,
  AudioLines,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Hand,
  Languages,
  LibraryBig,
  Maximize,
  Minimize,
  NotebookPen,
  ScrollText,
  UserRound,
} from "lucide-react";
import { useAuth } from "../auth";
import { trialMap, useTrial } from "../trial";
import {
  editions,
  focusWord,
  idOf,
  loadLibrary,
  plain,
  reference,
  versions,
  type Entry,
  type Library,
} from "./library";
import { chapterKey, studyTranslation } from "./content";
import { useNarration } from "./useNarration";
import { Practice } from "./lesson/Practice";
import { recordListen } from "./lesson/progress";
import { useAmbience } from "./useAmbience";
import { Player } from "./Player";
import { useJournal } from "./useJournal";
import { Journal, WordCard } from "./Journal";
import { Collection, Comparison, Panel, Sounds } from "./Panels";
import "./sanctuary.css";

type Menu = "practice" | "library" | "settings" | "account" | "journal" | "notes" | "ambience" | number;

function Brand() {
  return (
    <div className="brand flex items-center">
      <svg
        aria-hidden="true"
        width="42"
        height="40"
        viewBox="0 0 44 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 37Q16 31 2 32V14L5 15M22 37Q28 31 42 32V14L39 15" />
        <path d="M22 35Q16 28 6 28V10Q16 11 22 18Q28 11 38 10V28Q28 28 22 35ZM22 18V35" />
        <path
          d="M22 1L23.5 6L28 7.5L23.5 9L22 14L20.5 9L16 7.5L20.5 6Z"
          stroke="none"
          fill="currentColor"
        />
        <path d="M12 4L14 6M32 4L30 6" />
      </svg>
      BibleLingo
    </div>
  );
}

function Reader({ library }: { library: Library }) {
  const { user, token, logout } = useAuth();
  const trial = useTrial();
  const [syncError, setSyncError] = useState(false);
  // Reader is keyed by account. Repeating a verse needs only one successful sync.
  const heard = useRef(new Set<string>());
  const n = useNarration(library, (passage, fraction) => {
    const key = idOf(passage);
    if (fraction < 0.9 || heard.current.has(key)) return;
    heard.current.add(key);
    void recordListen(passage, trial ? null : token, fraction, trial)
      .then(() => setSyncError(false))
      .catch(() => {
        heard.current.delete(key);
        setSyncError(true);
      });
  });
  const ambience = useAmbience();
  const { mute } = ambience;
  const diary = useJournal(library);
  const place = n.place;
  const key = chapterKey(place);
  const { book, version, verse } = place;
  const landscape = key === "genesis-2" && verse >= 4 ? "mist" : key;
  const [menu, setMenu] = useState<Menu | null>(null);
  useEffect(() => {
    if (menu === "practice") return mute();
  }, [menu, mute]);

  const [size, setSize] = useState(1);
  const [translated, setTranslated] = useState(true);
  const [full, setFull] = useState(false);
  const [fullError, setFullError] = useState(false);
  const [hint, setHint] = useState(true);
  const tokens = n.verseText.split(/\s+/);
  const focusText = focusWord(place);
  const focus = tokens.findIndex((t) => plain(t).toLowerCase() === focusText);
  const length = n.verseText.length;
  const density = length > 110 ? "long" : length > 61 ? "medium" : "short";

  useEffect(() => {
    function update() {
      setFull(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  function show(panel: Menu) {
    if (panel !== "ambience" && panel !== "settings") n.pause();
    if (typeof panel === "number") setHint(false);
    setMenu(panel);
  }

  function open(entry: Entry) {
    n.go(entry);
    setMenu(entry.index ?? null);
  }

  function move(delta: number) {
    const target = verse + delta;
    if (target >= 1 && target <= n.tracks.length) n.go({ ...place, verse: target }, n.playing);
  }

  async function fullscreen() {
    setFullError(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFullError(true);
    }
  }

  const marked = diary.has(place);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="sanctuary"
        data-theme={book}
        data-chapter={key}
        data-density={density}
        style={{ "--scale": size } as CSSProperties}
      >
        <motion.div
          key={landscape}
          data-scene={landscape}
          aria-hidden="true"
          className="landscape"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55 }}
        />
        <header>
          <Brand />
          <nav className="flex items-center" aria-label="Santuário">
            <Link className="play-game" to={trial ? trialMap : "/jogar"}>
              <Gamepad2 />Jogar
            </Link>
            <button aria-label="Biblioteca" onClick={() => show("library")}>
              <LibraryBig />
              <span>Biblioteca</span>
            </button>
            <button
              aria-label="Santuário"
              aria-current="page"
              onClick={() => document.getElementById("reading")?.focus()}
            >
              <BookOpen />
              <span>Santuário</span>
            </button>
            <button aria-label="Prática" onClick={() => show("practice")}>
              <AudioLines />
              <span>Prática</span>
            </button>
            <button aria-label="Diário" onClick={() => show("journal")}>
              <NotebookPen />
              <span>Diário</span>
            </button>
          </nav>
          <div className="tools flex items-center">
            <button
              className="typeface"
              aria-label="Ajustes de leitura"
              title="Ajustes de leitura"
              onClick={() => show("settings")}
            >
              Aa
            </button>
            {document.fullscreenEnabled && (
              <button
                aria-label={full ? "Sair da tela cheia" : "Tela cheia"}
                title="Tela cheia"
                onClick={fullscreen}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
            <span className="rule" />
            <button
              className={trial ? "profile trial" : "profile"}
              aria-label={trial ? "Modo de teste" : "Minha conta"}
              onClick={() => show("account")}
            >
              {trial ? "Teste" : user ? user.email[0].toUpperCase() : <UserRound size={19} />}
            </button>
          </div>
        </header>
        <main id="reading" tabIndex={-1}>
          {n.complete && (
            <motion.div
              className="completion"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.6 }}
            />
          )}
          <button
            className="reference"
            onClick={() => show("library")}
            aria-label={`Escolher passagem, ${reference(place)}`}
          >
            <span>{reference(place)}</span>
            <ChevronDown size={16} />
          </button>
          <div className="passage">
            <button
              onClick={() => move(-1)}
              className="arrow previous"
              disabled={verse === 1}
              aria-label="Versículo anterior"
            >
              <ChevronLeft />
            </button>
            <motion.div
              key={idOf(place)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
            >
              <h1 lang="en">
                {tokens.map((token, i) => (
                  <span key={i}>
                    {i > 0 && (key === "psalms" && verse === 1 && token === "I" ? <br /> : " ")}
                    <button
                      aria-label={plain(token)}
                      onClick={() => show(i)}
                      data-lit={n.playing && n.active === i}
                      data-focus={!n.playing && focus === i}
                    >
                      {token}
                    </button>
                  </span>
                ))}
              </h1>
              {translated && <p className="translation">{studyTranslation(key, version, verse)}</p>}
            </motion.div>
            <button
              onClick={() => move(1)}
              className="arrow next"
              disabled={verse === n.tracks.length}
              aria-label="Próximo versículo"
            >
              <ChevronRight />
            </button>
          </div>
          <div className="reading-tools flex items-center justify-center">
            <div className="versions flex">
              {versions.map((v) => (
                <button
                  key={v}
                  aria-pressed={v === version}
                  title={editions[v]}
                  onClick={() => {
                    if (v !== version) n.go({ ...place, version: v }, n.playing);
                  }}
                >
                  {v.toUpperCase()}
                </button>
              ))}
            </div>
            <span className="rule" />
            <button
              aria-pressed={translated}
              aria-label="Tradução em português"
              title="Tradução em português"
              onClick={() => setTranslated(!translated)}
            >
              <Languages />
            </button>
            <button aria-label="Notas de leitura" title="Notas de leitura" onClick={() => show("notes")}>
              <ScrollText />
            </button>
            <button
              aria-label="Marcar versículo"
              title="Marcar versículo"
              aria-pressed={marked}
              onClick={() => diary.toggle(place)}
            >
              <Bookmark fill={marked ? "currentColor" : "none"} />
            </button>
          </div>
          {syncError && <p role="alert">Não foi possível salvar a escuta. Abra Prática para tentar de novo.</p>}
          {diary.localError && (
            <p role="alert">Armazenamento indisponível. O diário só ficará nesta sessão.</p>
          )}
          {fullError && <p role="alert">Tela cheia indisponível neste navegador.</p>}
        </main>
        <div className="bottom">
          <Player narration={n} ambience={ambience} configure={() => show("ambience")} />
          {n.complete ? (
            <div className="hint text-center" role="status">
              {!library[key].complete
                ? "Amostra concluída"
                : book === "psalms" ? "Salmo concluído" : "Capítulo concluído"} · {editions[version]}
            </div>
          ) : hint ? (
            <div className="hint flex items-center justify-center gap-2">
              <Hand size={15} /> Toque em uma palavra para explorar
            </div>
          ) : (
            <div className="hint flex items-center justify-center gap-2">
              {editions[version]} · {verse} de {n.tracks.length}
            </div>
          )}
        </div>
        {menu !== null && (
          <Panel key={menu} wide={menu === "practice"} close={() => setMenu(null)}>
            {menu === "practice" && <Practice place={place} library={library} onRead={open} />}
            {menu === "library" && <Collection {...{ library, place, go: open }} />}
            {menu === "notes" && <Comparison {...{ library, place }} />}
            {menu === "ambience" && <Sounds ambience={ambience} />}
            {menu === "journal" && <Journal {...{ library, diary, open }} />}
            {typeof menu === "number" && (
              <WordCard entry={{ ...place, index: menu }} {...{ library, diary }} />
            )}
            {menu === "settings" && (
              <>
                <span className="eyebrow">Santuário</span>
                <h2 id="panel-title">Ajustes de leitura</h2>
                <label>
                  Tamanho do texto
                  <input
                    type="range"
                    min={0.8}
                    max={1.3}
                    step={0.05}
                    value={size}
                    onChange={(e) => setSize(+e.target.value)}
                  />
                </label>
                <button
                  className="setting"
                  aria-pressed={translated}
                  onClick={() => setTranslated(!translated)}
                >
                  <Languages size={18} /> Tradução em português · {translated ? "Sim" : "Não"}
                </button>
                <small>
                  Narração sintética em inglês americano. A tradução de apoio em português é a mesma nas
                  duas edições.
                </small>
              </>
            )}
            {menu === "account" && trial && (
              <>
                <span className="eyebrow">BibleLingo</span>
                <h2 id="panel-title">Modo de teste</h2>
                <p>O diário e a prática deste teste ficam só nesta aba. Seu progresso principal continua intacto.</p>
                <Link to="/jogar" replace className="primary">Sair do teste</Link>
              </>
            )}
            {menu === "account" && !trial && (
              <>
                <span className="eyebrow">BibleLingo</span>
                <h2 id="panel-title">{user ? "Minha conta" : "Leitura livre"}</h2>
                {user ? (
                  <>
                    <p>{user.email}</p>
                    <Link to="/" className="primary">
                      Meu progresso
                    </Link>
                    <Link to="/review">Praticar vocabulário</Link>
                    <button onClick={logout}>Sair da conta</button>
                  </>
                ) : (
                  <>
                    <p>
                      O diário de visitante fica neste navegador. Entre para adicionar novas palavras da
                      WEB ao vocabulário da sua conta.
                    </p>
                    <Link to="/auth" className="primary">
                      Entrar ou criar conta
                    </Link>
                  </>
                )}
              </>
            )}
          </Panel>
        )}
      </div>
    </MotionConfig>
  );
}

export default function Sanctuary() {
  const { ready, user } = useAuth();
  const [library, setLibrary] = useState<Library>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    loadLibrary()
      .then((data) => {
        if (active) setLibrary(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);
  if (error)
    return (
      <div className="app-shell">
        <p role="alert">Não foi possível abrir as passagens.</p>
        <button onClick={() => location.reload()}>Tentar de novo</button>
      </div>
    );
  if (!ready || !library) return <p className="app-shell">Carregando a leitura…</p>;
  return <Reader key={user?.id ?? "guest"} library={library} />;
}
