import { useCallback, useEffect, useRef, useState } from "react";

export type Ambience = "Silêncio" | "Vento" | "Chuva" | "Harpa";

function soundscape(type: Ambience, level: number) {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.connect(ctx.destination);
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(level, ctx.currentTime + 0.6);
  let timer: number | undefined;

  if (type === "Harpa") {
    const notes = [196, 293.66, 392, 440, 493.88, 587.33, 659.25];
    const pluck = () => {
      const hz = notes[Math.floor(Math.random() * notes.length)];
      const start = ctx.currentTime;
      for (const partial of [1, 2, 3, 4]) {
        const osc = ctx.createOscillator();
        osc.frequency.value = hz * partial;
        const env = ctx.createGain();
        env.gain.value = 0;
        env.gain.linearRampToValueAtTime(0.18 / partial ** 2, start + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 5 / partial);
        osc.connect(env).connect(master);
        osc.start(start);
        osc.stop(start + 5 / partial);
      }
      timer = window.setTimeout(pluck, 750 + Math.random() * 2400);
    };
    pluck();
  } else {
    const wind = type === "Vento";
    const noise = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate);
    for (const channel of [0, 1]) {
      const data = noise.getChannelData(channel);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = wind ? "lowpass" : "bandpass";
    filter.frequency.value = wind ? 340 : 2400;
    filter.Q.value = wind ? 1 : 0.5;
    const gain = ctx.createGain();
    gain.gain.value = wind ? 0.72 : 0.2;
    source.connect(filter).connect(gain).connect(master);
    const sweep = ctx.createOscillator();
    sweep.frequency.value = wind ? 0.09 : 0.18;
    const depth = ctx.createGain();
    depth.gain.value = wind ? 180 : 200;
    sweep.connect(depth).connect(filter.frequency);
    sweep.start();
    source.start();
  }
  return {
    volume: (v: number) => master.gain.setTargetAtTime(v, ctx.currentTime, 0.03),
    stop() {
      window.clearTimeout(timer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      window.setTimeout(() => void ctx.close(), 300);
    },
  };
}

export function useAmbience() {
  const [name, setName] = useState<Ambience>("Silêncio");
  const [level, setLevel] = useState(0.35);
  const sound = useRef<ReturnType<typeof soundscape> | null>(null);
  useEffect(() => () => sound.current?.stop(), []);
  const mute = useCallback(() => {
    const active = sound.current;
    active?.volume(0);
    return () => { active?.volume(level); };
  }, [level]);
  return {
    mute,
    name,
    level,
    select(value: Ambience) {
      sound.current?.stop();
      sound.current = value === "Silêncio" ? null : soundscape(value, level);
      setName(value);
    },
    volume(value: number) {
      sound.current?.volume(value);
      setLevel(value);
    },
  };
}
