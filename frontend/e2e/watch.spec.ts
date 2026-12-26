import { expect, test, type Locator, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { recall, watchFor, type Watch } from "../src/game/watch";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });
const key = "biblelingo.journey.1.guest";
const first = 54;
const btn = (p: Page | Locator, name: string) => p.getByRole("button", { name, exact: true });
const link = (verse: number) => "/santuario?livro=psalms&capitulo=91&verso=" + verse;
const saved = (p: Page) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);

async function shoot(p: Page, board: Locator, target: Locator) {
  const from = (await board.boundingBox())!;
  const to = (await target.boundingBox())!;
  await p.mouse.move(from.x + from.width * 0.5, from.y + from.height * 0.78);
  await p.mouse.down();
  await p.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 9 });
  await expect(target).toHaveClass(/aim/);
  await p.mouse.up();
}

async function opening(p: Page, game: Watch | typeof recall, training: boolean) {
  const { kind, steps } = game;
  const board = p.locator(".wt-" + kind);
  const mark = p.locator(".rs-cue mark");
  const meter = p.locator(".rs-meter .lit");
  await expect(board).toBeVisible();
  await expect(meter).toHaveCount(0);
  const cards = board.getByRole("button");
  const original = await cards.allTextContents();
  if (kind === "memory") {
    expect(original.slice().sort()).toEqual(["arrow", "eyes", "noonday", "right"]);
    await expect(p.locator(".quest audio")).toHaveJSProperty("paused", true);
  }
  for (const [i, step] of steps.entries()) {
    const name = kind === "dial" ? step.meaning : step.word;
    const answer = btn(board, name);
    await expect(mark).toHaveText(kind === "dial" ? step.word : "___");
    if (kind === "memory") {
      await expect(p.locator(".rs-head small")).toHaveText("Salmo 91 · Versículo " + (i + 5));
      await expect(board.locator("button span")).toHaveText(original);
      expect(await answer.getAttribute("style")).toContain("/game/story-" + (first + i) + ".webp");
    }
    if (kind === "stars" || kind === "memory") await expect(board.locator("button:disabled")).toHaveCount(i);
    if (training && i === 0) {
      await cards
        .filter({ hasNotText: new RegExp("^" + name + "$") })
        .first()
        .tap();
      await expect(p.locator(".rs-guide.wrong")).toContainText(step.meaning);
      await expect(meter).toHaveCount(0);
    }
    if (kind === "bow" && !training && i % 2 === 0) await shoot(p, board, answer);
    else await answer.tap();
    const feedback = p.locator(".rs-guide.right");
    await expect(feedback).toHaveText(step.feedback);
    await expect(mark).toHaveText(step.word);
    await expect(meter).toHaveCount(i + 1);
    await expect(answer).toHaveClass(/lit/);
    if (kind === "bow") await expect(board.locator("path.hit")).toHaveCount(1);
    if (kind === "dial" && i + 1 === steps.length)
      await expect(board.locator(".wt-dusk")).toHaveCSS("opacity", "0");
    if (kind === "lens" && i + 1 === steps.length)
      await expect(board.locator(".wt-view > div")).toHaveCSS("filter", "blur(0px)");
    if (kind === "stars") {
      const complete = i + 1 === steps.length;
      await expect(board.locator("line")).toHaveCount(complete ? steps.length : i);
      await expect(board).toHaveAttribute("data-done", String(complete));
    }
    if (kind === "memory") await expect(answer.locator("b")).toHaveText(String(i + 5));
    await expect(feedback).toBeHidden();
  }
}

