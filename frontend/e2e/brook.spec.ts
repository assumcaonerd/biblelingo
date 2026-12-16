import { expect, test, type Locator, type Page } from "@playwright/test";
import { memory, paths, roots } from "../src/game/brook";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });
const storage = "biblelingo.journey.1.guest";
const btn = (p: Page | Locator, name: string) => p.getByRole("button", { name, exact: true });
const saved = (p: Page) => p.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storage);
const link = (verse: number) => "/santuario?livro=psalms&capitulo=1&verso=" + verse;

async function water(p: Page, board: Locator, answer: Locator) {
  await expect(answer).toBeVisible();
  const from = (await board.boundingBox())!;
  const to = (await answer.boundingBox())!;
  await p.mouse.move(from.x + from.width / 2, from.y + from.height * 0.85);
  await p.mouse.down();
  await p.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  const drop = (await board.locator(".bk-drop").boundingBox())!;
  expect(drop.y + drop.height).toBeLessThan(to.y);
  await expect(answer).toHaveClass("lit");
  await p.mouse.up();
}

async function opening(p: Page, training: boolean, kind: "paths" | "memory" | "roots") {
  const board = p.locator(".bk-" + kind);
  const mark = p.locator(".rs-cue mark");
  const lit = p.locator(".rs-meter .lit");
  await expect(board).toBeVisible();
  if (kind === "memory") {
    await expect(board.locator(".bk-grid button")).toHaveCount(6);
    for (const word of [...memory.map((c) => c.word), "light"]) await expect(btn(board, word)).toBeVisible();
    const peek = btn(board, "Espiar");
    await expect(peek).toHaveAttribute("aria-pressed", "false");
    await expect(btn(board, "light")).toHaveText("");
    await peek.tap();
    await expect(btn(board, "light")).toContainText("light");
  }
  for (const [i, clue] of { paths, memory, roots }[kind].entries()) {
    await expect(mark).toHaveText(kind === "paths" ? clue.word : "___");
    const name = kind === "paths" ? clue.meaning : clue.word;
    if (training && i === 0) {
      // As alternativas mudam de posição. No pergaminho, "light" é a distração de "delight".
      const wrong =
        kind === "memory"
          ? btn(board, "light")
          : board.getByRole("button").filter({ hasNotText: name }).first();
      await wrong.tap();
      await expect(board.locator(".miss")).toBeVisible();
      await expect(p.locator(".rs-guide.wrong")).toBeVisible();
      await expect(lit).toHaveCount(i);
    }
    const answer = btn(board, name);
    if (kind === "roots" && !training && i === 0) await water(p, board, answer);
    else await answer.tap();
    const feedback = p.locator(".rs-guide.right");
    await expect(feedback).toHaveText(clue.feedback);
    await expect(mark).toHaveText(clue.word);
    await expect(lit).toHaveCount(i + 1);
    if (kind === "roots") await expect(board.locator(".bk-fruit")).toHaveCount(i + 1);
    if (kind === "paths") await expect(board.locator(".earned")).toHaveCount(Math.floor((i + 1) / 2));
    await expect(feedback).toBeHidden();
  }
}

async function play(p: Page, training: boolean) {
  for (const [i, kind] of (["paths", "memory", "roots"] as const).entries()) {
    const level = 44 + i;
    const verse = i + 1;
    await expect(p.locator(".q-middle")).toContainText((training ? "Treino " : "Fase ") + (level + 1));
    await expect(p.locator(".rs-head small")).toHaveText("Salmos 1:" + verse);
    await opening(p, training, kind);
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

test("o treino de Salmos 1 guarda os erros da trilha, do pergaminho e das raízes sem dar estrelas", async ({
  page,
}) => {
  test.setTimeout(200000);
  await page.goto("/jogar?modo=ribeiros");
  await play(page, true);
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map(() => 0));
  expect(state.days).toEqual([]);
  for (const clues of [paths, memory, roots]) expect(state.sky.words[clues[0].word].box).toBe(0);
});

test("as 44 fases viram 47 por toque e arraste, com 141 estrelas e áudios distintos dos Salmos 1 e 23", async ({
  page,
}) => {
  test.setTimeout(200000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const old = {
    stars: Array(44).fill(3),
    days: ["2025-12-10"],
    best: 2000,
    guardians: [3, 2, 1, 0, 0, 0, 0, 0, 0],
    river: Array(3).fill({ hits: 5, pearls: 10, score: 800 }),
    sky: {
      words: { breath: { box: 4, at: 1555 }, shepherd: { box: 3, at: 1800 } },
      charts: { "2025-12-10": 3 },
    },
  };
  await page.evaluate(({ storage, old }) => localStorage.setItem(storage, JSON.stringify(old)), {
    storage,
    old,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 13 · Vale dos Riachos");
  await btn(page, "Tesouros de Lumi, 132 estrelas").tap();
  await expect(btn(page, "Lumi dos Riachos 133 estrelas")).toBeDisabled();
  await btn(page, "Fechar").tap();
  await btn(page, "Jogar").tap();
  await play(page, false);
  await page.reload();
  await btn(page, "Tesouros de Lumi, 141 estrelas").tap();
  await btn(page, "Lumi dos Riachos Usar").tap();
  await expect(btn(page, "Lumi dos Riachos Em uso")).toHaveAttribute("aria-pressed", "true");
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map((_, i) => (i < 47 ? 3 : 0)));
  expect(state.days).toContain(old.days[0]);
  expect(state.best).toBe(old.best);
  expect(state.guardians).toEqual(old.guardians);
  expect(state.river).toEqual(old.river);
  expect(state.sky).toEqual(old.sky);
  await btn(page, "Fechar").tap();
  await btn(page, "Coleção").tap();
  await btn(page, "Carta 47, Raízes junto às águas").tap();
  const read = page.getByRole("link", { name: "Ouvir Salmos 1:3", exact: true });
  await expect(read).toHaveAttribute("href", link(3));
  await read.tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /psalms-1-web-3\.mp3$/);
  await page.goto("/santuario?livro=psalms&verso=3");
  await expect(page.locator("footer audio")).toHaveAttribute("src", /psalms-web-3\.mp3$/);
});
