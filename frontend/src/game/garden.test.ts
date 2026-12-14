import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { gardenFor, genesisScene } from "./garden";
import { missions } from "./missions";
import { lookup } from "./sky";
import { audioRoot } from "../sanctuary/library";

it("vincula as nove ações do Jardim a áudios, revisões e cenas disponíveis", () => {
  const clips = JSON.parse(readFileSync(`public${audioRoot}words.json`, "utf8"));
  const gardens = missions.map(gardenFor).filter((garden) => garden !== undefined);
  expect(gardens.map((g) => g.mode)).toEqual(["sow", "harvest", "days"]);
  for (const garden of gardens) {
    expect(garden.steps).toHaveLength(3);
    expect(new Set(garden.steps.map((s) => s.label)).size).toBe(3);
    for (const { word, scene, reviewAs } of garden.steps) {
      expect(clips[word]?.end, word).toBeGreaterThan(clips[word]?.start);
      expect(lookup.has(reviewAs ?? word), word).toBe(true);
      if (scene) expect(genesisScene(scene)).toBeGreaterThanOrEqual(0);
    }
  }
});

it("completa cada lacuna da colheita com uma expressão da WEB", () => {
  const passages = JSON.parse(readFileSync("../data/genesis_sample.json", "utf8")) as {
    verseNumber?: number;
    value?: string;
  }[];
  const harvest = gardenFor(missions[genesisScene(12)])!;
  for (const [i, step] of harvest.steps.entries()) {
    const verse = passages.find((row) => row.verseNumber === (i === 0 ? 11 : 12))!;
    expect(verse.value).toContain(step.frame!.replace("___", step.word));
  }
});
