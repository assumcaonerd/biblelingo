import { expect, test, type Page } from "@playwright/test";
import { missions } from "../src/game/missions";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const key = "biblelingo.journey.1.guest";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);

async function waitForSuccess(page: Page) {
  const feedback = page.locator(".mi-help.right");
  await expect(feedback).toBeVisible();
  await expect(feedback).toBeHidden();
}

async function dragGem(page: Page, answer: string) {
  const gem = page.locator(".mi-gem");
  const target = button(page, answer);
  await expect(gem).toBeVisible();
  await expect(target).toBeVisible();
  const from = (await gem.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await page.mouse.up();
}

async function prism(page: Page, training: boolean) {
  const clues = [
    ["image", "imagem"],
    ["our", "nossa"],
    ["likeness", "semelhança"],
    ["dominion", "domínio"],
  ];
  for (const [word, answer] of clues) {
    await expect(page.locator(".mi-cue mark")).toHaveText(word);
    if (word === "image" && training) {
      await button(page, "nossa").tap();
      await expect(page.locator(".mi-help.wrong")).toContainText("imagem");
      await expect(page.locator(".mi-cue mark")).toHaveText("image");
    }
    if (word === "image" && !training) await dragGem(page, answer);
    else await button(page, answer).tap();
    await waitForSuccess(page);
  }
}

async function stainedGlass(page: Page, training: boolean) {
  for (const pronoun of ["his", "own", "him", "them"]) {
    await expect(page.locator(".mi-cue")).toContainText("___");
    if (training && pronoun === "him") {
      await button(page, "them").tap();
      await expect(page.locator(".mi-help.wrong")).toContainText("him");
      await expect(page.locator(".mi-window .clear")).toHaveCount(2);
    }
    await button(page, pronoun).tap();
    await waitForSuccess(page);
  }
}

async function commands(page: Page, training: boolean) {
  const sequence = [
    ["fruitful", "Dar fruto"],
    ["multiply", "Multiplicar"],
    ["fill", "Encher"],
    ["subdue", "Sujeitar"],
  ];
  for (const [word, action] of sequence) {
    await expect(page.locator(".mi-cue mark")).toHaveText(word);
    await button(page, action).tap();
    await waitForSuccess(page);
  }
  await expect(page.locator(".mi-recall")).toBeVisible();
  for (const [word] of sequence) {
    if (training && word === "multiply") {
      await button(page, "Dica da sequência").tap();
      await expect(page.locator(".mi-help")).toContainText(word);
      await button(page, "fill").tap();
      await expect(page.locator(".mi-help.wrong")).toContainText(word);
      await expect(page.locator(".mi-track .lit")).toHaveText("fruitful");
      await expect(button(page, "fruitful")).toBeDisabled();
    }
    await button(page, word).tap();
  }
  await waitForSuccess(page);
}

async function playValley(page: Page, training: boolean) {
  for (const [index, play] of [prism, stainedGlass, commands].entries()) {
    const level = 31 + index;
    await expect(page.locator(".q-middle")).toContainText(`${training ? "Treino" : "Fase"} ${level + 1}`);
    await play(page, training);
    await finishQuest(page, level);
    if (training) {
      await expect(page.locator(".q-victory")).toContainText("Jogue pelo mapa para ganhar estrelas e XP.");
      await button(page, index === 2 ? "Concluir treino" : "Próximo treino").tap();
    } else {
      await expect(page.locator(".q-victory")).toContainText("+50 XP de jogo · 3 de 3 estrelas");
      await expect(page.locator(".q-card")).toContainText(`Gênesis 1:${26 + index}`);
      await button(page, index === 2 ? "Voltar ao mapa" : "Próxima fase").tap();
    }
  }
  await expect(page.locator(".j-map")).toBeVisible();
}

test("o treino dos Reflexos corrige image e agenda revisão sem liberar fases ou XP", async ({ page }) => {
  test.setTimeout(190000);
  await page.goto("/jogar?modo=reflexos");
  await playValley(page, true);
  const save = await saved(page);
  expect(save.stars).toEqual(missions.map(() => 0));
  expect(save.days).toEqual([]);
  expect(save.sky.words.image.box).toBe(0);
  expect(save.sky.words.him.box).toBe(0);
  expect(save.sky.words.multiply.box).toBe(0);
  expect(save.sky.words.our).toBeUndefined();
});

test("retoma 31 fases e completa prisma, vitral e memória sem perder conquistas", async ({ page }) => {
  test.setTimeout(190000);
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  const previous = {
    stars: Array(31).fill(3),
    best: 2045,
    days: ["2025-12-10"],
    guardians: [2, 1, 3, 0, 0, 0, 0, 0, 0],
    river: [
      { hits: 5, pearls: 13, score: 985 },
      { hits: 0, pearls: 0, score: 0 },
      { hits: 0, pearls: 0, score: 0 },
    ],
    sky: { words: { its: { box: 3, at: 1000 }, fly: { box: 2, at: 2000 } }, charts: { "2025-12-10": 4 } },
  };
  await page.evaluate(({ key, save }) => localStorage.setItem(key, JSON.stringify(save)), {
    key,
    save: previous,
  });
  await page.reload();
  await expect(page.locator(".j-map")).toHaveAccessibleName("Mundo 9 · Vale dos Reflexos");
  await expect(page.locator(".j-node")).toHaveCount(3);
  await button(page, "Jogar").tap();
  await playValley(page, false);
  await page.reload();
  await expect(button(page, "Tesouros de Lumi, 102 estrelas")).toBeVisible();
  const save = await saved(page);
  expect(save.stars.slice(0, 34)).toEqual(Array(34).fill(3));
  expect(save.best).toBe(previous.best);
  expect(save.guardians).toEqual(previous.guardians);
  expect(save.river).toEqual(previous.river);
  expect(save.sky).toEqual(previous.sky);
  expect(save.days).toContain(previous.days[0]);
});

test("a 94ª estrela libera Lumi de Cristal e a carta 32 abre Gênesis 1:26", async ({ page }) => {
  await page.goto("/jogar");
  await expect(page.locator(".j-map")).toBeVisible();
  for (const earned of [0, 1]) {
    const stars = missions.map((_, i) => (i < 31 ? 3 : i === 31 ? earned : 0));
    await page.evaluate(
      ({ key, stars }) => localStorage.setItem(key, JSON.stringify({ stars, best: 0, days: [] })),
      { key, stars },
    );
    await page.reload();
    await button(page, "Tesouros de Lumi, " + (93 + earned) + " estrelas").tap();
    if (earned) {
      await button(page, "Lumi de Cristal Usar").tap();
      await expect(button(page, "Lumi de Cristal Em uso")).toHaveAttribute("aria-pressed", "true");
    } else {
      await expect(button(page, "Lumi de Cristal 94 estrelas")).toBeDisabled();
    }
    await button(page, "Fechar").tap();
  }
  await button(page, "Coleção").tap();
  await button(page, "Carta 32, Prisma de luz").tap();
  await page.getByRole("link", { name: "Ouvir Gênesis 1:26", exact: true }).tap();
  await expect(page.locator("footer audio")).toHaveAttribute("src", /genesis-web-26\.mp3$/);
});

test("o toque leva a luz até nossa por baixo do cristal, mesmo depois de um erro", async ({ page }) => {
  // Keep "nossa" below the gem and use the browser's touch pipeline, including cancellation.
  await page.addInitScript(() => {
    Math.random = () => 0.6;
  });
  await page.goto("/jogar?modo=reflexos");
  await button(page, "imagem").tap();
  await expect(page.locator(".mi-cue mark")).toHaveText("our");
  await button(page, "domínio").tap();
  await expect(page.locator(".mi-help.wrong")).toContainText("nossa");

  const touch = await page.context().newCDPSession(page);
  const gem = (await page.locator(".mi-gem").boundingBox())!;
  const lit = (await button(page, "imagem").boundingBox())!;
  const lens = (await button(page, "nossa").boundingBox())!;
  const x = lens.x + lens.width / 2;
  const y = lens.y + lens.height / 2;
  expect(lens.y).toBeGreaterThan(gem.y + gem.height);
  const move = async (sx: number, sy: number) => {
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: sx, y: sy }] });
    for (let i = 1; i <= 6; i++) {
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: sx + ((x - sx) * i) / 6, y: sy + ((y - sy) * i) / 6 }],
      });
    }
    await expect(page.locator(".mi-spark")).toBeVisible();
    await expect(page.locator(".mi-lens.aim")).toHaveText("nossa");
  };

  await move(lit.x + lit.width / 2, lit.y + lit.height / 2);
  await touch.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await expect(page.locator(".mi-spark")).toHaveCount(0);
  await expect(page.locator(".mi-lens.lit")).toHaveCount(1);
  await expect(page.locator(".mi-cue mark")).toHaveText("our");

  await move(gem.x + gem.width / 2, gem.y + gem.height + 19);
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page.locator(".mi-lens.lit")).toHaveCount(2);
  await expect(page.locator(".mi-cue mark")).toHaveText("likeness");
  await button(page, "semelhança").tap();
  await expect(page.locator(".mi-cue mark")).toHaveText("dominion");
  await button(page, "domínio").press("Enter");
  await expect(page.locator(".q-pictures")).toBeVisible();
});
