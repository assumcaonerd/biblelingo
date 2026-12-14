import { expect, test, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });
const storage = "biblelingo.journey.1.guest";
const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const saved = (p: Page) => p.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storage);
const path = [
  ["céus", "terra", "vasto", "conjunto", "concluídos"],
  ["seventh", "finished", "work", "rested"],
  ["blessed", "seventh", "day", "made", "holy", "rested", "creation"],
];

async function play(p: Page, training: boolean) {
  const mark = p.locator(".rs-cue mark");
  for (const [i, answers] of path.entries()) {
    const level = 37 + i;
    await expect(p.locator(".q-middle")).toContainText((training ? "Treino " : "Fase ") + (level + 1));
    await expect(p.locator(".rs-head small")).toHaveText("Gênesis 2:" + (i + 1));
    if (i === 2) await expect(btn(p, "Recolher selo do sétimo dia")).toBeDisabled();
    for (const [j, answer] of answers.entries()) {
      if (i !== 0) await expect(mark).toHaveText("___");
      if (training && j === 1) {
        const wrong = ["vasto", "created", "holy"][i];
        await btn(p, wrong).tap();
        await expect(p.locator(".rs-guide.wrong")).toContainText(answer);
        await expect(p.locator(".rs-meter .lit")).toHaveCount(1);
        if (i === 2) await expect(btn(p, "blessed")).toBeDisabled();
      }
      await btn(p, answer).tap();
      await expect(p.locator(".rs-guide.right")).toBeVisible();
      if (i > 0) await expect(mark).toHaveText(answer);
      if (i === 2 && j === answers.length - 1) {
        await expect(p.locator(".rs-seal line.lit")).toHaveCount(7);
        await btn(p, "Recolher selo do sétimo dia").tap();
      }
      await expect(p.locator(".rs-guide.right")).toBeHidden();
    }
    await finishQuest(p, level);
    await expect(p.locator(".q-card")).toContainText("Gênesis 2:" + (i + 1));
    await expect(p.getByRole("link", { name: "Ouvir o versículo e praticar a voz" })).toHaveAttribute(
      "href",
      "/santuario?livro=genesis&capitulo=2&verso=" + (i + 1),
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

test("o treino guarda erros de três jogos, mantém os raios acesos e permite recolher o selo por toque", async ({
  page,
}) => {
  test.setTimeout(190000);
  await page.goto("/jogar?modo=descanso");
  await play(page, true);
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map(() => 0));
  expect(state.days).toEqual([]);
  for (const word of ["earth", "finished", "seventh"]) expect(state.sky.words[word].box).toBe(0);
});

test("a jornada retoma 37 fases, libera Lumi e chega a 120 estrelas mantendo os registros antigos", async ({
  page,
}) => {
  test.setTimeout(190000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const old = {
    stars: Array(37).fill(3),
    days: ["2025-12-10"],
    best: 2000,
    guardians: [3, 2, 1, 0, 0, 0, 0, 0, 0],
    sky: { words: { made: { box: 4, at: 1555 } }, charts: { "2025-12-10": 3 } },
  };
  await page.evaluate(({ storage, old }) => localStorage.setItem(storage, JSON.stringify(old)), {
    storage,
    old,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 11 · Vale do Descanso");
  await btn(page, "Tesouros de Lumi, 111 estrelas").tap();
  await expect(btn(page, "Lumi do Descanso 112 estrelas")).toBeDisabled();
  await btn(page, "Fechar").tap();
  await btn(page, "Jogar").tap();
  await play(page, false);
  await page.reload();
  await btn(page, "Tesouros de Lumi, 120 estrelas").tap();
  await btn(page, "Lumi do Descanso Usar").tap();
  await expect(btn(page, "Lumi do Descanso Em uso")).toHaveAttribute("aria-pressed", "true");
  const state = await saved(page);
  expect(state.stars).toEqual(missions.map((_, i) => (i < 40 ? 3 : 0)));
  expect(state.days).toContain(old.days[0]);
  expect(state.best).toBe(old.best);
  expect(state.guardians).toEqual(old.guardians);
  expect(state.sky).toEqual(old.sky);
  await btn(page, "Fechar").tap();
  await btn(page, "Coleção").tap();
  await btn(page, "Carta 38, Constelação final").tap();
  await page.getByRole("link", { name: "Ouvir Gênesis 2:1", exact: true }).tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-2-web-1\.mp3$/);
});

test("som do barco para após uma palavra e só volta a tocar quando solicitado", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  await page.evaluate(
    (key) =>
      localStorage.setItem(key, JSON.stringify({ stars: [...Array(38).fill(2), 0, 0], days: [], best: 0 })),
    storage,
  );
  await page.reload();
  await btn(page, "Jogar").tap();
  await expect(page.locator(".rs-lake")).toBeVisible();
  const audio = page.locator(".quest audio");
  await audio.evaluate((el) =>
    el.addEventListener("play", () => {
      el.dataset.count = String(Number(el.dataset.count ?? 0) + 1);
    }),
  );
  await btn(page, "Ouvir palavra").tap();
  await expect(audio).toHaveAttribute("src", /words\/seventh\.mp3/);
  await expect(audio).toHaveJSProperty("ended", true);
  await btn(page, "seventh").tap();
  await expect(page.locator(".rs-cue")).toContainText("God ___ his work");
  await expect(audio).toHaveAttribute("data-count", "1");
  await expect(audio).toHaveJSProperty("paused", true);
  await btn(page, "Desligar som").tap();
  await expect(btn(page, "Ouvir palavra")).toHaveCount(0);
  await btn(page, "finished").tap();
  await expect(page.locator(".rs-cue")).toContainText("his ___");
  await expect(audio).toHaveAttribute("data-count", "1");
});
