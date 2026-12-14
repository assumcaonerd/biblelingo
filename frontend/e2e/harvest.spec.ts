import { expect, test, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const days = ["light", "sky", "seed", "stars", "birds", "man"];

async function advance(page: Page) {
  const feedback = page.locator(".hv-help.right");
  await expect(feedback).toBeVisible();
  await expect(feedback).toBeHidden();
}

async function orchard(page: Page, training: boolean) {
  const rounds = [
    ["seed", "semente"],
    ["tree", "árvore"],
    ["fruit", "fruto"],
    ["food", "alimento"],
  ];
  for (const [word, answer] of rounds) {
    await expect(page.locator(".hv-cue mark")).toHaveText(word);
    if (training && word === "seed") {
      await page
        .locator(".hv-orchard")
        .getByRole("button", { name: /^(árvore|fruto|alimento)$/i })
        .first()
        .tap();
      await expect(page.locator(".hv-help.wrong")).toBeVisible();
      await expect(page.locator(".hv-cue mark")).toHaveText("seed");
    }
    await button(page, answer).tap();
    await advance(page);
  }
}

async function trails(page: Page, training: boolean) {
  const paths = page.locator("path.hv-route");
  await expect(paths).toHaveCount(3);
  const lanes = await paths.evaluateAll((routes) => routes.map((r) => r.getAttribute("data-lane")));
  expect(lanes.sort()).toEqual(["0", "1", "2"]);
  for (const word of ["animal", "bird", "creeps"]) {
    await expect(page.locator(".hv-cue mark")).toHaveText(word);
    await expect(page.locator(`.hv-animal[data-word="${word}"]`)).toBeVisible();
    const lane = await page.locator(`path.hv-route[data-word="${word}"]`).getAttribute("data-lane");
    if (training && word === "animal") {
      await page.locator(`.hv-leaf:not([data-lane="${lane}"])`).first().tap();
      await expect(page.locator(".hv-help.wrong")).toBeVisible();
      await expect(page.locator(".hv-cue mark")).toHaveText(word);
    }
    await page.locator(`.hv-leaf[data-lane="${lane}"]`).tap();
    await advance(page);
  }
  await expect(page.locator(".hv-cue")).toContainText("every ___ herb");
  await button(page, "green").tap();
  await advance(page);
}

// Memorize only the visible faces, before the cards are turned over.
async function study(page: Page) {
  const faces = page.locator("button.hv-card strong");
  await expect(faces).toHaveCount(6);
  const order = (await faces.allTextContents()).map((text) => text.trim().toLowerCase());
  expect([...order].sort()).toEqual([...days].sort());
  expect(order).not.toEqual(days);
  return order;
}

async function memory(page: Page, training: boolean) {
  const cards = page.locator("button.hv-card");
  const order = await study(page);
  const card = (word: string) => cards.nth(order.indexOf(word));
  await button(page, "Virar cartas").tap();
  await expect(cards).toHaveCount(6);
  await expect(cards.locator("strong")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Carta virada [1-6]$/ })).toHaveCount(6);
  for (const word of days) {
    await expect(page.locator(".hv-cue mark")).toHaveText(word);
    if (training && word === "sky") {
      await card("stars").tap();
      const feedback = page.locator(".hv-help.wrong");
      await expect(feedback).toBeVisible();
      await expect(feedback).toBeHidden();
      await expect(cards.locator("strong")).toHaveText(["light"]);
      await button(page, "Rever cartas").tap();
      expect(await study(page)).toEqual(order);
      await button(page, "Virar cartas").tap();
      await expect(card("light").locator("strong")).toHaveText("light");
      await expect(cards.locator("strong")).toHaveCount(1);
    }
    await card(word).tap();
    if (word !== "man") await advance(page);
  }
  await expect(cards.locator("strong")).toHaveText(order);
  await expect(page.locator(".hv-cue mark")).toHaveText("very good");
  await expect(button(page, "Continuar")).toBeVisible();
  await expect(cards.locator("strong")).toHaveText(days);
  await expect(cards.locator("b")).toHaveText(["1", "2", "3", "4", "5", "6"]);
  await cards.first().tap();
  await expect(page.locator(".hv-help")).toContainText("luz");
  await button(page, "Continuar").tap();
}

