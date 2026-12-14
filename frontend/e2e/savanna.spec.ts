import { expect, test, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";
import { uniqueEmail } from "./helpers";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);

async function waitForSuccess(page: Page) {
  const feedback = page.locator(".sv-help.right");
  await expect(feedback).toBeVisible();
  await expect(feedback).toBeHidden();
}

async function safari(page: Page) {
  const subjects = new Map([
    ["livestock", ["Bezerro", "Ovelha"]],
    ["creeping", ["Lagartixa", "Caracol"]],
    ["animals", ["Zebra", "Elefante"]],
  ]);
  const cue = page.locator(".sv-cue mark");
  await expect(cue).toHaveText("livestock");
  // A ordem das pistas muda, e a mesma foto não pode valer duas vezes.
  for (let i = 0; i < 6; i++) {
    const word = (await cue.textContent())!.trim();
    const animal = subjects.get(word)?.shift();
    expect(animal, `Pista inesperada ou sem animais restantes: ${word}`).toBeDefined();
    await button(page, animal!).tap();
    await waitForSuccess(page);
  }
}

async function trace(page: Page, stones: string[]) {
  const path = await Promise.all(
    stones.map(async (word) => {
      const stone = button(page, word);
      await expect(stone).toBeVisible();
      const box = (await stone.boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }),
  );
  await page.mouse.move(path[0].x, path[0].y);
  await page.mouse.down();
  for (const point of path.slice(1)) await page.mouse.move(point.x, point.y, { steps: 10 });
  await page.mouse.up();
}

async function tracks(page: Page, drag: boolean) {
  for (const word of ["animals", "creeps", "livestock"]) {
    await expect(page.locator(".sv-cue mark")).toHaveText(word);
    const stones = ["after", word === "creeps" ? "its" : "their", "kind"];
    if (drag && word === "animals") await trace(page, stones);
    else
      for (const stone of stones) {
        if (!drag && stone === "its") {
          await button(page, "their").tap();
          await expect(page.locator(".sv-help.wrong")).toContainText("singular");
        }
        await button(page, stone).tap();
      }
    await waitForSuccess(page);
  }
}

test("o treino da Savana corrige livestock e agenda revisão sem liberar fases ou XP", async ({ page }) => {
  test.setTimeout(140000);
  await page.goto("/jogar?modo=savana");
  await expect(page.locator(".q-middle")).toContainText("Treino 30");
  await expect(page.locator(".sv-cue mark")).toHaveText("livestock");
  await button(page, "Zebra").tap();
  await expect(page.locator(".sv-help")).toContainText("gado");
  await safari(page);
  await finishQuest(page, 29);
  await expect(page.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
  await button(page, "Próximo treino").tap();
  await expect(page.locator(".q-middle")).toContainText("Treino 31");
  await tracks(page, false);
  await finishQuest(page, 30);
  await button(page, "Concluir treino").tap();
  await expect(page.locator(".j-map")).toBeVisible();
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  expect(save.sky.words.livestock.box).toBe(0);
  expect(save.sky.words.its.box).toBe(0);
  expect(save.sky.words.their).toBeUndefined();
});

test("retoma 29 fases, fotografa os animais e traça after their kind sem perder conquistas", async ({
  page,
}) => {
  test.setTimeout(140000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const previous = {
    stars: Array(29).fill(3),
    best: 2045,
    days: ["2025-12-10"],
    guardians: [2, 1, 3, 0, 0, 0, 0, 0, 0],
    river: [
      { hits: 5, pearls: 13, score: 985 },
      { hits: 0, pearls: 0, score: 0 },
      { hits: 0, pearls: 0, score: 0 },
    ],
    sky: { words: { fly: { box: 3, at: 1000 } }, charts: { "2025-12-10": 4 } },
  };
  await page.evaluate(({ key, save }) => localStorage.setItem(key, JSON.stringify(save)), {
    key,
    save: previous,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 8 · Savana das Pegadas");
  await expect(page.locator(".j-node")).toHaveCount(2);
  await button(page, "Jogar").tap();
  for (const level of [29, 30]) {
    await expect(page.locator(".q-middle")).toContainText(`Fase ${level + 1}`);
    if (level === 29) await safari(page);
    else await tracks(page, true);
    await finishQuest(page, level);
    await expect(page.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
    await expect(page.locator(".q-card")).toContainText(`Gênesis 1:${level === 29 ? 24 : 25}`);
    await button(page, level === 29 ? "Próxima fase" : "Voltar ao mapa").tap();
  }
  await expect(page.locator(".j-map")).toBeVisible();
  await page.reload();
  await expect(button(page, "Tesouros de Lumi, 93 estrelas")).toBeVisible();
  const save = await saved(page);
  expect(save.stars.slice(0, 31)).toEqual(Array(31).fill(3));
  expect(save.best).toBe(previous.best);
  expect(save.guardians).toEqual(previous.guardians);
  expect(save.river).toEqual(previous.river);
  expect(save.sky).toEqual(previous.sky);
  expect(save.days).toContain(previous.days[0]);
});

test("a 88ª estrela libera Lumi da Savana e a carta 30 abre Gênesis 1:24", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  for (const earned of [0, 1]) {
    const stars = missions.map((_, i) => (i < 29 ? 3 : i === 29 ? earned : 0));
    await page.evaluate(
      ({ key, stars }) => localStorage.setItem(key, JSON.stringify({ stars, best: 0, days: [] })),
      { key, stars },
    );
    await page.reload();
    await button(page, "Tesouros de Lumi, " + (87 + earned) + " estrelas").tap();
    if (earned) {
      await button(page, "Lumi da Savana Usar").tap();
      await expect(button(page, "Lumi da Savana Em uso")).toHaveAttribute("aria-pressed", "true");
    } else {
      await expect(button(page, "Lumi da Savana 88 estrelas")).toBeDisabled();
    }
    await button(page, "Fechar").tap();
  }
  await button(page, "Coleção").tap();
  await button(page, "Carta 30, Safári de fotos").tap();
  await page.getByRole("link", { name: "Ouvir Gênesis 1:24", exact: true }).tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-web-24\.mp3$/);
});

test("a conta recupera a Savana e a revisão do servidor mesmo sem o progresso local", async ({ page }) => {
  await page.goto("/auth");
  await button(page, "Criar conta").tap();
  await page.getByLabel("Email").fill(uniqueEmail("savana"));
  await page.getByLabel("Senha").fill("secret123");
  const registered = page.waitForResponse((r) => r.url().endsWith("/v1/auth/register") && r.status() === 201);
  await page.locator("form").getByRole("button", { name: "Criar conta" }).tap();
  const { user } = await (await registered).json();
  await expect(page.getByRole("heading", { name: /Olá/ })).toBeVisible();
  const accountKey = "biblelingo.journey.1." + user.id;
  const previous = {
    stars: Array(29).fill(3),
    best: 1820,
    days: ["2025-12-10"],
    sky: { words: { light: { at: 1000, box: 4 } }, charts: {} },
  };
  await page.evaluate(([k, s]) => localStorage.setItem(k, s), [accountKey, JSON.stringify(previous)]);
  await page.goto("/jogar?modo=savana");
  await expect(page.locator(".q-middle")).toContainText("Fase 30");
  const written = page.waitForResponse(
    (r) =>
      r.url().endsWith("/v1/journey") &&
      r.request().method() === "POST" &&
      r.request().postDataJSON().sky?.words?.livestock,
  );
  await button(page, "Zebra").tap();
  expect((await written).ok()).toBe(true);
  await page.evaluate((k) => localStorage.removeItem(k), accountKey);
  const restored = page.waitForResponse(
    (r) => r.url().endsWith("/v1/journey") && r.request().method() === "GET",
  );
  await page.reload();
  const remote = await (await restored).json();
  expect(remote.stars).toEqual(missions.map((_, i) => (i < 29 ? 3 : 0)));
  expect(remote.best).toBe(previous.best);
  expect(remote.sky.words.light).toEqual(previous.sky.words.light);
  expect(remote.sky.words.livestock.box).toBe(0);
  await expect(page.locator(".q-middle")).toContainText("Fase 30");
});
