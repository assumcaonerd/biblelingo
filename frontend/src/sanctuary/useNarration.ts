import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { coverage } from "./lesson/progress";
import { audioRoot, type Library, type Place } from "./library";
import { chapterKey, chapters, findChapter } from "./chapters";

export const trackUrl = (place: Place) =>
  `${audioRoot}${chapterKey(place)}-${place.version}-${place.verse}.mp3`;

const firstVerse: Place = { ...chapters.psalms, verse: 1, version: "web" };

export function linkedPlace(params: URLSearchParams, library: Library): Place {
  const book = params.get("livro") ?? firstVerse.book;
  const chapter = params.get("capitulo");
  const key = findChapter(book, chapter === null ? undefined : Number(chapter));
  const verse = Number(params.get("verso") ?? 1);
  return key && Number.isInteger(verse) && verse > 0 && verse <= library[key].web.text.length
    ? { ...chapters[key], verse, version: "web" } : firstVerse;
}

export function useNarration(
  library: Library,
  onListen: (place: Place, fraction: number) => void,
) {
  const [params] = useSearchParams();
  const [initial] = useState(() => linkedPlace(params, library));
  const [place, setPlace] = useState<Place>(initial);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState(false);
  const ref = useRef<HTMLAudioElement>(null);
  const { version, verse } = place;
  const { text, tracks } = library[chapterKey(place)][version];
  const track = tracks[verse - 1];
  const offset = tracks.slice(0, verse - 1).reduce((n, t) => n + t.duration, 0);
  const total = tracks.reduce((n, t) => n + t.duration, 0);
  const active = track.starts.findIndex((start, i) => time >= start && time < track.ends[i]);

  // Keep one media element. Changing src in JSX after go() would restart a seek.
  useEffect(() => {
    const audio = ref.current!;
    audio.src = trackUrl(initial);
    return () => audio.pause();
  }, [initial]);

  // The media clock, including pauses and speed changes, drives the word highlight.
  useEffect(() => {
    if (!playing) return;
    let frame: number;
    let last = 0;
    function update(now: number) {
      if (ref.current && now - last >= 40) {
        setTime(ref.current.currentTime);
        last = now;
      }
      frame = requestAnimationFrame(update);
    }
    update(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function play() {
    const el = ref.current!;
    setError(false);
    el.playbackRate = rate;
    el.play().catch((err) => {
      if (err.name !== "AbortError") setError(true);
    });
  }

  function go(target: Place, resume = false, seconds = 0) {
    const el = ref.current!;
    if (el.getAttribute("src") !== trackUrl(target)) {
      el.src = trackUrl(target);
    }
    if (!resume) el.pause();
    el.currentTime = seconds;
    setTime(seconds);
    setPlace({ book: target.book, chapter: target.chapter, version: target.version, verse: target.verse });
    setError(false);
    if (resume) play();
  }

  function seek(seconds: number) {
    for (const [i, item] of tracks.entries()) {
      if (seconds < item.duration || i === tracks.length - 1) {
        // Chromium can stall when seeking into the MP3 padding after the last word.
        const last = item.ends.length - 1;
        const at = seconds >= item.ends[last] ? item.starts[last] : seconds;
        go({ ...place, verse: i + 1 }, playing, at);
        return;
      }
      seconds -= item.duration;
    }
  }

  function end() {
    // Read played ranges before changing src; seeking past a word does not count as listening.
    if (ref.current) onListen(place, coverage(ref.current));
    if (repeat) go(place, true);
    else if (verse < tracks.length) go({ ...place, verse: verse + 1 }, true);
    else setTime(track.duration);
  }

  return {
    place,
    go,
    active,
    playing,
    rate,
    repeat,
    error,
    seek,
    tracks,
    total,
    complete: verse === tracks.length && time >= track.duration,
    elapsed: time + offset,
    verseText: text[verse - 1],
    pause: () => ref.current?.pause(),
    toggle: () => {
      if (playing) ref.current?.pause();
      else if (ref.current?.ended) go({ ...place, verse: 1 }, true);
      else play();
    },
    toggleRepeat: () => setRepeat(!repeat),
    changeRate: (value: number) => {
      setRate(value);
      ref.current!.playbackRate = value;
    },
    audioProps: {
      ref,
      onEnded: end,
      onPause: () => setPlaying(false),
      onPlay: () => setPlaying(true),
      onError: () => setError(true),
    },
  };
}
