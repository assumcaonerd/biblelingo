import { useLayoutEffect, useRef } from "react";

// Keep the actual element for cleanup. React may already have cleared the ref on exit.
export function useAudioElement() {
  const ref = useRef<HTMLAudioElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const pause = () => el.pause();
    function onVisibility() {
      if (document.hidden) pause();
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pause);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pause);
      pause();
    };
  }, []);
  return ref;
}
