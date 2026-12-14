// Tiny original score. Share the context and schedule every beat on the audio clock.
let context: AudioContext | undefined;
const riffs = {
  do: [392],
  mi: [493.88],
  sol: [587.33],
  highDo: [784],
  tap: [520],
  hit: [587, 740, 880],
  win: [523, 659, 784, 1046, 988, 1175, 1568],
  miss: [330, 262],
  link: [659, 880],
};
type Cue = keyof typeof riffs | "roar" | "seal" | "combo" | "evolve";

export function chime(action: Cue) {
  try {
    if (!context || context.state === "closed") context = new AudioContext();
    const ctx = context;
    if (ctx.state !== "running") void ctx.resume().catch(() => undefined);
    const start = ctx.currentTime;

    function note(
      hz: number,
      delay: number,
      length: number,
      peak: number,
      wave: "sine" | "triangle" = "sine",
      fallTo?: number,
    ) {
      const at = start + delay;
      const tone = ctx.createOscillator();
      const volume = ctx.createGain();
      tone.type = wave;
      tone.frequency.setValueAtTime(hz, at);
      if (fallTo) tone.frequency.exponentialRampToValueAtTime(fallTo, at + length * 0.42);
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(peak, at + 0.01);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
      tone.connect(volume).connect(ctx.destination);
      tone.onended = () => {
        tone.disconnect();
        volume.disconnect();
      };
      tone.start(at);
      tone.stop(at + length);
    }

    switch (action) {
      case "roar":
        // Accelerating toms. The upper harmonics carry the rhythm on phone speakers.
        [0, 0.16, 0.26, 0.33, 0.4].forEach((at, i) => {
          note(192, at, i === 4 ? 0.64 : 0.27, 0.08 + i * 0.016, "triangle", 73.42);
        });
        [220, 293.66, 349.23, 440, 587.33].forEach((hz, i) => note(hz, 0.38 + i * 0.073, 0.55, 0.07));
        break;
      case "seal":
        // A soft rising fifth leaves room for the spoken word.
        note(659.25, 0, 0.14, 0.044);
        note(987.77, 0.055, 0.19, 0.036);
        break;
      case "combo":
        [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => note(hz, i * 0.06, 0.32, 0.077));
        note(392, 0.18, 0.43, 0.056, "triangle");
        break;
      case "evolve":
        // F – G – C, with a high answer to the melody over the final chord.
        note(174.61, 0, 0.62, 0.085, "triangle");
        note(196, 0.34, 0.59, 0.085, "triangle");
        [349.23, 440, 523.25, 587.33, 783.99, 987.77].forEach((hz, i) => note(hz, i * 0.11, 0.47, 0.094));
        [261.63, 392, 523.25, 659.25, 1046.5].forEach((hz) => note(hz, 0.72, 0.88, 0.066, "triangle"));
        [1318.51, 1567.98, 2093].forEach((hz, i) => note(hz, 0.88 + i * 0.113, 0.47, 0.036));
        break;
      default: {
        const quick = action === "tap";
        riffs[action].forEach((hz, i) =>
          note(
            hz,
            i * (action === "win" ? 0.111 : 0.072),
            quick ? 0.12 : 0.48,
            quick ? 0.05 : 0.105,
            action === "miss" ? "triangle" : "sine",
          ),
        );
      }
    }
  } catch {
    /* The visual feedback is always available. */
  }
}
