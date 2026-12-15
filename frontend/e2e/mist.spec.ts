import { expect, test, type Locator, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { breath, field, mosaic, trail } from "../src/game/mist";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });
const storage = "biblelingo.journey.1.guest";
const btn = (p: Page | Locator, name: string) => p.getByRole("button", { name, exact: true });
const saved = (p: Page) => p.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storage);
const link = (verse: number) => "/santuario?livro=genesis&capitulo=2&verso=" + verse;

async function mistake(p: Page, wrong: Locator, completed: number) {
  await wrong.tap();
  await expect(p.locator(".rs-guide.wrong")).toBeVisible();
  await expect(p.locator(".rs-meter .lit")).toHaveCount(completed);
}

async function success(p: Page, answer?: string) {
  const feedback = p.locator(".rs-guide.right");
  await expect(feedback).toBeVisible();
  if (answer) await expect(p.locator(".rs-cue mark")).toHaveText(answer);
  await expect(feedback).toBeHidden();
}

async function reveal(p: Page, training: boolean) {
  const board = p.locator(".mg-mosaic");
  for (const [i, clue] of mosaic.entries()) {
    await expect(p.locator(".rs-cue mark")).toHaveText(clue.word);
    if (training && clue.word === "heavens") await mistake(p, btn(board, "terra"), i);
    await btn(board, clue.meaning).tap();
    await success(p);
  }
}

async function decide(p: Page, training: boolean) {
  const board = p.locator(".mg-field");
  const remaining = new Map(field.map((clue) => [clue.word, clue]));
  for (let i = 0; i < field.length; i++) {
    // The statements are shuffled independently on each visit.
    const word = (await p.locator(".rs-cue mark").innerText()).trim();
    const clue = remaining.get(word)!;
    expect(clue).toBeDefined();
    remaining.delete(word);
    const statement = board.locator(".mg-paper strong");
    await expect(statement).toHaveText(clue.phrase);
    if (word === "rain") {
      await btn(board, "Ver tradução").tap();
      await expect(board).toContainText(clue.meaning);
    }
    if (training && word === "plant") await mistake(p, btn(board, "Sim"), i);
    if (!training && (word === "plant" || word === "field")) {
      const box = (await statement.boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + (clue.trueInStory ? 80 : -80), y, { steps: 10 });
      await p.mouse.up();
    } else {
      await btn(board, clue.trueInStory ? "Sim" : "Não").tap();
    }
    await success(p);
  }
}

async function climb(p: Page, training: boolean) {
  const board = p.locator(".mg-trail");
  for (const [i, { word }] of trail.entries()) {
    await expect(p.locator(".rs-cue mark")).toHaveText("___");
    if (training && word === "up") await mistake(p, btn(board, "down"), i);
    await btn(board, word).tap();
    await success(p, word);
  }
}

async function guide(p: Page, training: boolean) {
  const board = p.locator(".mg-wind");
  for (const [i, { word }] of breath.entries()) {
    await expect(p.locator(".rs-cue mark")).toHaveText("___");
    if (training && word === "breathed") await mistake(p, btn(board, "breath"), i);
    const answer = btn(board, word);
    if (!training && word === "formed") {
      await expect(answer).toBeVisible();
      const from = (await board.boundingBox())!;
      const to = (await answer.boundingBox())!;
      await p.mouse.move(from.x + from.width / 2, from.y + from.height * 0.85);
      await p.mouse.down();
      await p.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
      await p.mouse.up();
    } else {
      await answer.tap();
    }
    await success(p, word);
  }
}

async function play(p: Page, training: boolean) {
  for (const [i, opening] of [reveal, decide, climb, guide].entries()) {
    const level = 40 + i;
    const verse = 4 + i;
    await expect(p.locator(".q-middle")).toContainText((training ? "Treino " : "Fase ") + (level + 1));
    await expect(p.locator(".rs-head small")).toHaveText("Gênesis 2:" + verse);
    await opening(p, training);
    await finishQuest(p, level);
    await expect(p.locator(".q-card")).toContainText("Gênesis 2:" + verse);
    await expect(p.getByRole("link", { name: "Ouvir o versículo e praticar a voz" })).toHaveAttribute(
      "href",
      link(verse),
    );
    if (training) {
      await expect(p.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
      await btn(p, i === 3 ? "Concluir treino" : "Próximo treino").tap();
    } else {
      await expect(p.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
      await btn(p, i === 3 ? "Voltar ao mapa" : "Próxima fase").tap();
    }
  }
  await expect(p.locator(".j-map")).toBeVisible();
}

test("o treino por toque guarda um erro de cada fase do Vale da Neblina sem alterar as conquistas", async ({
  page,
}) => {
  test.setTimeout(220000);
  await page.goto("/jogar?modo=neblina");
  await play(page, true);
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map(() => 0));
  expect(state.days).toEqual([]);
  for (const word of ["heavens", "plant", "up", "breathed"]) expect(state.sky.words[word].box).toBe(0);
});

test("a jornada retoma 40 fases, aceita arraste e toque e chega a 132 estrelas sem perder as revisões", async ({
  page,
}) => {
  test.setTimeout(220000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const old = {
    stars: Array(40).fill(3),
    days: ["2025-12-10"],
    best: 2000,
    guardians: [3, 2, 1, 0, 0, 0, 0, 0, 0],
    sky: {
      words: { heavens: { box: 4, at: 1555 }, surface: { box: 3, at: 1800 } },
      charts: { "2025-12-10": 3 },
    },
  };
  await page.evaluate(({ storage, old }) => localStorage.setItem(storage, JSON.stringify(old)), {
    storage,
    old,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 12 · Vale da Neblina");
  await btn(page, "Tesouros de Lumi, 120 estrelas").tap();
  await expect(btn(page, "Lumi da Neblina 121 estrelas")).toBeDisabled();
  await btn(page, "Fechar").tap();
  await btn(page, "Jogar").tap();
  await play(page, false);
  await page.reload();
  await btn(page, "Tesouros de Lumi, 132 estrelas").tap();
  await btn(page, "Lumi da Neblina Usar").tap();
  await expect(btn(page, "Lumi da Neblina Em uso")).toHaveAttribute("aria-pressed", "true");
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map((_, i) => (i < 44 ? 3 : 0)));
  expect(state.days).toContain(old.days[0]);
  expect(state.best).toBe(old.best);
  expect(state.guardians).toEqual(old.guardians);
  expect(state.sky).toEqual(old.sky);
  await btn(page, "Fechar").tap();
  await btn(page, "Coleção").tap();
  await btn(page, "Carta 44, Fôlego de vida").tap();
  const read = page.getByRole("link", { name: "Ouvir Gênesis 2:7", exact: true });
  await expect(read).toHaveAttribute("href", link(7));
  await read.tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-2-web-7\.mp3$/);
});