async function play(p: Page, training: boolean) {
  for (let verse = 5; verse <= 8; verse++) {
    const level = first + verse - 5;
    await expect(p.locator(".q-middle")).toContainText((training ? "Treino " : "Fase ") + (level + 1));
    await expect(p.locator(".rs-head small")).toHaveText("Salmos 91:" + verse);
    await opening(p, watchFor(missions[level])!, training);
    if (verse === 8) await opening(p, recall, training);
    await finishQuest(p, level);
    await expect(p.locator(".q-card")).toContainText("Salmos 91:" + verse);
    await expect(p.getByRole("link", { name: "Ouvir o versículo e praticar a voz" })).toHaveAttribute(
      "href",
      link(verse),
    );
    if (training) {
      await expect(p.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
      await btn(p, verse === 8 ? "Concluir treino" : "Próximo treino").tap();
    } else {
      await expect(p.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
      await btn(p, verse === 8 ? "Voltar ao mapa" : "Próxima fase").tap();
    }
  }
  await expect(p.locator(".j-map")).toBeVisible();
}

test("o treino da Vigília guarda os erros das quatro fases e da memória sem conceder estrelas", async ({
  page,
}) => {
  test.setTimeout(260000);
  await page.goto("/jogar?modo=vigilia");
  await play(page, true);
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map(() => 0));
  expect(state.days).toEqual([]);
  for (const word of ["night", "walks", "thousand", "look", "arrow"])
    expect(state.sky.words[word].box).toBe(0);
});

test("errar no atalho de teste da Vigília preserva a revisão da partida principal", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const old = {
    stars: Array(first).fill(3),
    days: [],
    best: 2000,
    sky: { words: { night: { box: 5, at: Date.now() } }, charts: {} },
  };
  await page.evaluate(({ key, old }) => localStorage.setItem(key, JSON.stringify(old)), { key, old });
  await page.goto("/jogar?teste=1&modo=vigilia");
  await btn(page.locator(".wt-bow"), "day").tap();
  await expect(page.locator(".rs-guide.wrong")).toContainText("noite");
  await page.reload();
  await expect(page.locator(".wt-bow")).toBeVisible();
  expect(await saved(page)).toEqual(old);
});

test("retoma 54 fases, conclui a Vigília por gesto e toque e libera a 174ª estrela", async ({ page }) => {
  test.setTimeout(260000);
  const old = {
    stars: Array(first).fill(3),
    days: ["2025-12-10"],
    best: 2000,
    sky: {
      words: { night: { box: 5, at: Date.now() }, shepherd: { box: 3, at: 1800 } },
      charts: { "2025-12-10": 3 },
    },
    river: [
      { hits: 6, score: 900, pearls: 4 },
      { hits: 0, score: 0, pearls: 0 },
      { hits: 0, score: 0, pearls: 0 },
    ],
    guardians: [3, 2, 1, 0, 0, 0, 0, 0, 0],
  };
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  await page.evaluate(({ key, old }) => localStorage.setItem(key, JSON.stringify(old)), { key, old });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 16 · Torre da Vigília");
  await btn(page, "Tesouros de Lumi, 162 estrelas").tap();
  await expect(btn(page, "Lumi da Vigília 163 estrelas")).toBeDisabled();
  await btn(page, "Fechar").tap();
  await btn(page, "Jogar").tap();
  await play(page, false);
  await page.reload();
  await btn(page, "Tesouros de Lumi, 174 estrelas").tap();
  await btn(page, "Lumi da Vigília Usar").tap();
  await expect(btn(page, "Lumi da Vigília Em uso")).toHaveAttribute("aria-pressed", "true");
  expect(await saved(page)).toMatchObject({
    ...old,
    stars: missions.map((_, i) => (i < 58 ? 3 : 0)),
    days: expect.arrayContaining(old.days),
  });
  await btn(page, "Fechar").tap();
  await btn(page, "Coleção").tap();
  await btn(page, "Carta 58, Com seus olhos").tap();
  const read = page.getByRole("link", { name: "Ouvir Salmos 91:8", exact: true });
  await expect(read).toHaveAttribute("href", link(8));
  await read.tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /psalms-91-web-8\.mp3$/);
});

test("o portal do Rio de Luz deixa a fase 56 acessível por toque em telas estreitas", async ({ page }) => {
  await page.addInitScript(
    ({ key, first }) => {
      localStorage.setItem(key, JSON.stringify({ stars: Array(first).fill(3), days: [], best: 0 }));
    },
    { key, first },
  );
  await page.goto("/jogar");
  await expect(page.locator('.j-map[data-world="vigilia"]')).toBeVisible();
  const stage = page.getByRole("button", { name: /^Fase 56, Ao meio-dia/ });
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await stage.tap({ trial: true });
  }
});
