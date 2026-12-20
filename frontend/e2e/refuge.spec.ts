import { expect, test, type Locator, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { recall, refugeFor, type Refuge } from "../src/game/refuge";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });
const key = "biblelingo.journey.1.guest";
const first = 50;
const btn = (p: Page | Locator, name: string) => p.getByRole("button", { name, exact: true });
const link = (verse: number) => "/santuario?livro=psalms&capitulo=91&verso=" + verse;
const saved = (p: Page) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);

async function drag(p: Page, board: Locator, destination: Locator) {
  const from = (await board.boundingBox())!;
  const to = (await destination.boundingBox())!;
  await p.mouse.move(from.x + from.width * 0.5, from.y + from.height * 0.76);
  await p.mouse.down();
  await p.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 9 });
  await expect(destination).toHaveClass(/aim/);
  await p.mouse.up();
}

async function opening(p: Page, game: Refuge | typeof recall, training: boolean) {
  const { kind, steps } = game;
  const board = p.locator(".rf-" + kind);
  const mark = p.locator(".rs-cue mark");
  const meter = p.locator(".rs-meter .lit");
  await expect(board).toBeVisible();
  await expect(meter).toHaveCount(0);
  const cards = board.getByRole("button");
  const original = await cards.allTextContents();
  if (kind === "memory") {
    expect(original.slice().sort()).toEqual(["fortress", "shadow", "snare", "wings"]);
    await expect(p.locator(".quest audio")).toHaveJSProperty("paused", true);
  }
  for (const [i, step] of steps.entries()) {
    const name = kind === "gate" ? step.meaning : step.word;
    await expect(mark).toHaveText(kind === "gate" ? step.word : "___");
    if (kind === "memory") {
      await expect(p.locator(".rs-head small")).toHaveText("Salmo 91 · Versículo " + (i + 1) + " de 4");
      await expect(board.locator("button span")).toHaveText(original);
    }
    if (kind === "gate" || kind === "snare" || kind === "memory")
      await expect(board.locator("button:disabled")).toHaveCount(i);
    if (training && i === 0) {
      await board
        .getByRole("button", { name: new RegExp("^(?!" + name + "$).+") })
        .first()
        .tap();
      await expect(p.locator(".rs-guide.wrong")).toContainText(step.meaning);
      await expect(meter).toHaveCount(0);
    }
    const answer = btn(board, name);
    if (!training && i % 2 === 0 && (kind === "shade" || kind === "shield")) await drag(p, board, answer);
    else await answer.tap();
    const feedback = p.locator(".rs-guide.right");
    await expect(feedback).toHaveText(step.feedback);
    await expect(mark).toHaveText(step.word);
    await expect(meter).toHaveCount(i + 1);
    if (kind === "gate" || kind === "shield") await expect(board.locator(".set")).toHaveCount(i + 1);
    if (kind === "snare" && i < steps.length - 1) await expect(board.locator("path.cut")).toHaveCount(i + 1);
    if (kind === "memory") await expect(answer.locator("b")).toHaveText(String(i + 1));
    await expect(feedback).toBeHidden();
  }
}

async function play(p: Page, training: boolean) {
  for (let verse = 1; verse <= 4; verse++) {
    const level = first + verse - 1;
    await expect(p.locator(".q-middle")).toContainText((training ? "Treino " : "Fase ") + (level + 1));
    await expect(p.locator(".rs-head small")).toHaveText("Salmos 91:" + verse);
    await opening(p, refugeFor(missions[level])!, training);
    if (verse === 4) await opening(p, recall, training);
    await finishQuest(p, level);
    await expect(p.locator(".q-card")).toContainText("Salmos 91:" + verse);
    await expect(p.getByRole("link", { name: "Ouvir o versículo e praticar a voz" })).toHaveAttribute(
      "href",
      link(verse),
    );
    if (training) {
      await expect(p.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
      await btn(p, verse === 4 ? "Concluir treino" : "Próximo treino").tap();
    } else {
      await expect(p.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
      await btn(p, verse === 4 ? "Voltar ao mapa" : "Próxima fase").tap();
    }
  }
  await expect(p.locator(".j-map")).toBeVisible();
}

test("o treino do Monte do Refúgio guarda erros para revisão sem conceder estrelas", async ({ page }) => {
  test.setTimeout(260000);
  await page.goto("/jogar?modo=refugio");
  await play(page, true);
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map(() => 0));
  expect(state.days).toEqual([]);
  for (const word of ["dwells", "say", "deliver", "cover", "shadow"])
    expect(state.sky.words[word].box).toBe(0);
});

test("retoma 50 fases, conclui o Monte do Refúgio por gesto e toque e libera a 162ª estrela", async ({
  page,
}) => {
  test.setTimeout(260000);
  const old = {
    stars: Array(50).fill(3),
    days: ["2025-12-10"],
    best: 2000,
    sky: {
      words: { shadow: { box: 4, at: 1555 }, shepherd: { box: 3, at: 1800 } },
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
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 15 · Monte do Refúgio");
  await btn(page, "Tesouros de Lumi, 150 estrelas").tap();
  await expect(btn(page, "Lumi do Refúgio 151 estrelas")).toBeDisabled();
  await btn(page, "Fechar").tap();
  await btn(page, "Jogar").tap();
  await play(page, false);
  await page.reload();
  await btn(page, "Tesouros de Lumi, 162 estrelas").tap();
  await btn(page, "Lumi do Refúgio Usar").tap();
  await expect(btn(page, "Lumi do Refúgio Em uso")).toHaveAttribute("aria-pressed", "true");
  const state = await saved(page);
  expect(state).toMatchObject({
    ...old,
    stars: missions.map((_, i) => (i < 54 ? 3 : 0)),
    days: expect.arrayContaining(old.days),
  });
  await btn(page, "Fechar").tap();
  await btn(page, "Coleção").tap();
  await btn(page, "Carta 54, Sob as asas").tap();
  const read = page.getByRole("link", { name: "Ouvir Salmos 91:4", exact: true });
  await expect(read).toHaveAttribute("href", link(4));
  await read.tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /psalms-91-web-4\.mp3$/);
});
