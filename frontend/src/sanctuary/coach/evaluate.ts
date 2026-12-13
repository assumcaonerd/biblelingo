import type { Track } from "../library";
import { compare, type Frame } from "./signal";

// Logistic regression on time-aligned word distances. See README for training,
// validation and limitations. This is an acoustic match, not an ASR transcript.
function matchProbability(input: number[]) {
  const weights = [-7.785259, -0.743148, -3.587141, 0.422514];
  const logit = weights.reduce((sum, w, i) => sum + w * input[i], 5.03939);
  return 1 / (1 + Math.exp(-logit));
}
export function assess(reference: Frame[], recorded: Frame[], track: Track) {
  if (!recorded.length)
    throw new Error("Não detectamos fala clara. Aproxime-se do microfone e tente de novo.");
  if (!reference.length) throw new Error("Não conseguimos analisar a narração.");
  const comparison = compare(
    reference,
    recorded,
    track.starts.map((start, i) => ({ start, end: track.ends[i] })),
  );
  if (!comparison) {
    throw new Error("Leia o versículo inteiro em um ritmo próximo ao da narração. Tente novamente.");
  }
  const words = comparison.words.map((word) => {
    const acoustic = matchProbability(word.features);
    const tempo = 1 - Math.min(1, Math.abs(Math.log2(word.duration)));
    const pitch = word.pitch === null ? null : 1 - Math.min(1, Math.abs(word.pitch) / 8);
    // Center pitch on each voice's own median; skip pitch if unvoiced.
    const score = Math.round(
      100 * (0.66 * acoustic ** 0.65 + 0.19 * tempo + 0.15 * (pitch ?? acoustic)),
    );
    const tip =
      score >= 70
        ? "Boa aproximação. Mantenha esse ritmo."
        : acoustic < 0.45
          ? "Ouça como os sons se ligam às palavras vizinhas e repita o trecho."
          : word.duration > 1.4
            ? "Experimente dizer esta palavra um pouco mais rápido."
            : word.duration < 0.7
              ? "Dê mais tempo a esta palavra."
              : (word.pitch ?? 0) > 2
                ? "Experimente baixar um pouco o tom aqui."
                : (word.pitch ?? 0) < -2
                  ? "Experimente subir um pouco o tom aqui."
                  : "Ouça a ênfase nesta palavra e repita o trecho.";
    return { ...word, score, tip };
  });
  const score = Math.round(words.reduce((sum, w) => sum + w.score, 0) / words.length);
  return { score, words, aligned: comparison.aligned };
}
export type Assessment = ReturnType<typeof assess>;
