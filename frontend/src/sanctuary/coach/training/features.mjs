import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { features, compare } from "../signal.ts";
const dir = new URL("../../../../public/sanctuary/audio/", import.meta.url).pathname;
function pcm(buff) {
  return new Float32Array(buff.buffer.slice(buff.byteOffset, buff.byteOffset + buff.byteLength));
}
const refs = ["psalms-web", "genesis-web", "psalms-kjv", "genesis-kjv"].flatMap((name) =>
  JSON.parse(readFileSync(dir + name + ".json")).map(({ starts, ends }, i) => {
    const id = name + "-" + (i + 1);
    let samples = pcm(
      execFileSync("ffmpeg", ["-v", "error", "-i", dir + id + ".mp3", "-f", "f32le", "-"], {
        maxBuffer: 10 * 1024 * 1024,
      }),
    );
    const a = features(samples, 24000);
    return { id, a, spans: starts.map((start, j) => ({ start, end: ends[j] })) };
  }),
);
const rows = [];
for (const speaker of ["af_sky", "am_eric", "bf_emma", "bm_george", "af_heart"]) {
  for (const ref of refs) {
    const path = speaker + "-" + ref.id + ".raw";
    let samples = pcm(readFileSync(path));
    let b = features(samples, 24000);
    let seed = 1;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    }
    let noisy = features(
      samples.map((x, i) => x * 0.65 + random() * 0.01 + (i >= 4300 ? samples[i - 4300] * 0.09 : 0)),
      24000,
    );
    for (const [noise, f] of [b, noisy].entries()) {
      const other = refs
        .filter((x) => x.id.split("-")[0] !== ref.id.split("-")[0])
        .sort((x, y) => Math.abs(x.a.length - ref.a.length) - Math.abs(y.a.length - ref.a.length))[0];
      const shuffled = [...f.slice(Math.floor(f.length / 2)), ...f.slice(0, Math.floor(f.length / 2))];
      for (const [r, x, label] of [
        [ref, f, 1],
        [other, f, 0],
        [ref, shuffled, 0],
        [ref, shuffled.slice().reverse(), 0],
      ]) {
        const res = compare(
          r.a,
          x.map((frame, i) => ({ ...frame, time: i * 0.02 })),
          r.spans,
        );
        if (!res) {
          console.error("skipped", speaker, r.id, ref.id, x.length);
          continue;
        }
        const data = res.words.map((w) => [...w.features, w.pitch, w.duration]);
        rows.push({ speaker, noise, label, ref: r.id, student: ref.id, data });
      }
    }
  }
}
writeFileSync("train.json", JSON.stringify(rows));
