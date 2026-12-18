import { expect, test, type Locator, type Page } from "@playwright/test";
import { balance, gust, recap, ways } from "../src/game/wind";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });
const storage = "biblelingo.journey.1.guest";
const btn = (p: Page | Locator, name: string) => p.getByRole("button", { name, exact: true });
const saved = (p: Page) => p.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storage);
const link = (verse: number) => "/santuario?livro=psalms&capitulo=1&verso=" + verse;

async function swipe(p: Page, board: Locator, answer: Locator) {
  const rect = (await board.boundingBox())!;
  const to = (await answer.boundingBox())!;
  const x = rect.x + rect.width * 0.5;
  const y = rect.y + rect.height * 0.54;
  const direction = to.x + to.width / 2 < x ? -1 : 1;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + direction * rect.width * 0.35, y, { steps: 10 });
  await p.mouse.up();
}

async function opening(p: Page, training: boolean, kind: "gust" | "balance" | "ways" | "recap") {
  const board = p.locator(".wd-" + kind);
  const mark = p.locator(".rs-cue mark");
  const lit = p.locator(".rs-meter .lit");
  await expect(board).toBeVisible();
  await expect(lit).toHaveCount(0);

  const beam = board.locator(".wd-beam");
  const cards = () =>
    board.getByRole("button").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label")));
  const deck = kind === "recap" ? await cards() : [];
  if (kind === "recap") expect(new Set(deck)).toEqual(new Set(recap.map((c) => c.word)));
  for (const [i, clue] of { gust, balance, ways, recap }[kind].entries()) {
    await expect(mark).toHaveText(kind === "balance" ? clue.word : "___");
    const name = kind === "balance" ? clue.meaning : clue.word;
    if (kind === "balance") await expect(beam).toHaveAttribute("data-tilt", "left");
    if (kind === "recap") {
      await expect(p.locator(".rs-head small")).toHaveText("Salmo 1 · Versículo " + (i + 1) + " de 6");
      await expect(board.locator("button:disabled")).toHaveCount(i);
      expect(await cards()).toEqual(deck);
    }
    const answer = btn(board, name);
    await expect(answer).toBeVisible();
    if (training && i === 0) {
      const wrong = board.getByRole("button", { name: new RegExp("^(?!" + name + "$).+") }).first();
      await wrong.tap();
      await expect(board.locator(".miss")).toBeVisible();
      await expect(p.locator(".rs-guide.wrong")).toBeVisible();
      await expect(lit).toHaveCount(i);
      if (kind === "balance") await expect(beam).toHaveAttribute("data-tilt", "right");
    }
    if (kind === "gust" && !training && i < 2) await swipe(p, board, answer);
    else await answer.tap();
    const feedback = p.locator(".rs-guide.right");
    await expect(feedback).toHaveText(clue.feedback);
    await expect(mark).toHaveText(clue.word);
    await expect(lit).toHaveCount(i + 1);
    if (kind === "balance") await expect(beam).toHaveAttribute("data-tilt", "even");
    if (kind === "recap") await expect(answer.locator("b")).toHaveText(String(i + 1));
    await expect(feedback).toBeHidden();
  }
}

async function play(p: Page, training: boolean) {
  for (const [i, kind] of (["gust", "balance", "ways"] as const).entries()) {
    const level = 47 + i;
    const verse = i + 4;
    await expect(p.locator(".q-middle")).toContainText((training ? "Treino " : "Fase ") + (level + 1));
    await expect(p.locator(".rs-head small")).toHaveText("Salmos 1:" + verse);
    await opening(p, training, kind);
    if (kind === "ways") await opening(p, training, "recap");
    await finishQuest(p, level);
    await expect(p.locator(".q-card")).toContainText("Salmos 1:" + verse);
    await expect(p.getByRole("link", { name: "Ouvir o versículo e praticar a voz" })).toHaveAttribute(
      "href",
      link(verse),
    );
    if (training) {
      await expect(p.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
      await btn(p, i === 2 ? "Concluir treino" : "Próximo treino").tap();
    } else {
      await expect(p.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
      await btn(p, i === 2 ? "Voltar ao mapa" : "Próxima fase").tap();
    }
  }
  await expect(p.locator(".j-map")).toBeVisible();
}

test("o treino da Colina dos Ventos guarda quatro erros para revisão sem dar estrelas", async ({ page }) => {
  test.setTimeout(230000);
  await page.goto("/jogar?modo=ventos");
  await play(page, true);
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map(() => 0));
  expect(state.days).toEqual([]);
  for (const clues of [gust, balance, ways, recap]) expect(state.sky.words[clues[0].word].box).toBe(0);
});

test("a jornada retoma 47 fases, completa o Salmo 1 por toque e gesto e chega a 150 estrelas", async ({
  page,
}) => {
  test.setTimeout(230000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const old = {
    stars: Array(47).fill(3),
    days: ["2025-12-10"],
    best: 2000,
    guardians: [3, 2, 1, 0, 0, 0, 0, 0, 0],
    river: Array(3).fill({ hits: 5, pearls: 10, score: 800 }),
    sky: {
      words: { stand: { box: 4, at: 1555 }, shepherd: { box: 3, at: 1800 } },
      charts: { "2025-12-10": 3 },
    },
  };
  await page.evaluate(({ storage, old }) => localStorage.setItem(storage, JSON.stringify(old)), {
    storage,
    old,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 14 · Colina dos Ventos");
  await btn(page, "Tesouros de Lumi, 141 estrelas").tap();
  await expect(btn(page, "Lumi dos Ventos 142 estrelas")).toBeDisabled();
  await btn(page, "Fechar").tap();
  await btn(page, "Jogar").tap();
  await play(page, false);
  await page.reload();
  await btn(page, "Tesouros de Lumi, 150 estrelas").tap();
  await btn(page, "Lumi dos Ventos Usar").tap();
  await expect(btn(page, "Lumi dos Ventos Em uso")).toHaveAttribute("aria-pressed", "true");
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map((_, i) => (i < 50 ? 3 : 0)));
  expect(state.days).toContain(old.days[0]);
  expect(state.best).toBe(old.best);
  expect(state.guardians).toEqual(old.guardians);
  expect(state.river).toEqual(old.river);
  expect(state.sky).toEqual(old.sky);
  await btn(page, "Fechar").tap();
  await btn(page, "Coleção").tap();
  await btn(page, "Carta 50, Os dois caminhos").tap();
  const read = page.getByRole("link", { name: "Ouvir Salmos 1:6", exact: true });
  await expect(read).toHaveAttribute("href", link(6));
  await read.tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /psalms-1-web-6\.mp3$/);
  await page.goto("/santuario?livro=psalms&verso=6");
  await expect(page.locator("footer audio")).toHaveAttribute("src", /psalms-web-6\.mp3$/);
});
