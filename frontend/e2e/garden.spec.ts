import { test, expect, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const state = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const prompts = [
  [
    ["seeds", "Sementes"],
    ["grass", "Relva"],
    ["trees", "Árvores"],
  ],
  [
    ["Let the earth ___ grass", "yield"],
    ["The earth ___ grass", "yielded"],
    ["herbs ___ seed", "yielding"],
  ],
  [
    ["first day", "Luz"],
    ["second day", "Céu"],
    ["third day", "Plantas"],
  ],
];

async function play(page: Page, level: number, drag = false) {
  const tap = (name: string) => button(page, name).tap();
  for (const [cue, choice] of prompts[level - 16]) {
    await expect(page.locator(".ga-request strong")).toHaveText(cue);
    if (drag && cue === "seeds") await button(page, choice).dragTo(page.locator(".ga-field"));
    else await tap(choice);
    await expect(page.locator(".ga-hint.right")).toBeVisible();
  }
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

test("o Jardim aproveita as 16 fases anteriores e premia plantio, colheita e criação", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          stars: Array(16).fill(3),
          best: 811,
          days: ["2025-01-25"],
          guardians: [2, 1, 3, 0, 0, 0, 0, 0, 0],
          sky: { words: { shepherd: { box: 2, at: 1000 } }, charts: {} },
        }),
      ),
    key,
  );
  await page.reload();
  await button(page, "Jogar").tap();
  for (let level = 16; level <= 18; ++level) {
    await expect(page.locator(".q-middle")).toContainText("Fase " + (level + 1));
    await play(page, level, true);
    await expect(page.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
    await button(page, level === 18 ? "Voltar ao mapa" : "Próxima fase").tap();
  }
  await expect(page.locator(".j-map")).toBeVisible();
  await page.reload();
  await expect(page.locator(".j-map")).toBeVisible();
  const save = await state(page);
  expect(save.stars.slice(0, 19)).toEqual(Array(19).fill(3));
  expect(save.best).toBe(811);
  expect(save.guardians.slice(0, 3)).toEqual([2, 1, 3]);
  expect(save.sky.words.shepherd.box).toBe(2);
  expect(save.days).toContain("2025-01-25");
});

test("o treino do Jardim permite errar e revisar sem ganhar estrelas ou pular fases", async ({ page }) => {
  await page.goto("/jogar?modo=jardim");
  await expect(page.locator(".q-middle")).toContainText("Treino 17");
  await button(page, "Relva").tap();
  await expect(page.getByRole("status")).toContainText("sementes");
  await play(page, 16);
  await expect(page.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
  await button(page, "Próximo treino").tap();
  await expect(page.locator(".q-middle")).toContainText("Treino 18");
  const save = await state(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  expect(save.sky.words.seeds.box).toBe(0);
});
