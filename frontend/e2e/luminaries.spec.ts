import { test, expect, type Page } from "@playwright/test";
import { finishQuest } from "./playQuest";
import { missions } from "../src/game/missions";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function choose(page: Page, cue: string, label: string) {
  await expect(page.locator(".nc-cue strong")).toHaveText(cue);
  await button(page, label).tap();
  await expect(page.locator(".nc-help.right")).toBeVisible();
}

test("abre o relógio em treino, ensina pelo erro e guarda a palavra para revisão", async ({ page }) => {
  await page.goto("/jogar?modo=luminares");
  await expect(page.locator(".q-middle")).toContainText("Treino 20");
  await button(page, "Desligar som").tap();
  await button(page, "Noite").tap();
  await expect(page.getByRole("status")).toContainText("sol");
  await button(page, "Dia").press("Enter");
  await expect(page.locator(".nc-help.right")).toBeVisible();
  await choose(page, "night", "Noite");
  await expect(page.locator(".nc-cue strong")).toHaveText("seasons");
  await button(page, "Mostrar dica").tap();
  await expect(page.getByRole("status")).toContainText("estações");
  await choose(page, "seasons", "Estações");
  await choose(page, "years", "Anos");
  await finishQuest(page, 19);
  await button(page, "Próximo treino").tap();
  await expect(page.locator(".q-middle")).toContainText("Treino 21");
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  expect(save.sky.words.day.box).toBe(0);
});

test("retoma as 19 fases, gira o ponteiro, liga a constelação e desfaz o eclipse", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          stars: Array(19).fill(3),
          days: ["2025-12-10"],
          best: 2045,
          sky: { words: { light: { box: 3, at: 1000 } }, charts: {} },
        }),
      ),
    key,
  );
  await page.reload();
  await button(page, "Jogar").tap();
  await expect(page.locator(".q-middle")).toContainText("Fase 20");
  await expect(page.locator(".nc-board")).toBeVisible();
  const dial = (await page.locator(".nc-board").boundingBox())!;
  await page.mouse.move(dial.x + dial.width / 2, dial.y + dial.height / 2);
  await page.mouse.down();
  await page.mouse.move(dial.x + dial.width / 2, dial.y + dial.height * 0.14, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator(".nc-help.right")).toBeVisible();
  await choose(page, "night", "Noite");
  await choose(page, "seasons", "Estações");
  await choose(page, "years", "Anos");
  await finishQuest(page, 19);
  await expect(page.locator(".q-victory")).toContainText("+50 XP");
  await button(page, "Próxima fase").tap();
  await expect(page.locator(".nc-trail")).toBeVisible();
  // A continuous stroke connects the stars even when their positions change.
  const sentence = missions[20].phrase.split(" ");
  for (const [i, word] of sentence.entries()) {
    const box = (await button(page, word).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
    if (i === 0) await page.mouse.down();
    await expect(page.locator(".nc-target.lit")).toHaveCount(i + 1);
  }
  await page.mouse.up();
  await expect(page.locator(".nc-phrase")).toHaveText(missions[20].phrase);
  await finishQuest(page, 20);
  await expect(page.locator(".q-victory")).toContainText("+50 XP");
  await button(page, "Próxima fase").tap();
  await choose(page, "the greater light", "Sol");
  await choose(page, "the lesser light", "Lua");
  await choose(page, "to rule the night", "Lua");
  await choose(page, "to rule the day", "Sol");
  await choose(page, "the stars", "Estrelas");
  await finishQuest(page, 21);
  await expect(page.locator(".q-victory")).toContainText("+50 XP");
  await button(page, "Voltar ao mapa").tap();
  await expect(page.locator(".j-map")).toBeVisible();
  await page.reload();
  await expect(page.locator(".j-map")).toBeVisible();
  const save = await saved(page);
  expect(save.stars.slice(0, 22)).toEqual(Array(22).fill(3));
  expect(save.best).toEqual(2045);
  expect(save.sky.words.light.box).toEqual(3);
  expect(save.days).toContain("2025-12-10");
});
