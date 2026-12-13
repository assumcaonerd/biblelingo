import { useMemo } from "react";
import { AudioLines, ChevronUp, Pause, Play, Repeat1, Waves } from "lucide-react";
import type { useNarration } from "./useNarration";
import type { useAmbience } from "./useAmbience";

const format = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function Wave({ peaks, fraction }: { peaks: number[]; fraction: number }) {
  return (
    <span className="sound-wave flex items-center justify-between" aria-hidden="true">
      {peaks.map((p, i) => (
        <i key={i} style={{ height: 8 + 92 * p + "%" }} data-played={i < fraction * peaks.length} />
      ))}
    </span>
  );
}

type Props = {
  narration: ReturnType<typeof useNarration>;
  ambience: ReturnType<typeof useAmbience>;
  configure: () => void;
};

export function Player({ narration: n, ambience, configure }: Props) {
  const audible = ambience.name !== "Silêncio";
  const peaks = useMemo(() => {
    const bars = 112;
    return n.tracks.flatMap((t) => {
      const count = Math.round((t.duration / n.total) * bars);
      return Array.from({ length: count }, (_, i) => t.peaks[Math.floor((i * t.peaks.length) / count)]);
    });
  }, [n.tracks, n.total]);
  const speeds = [1, 1.25, 1.5, 0.5, 0.75];

  return (
    <footer className="sound-dock">
      <audio {...n.audioProps} preload="auto" />
      {n.error && <p role="alert">Não foi possível tocar a narração. Tente novamente.</p>}
      <div className="player flex items-center">
        <button className="play" onClick={n.toggle} aria-label={n.playing ? "Pausar" : "Ouvir narração"}>
          {n.playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <div className="timeline flex items-center">
          <span>{format(n.elapsed)}</span>
          <div className="scrubber relative">
            <Wave peaks={peaks} fraction={n.elapsed / n.total} />
            <input
              aria-label="Posição no capítulo"
              type="range"
              min={0}
              max={n.total}
              step={0.05}
              value={n.elapsed}
              aria-valuetext={format(n.elapsed)}
              onChange={(e) => n.seek(+e.target.value)}
            />
          </div>
          <span>{format(n.total)}</span>
        </div>
        <button
          className="speed"
          title="Velocidade da narração"
          aria-label={`Velocidade da narração, ${n.rate} vezes`}
          onClick={() => n.changeRate(speeds[(speeds.indexOf(n.rate) + 1) % speeds.length])}
        >
          {String(n.rate).replace(".", ",")}×
        </button>
        <button
          title="Repetir versículo"
          aria-label="Repetir versículo"
          aria-pressed={n.repeat}
          onClick={n.toggleRepeat}
        >
          <Repeat1 size={21} />
        </button>
        <span className="rule" />
        <button
          className="atmosphere"
          aria-label="Sons de ambiente"
          aria-pressed={audible}
          onClick={configure}
        >
          {audible ? <AudioLines size={21} /> : <Waves size={21} />}
          <span>{audible ? ambience.name : "Ambiente"}</span>
          <ChevronUp size={15} />
        </button>
      </div>
    </footer>
  );
}
