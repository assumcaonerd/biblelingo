import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { riverLines } from "./riverLines";
import { lookup } from "./sky";

const all = riverLines.flat();
const targets = new Set(all.map((line) => line.key));
const tokens = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];

it("oferece oito instruções distintas em cada um dos três percursos", () => {
  expect(riverLines).toHaveLength(3);
  for (const lines of riverLines) expect(lines).toHaveLength(8);
  expect(targets.size).toBe(24);
  expect(new Set(all.map((line) => line.en)).size).toBe(24);
  expect(new Set(all.map((line) => line.pt)).size).toBe(24);
});

it("termina a instrução com um único alvo e conserva a tradução do Céu de Lumi", () => {
  for (const { key, en, pt } of all) {
    const target = lookup.get(key);
    expect(target, key).toBeDefined();
    const words = tokens(en);
    expect(words[words.length - 1], en).toEqual(key);
    expect(
      words.filter((word) => targets.has(word)),
      en,
    ).toEqual([key]);
    expect(tokens(pt), pt).toContain(target!.pt);
  }
});

it("tem uma gravação por instrução", () => {
  for (const { key } of all) {
    const mp3 = readFileSync(`public/game/river/${key}.mp3`);
    expect(mp3.length, key).toBeGreaterThan(1000);
  }
});
