import { useCallback, useEffect, useRef, useState } from "react";
import { audioRoot } from "../sanctuary/library";
type Clip = { start: number; end: number };
let clips: Promise<Record<string, Clip>> | undefined;
function bank() {
  return (clips ??= fetch(audioRoot + "words.json")
    .then((r) => {
      if (!r.ok) throw Error("audio");
      return r.json();
    })
    .catch((e) => {
      clips = undefined;
      throw e;
    }));
}
export function useVoice() {
  const [failed, setFailed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const sequence = useRef(0);
  const raf = useRef(0);
  const stop = useCallback(() => {
    sequence.current++;
    cancelAnimationFrame(raf.current);
    audio.current?.pause();
    setSpeaking(false);
  }, []);
  useEffect(() => {
    void bank().catch(() => setFailed(true));
    return stop;
  }, [stop]);
  const say = useCallback(
    async (word: string) => {
      stop();
      const ticket = sequence.current;
      const el = audio.current;
      if (!el) return;
      try {
        const clip = (await bank())[word.toLowerCase()];
        if (ticket !== sequence.current) return;
        el.currentTime = clip.start;
        // WebKit can advance the shared recording before play() resolves after a seek.
        const playback = el.play();
        setFailed(false);
        setSpeaking(true);
        function loop() {
          if (ticket !== sequence.current || !el) return;
          if (el.paused || el.currentTime >= clip.end) stop();
          else raf.current = requestAnimationFrame(loop);
        }
        raf.current = requestAnimationFrame(loop);
        await playback;
      } catch {
        if (ticket === sequence.current) {
          stop();
          setFailed(true);
        }
      }
    },
    [stop],
  );
  useEffect(() => {
    function hide() {
      if (document.hidden) stop();
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [stop]);
  return { audio, speaking, say, stop, failed };
}
