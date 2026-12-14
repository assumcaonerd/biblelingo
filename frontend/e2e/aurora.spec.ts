import { test, expect, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function drag(page: Page, selector: string, label: string) {
  const source = page.locator(selector);
  const target = button(page, label);
  await expect(source).toBeVisible();
  await expect(target).toBeVisible();
  const from = (await source.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await page.mouse.up();
}

async function fly(page: Page, dragFirst: boolean) {
  const flight = [
    ["set", "colocou"],
    ["them", "as luzes"],
    ["sky", "céu"],
    ["earth", "terra"],
  ];
  for (const [cue, answer] of flight) {
    await expect(page.locator(".da-cue mark")).toHaveText(cue);
    if (dragFirst && cue === "set") await drag(page, ".da-balloon", answer);
    else await button(page, answer).tap();
    await expect(page.locator(".da-help.right")).toBeVisible();
  }
}

async function sortLights(page: Page) {
  const targets = new Map([
    ["day", "Dia"],
    ["night", "Noite"],
    ["light", "Dia"],
    ["darkness", "Noite"],
    ["greater", "Dia"],
    ["lesser", "Noite"],
  ]);
  // A ordem varia a cada partida. Cada pista deve aparecer uma única vez.
  for (let round = 0; round < 6; round++) {
    await expect(page.locator(".da-help:not(.right)")).toHaveCount(1);
    const cue = (await page.locator(".da-cue mark").textContent())!.trim();
    expect(targets.has(cue), `Pista inesperada ou repetida: ${cue}`).toBe(true);
    const answer = targets.get(cue)!;
    targets.delete(cue);
    if (round === 0) await drag(page, ".da-scroll", answer);
    else await button(page, answer).tap();
    await expect(page.locator(".da-help.right")).toBeVisible();
  }
}

async function echo(page: Page) {
  const ready = page.locator(".da-echo[data-state='ready']");
  const patterns = [
    ["tarde", "manhã"],
    ["manhã", "quarto", "dia"],
    ["tarde", "manhã", "quarto", "dia"],
  ];
  for (const [round, pattern] of patterns.entries()) {
    await expect(ready).toBeVisible();
    if (round === 0) {
      await button(page, "Repetir sequência").tap();
      await expect(page.locator(".da-echo[data-state='listen']")).toBeVisible();
      await expect(ready).toBeVisible();
    }
    for (const beat of pattern) await button(page, beat).tap();
    await expect(page.locator(".da-help.right")).toBeVisible();
    await expect(page.locator(".da-help.right")).toBeHidden();
  }
}

test("o treino da Aurora corrige o erro e agenda a revisão sem liberar fases ou XP", async ({ page }) => {
  test.setTimeout(160000);
  await page.goto("/jogar?modo=aurora");
  await expect(page.locator(".q-middle")).toContainText("Treino 23");
  await expect(page.locator(".da-cue mark")).toHaveText("set");
  await button(page, "chamou").tap();
  await expect(page.getByRole("status")).toContainText("colocou");
  await fly(page, false);
  await finishQuest(page, 22);
  await expect(page.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
  await button(page, "Próximo treino").tap();
  await expect(page.locator(".q-middle")).toContainText("Treino 24");
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  expect(save.sky.words.set.box).toBe(0);
});

test("retoma 22 fases, conduz o balão, separa as luzes e repete o Eco da Aurora", async ({ page }) => {
  test.setTimeout(160000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const previous = {
    stars: Array(22).fill(3),
    best: 2045,
    days: ["2025-12-10"],
    guardians: [2, 1, 3, 0, 0, 0, 0, 0, 0],
    sky: { words: { light: { box: 3, at: 1000 } }, charts: { "2025-12-10": 4 } },
  };
  await page.evaluate(({ k, save }) => localStorage.setItem(k, JSON.stringify(save)), {
    k: key,
    save: previous,
  });
  await page.reload();
  await button(page, "Jogar").tap();
  const rounds = [() => fly(page, true), () => sortLights(page), () => echo(page)];
  for (const [index, play] of rounds.entries()) {
    const level = 22 + index;
    await expect(page.locator(".q-middle")).toContainText(`Fase ${level + 1}`);
    await play();
    await finishQuest(page, level);
    await expect(page.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
    await expect(page.locator(".q-card")).toContainText(`Gênesis 1:${17 + index}`);
    await button(page, index === rounds.length - 1 ? "Voltar ao mapa" : "Próxima fase").tap();
  }
  await expect(page.locator(".j-map")).toBeVisible();
  await page.reload();
  await expect(page.locator(".j-map")).toBeVisible();
  const save = await saved(page);
  expect(save.stars.slice(0, 25)).toEqual(Array(25).fill(3));
  expect(save.best).toBe(previous.best);
  expect(save.guardians).toEqual(previous.guardians);
  expect(save.sky).toEqual(previous.sky);
  expect(save.days).toContain(previous.days[0]);
});

test("a 67ª estrela libera Lumi da Aurora e a carta da fase 23 abre o Santuário", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const appearance = page.getByRole("button", { name: /Lumi da Aurora/ });
  for (const earned of [0, 1]) {
    const stars = missions.map((_, i) => (i < 22 ? 3 : i === 22 ? earned : 0));
    await page.evaluate(
      ({ key, stars }) => localStorage.setItem(key, JSON.stringify({ stars, best: 0, days: [] })),
      { key, stars },
    );
    await page.reload();
    await button(page, "Tesouros de Lumi, " + (66 + earned) + " estrelas").tap();
    if (earned) {
      await appearance.tap();
      await expect(appearance).toHaveAttribute("aria-pressed", "true");
    } else {
      await expect(appearance).toBeDisabled();
      await expect(appearance).toContainText("67 estrelas");
    }
    await button(page, "Fechar").tap();
  }
  await button(page, "Coleção").tap();
  await button(page, "Carta 23, O voo de Lumi").tap();
  await page.getByRole("link", { name: "Ouvir Gênesis 1:17" }).tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-web-17.mp3/);
});
