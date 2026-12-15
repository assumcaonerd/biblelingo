import { expect, test } from "@playwright/test";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 375, height: 667 } });

test("o visitante começa na fase 1, retoma e reinicia só o teste sem alterar a jornada principal", async ({
  page,
}) => {
  test.setTimeout(90000);
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const tap = (name: string) => btn(name).tap();
  const journal = () =>
    page.evaluate(() =>
      Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith("biblelingo."))),
    );
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  await page.evaluate(() => {
    const key = "biblelingo.journey.1.guest";
    localStorage.setItem(
      key,
      JSON.stringify({
        stars: Array(40).fill(3),
        days: ["2025-12-10"],
        best: 900,
        sky: { words: { shepherd: { box: 4, at: 1555 } }, charts: { "2025-12-10": 4 } },
        guardians: [3, 3, 2, 0, 0, 0, 0, 0, 0],
        river: [
          { hits: 3, pearls: 6, score: 500 },
          { hits: 0, pearls: 0, score: 0 },
          { hits: 0, pearls: 0, score: 0 },
        ],
      }),
    );
    localStorage.setItem(key + ".sky.round", "rodada principal");
    localStorage.setItem("biblelingo.game.audio", "off");
    localStorage.setItem("biblelingo.game.lumi", "1");
    sessionStorage.setItem("outra-chave", "preservar");
  });
  await page.reload();
  await expect(btn("Tesouros de Lumi, 120 estrelas")).toBeVisible();
  const original = await journal();
  await tap("Opções do jogo");
  await tap("Jogar desde o início");
  await tap("Começar teste");
  await expect(btn("Tesouros de Lumi, 0 estrelas")).toBeVisible();
  await expect(page.locator(".j-start")).toContainText("O bom pastor");
  await tap("Jogar");
  await expect(page.locator(".q-middle")).toContainText("Teste · Fase 1");
  await tap("Ligar som");
  await tap("vale");
  await expect(page.getByRole("status")).toContainText("pastor");
  await finishQuest(page, 0);
  await tap("Voltar ao mapa");
  await expect(page.locator(".j-start")).toContainText("Pastos verdes");
  await tap("Céu de Lumi");
  await expect(page.locator(".sky-puzzle.play h2")).toHaveText("pastor");
  await tap("Dica");
  await page.reload();
  await expect(page.locator(".sky-puzzle.play h2")).toHaveText("pastor");
  await tap("Voltar ao mapa");
  await expect(btn("Tesouros de Lumi, 2 estrelas")).toBeVisible();
  expect(await journal()).toEqual(original);
  await tap("Sair do teste");
  await expect(btn("Tesouros de Lumi, 120 estrelas")).toBeVisible();
  expect(await journal()).toEqual(original);

  await tap("Jornada");
  await tap("Jogar desde o início");
  await tap("Continuar teste");
  await expect(page.locator(".j-start")).toContainText("Pastos verdes");
  await tap("Sair do teste");
  await tap("Opções do jogo");
  await tap("Jogar desde o início");
  await tap("Novo teste desde o início");
  await tap("Recomeçar na fase 1");
  await expect(btn("Tesouros de Lumi, 0 estrelas")).toBeVisible();
  await tap("Jogar");
  await expect(btn("Ligar som")).toBeVisible();
  await tap("Sair da fase");
  await page.getByRole("dialog").getByRole("button", { name: "Sair da fase" }).tap();
  await tap("Sair do teste");
  await expect(btn("Tesouros de Lumi, 120 estrelas")).toBeVisible();
  expect(await journal()).toEqual(original);
  expect(await page.evaluate(() => sessionStorage.getItem("outra-chave"))).toBe("preservar");
});

test("o atalho de teste mantém a aba isolada ao trocar de atividade", async ({ page }) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/jogar?teste=1");
  for (const [activity, mode, exit] of [
    ["Corrida", "corrida", "Sair da corrida"],
    ["Jogar Rio de Luz", "rio", "Voltar ao mapa"],
    ["Jogar Guardiões", "guardioes", "Voltar ao mapa"],
    ["Céu de Lumi", "estrelas", "Voltar ao mapa"],
  ]) {
    await btn(activity).tap();
    await expect(page).toHaveURL(new RegExp("/jogar\\?teste=1&modo=" + mode + "$"));
    await page.reload();
    await btn(exit).tap();
    await expect(page).toHaveURL(/\/jogar\?teste=1$/);
    await expect(btn("Sair do teste")).toBeVisible();
  }
  expect(await page.evaluate(() => localStorage.getItem("biblelingo.journey.1.guest"))).toBeNull();
});
