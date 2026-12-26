import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import PassageLink from "./PassageLink";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FlaskConical,
  LogOut,
  LockKeyhole,
  Play,
  Settings,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import TrialStart from "./TrialStart";
import { readLocal, useTrial, writeLocal } from "../trial";
import { useAuth } from "../auth";
import { missions } from "./missions";
import {
  count,
  guardianCount,
  guardianTier,
  dateKey,
  merge,
  passage,
  practiceWorld,
  readSave,
  region,
  reward,
  story,
  streak,
  total,
  useSave,
  worlds,
  xp,
} from "./progress";
import { chime } from "./sound";
import GuardianGame from "./GuardianGame";
import { forms, guardianArt, lumiArt } from "./guardians";
import SkyGame from "./SkyGame";
import { isDue, remember } from "./sky";
import RiverGame from "./RiverGame";
import { riverXP } from "./river";
import Quest from "./Quest";
import Race from "./Race";
import "./journey.css";

type Page =
  | "map"
  | "album"
  | "worlds"
  | "race"
  | "chest"
  | "guardians"
  | "river"
  | "trial"
  | "settings"
  | "sky"
  | "stats"
  | "quest"
  | "locked"
  | "card";
function entryPage(mode: string | null): Page {
  if (mode === "corrida") return "race";
  if (mode === "estrelas") return "sky";
  if (mode === "guardioes") return "guardians";
  if (mode === "rio") return "river";
  return "map";
}
const maxStars = missions.length * 3;
const sixDays = missions.findIndex((m) => m.book === "genesis" && m.chapter === 1 && m.verse === 31);
const asset = (name: string) => "/game/" + name + ".webp";
const mainPath = {
  stops: [
    [48, 79],
    [30.5, 65],
    [44, 55],
    [61, 45],
    [41.5, 31],
    [57.5, 21],
  ],
  curves: [
    "M48 79 C38 74 31 74 30.5 65",
    "M30.5 65 Q30 59 44 55",
    "M44 55 Q61 51 61 45",
    "M61 45 C61 38 41.5 37 41.5 31",
    "M41.5 31 C41.5 26 59 26 57.5 21",
  ],
};
const islandPath = {
  stops: [
    [50, 79],
    [31, 56],
    [55, 36],
    [50, 20],
  ],
  curves: [
    "M50 79 C53 68 42 63 31 56",
    "M31 56 C14 45 34 41 46 39 Q52 38 55 36",
    "M55 36 C67 31 40 30 50 27 L50 20",
  ],
};
const savannaPath = {
  stops: [
    [50, 74],
    [50, 26],
  ],
  curves: ["M50 74 C71 59 18 65 18 51 C18 37.5 61.5 42 61.5 32 C61.5 29 55 27 50 26"],
};
const shortPath = {
  stops: [
    [46, 74],
    [58, 45],
    [50, 26],
  ],
  curves: [
    "M46 74 C40 67 14 66 23 56 C31 47 55 48 58 45",
    "M58 45 C61 43 64 42 64 40 C64 36 42 33 42 30 C42 28 47 27 50 26",
  ],
};
const illustratedPaths: Partial<Record<string, typeof mainPath>> = {
  arquipelago: islandPath,
  savana: savannaPath,
  vigilia: {
    stops: [
      [44, 74],
      [70, 56],
      [33.5, 43],
      [50, 27.5],
    ],
    curves: [
      "M44 74 C37 64 70 63 70 56",
      "M70 56 C70 48 33.5 49 33.5 43",
      "M33.5 43 C33.5 37 59.5 36 59.5 32.5 C59.5 30 50 29 50 27.5",
    ],
  },
  refugio: {
    stops: [
      [50, 74],
      [28, 60],
      [63, 44.5],
      [52, 28.5],
    ],
    curves: [
      "M50 74 C46 67 28 67 28 60",
      "M28 60 C28 47 63 52 63 44.5",
      "M63 44.5 C63 38.5 39 38 39 34.5 C39 30.5 52 30.5 52 28.5",
    ],
  },
  ventos: {
    stops: [
      [50, 74],
      [41, 53],
      [50, 30],
    ],
    curves: ["M50 74 C64 63 41 59 41 53", "M41 53 C41 47 54 45 54 41 C54 37 39 36 50 30"],
  },
  ribeiros: {
    stops: [
      [52, 74],
      [42, 53],
      [49, 31.5],
    ],
    curves: ["M52 74 C61 63 42 59 42 53", "M42 53 C42 47 55 46 55 41 C55 37 40 36 49 31.5"],
  },
  neblina: {
    stops: [
      [48, 74],
      [34.5, 61],
      [59, 48],
      [50, 29],
    ],
    curves: [
      "M48 74 C45 69 33 68 34.5 61",
      "M34.5 61 C36 54 59 53 59 48",
      "M59 48 C59 44 39 42 40 40 C40 38 53 37 49 35 Q46 34 50 29",
    ],
  },
  descanso: {
    stops: [
      [46, 74],
      [56, 61],
      [53, 29],
    ],
    curves: [
      "M46 74 C46 68 50 64 56 61",
      "M56 61 C66 57 82 54 82 48 C82 39 45 40 45 36 C45 34 57 33 51 31.5 Q49 31 53 29",
    ],
  },
  colheita: {
    stops: [
      [49, 74],
      [58, 45],
      [50.5, 29],
    ],
    curves: [
      "M49 74 C48 66 27 65 27 57 C27 50 52 47 58 45",
      "M58 45 C65 41 57 39 52 37 C46 35 51 32 50.5 29",
    ],
  },
  reflexos: {
    stops: shortPath.stops,
    curves: ["M46 74 C44 68 25 65 27 57 C28 49 51 50 58 45", "M58 45 C61 39 48 36 48 32 C48 29 50 29 50 26"],
  },
};
// Spread even short chapters across the illustrated path, from the shore to the summit.
function mapStops(size: number, distance: number) {
  return Array.from({ length: size }, (_, i) => Math.round((i * distance) / Math.max(1, size - 1)));
}
const variants = [
  { name: "Lumi", cost: 0, filter: "none" },
  { name: "Lumi do pôr do sol", cost: 3, filter: "sepia(.38) saturate(1.6) hue-rotate(-16deg)" },
  { name: "Lumi das estrelas", cost: 12, filter: "drop-shadow(0 0 7px #cbd1ff) hue-rotate(35deg)" },
  { name: "Lumi de ouro", cost: 32, filter: "drop-shadow(0 0 10px #ffe167) sepia(.8) saturate(2)" },
  {
    name: "Lumi do Jardim",
    cost: practiceWorld("jardim")!.first * 3 + 1,
    filter: "hue-rotate(30deg) drop-shadow(0 0 5px #caff71) drop-shadow(0 0 11px #29e08b)",
  },
  {
    name: "Lumi dos Astros",
    cost: practiceWorld("luminares")!.first * 3 + 1,
    filter: "hue-rotate(225deg) saturate(1.45) drop-shadow(0 0 4px #abffff) drop-shadow(0 0 11px #8978ff)",
  },
  {
    name: "Lumi da Aurora",
    cost: practiceWorld("aurora")!.first * 3 + 1,
    filter: "hue-rotate(-45deg) saturate(1.4) drop-shadow(0 0 5px #fff992) drop-shadow(0 0 12px #ff708b)",
  },
  {
    name: "Lumi das Marés",
    cost: practiceWorld("arquipelago")!.first * 3 + 1,
    filter: "hue-rotate(165deg) saturate(1.65) drop-shadow(0 0 5px #85fff3) drop-shadow(0 0 12px #1689fa)",
  },
  {
    name: "Lumi da Savana",
    cost: practiceWorld("savana")!.first * 3 + 1,
    filter:
      "sepia(.28) saturate(1.65) hue-rotate(12deg) drop-shadow(0 0 5px #ffd361) drop-shadow(0 0 12px #68ef72)",
  },
  {
    name: "Lumi de Cristal",
    cost: practiceWorld("reflexos")!.first * 3 + 1,
    filter:
      "hue-rotate(205deg) saturate(1.6) brightness(1.12) drop-shadow(0 0 5px #fffdbd) drop-shadow(0 0 13px #acf9ff)",
  },
  {
    name: "Lumi da Colheita",
    cost: practiceWorld("colheita")!.first * 3 + 1,
    filter:
      "sepia(.5) saturate(2.3) hue-rotate(-26deg) drop-shadow(0 0 5px #fff5a0) drop-shadow(0 0 12px #ff8235)",
  },
  {
    name: "Lumi do Descanso",
    cost: practiceWorld("descanso")!.first * 3 + 1,
    filter:
      "hue-rotate(146deg) saturate(1.55) brightness(1.18) drop-shadow(0 0 6px #bcfffc) drop-shadow(0 0 15px #72d4ff)",
  },
  {
    name: "Lumi da Neblina",
    cost: practiceWorld("neblina")!.first * 3 + 1,
    filter:
      "hue-rotate(104deg) saturate(1.4) brightness(1.25) drop-shadow(0 0 5px #efffff) drop-shadow(0 0 15px #41ffc8)",
  },
  {
    name: "Lumi dos Riachos",
    cost: practiceWorld("ribeiros")!.first * 3 + 1,
    filter:
      "hue-rotate(68deg) saturate(1.75) brightness(1.14) drop-shadow(0 0 6px #efff8c) drop-shadow(0 0 14px #29ea8c)",
  },
  {
    name: "Lumi dos Ventos",
    cost: practiceWorld("ventos")!.first * 3 + 1,
    filter:
      "sepia(.6) hue-rotate(-31deg) saturate(1.55) brightness(1.19) drop-shadow(0 0 6px #fffbb4) drop-shadow(0 0 16px #ffae67)",
  },
  {
    name: "Lumi do Refúgio",
    cost: practiceWorld("refugio")!.first * 3 + 1,
    filter:
      "hue-rotate(184deg) saturate(1.5) drop-shadow(0 0 5px #defaff) drop-shadow(0 0 13px #6dc4ff)",
  },
  {
    name: "Lumi da Vigília",
    cost: practiceWorld("vigilia")!.first * 3 + 1,
    filter:
      "hue-rotate(237deg) saturate(1.45) brightness(1.1) drop-shadow(0 0 6px #ffe3fa) drop-shadow(0 0 15px #ef98ff)",
  },
];
function sheet(title: string, content: ReactNode, onClose: () => void) {
  return (
    <Window title={title} onClose={onClose}>
      {content}
    </Window>
  );
}
function Window({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="j-window"
      aria-label={title}
      ref={box}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === box.current) onClose();
      }}
    >
      <div className="j-pane">
        <header>
          <h2>{title}</h2>
          <button className="j-close" aria-label="Fechar" onClick={onClose}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
