import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { translations } from "../content";
import { books, plain, versions, type Place, type Track } from "../library";
import { shadowHint } from "./shadow";

it("localiza a frase e os limites de áudio em todas as leituras do catálogo", () => {
  const verses: (Place & { text: string })[] = JSON.parse(readFileSync("../data/phase2.json", "utf8"));
  const expected = books.flatMap((book) =>
    versions.flatMap((version) => translations[book].map((_, i) => ({ book, version, verse: i + 1 }))),
  );
  expect(verses).toHaveLength(expected.length);
  for (const item of expected) expect(verses).toContainEqual(expect.objectContaining(item));
  for (const place of verses) {
    const { book, version, verse, text } = place;
    const tokens = text.split(/\s+/);
    const hint = shadowHint(place, tokens);
    expect(hint, text).toBeDefined();
    const { first, last, phrase, cue } = hint!;
    expect(
      tokens
        .slice(first, last + 1)
        .map(plain)
        .join(" "),
    ).toBe(phrase);
    expect(cue).toMatch(/\S/);
    const tracks: Track[] = JSON.parse(
      readFileSync(`public/sanctuary/audio/${book}-${version}.json`, "utf8"),
    );
    const track = tracks[verse - 1];
    expect(track.ends[last]).toBeGreaterThan(track.starts[first]);
    expect(track.ends[last]).toBeLessThanOrEqual(track.duration);
  }
});
