import { useCallback, useEffect, useRef, useState } from "react";
import { wordAudio } from "../sanctuary/library";
import { useAudioElement } from "../useAudioElement";

export function useVoice() {
  const [failed, setFailed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audio = useAudioElement();
  const sequence = useRef(0);

  const stop = useCallback(() => {
    sequence.current++;
    audio.current?.pause();
    setSpeaking(false);
  }, [audio]);

  useEffect(() => {
    const el = audio.current!;
    function quiet() {
      // A pause from the previous request can arrive after the next play().
      if (el.paused) setSpeaking(false);
    }
    el.addEventListener("ended", quiet);
    el.addEventListener("pause", quiet);
    return () => {
      el.removeEventListener("ended", quiet);
      el.removeEventListener("pause", quiet);
    };
  }, [audio]);

  const say = useCallback(
    async (word: string) => {
      stop();
      const el = audio.current;
      if (!el || document.hidden) return;
      const ticket = sequence.current;
      try {
        // One word per file. No seek into a long recording and no JS clock needed to stop it.
        const src = wordAudio(word);
        if (el.getAttribute("src") !== src || el.error) el.src = src;
        else el.currentTime = 0;
        setFailed(false);
        setSpeaking(true);
        await el.play();
      } catch (err) {
        if (ticket !== sequence.current || el !== audio.current) return;
        stop();
        if (!(err instanceof DOMException && err.name === "AbortError")) setFailed(true);
      }
    },
    [audio, stop],
  );
  return { audio, speaking, say, stop, failed };
}