function pref(key: string, trial?: string) {
  try {
    return readLocal("biblelingo.game." + key, trial);
  } catch {
    return null;
  }
}
function store(key: string, value: string, trial?: string) {
  try {
    writeLocal("biblelingo.game." + key, value, trial);
  } catch {
    /* In-memory state still works. */
  }
}
export default function Journey() {
  const { user, ready } = useAuth();
  return ready ? <Game key={user?.id || "guest"} /> : <p className="app-shell">Carregando sua jornada…</p>;
}
function Game() {
  const { user, token } = useAuth();
  const trial = useTrial();
  const navigate = useNavigate();
  const { save, update, sync, retry, loading, canLeave } = useSave(token, user?.id);
  const [sound, setSound] = useState(() => (pref("audio", trial) ?? pref("audio")) !== "off");
  const [query, setQuery] = useSearchParams();
  function changeMode(modo?: string) {
    setQuery({ ...(trial ? { teste: "1" } : {}), ...(modo ? { modo } : {}) }, { replace: true });
  }
  function leaveTrial() {
    navigate("/jogar", { replace: true });
  }
  const mode = query.get("modo");
  const finale = mode === "seisdias";
  const shortcut = practiceWorld(finale ? "colheita" : mode);
  const [page, setPage] = useState<Page>(() => (shortcut ? "quest" : entryPage(mode)));
  const [selected, select] = useState<number | null>(() => (finale ? sixDays : (shortcut?.first ?? null)));
  const [inspect, look] = useState(0);
  const [skin, setSkin] = useState(() => Number(pref("lumi", trial)) || 0);

  const tier = guardianTier(save);
  const [chosenForm, setForm] = useState(() => pref("form", trial));
  const form =
    chosenForm !== null &&
    Number.isInteger(Number(chosenForm)) &&
    Number(chosenForm) >= 0 &&
    Number(chosenForm) <= tier
      ? Number(chosenForm)
      : tier;
  function wear(n: number) {
    const key = String(n);
    store("form", key, trial);
    setForm(key);
  }
  const [guest] = useState(() => (user && !trial ? readSave() : null));
  const done = count(save);
  const next = Math.min(done, missions.length - 1);
  const current = selected ?? next;
  const world = region(current);
  const w = worlds[world];
  const { stops, curves } =
    illustratedPaths[w.image] ?? (w.size <= shortPath.stops.length ? shortPath : mainPath);
  const positions = mapStops(w.size, curves.length);
  const litUntil = positions[done - w.first] ?? (done > w.first ? curves.length : 0);
  const stars = total(save);
  const outfit = variants[skin] && variants[skin].cost <= stars ? skin : 0;
  const bg = asset(w.image);
  const started = save.days.includes(dateKey());
  const open = (name: Page) => {
    if (sound) chime("tap");
    if (name === "race") changeMode("corrida");
    if (name === "sky") changeMode("estrelas");
    if (name === "guardians") changeMode("guardioes");
    if (name === "river") changeMode("rio");
    if (name === "album" && shortcut) changeMode();
    setPage(name);
  };
  const close = () => {
    if (query.has("modo")) changeMode();
    setPage("map");
  };
  const leaveQuest = () => {
    select(null);
    close();
  };
  const start = (i: number) => {
    if (i > done) {
      look(i);
      open("locked");
      return;
    }
    if (shortcut && worlds[region(i)] !== shortcut) changeMode();
    select(i);
    open("quest");
  };
  const toggle = () => {
    store("audio", sound ? "off" : "on", trial);
    if (!sound) chime("link");
    setSound(!sound);
  };
  const here = missions[current];
  const allPairs = missions.slice(0, Math.max(3, done)).flatMap((m) => m.pairs);
  const atEnd = w.first + w.size - 1;
  const training = current > done;
  const exhibit = missions[inspect];
  const destination = worlds[region(inspect)];
  const avatar = variants[outfit].filter;
  const nextReward = variants.find((v) => v.cost > stars);
  const unequipped = variants.some((v, i) => i > outfit && stars >= v.cost);
  function missed(word: string) {
    const at = Date.now();
    update((old) => remember(old, word, false, at));
  }
  const due = Object.values(save.sky?.words ?? {}).filter((w) => isDue(w, Date.now())).length;
  const trialOption = trial ? (
    <button className="j-row j-trial-option" onClick={leaveTrial}>
      <LogOut /> Sair do teste <ChevronRight />
    </button>
  ) : (
    <button className="j-row j-trial-option" aria-label="Jogar desde o início" onClick={() => open("trial")}>
      <FlaskConical />
      <span>
        <small>Modo de teste</small>Jogar desde o início
      </span>
      <ChevronRight />
    </button>
  );
  const mapView = !["race", "quest", "sky", "guardians", "river"].includes(page);
  return (
    <div
      className="bl-game"
      style={{ "--lumi-effect": avatar, "--biome": "url(" + bg + ")" } as CSSProperties}
    >
      {mapView && (
        <>
          <header className="j-hud">
            {trial ? (
              <button className="j-trial-exit" onClick={leaveTrial}>
                <LogOut size={18} /> Sair do teste
              </button>
            ) : (
              <button
                className="j-logo"
                aria-label="BibleLingo, voltar à fase atual"
                onClick={() => select(null)}
              >
                <img src={asset("book")} alt="" />
                <span>
                  Bible<b>Lingo</b>
                </span>
              </button>
            )}
            <nav aria-label="Jogo">
              <button aria-current="page" onClick={() => open("worlds")}>
                <img src={asset("map")} alt="" />
                Jornada
              </button>
              <button onClick={() => open("race")}>
                <img src={asset("trophy")} alt="" />
                Corrida
              </button>
              <button className="j-sky" aria-label="Céu de Lumi" onClick={() => open("sky")}>
                <img src={asset("star")} alt="" />
                Céu
                {due > 0 ? <b>{due}</b> : save.sky?.charts[dateKey()] === undefined ? <i /> : null}
              </button>
              <button onClick={() => open("album")}>
                <img src={asset("chest")} alt="" />
                Coleção
              </button>
              <PassageLink level={current}>
                <img src={asset("book")} alt="" />
                Santuário
              </PassageLink>
            </nav>
            <div className="j-utils">
              <button
                className="j-meter"
                aria-label={"Sequência de " + streak(save.days) + " dias"}
                onClick={() => open("stats")}
              >
                <img src={asset("fire")} alt="" />
                {streak(save.days)}
              </button>
              <button className="j-meter" aria-label={xp(save) + " XP de jogo"} onClick={() => open("stats")}>
                <Zap size={24} fill="currentColor" />
                {xp(save)} XP
              </button>
              <button className="j-cog" aria-label="Opções do jogo" onClick={() => open("settings")}>
                <Settings />
              </button>
            </div>
          </header>
          <main className="j-map" data-world={w.image} aria-label={"Mundo " + (world + 1) + " · " + w.name}>
            <div className="j-scenery" key={world}>
              <div className="j-art" />
              <svg aria-hidden="true" className="j-path" preserveAspectRatio="none" viewBox="0 0 100 100">
                {curves.map((d, i) => (
                  <path key={d} d={d} className={i < litUntil ? "lit" : ""} />
                ))}
              </svg>
              {Array.from({ length: 24 }, (_, n) => (
                <i
                  key={n}
                  aria-hidden="true"
                  className="j-mote"
                  style={{
                    left: ((n * 37) % 99) + "%",
                    top: 15 + ((n * 29) % 78) + "%",
                    animationDelay: -(n % 12) * 0.43 + "s",
                  }}
                />
              ))}
              {missions.slice(w.first, w.first + w.size).map((m, idx) => {
                const i = idx + w.first;
                const [x, y] = stops[positions[idx]];
                const active = i === current;
                const locked = i > done;
                return (
                  <button
                    className={"j-node " + (active ? "selected" : locked ? "locked" : "passed")}
                    style={{ left: x + "%", top: y + "%" }}
                    key={i}
                    onClick={() => start(i)}
                    aria-label={
                      "Fase " +
                      (i + 1) +
                      ", " +
                      m.title +
                      (locked
                        ? ", bloqueada"
                        : save.stars[i]
                          ? ", " + save.stars[i] + " estrelas"
                          : ", jogar")
                    }
                  >
                    {active && (
                      <img
                        src={lumiArt(form)}
                        alt=""
                        className={
                          "j-lamb" +
                          (x < 35 || (idx === 4 && w.size === 6) ? " reverse" : "") +
                          (i === atEnd ? " summit" : "")
                        }
                      />
                    )}
                    <span className="j-platform">
                      {active ? <Play fill="currentColor" /> : locked ? <LockKeyhole /> : <Check />}
                    </span>
                    {!active && <b className="j-num">{i + 1}</b>}
                    {save.stars[i] > 0 && (
                      <span className="j-stars">
                        {[1, 2, 3].map((n) => (
                          <img
                            key={n}
                            src={asset("star")}
                            className={save.stars[i] < n ? "off" : ""}
                            alt=""
                          />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <button className="j-world" aria-label="Escolher mundo" onClick={() => open("worlds")}>
              <div>
                <small>
                  Mundo {world + 1} · {w.chapter}
                </small>
                <h1>{w.name}</h1>
                <div className="j-pips">
                  {save.stars.slice(w.first, atEnd + 1).map((v, i) => (
                    <span key={i} className={v ? "full" : ""} />
                  ))}
                </div>
              </div>
              <ChevronDown />
            </button>
            <button
              className="j-bonus"
              onClick={() => open("chest")}
              aria-label={"Tesouros de Lumi, " + stars + " estrelas"}
            >
              <img src={asset("chest")} alt="" className={unequipped ? "shake" : ""} />
              <b>
                <img src={asset("star")} alt="" />
                {stars} / {nextReward?.cost ?? maxStars}
              </b>
            </button>
            <button className="j-portal" aria-label="Jogar Guardiões" onClick={() => open("guardians")}>
              <span>
                <img alt="" src={guardianArt(Math.min(tier, 2))} />
              </span>
              <b>Guardiões</b>
            </button>
            <button className="j-portal j-river" aria-label="Jogar Rio de Luz" onClick={() => open("river")}>
              <span>
                <img alt="" src="/game/river/boat.webp" />
              </span>
              <b>Rio de Luz</b>
            </button>
            <div className="j-start">
              <img src={story(current)} alt="" />
              <div>
                <small>
                  Fase {current + 1} · {passage(current)}
                </small>
                <h2>{here.title}</h2>
              </div>
              <button className="j-gold" onClick={() => start(current)}>
                <Play fill="currentColor" />
                {save.stars[current] ? "Rejogar" : "Jogar"}
              </button>
            </div>
          </main>
        </>
      )}
      {page === "guardians" &&
        (loading ? (
          <div className="j-loading" role="status">
            Preparando a aventura…
          </div>
        ) : (
          <GuardianGame
            save={save}
            update={update}
            sound={sound}
            toggle={toggle}
            form={form}
            wear={wear}
            exit={close}
          />
        ))}
      {page === "river" &&
        (loading ? (
          <div className="j-loading" role="status">
            Preparando a travessia…
          </div>
        ) : (
          <RiverGame
            save={save}
            update={update}
            sound={sound}
            toggle={toggle}
            exit={close}
            onSky={() => open("sky")}
          />
        ))}
      {page === "sky" &&
        (loading ? (
          <div className="j-loading" role="status">
            Buscando sua constelação…
          </div>
        ) : (
          <SkyGame save={save} id={user?.id} update={update} sound={sound} toggle={toggle} exit={close} />
        ))}
      {page === "race" && (
        <div className="j-arcade">
          <Race
            outfit={form ? lumiArt(form) : undefined}
            onMiss={missed}
            onSky={() => open("sky")}
            best={save.best}
            onExit={close}
            sound={sound}
            pairs={allPairs}
            onFinish={(score) => update((old) => reward(old, -1, 0, score))}
          />
        </div>
      )}
      {page === "quest" &&
        (loading ? (
          <div className="j-loading" role="status">
            Preparando a fase…
          </div>
        ) : (
          <Quest
            outfit={form ? lumiArt(form) : undefined}
            key={current}
            level={current}
            training={training}
            trainingEnd={training && current === atEnd}
            onMiss={missed}
            sound={sound}
            toggle={toggle}
            save={save}
            onAward={(value) => {
              if (!training) update((old) => reward(old, current, value));
            }}
            onRace={() => {
              select(null);
              open("race");
            }}
            onNext={() => {
              if (training) {
                if (current === atEnd) leaveQuest();
                else select(current + 1);
              } else if (current + 1 < missions.length) start(current + 1);
              else open("album");
            }}
            onExit={leaveQuest}
          />
        ))}
      {page === "worlds" &&
        sheet(
          "Sua jornada",
          <div className="j-areas">
            {trialOption}
            <button onClick={() => open("river")}>
              <img alt="" src="/game/river/route-0.webp" />
              <div>
                <small>3 trechos</small>
                <strong>Rio de Luz</strong>
                {save.river?.reduce((sum, r) => sum + r.pearls, 0) ?? 0} / 54 pérolas
              </div>
              <ChevronRight />
            </button>
            <button onClick={() => open("guardians")}>
              <img alt="" src="/game/realm-0.webp" />
              <div>
                <small>3 regiões</small>
                <strong>Guardiões</strong>
                {guardianCount(save)} / 9 etapas
              </div>
              <ChevronRight />
            </button>
            <button
              onClick={() => {
                changeMode("seisdias");
                select(sixDays);
                open("quest");
              }}
            >
              <img alt="" src={story(sixDays)} />
              <div>
                <small>Memória · Gênesis 1</small>
                <strong>Os seis dias</strong>
                {done < sixDays ? "Treino sem XP ou estrelas" : "Jogar a fase " + (sixDays + 1)}
              </div>
              <ChevronRight />
            </button>
            {worlds.map((area, n) => (
              <button
                key={n}
                onClick={() => {
                  if (done < area.first) {
                    look(area.first);
                    open("locked");
                    return;
                  }
                  select(Math.min(done, area.first + area.size - 1));
                  close();
                }}
              >
                <img alt="" src={asset(area.image)} />
                <div>
                  <small>
                    Mundo {n + 1} · {area.chapter}
                  </small>
                  <strong>{area.name}</strong>
                  {area.first > done
                    ? "Conclua a fase " + area.first
                    : save.stars.slice(area.first, area.first + area.size).filter(Boolean).length +
                      " / " +
                      area.size +
                      " fases"}
                </div>
                {done < area.first ? <LockKeyhole /> : <ChevronRight />}
              </button>
            ))}
          </div>,
          close,
        )}
      {page === "locked" &&
        sheet(
          "Caminho fechado",
          <>
            <img className="j-thinking" alt="" src={asset("pensar")} />
            <h3>
              Fase {inspect + 1} · {exhibit.title}
            </h3>
            <p>Complete a fase {inspect} para liberar esta parte do caminho.</p>
            <button className="j-gold" onClick={() => start(next)}>
              Jogar fase {next + 1}
            </button>
            {destination.practice && inspect === destination.first && done < destination.first && (
              <>
                <p>No treino, o mapa fica como está e você não ganha estrelas nem XP.</p>
                <button
                  className="j-row"
                  onClick={() => {
                    changeMode(destination.image);
                    select(destination.first);
                    open("quest");
                  }}
                >
                  <img src={story(destination.first)} className="j-preview" alt="" />
                  {destination.practice}
                  <ChevronRight />
                </button>
              </>
            )}
          </>,
          close,
        )}
      {page === "trial" &&
        !trial &&
        sheet("Modo de teste", <TrialStart id={user?.id} canLeave={canLeave} />, close)}
      {page === "settings" &&
        sheet(
          "Opções do jogo",
          <>
            {trialOption}
            <button className="j-row" onClick={toggle}>
              {sound ? <Volume2 /> : <VolumeX />} Som do jogo <b>{sound ? "Ligado" : "Desligado"}</b>
            </button>
            <button className="j-row" onClick={() => open("stats")}>
              <CircleHelp /> Como jogar e pontuar <ChevronRight />
            </button>
            <p>
              {!trial && user && (
                <>
                  {user.email}
                  <br />
                </>
              )}
              {sync}
            </p>
            {token && !trial && (
              <button className="j-text" onClick={retry}>
                Sincronizar agora
              </button>
            )}
            {guest && JSON.stringify(merge(save, guest)) !== JSON.stringify(save) && (
              <button className="j-row" onClick={() => update((old) => merge(old, guest))}>
                Trazer conquistas de visitante deste aparelho
              </button>
            )}
            {!trial && (
              <Link className="j-gold" to={user ? "/" : "/auth?de=jogo"}>
                {user ? "Minha conta" : "Entrar ou criar conta"}
              </Link>
            )}
          </>,
          close,
        )}
      {page === "stats" &&
        sheet(
          "Seu progresso",
          <>
            <div className="j-numbers">
              {[
                [stars, "Estrelas"],
                [xp(save), "XP de jogo"],
                [streak(save.days), "Dias seguidos"],
              ].map(([v, t]) => (
                <div key={t}>
                  <strong>{v}</strong>
                  {t}
                </div>
              ))}
            </div>
            <h3>{started ? "Meta de hoje cumprida!" : "Meta de hoje"}</h3>
            <p>
              Mantenha sua sequência completando uma fase, uma corrida cronometrada, a constelação do dia, uma
              etapa dos Guardiões ou uma partida no Rio de Luz.
            </p>
            <p>
              Ganhe 20 XP por fase e 10 por estrela. Uma fase completa vale uma estrela. Até dois erros rendem
              duas e uma rodada perfeita rende três. Seu melhor resultado fica salvo.
            </p>
            <p>Nos Guardiões, cada etapa vale 20 XP, ou 60 XP se for um chefe, mais 10 por estrela.</p>
            <button className="j-row" onClick={() => open("guardians")}>
              Guardiões <b>{guardianCount(save)} / 9 etapas</b>
            </button>
            <p>
              No Rio de Luz, cada acerto vale 10 XP e cada trio de pérolas vale 5 XP. Contam os recordes de
              acertos e de pérolas de cada trecho.
            </p>
            <button className="j-row" onClick={() => open("river")}>
              Rio de Luz <b>{riverXP(save.river)} / 270 XP</b>
            </button>
            <p>Recorde na corrida · {save.best} pontos</p>
            <button className="j-row" onClick={() => open("sky")}>
              Céu de Lumi <b>{due ? due + " para revisar" : "Desafio do dia"}</b>
            </button>
            <button className="j-gold" onClick={() => start(next)}>
              Jogar fase {next + 1}
            </button>
          </>,
          close,
        )}
      {page === "chest" &&
        sheet(
          "Tesouros de Lumi",
          <>
            <button className="j-row" onClick={() => open("guardians")}>
              {forms[form]} · Nv. {tier + 1}
              <b>Guardiões</b>
              <ChevronRight />
            </button>
            <p>
              {stars} de {maxStars} estrelas · Conquiste estrelas nas fases para mudar a aparência de Lumi.
            </p>
            <div className="j-skins">
              {variants.map((v, i) => (
                <button
                  key={i}
                  aria-pressed={outfit === i}
                  disabled={stars < v.cost}
                  onClick={() => {
                    setSkin(i);
                    store("lumi", String(i), trial);
                    if (sound) chime("win");
                  }}
                >
                  <img src={lumiArt(form)} alt="" style={{ filter: v.filter }} />
                  {v.name}
                  <b>
                    {stars < v.cost ? (
                      <>
                        <LockKeyhole size={13} />
                        {v.cost} estrelas
                      </>
                    ) : outfit === i ? (
                      "Em uso"
                    ) : (
                      "Usar"
                    )}
                  </b>
                </button>
              ))}
            </div>
          </>,
          close,
        )}
      {page === "album" &&
        sheet(
          "Coleção de passagens",
          <>
            <p>
              {done} de {missions.length} cartas ·{" "}
              {done < missions.length
                ? "Conclua cada fase para revelar sua cena."
                : "Você completou todos os mundos!"}
            </p>
            <div className="j-album">
              {missions.map((m, i) => (
                <button
                  key={i}
                  disabled={!save.stars[i]}
                  aria-label={"Carta " + (i + 1) + ", " + m.title}
                  onClick={() => {
                    look(i);
                    open("card");
                  }}
                >
                  {save.stars[i] ? <img src={story(i)} alt="" /> : <LockKeyhole size={20} />}
                  <b>{i + 1}</b>
                </button>
              ))}
            </div>
            {done === 0 && (
              <button className="j-gold" onClick={() => start(0)}>
                Ganhar a primeira carta
              </button>
            )}
          </>,
          close,
        )}
      {page === "card" &&
        sheet(
          exhibit.title,
          <>
            <img className="j-collect" src={story(inspect)} alt={exhibit.title} />
            <h3 lang="en">{exhibit.phrase}</h3>
            <p>{exhibit.translation}</p>
            <PassageLink level={inspect} className="j-gold">
              Ouvir {passage(inspect)}
            </PassageLink>
            <button className="j-text" onClick={() => start(inspect)}>
              Jogar de novo
            </button>
          </>,
          () => open("album"),
        )}
    </div>
  );
}
