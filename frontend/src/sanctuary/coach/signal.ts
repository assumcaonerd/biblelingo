// 20 ms hops, 32 ms windows at 8 kHz. Keep analysis independent of mic sample rate.
const rate = 8000;
const size = 256;
const step = rate / 50;
const bands = 18;
const windowFn = Float32Array.from(
  { length: size },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size),
);
const bins = Array.from({ length: size / 2 }, (_, i) => {
  const p = (Math.log(1 + (i * rate) / (size * 700)) / Math.log(1 + rate / 1400)) * (bands - 1);
  return { lo: Math.floor(p), part: p % 1 };
});

export type Frame = {
  time: number;
  level: number;
  tone: number | null;
  spectrum: Float32Array;
};

const avg = (a: number[]) => a.reduce((s, n) => s + n, 0) / a.length;
const quantile = (a: number[], p: number) => a.sort((x, y) => x - y)[Math.floor(p * a.length)];

// The 256-point transform is fixed. Precompute the twiddle factors and bit reversal.
const order = Array.from({ length: size }, (_, i) =>
  Number.parseInt(i.toString(2).padStart(8, "0").split("").reverse().join(""), 2),
);
const cos = windowFn.map((_, i) => Math.cos((2 * Math.PI * i) / size));
const sin = windowFn.map((_, i) => Math.sin((2 * Math.PI * i) / size));

function envelope(frame: Float32Array, floor: number) {
  const real = new Float32Array(size);
  const imag = new Float32Array(size);
  for (let i = 0; i < size; i++) real[order[i]] = frame[i] * windowFn[i];
  for (let half = 1; half < size; half *= 2) {
    for (let block = 0; block < size; block += 2 * half) {
      for (let j = 0; j < half; j++) {
        const a = block + j;
        const b = a + half;
        const idx = (j * size) / (2 * half);
        const r = real[b] * cos[idx] + imag[b] * sin[idx];
        const m = imag[b] * cos[idx] - real[b] * sin[idx];
        real[b] = real[a] - r;
        imag[b] = imag[a] - m;
        real[a] += r;
        imag[a] += m;
      }
    }
  }
  const spectrum = new Float32Array(bands);
  for (let i = 2; i < bins.length; i++) {
    const power = real[i] ** 2 + imag[i] ** 2;
    const { lo, part } = bins[i];
    spectrum[lo] += power * (1 - part);
    spectrum[lo + 1] += power * part;
  }
  return spectrum.map((x) => Math.log(x + floor));
}

// Autocorrelation peak at 70–400 Hz. Do not invent pitches in unvoiced consonants.
function pitch(frame: Float32Array) {
  const scores = new Float32Array(116);
  let best = 0;
  for (let lag = 19; lag <= 115; lag++) {
    let xy = 0,
      xx = 0,
      yy = 0;
    for (let i = lag; i < size; i++) {
      const x = frame[i];
      const y = frame[i - lag];
      xy += x * y;
      xx += x * x;
      yy += y * y;
    }
    scores[lag] = xy / Math.sqrt(xx * yy + 1e-15);
    best = Math.max(best, scores[lag]);
  }
  for (let lag = 20; lag <= 114; lag++) {
    const value = scores[lag];
    if (value >= Math.max(0.55, best * 0.9) && value > scores[lag - 1] && value >= scores[lag + 1]) {
      return 12 * Math.log2(rate / lag);
    }
  }
  return null;
}

