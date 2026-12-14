import { expect, test, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { growth, pearls, rings, route, type Reef } from "../src/game/reef";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function guideParrot(page: Page, answer: string) {
  const parrot = page.locator(".rf-parrot");
  const ring = button(page, answer);
  await expect(parrot).toBeVisible();
  await expect(ring).toBeVisible();
  const from = (await parrot.boundingBox())!;
  const to = (await ring.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await page.mouse.up();
}

async function playOpening(page: Page, kind: Reef["kind"], drag = false) {
  const clues = { flight: rings, sonar: pearls, school: growth, islands: route }[kind];
  const cue = page.locator(".rf-cue mark");
  const feedback = page.locator(".rf-help.right");
  await expect(cue).toBeVisible();
  if (kind === "sonar") {
    const sonar = button(page, "Sonar");
    const shell = button(page, "criaturas");
    await expect(sonar).toHaveAttribute("aria-pressed", "false");
    await expect(shell).toHaveText(/^[1-4]$/);
    await sonar.tap();
    await expect(sonar).toHaveAttribute("aria-pressed", "true");
    await expect(shell).toHaveText("criaturas");
  }
  // As conchas e as quatro primeiras ilhas mudam de ordem a cada partida.
  const pending = clues.slice();
  for (const [round, clue] of clues.entries()) {
    const word = (await cue.textContent())!.trim();
    const index = pending.findIndex((c) => c.word === word);
    expect(index, `Pista inesperada ou repetida: ${word}`).toBeGreaterThanOrEqual(0);
    if (kind === "flight" || kind === "school" || (kind === "islands" && round === 4)) {
      expect(word).toBe(clue.word);
    }
    const [current] = pending.splice(index, 1);
    await expect(page.locator(".rf-cue strong")).toHaveText(current.cue);
    if (drag && round === 0) await guideParrot(page, current.answer);
    else await button(page, current.answer).tap();
    await expect(feedback).toBeVisible();
    if (kind === "school") {
      await expect(page.locator(".rf-fish")).toHaveCount([2, 4, 12, 12][round]);
      if (round >= 2) await expect(page.locator(".rf-flock > span")).toHaveCount(round === 2 ? 2 : 5);
    }
    await expect(feedback).toBeHidden();
  }
}

test("o treino do Arquipélago ensina fly e salva o erro para revisão sem liberar XP", async ({ page }) => {
  test.setTimeout(100000);
  await page.goto("/jogar?modo=arquipelago");
  await expect(page.locator(".q-middle")).toContainText("Treino 26");
  await expect(page.locator(".rf-cue mark")).toHaveText("fly");
  await button(page, "nadar").tap();
  await expect(page.locator(".rf-help[role=status]")).toContainText("voar");
  await playOpening(page, "flight");
  await finishQuest(page, 25);
  await expect(page.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
  await button(page, "Próximo treino").tap();
  await expect(page.locator(".q-middle")).toContainText("Treino 27");
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  expect(save.sky.words.fly.box).toBe(0);
});

test("retoma 25 fases e completa voo, sonar, cardume e ilhas sem perder conquistas", async ({ page }) => {
  test.setTimeout(210000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const previous = {
    stars: Array(25).fill(3),
    best: 2045,
    days: ["2025-12-10"],
    guardians: [2, 1, 3, 0, 0, 0, 0, 0, 0],
    river: [
      { hits: 5, pearls: 13, score: 985 },
      { hits: 0, pearls: 0, score: 0 },
      { hits: 0, pearls: 0, score: 0 },
    ],
    sky: { words: { light: { box: 3, at: 1000 } }, charts: { "2025-12-10": 4 } },
  };
  await page.evaluate(({ key, save }) => localStorage.setItem(key, JSON.stringify(save)), { key, save: previous });
  await page.reload();
  await expect(page.locator(".j-node")).toHaveCount(4);
  await button(page, "Jogar").tap();
  const challenges = ["flight", "sonar", "school", "islands"] as const;
  for (const [index, kind] of challenges.entries()) {
    const level = 25 + index;
    await expect(page.locator(".q-middle")).toContainText(`Fase ${level + 1}`);
    await playOpening(page, kind, index === 0);
    await finishQuest(page, level);
    await expect(page.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
    await expect(page.locator(".q-card")).toContainText(`Gênesis 1:${20 + index}`);
    await button(page, index === challenges.length - 1 ? "Voltar ao mapa" : "Próxima fase").tap();
  }
  await expect(page.locator(".j-map")).toBeVisible();
  await page.reload();
  await expect(button(page, "Tesouros de Lumi, 87 estrelas")).toBeVisible();
  const save = await saved(page);
  expect(save.stars.slice(0, 29)).toEqual(Array(29).fill(3));
  expect(save.best).toBe(previous.best);
  expect(save.guardians).toEqual(previous.guardians);
  expect(save.river).toEqual(previous.river);
  expect(save.sky).toEqual(previous.sky);
  expect(save.days).toContain(previous.days[0]);
});

test("a 76ª estrela libera Lumi das Marés e a carta 26 abre Gênesis 1:20", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const appearance = page.getByRole("button", { name: /Lumi das Marés/ });
  for (const earned of [0, 1]) {
    const stars = missions.map((_, i) => (i < 25 ? 3 : i === 25 ? earned : 0));
    await page.evaluate(
      ({ key, stars }) => localStorage.setItem(key, JSON.stringify({ stars, best: 0, days: [] })),
      { key, stars },
    );
    await page.reload();
    await button(page, "Tesouros de Lumi, " + (75 + earned) + " estrelas").tap();
    if (earned) {
      await appearance.tap();
      await expect(appearance).toHaveAttribute("aria-pressed", "true");
    } else {
      await expect(appearance).toBeDisabled();
      await expect(appearance).toContainText("76 estrelas");
    }
    await button(page, "Fechar").tap();
  }
  await button(page, "Coleção").tap();
  await button(page, "Carta 26, Voo rasante").tap();
  await page.getByRole("link", { name: "Ouvir Gênesis 1:20" }).tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-web-20\.mp3$/);
});
