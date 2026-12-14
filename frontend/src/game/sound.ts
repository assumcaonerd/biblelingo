// Tiny original score. Keep the AudioContext tied to a user action on mobile.
let context: AudioContext | undefined;
const riffs = {
  tap: [520],
  hit: [587, 740, 880],
  win: [523, 659, 784, 1046, 988, 1175, 1568],
  miss: [330, 262],
  link: [659, 880],
};
export function chime(action: keyof typeof riffs) {
  try {
    const ctx = (context ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    const quick = action === "tap";
    riffs[action].forEach((hz, i) => {
      const at = ctx.currentTime + i * (action === "win" ? 0.111 : 0.072);
      const tone = ctx.createOscillator();
      const volume = ctx.createGain();
      tone.type = action === "miss" ? "triangle" : "sine";
      tone.frequency.setValueAtTime(hz, at);
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(quick ? 0.05 : 0.105, at + 0.01);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + (quick ? 0.12 : 0.48));
      tone.connect(volume).connect(ctx.destination);
      tone.start(at);
      tone.stop(at + 0.5);
    });
  } catch {
    /* The visual feedback is always available. */
  }
}