export function features(samples: Float32Array, sampleRate: number): Frame[] {
  const ratio = sampleRate / rate;
  const signal = new Float32Array(Math.floor(samples.length / ratio));
  for (let i = 0; i < signal.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.floor((i + 1) * ratio);
    for (let j = start; j < end; j++) signal[i] += samples[j] / (end - start);
  }
  const levels: number[] = [];
  for (let i = 0; i + size <= signal.length; i += step) {
    let sum = 0;
    for (let k = i; k < i + size; k++) sum += signal[k] ** 2;
    levels.push(Math.sqrt(sum / size));
  }
  const loud = quantile([...levels], 0.94);
  if (!loud || loud < 0.002) return [];
  const gate = loud * 0.07;
  const left = levels.findIndex((x) => x >= gate);
  const right = levels.length - [...levels].reverse().findIndex((x) => x >= gate);
  const frames = levels.slice(left, right).map((rms, i) => {
    const offset = (left + i) * step;
    const signalFrame = signal.subarray(offset, offset + size);
    return {
      time: (offset + size / 2) / rate,
      level: Math.max(0, Math.min(1, 1 + Math.log10(rms / loud + 1e-7) * 0.6)),
      tone: rms >= gate ? pitch(signalFrame) : null,
      spectrum: envelope(signalFrame, 0.02 * loud ** 2),
    };
  });
  const voiced = frames.flatMap((f) => (f.tone === null ? [] : [f.tone]));
  if (voiced.length < 10 || voiced.length < 0.12 * frames.length) return [];
  const median = quantile(voiced, 0.5);
  const center = Array.from({ length: bands }, (_, k) => avg(frames.map((f) => f.spectrum[k])));
  // Relative pitch avoids penalizing low or high registers. Cepstral mean
  // subtraction reduces persistent mic colour and speaker differences.
  for (const f of frames) {
    if (f.tone !== null) f.tone = Math.max(-9, Math.min(9, f.tone - median));
    const level = avg(Array.from(f.spectrum, (x, k) => x - center[k]));
    let norm = 0;
    for (let k = 0; k < bands; k++) {
      f.spectrum[k] -= center[k] + level;
      norm += f.spectrum[k] ** 2;
    }
    for (let k = 0; k < bands; k++) f.spectrum[k] /= Math.sqrt(norm || 1);
  }
  return frames;
}

function distance(a: Frame, b: Frame) {
  let similarity = 0;
  for (let k = 0; k < bands; k++) similarity += a.spectrum[k] * b.spectrum[k];
  return Math.max(0, 1 - similarity);
}

// Constrained dynamic time warping. No free skips and at most 2:1 time stretch.
function align(a: Frame[], b: Frame[]) {
  const n = a.length,
    m = b.length;
  const stride = m + 1;
  const path = new Uint8Array((n + 1) * stride);
  let older = new Float32Array(stride).fill(Infinity);
  let prev = older.slice();
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    const row = new Float32Array(stride).fill(Infinity);
    const left = Math.max(1, Math.floor(m * (i / n - 0.22)));
    const right = Math.min(m, Math.ceil(m * (i / n + 0.22)));
    for (let j = left; j <= right; j++) {
      const f = a[i - 1],
        g = b[j - 1];
      const cost = distance(f, g) + 0.48 * Math.abs(f.level - g.level);
      const straight = prev[j - 1];
      const fast = older[j - 1] + cost * 0.5 + 0.1;
      const slow = j > 1 ? prev[j - 2] + cost * 0.5 + 0.1 : Infinity;
      const best = Math.min(straight, fast, slow);
      row[j] = best + cost;
      path[i * stride + j] = best === straight ? 0 : best === fast ? 1 : 2;
    }
    older = prev;
    prev = row;
  }
  if (!Number.isFinite(prev[m])) return [];
  const match = new Array<number>(n);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const move = path[i * stride + j];
    match[--i] = --j;
    if (move === 1) match[--i] = j;
    if (move === 2) j--;
  }
  return match;
}

export type Span = { start: number; end: number };

export function compare(a: Frame[], b: Frame[], spans: Span[]) {
  const mapping = align(a, b);
  if (!mapping.length) return null;
  const words = spans.map(({ start, end }) => {
    const from = Math.max(0, Math.round((start - a[0].time) * 50));
    const to = Math.min(a.length, Math.round((end - a[0].time) * 50));
    const indices = Array.from({ length: Math.max(1, to - from) }, (_, i) =>
      Math.min(a.length - 1, from + i),
    );
    const error = indices.map((i) => distance(a[i], b[mapping[i]]));
    const stress = avg(indices.map((i) => Math.abs(a[i].level - b[mapping[i]].level)));
    const pitchGaps = indices.flatMap((i) => {
      const x = a[i].tone,
        y = b[mapping[i]].tone;
      return x === null || y === null ? [] : [y - x];
    });
    const first = b[mapping[indices[0]]],
      last = b[mapping[indices[indices.length - 1]]];
    const duration = (last.time - first.time + 0.02) / (indices.length * 0.02);
    return {
      features: [avg(error), quantile(error, 0.75), stress, 1 - pitchGaps.length / indices.length],
      pitch: pitchGaps.length >= 2 ? avg(pitchGaps) : null,
      duration,
      start: first.time,
      end: last.time + 0.02,
    };
  });
  return { words, aligned: mapping.map((j) => b[j].tone) };
}
