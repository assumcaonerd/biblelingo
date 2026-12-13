import { expect, it } from "vitest";
import { compare, features, type Frame } from "./signal";
import { assess } from "./evaluate";

function profile(): Frame[] {
  return Array.from({ length: 100 }, (_, i) => ({
    time: i / 50,
    level: 0.6,
    tone: 2 * Math.sin(i / 30),
    spectrum: Float32Array.from({ length: 18 }, (_, k) => +(k === Math.floor(i / 10))),
  }));
}

const track = { starts: [0, 1], ends: [1, 2], duration: 2, peaks: [] };

it("does not assess silence, short clicks or implausibly short readings", () => {
  const silence = new Float32Array(16000);
  expect(features(silence, 16000)).toHaveLength(0);
  silence[40] = 1;
  expect(features(silence, 16000)).toHaveLength(0);
  expect(() => assess(profile(), [], track)).toThrow("fala clara");
  expect(() => assess(profile(), profile().slice(0, 30), track)).toThrow("inteiro");
});

it("estimates relative pitch and trims the wait before speech", () => {
  const pcm = Float32Array.from({ length: 48000 * 2 }, (_, i) =>
    i < 9600 ? 0 : Math.sin((2 * Math.PI * (i < 48000 ? 125 : 160) * i) / 48000) * 0.2,
  );
  const frames = features(pcm, 48000);
  expect(frames[0].time).toBeGreaterThan(0.15);
  expect(frames[10].tone).toBeLessThan(-3);
  expect(frames[70].tone).toBeCloseTo(0);
});

it("aligns slightly slower speech and reports a mismatch on the affected word", () => {
  const reference = profile();
  const slower = Array.from({ length: 120 }, (_, i) => ({
    ...reference[Math.floor((i * 100) / 120)],
    time: i / 50,
  }));
  const match = assess(reference, slower, track);
  expect(match.score).toBeGreaterThan(70);
  expect(match.aligned).toHaveLength(reference.length);
  expect(match.words[1].start).toBeCloseTo(1.2, 1);
  const changed = profile().map((f, i) =>
    i < 50
      ? f
      : {
          ...f,
          spectrum: f.spectrum.map((_, k) => +(k === 15)),
          tone: f.tone! + 6,
        },
  );
  const partial = assess(reference, changed, track);
  expect(partial.words[0].score).toBeGreaterThan(70);
  expect(partial.words[1].score).toBeLessThan(70);
  expect(partial.score).toBeLessThan(70);
  expect(compare(reference, changed, [{ start: 1, end: 2 }])?.words[0].pitch).toBeGreaterThan(4);
});