async function playHarvest(page: Page, training: boolean) {
  for (const [i, play] of [orchard, trails, memory].entries()) {
    const level = 34 + i;
    await expect(page.locator(".q-middle")).toContainText(`${training ? "Treino" : "Fase"} ${level + 1}`);
    await play(page, training);
    await finishQuest(page, level);
    await expect(page.locator(".q-card")).toContainText(`Gênesis 1:${29 + i}`);
    if (training) {
      await expect(page.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
      await button(page, i === 2 ? "Concluir treino" : "Próximo treino").tap();
    } else {
      await expect(page.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
      await button(page, i === 2 ? "Voltar ao mapa" : "Próxima fase").tap();
    }
  }
  await expect(page.locator(".j-map")).toBeVisible();
}

test("treina a colheita, conserva o primeiro dia após um erro e agenda revisões sem dar XP", async ({
  page,
}) => {
  test.setTimeout(190000);
  await page.goto("/jogar?modo=colheita");
  await playHarvest(page, true);
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  for (const word of ["seed", "animal", "sky"]) expect(save.sky.words[word].box).toBe(0);
  expect(save.sky.words.light).toBeUndefined();
});

test("retoma 34 fases e conclui os seis dias sem perder recordes, conquistas ou revisões", async ({
  page,
}) => {
  test.setTimeout(190000);
  const previous = {
    stars: Array(34).fill(3),
    best: 2120,
    days: ["2025-12-10"],
    guardians: [2, 1, 3, 0, 0, 0, 0, 0, 0],
    river: [
      { hits: 5, pearls: 13, score: 985 },
      { hits: 0, pearls: 0, score: 0 },
      { hits: 0, pearls: 0, score: 0 },
    ],
    sky: { words: { light: { box: 3, at: 1000 }, green: { box: 4, at: 2000 } }, charts: { "2025-12-10": 4 } },
  };
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  await page.evaluate(({ key, previous }) => localStorage.setItem(key, JSON.stringify(previous)), {
    key,
    previous,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 10 · Colina da Colheita");
  await expect(page.locator(".j-node")).toHaveCount(3);
  expect((await saved(page)).stars).toEqual(missions.map((_, i) => (i < 34 ? 3 : 0)));
  await button(page, "Jogar").tap();
  await playHarvest(page, false);
  await page.reload();
  await expect(button(page, "Tesouros de Lumi, 111 estrelas")).toBeVisible();
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map((_, i) => (i < 37 ? 3 : 0)));
  expect(save.best).toBe(previous.best);
  expect(save.days).toContain(previous.days[0]);
  expect(save.guardians).toEqual(previous.guardians);
  expect(save.river).toEqual(previous.river);
  expect(save.sky).toEqual(previous.sky);
});

test("o atalho dos seis dias toca uma palavra por vez e respeita o botão de som", async ({ page }) => {
  await page.goto("/jogar?modo=seisdias");
  await expect(page.locator(".q-middle")).toContainText("Treino 37");
  const order = await study(page);
  const card = (word: string) => page.locator("button.hv-card").nth(order.indexOf(word));
  const audio = page.locator(".quest audio");
  await audio.evaluate((el: HTMLAudioElement) => {
    el.addEventListener("play", () => {
      el.dataset.plays = String(Number(el.dataset.plays ?? 0) + 1);
    });
  });
  async function heard(word: string, count: number) {
    await expect(audio).toHaveAttribute("data-plays", String(count));
    await expect(audio).toHaveJSProperty("ended", true);
    await expect(audio).toHaveJSProperty("paused", true);
    expect(await audio.evaluate((el: HTMLAudioElement) => new URL(el.currentSrc).pathname)).toBe(
      `/sanctuary/audio/words/${word}.mp3`,
    );
  }
  await card("birds").tap();
  await heard("birds", 1);
  await button(page, "Virar cartas").tap();
  await heard("light", 2);
  await card("light").tap();
  await advance(page);
  await heard("sky", 3);
  await button(page, "Desligar som").tap();
  await card("sky").tap();
  await advance(page);
  await expect(audio).toHaveAttribute("data-plays", "3");
  await expect(audio).toHaveJSProperty("paused", true);
  expect((await saved(page)).stars).toEqual(missions.map(() => 0));
});

test("a 103ª estrela libera Lumi da Colheita e a carta 35 abre Gênesis 1:29", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  for (const earned of [0, 1]) {
    const stars = missions.map((_, i) => (i < 34 ? 3 : i === 34 ? earned : 0));
    await page.evaluate(
      ({ key, stars }) => localStorage.setItem(key, JSON.stringify({ stars, best: 0, days: [] })),
      { key, stars },
    );
    await page.reload();
    await button(page, "Tesouros de Lumi, " + (102 + earned) + " estrelas").tap();
    if (earned) {
      await button(page, "Lumi da Colheita Usar").tap();
      await expect(button(page, "Lumi da Colheita Em uso")).toHaveAttribute("aria-pressed", "true");
    } else {
      await expect(button(page, "Lumi da Colheita 103 estrelas")).toBeDisabled();
    }
    await button(page, "Fechar").tap();
  }
  await button(page, "Coleção").tap();
  await button(page, "Carta 35, Cesta da provisão").tap();
  await page.getByRole("link", { name: "Ouvir Gênesis 1:29", exact: true }).tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-web-29\.mp3$/);
});

test("o seletor de mundos abre o treino dos seis dias sem saltar fases", async ({ page }) => {
  await page.goto("/jogar");
  await button(page, "Escolher mundo").tap();
  await page.getByRole("button", { name: /Os seis dias.*Treino sem XP ou estrelas/ }).tap();
  await expect(page).toHaveURL(/modo=seisdias/);
  await expect(page.locator(".q-middle")).toContainText("Treino 37");
  await study(page);
  await button(page, "Sair da fase").tap();
  await page.getByRole("dialog").getByRole("button", { name: "Sair da fase" }).tap();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 1 · Vale do Pastor");
  expect((await saved(page)).stars).toEqual(missions.map(() => 0));
});
