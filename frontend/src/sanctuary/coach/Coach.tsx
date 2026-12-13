import { useEffect, useRef, useState } from "react";
import { AudioLines, Mic, Play, Square, Volume2 } from "lucide-react";
import { plain, type Place, type Track } from "../library";
import { trackUrl } from "../useNarration";
import { features } from "./signal";
import { assess, type Assessment } from "./evaluate";
import { shadowHint } from "./shadow";
import "./coach.css";

type Voice = "original" | "mine" | "phrase";

type Props = {
  place: Place;
  text: string;
  track: Track;
  onAssessed: (score: number) => void;
};

function curve(tones: (number | null)[]) {
  return tones
    .map((v, i) => {
      if (v === null) return "";
      const cmd = i && tones[i - 1] !== null ? "L" : "M";
      return cmd + ((i * 400) / tones.length).toFixed(1) + " " + (32 - v * 3).toFixed(1);
    })
    .join(" ");
}

function frames(buffer: AudioBuffer) {
  return features(buffer.getChannelData(0), buffer.sampleRate);
}

function stopMic(recorder?: MediaRecorder) {
  if (!recorder) return;
  if (recorder.state !== "inactive") recorder.stop();
  recorder.stream.getTracks().forEach((t) => t.stop());
}

export function Coach({ place, text, track, onAssessed }: Props) {
  const context = useRef<AudioContext>();
  const capture = useRef<MediaRecorder>();
  const player = useRef<AudioBufferSourceNode>();
  const narrator = useRef<AudioBuffer>();
  const recording = useRef<AudioBuffer>();
  const timeout = useRef<number>();
  const closed = useRef(false);
  const [status, setStatus] = useState<"idle" | "request" | "record" | "analyze">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Assessment>();
  const [voice, setVoice] = useState<Voice>();
  const [selected, setSelected] = useState<number>();
  const [slow, setSlow] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [melody, setMelody] = useState<(number | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const tokens = text.trim().split(/\s+/);
  const hint = shadowHint(place, tokens);
  const limit = Math.ceil(track.duration * 2 + 3);
  const busy = status !== "idle" || loading;

  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
      window.clearTimeout(timeout.current);
      stopMic(capture.current);
      player.current?.stop();
      void context.current?.close();
    };
  }, []);

  useEffect(() => {
    if (status !== "record") return;
    const timer = window.setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  async function prepare() {
    const ctx = (context.current ??= new AudioContext());
    await ctx.resume();
    if (!narrator.current) {
      const response = await fetch(trackUrl(place));
      if (!response.ok) throw new Error("audio");
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      narrator.current = buffer;
      if (!closed.current) setMelody(frames(buffer).map((f) => f.tone));
    }
    return ctx;
  }

  function stopPlayer() {
    player.current?.stop();
    player.current = undefined;
    setVoice(undefined);
  }

  async function play(which: Voice, index?: number) {
    stopPlayer();
    if (voice === which && selected === index) return;
    setSelected(index);
    setLoading(true);
    setError("");
    try {
      const ctx = await prepare();
      if (closed.current) return;
      const source = ctx.createBufferSource();
      const original = which !== "mine";
      const buffer = original ? narrator.current! : recording.current!;
      source.buffer = buffer;
      source.playbackRate.value = slow ? 0.8 : 1;
      source.connect(ctx.destination);
      source.onended = () => {
        if (player.current === source && !closed.current) {
          player.current = undefined;
          setVoice(undefined);
        }
      };
      player.current = source;
      setVoice(which);
      if (which === "phrase" && hint) {
        const at = track.starts[hint.first];
        source.start(0, at, track.ends[hint.last] - at);
      } else if (index === undefined) source.start();
      else {
        const first = Math.max(0, index - 1),
          last = Math.min(tokens.length - 1, index + 1);
        const start = Math.max(0, (original ? track.starts[first] : result!.words[first].start) - 0.05);
        const end = original ? track.ends[last] : result!.words[last].end;
        source.start(0, start, end - start + 0.08);
      }
    } catch {
      setError("Não foi possível reproduzir o áudio. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  async function record() {
    stopPlayer();
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !window.AudioContext) {
      setError("Para gravar, use um navegador com microfone em uma conexão HTTPS.");
      return;
    }
    setStatus("request");
    let stream: MediaStream | undefined;
    try {
      const ctx = await prepare();
      if (closed.current) return;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (closed.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      capture.current = recorder;
      const parts: Blob[] = [];
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = async () => {
        window.clearTimeout(timeout.current);
        stopMic(recorder);
        if (closed.current) return;
        setStatus("analyze");
        try {
          const data = new Blob(parts, { type: recorder.mimeType });
          const buffer = await ctx.decodeAudioData(await data.arrayBuffer());
          if (closed.current) return;
          const report = assess(frames(narrator.current!), frames(buffer), track);
          recording.current = buffer;
          setResult(report);
          setSelected(
            report.words.reduce((best, w, i) => (w.score < report.words[best].score ? i : best), 0),
          );
          onAssessed(report.score);
        } catch (err) {
          setError(
            err instanceof Error && !(err instanceof DOMException)
              ? err.message
              : "Não foi possível analisar o áudio. Grave novamente.",
          );
        } finally {
          setStatus("idle");
        }
      };
      recorder.start();
      recording.current = undefined;
      setResult(undefined);
      setSelected(undefined);
      setSeconds(0);
      setStatus("record");
      timeout.current = window.setTimeout(() => stopMic(recorder), limit * 1000);
    } catch (err) {
      stream?.getTracks().forEach((t) => t.stop());
      setStatus("idle");
      setError(
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Microfone bloqueado. Autorize o uso do microfone nas configurações deste site."
          : "Não foi possível iniciar a prática. Confira o microfone e a conexão.",
      );
    }
  }

  const isRecording = status === "record";
  const selectedWord = selected !== undefined ? result?.words[selected] : undefined;
  return (
    <section className="coach" aria-label="Treino de voz">
      <p className="coach-prompt">
        Ouça a leitura. Grave o versículo inteiro, imitando as pausas e a ênfase.
      </p>
      <div className="coach-line" lang="en">
        {tokens.map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <button
              disabled={busy}
              onClick={() => play("original", i)}
              aria-label={plain(word)}
              data-selected={
                selected === i || (voice === "phrase" && hint && i >= hint.first && i <= hint.last)
              }
              data-match={result && result.words[i].score >= 70}
            >
              {word}
            </button>
          </span>
        ))}
      </div>
      <div className="coach-actions">
        <button disabled={busy} onClick={() => play("original")}>
          {voice === "original" ? <Square size={15} /> : <Volume2 size={17} />} Narração
        </button>
        <button
          disabled={busy}
          onClick={() => {
            if (player.current) player.current.playbackRate.value = slow ? 1 : 0.8;
            setSlow(!slow);
          }}
          aria-label="Velocidade de reprodução"
        >
          {slow ? "0,8×" : "1×"}
        </button>
        {result && (
          <button disabled={busy} onClick={() => play("mine")}>
            {voice === "mine" ? <Square size={15} /> : <AudioLines size={17} />} Minha voz
          </button>
        )}
      </div>
      {hint && !result && (
        <div className="coach-shadow">
          <button
            disabled={busy}
            onClick={() => play("phrase")}
            aria-label={`Ensaiar trecho: ${hint.phrase}`}
          >
            {voice === "phrase" ? <Square size={13} /> : <Play size={13} />}
            <span lang="en">{hint.phrase}</span>
          </button>
          <small>Repita junto. {hint.cue}</small>
        </div>
      )}
      {melody.length > 0 && (
        <div className="coach-graph">
          <svg
            viewBox="0 0 400 64"
            preserveAspectRatio="none"
            role="img"
            aria-label="Variação do tom em relação à região média de cada voz"
          >
            <path d="M0 32H400" stroke="var(--edge)" strokeDasharray="4 4" />
            <path d={curve(melody)} className="coach-original" />
            {result && <path d={curve(result.aligned)} className="coach-mine" />}
          </svg>
          <small>
            Tom relativo · <span>Narração</span>
            {result && (
              <>
                {" "}
                · <span>Minha voz</span>
              </>
            )}
          </small>
        </div>
      )}
      <div aria-live="polite">
        {result && (
          <>
            <div className="coach-summary">
              <b>{result.score}/100</b> de semelhança acústica
            </div>
            {selectedWord && selected !== undefined && (
              <>
                <p>
                  <strong lang="en">{plain(tokens[selected])}</strong> · {selectedWord.tip}
                </p>
                <button className="coach-clip" disabled={busy} onClick={() => play("mine", selected)}>
                  <Play size={13} /> Meu trecho
                </button>
              </>
            )}
            <small>
              Toque em uma palavra para ouvir o trecho. Verde indica aproximação e dourado sugere
              praticar.
            </small>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
      <button
        className="primary w-full"
        disabled={busy && !isRecording}
        onClick={() => (isRecording ? stopMic(capture.current) : record())}
      >
        {isRecording ? <Square size={15} fill="currentColor" /> : <Mic size={17} />}
        {isRecording
          ? `Parar · ${seconds} s / ${limit} s`
          : status === "request"
            ? "Preparando microfone…"
            : status === "analyze"
              ? "Analisando…"
              : result
                ? "Gravar novamente"
                : "Gravar minha voz"}
      </button>
      <small>
        O áudio fica neste dispositivo até sair do treino. Só a nota pode ser sincronizada. A análise
        estima ritmo, tom e semelhança sonora. Pode variar com o sotaque e o microfone.
      </small>
    </section>
  );
}
