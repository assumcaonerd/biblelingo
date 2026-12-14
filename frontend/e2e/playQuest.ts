import { expect, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";

// Standard set of five exercises shared by chapters with an interactive opening.
export async function finishQuest(page: Page, level: number) {
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).tap();
  const m = missions[level];
  await expect(page.locator(".q-pictures")).toBeVisible();
  await tap(m.pairs[0].pt);
  await expect(page.locator(".q-options")).toBeVisible();
  await tap(m.pairs[1].en);
  await expect(page.locator(".q-pairs")).toBeVisible();
  for (const pair of m.pairs) {
    await tap(pair.en);
    await tap(pair.pt);
  }
  await expect(page.locator(".q-phrase")).toBeVisible();
  await tap(m.pairs[0].en);
  await expect(page.locator(".q-bank")).toBeVisible();
  for (const word of m.phrase.split(" ")) await tap(word);
  await tap("Abrir baú");
}
