import { guardianWords } from "../src/game/guardianWords";
import { test, expect } from "@playwright/test";
import { missions } from "../src/game/missions";

test.use({ hasTouch: true, viewport: { width: 390, height: 740 } });

test("Céu de Lumi retoma a rodada, prioriza o erro da trilha e distingue as dicas dos acertos de primeira", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const prompt = page.locator(".sky-puzzle.play h2");
  const letter = (c: string) =>
    page.locator('.sky-coin[aria-pressed="false"]').filter({ hasText: c }).first();
  await page.goto("/jogar");
  await button("Jogar").tap();
  await button("vale").tap();
  await button("Sair da fase").tap();
  await page.getByRole("dialog").getByRole("button", { name: "Sair da fase" }).tap();
  await button("Céu de Lumi").tap();
  await expect(prompt).toHaveText("pastor");
  await expect(page.locator(".sky-prompt small")).toContainText("Revisão");
  await letter("E").tap();
  await button("Apagar").tap();
  await expect(page.locator(".sky-slots .typed")).toHaveCount(0);
  for (const c of "SHEPHERD") await letter(c).tap();
  await expect(page.locator(".sky-ribbon")).toContainText("1 / 5");
  await page.reload();
  await expect(page.locator(".sky-ribbon")).toContainText("1 / 5");
  const pairs = missions.flatMap((m) => m.pairs).concat(guardianWords.flat());
  const review = await prompt.textContent();
  for (let i = 1; i < 5; i++) {
    const pt = await prompt.textContent();
    const word = pairs.find((pair) => pair.pt === pt)!.en.toUpperCase();
    if (i === 1) await button("Dica").tap();
    for (const c of word.slice(i === 1 ? 1 : 0)) await letter(c).tap();
    await expect(page.locator(".sky-ribbon")).toContainText(i + 1 + " / 5");
  }
  await expect(page.locator(".sky-result")).toContainText("4 de 5 de primeira");
  await expect(page.getByRole("link", { name: "Ler Salmos 23:1" }).first()).toHaveAttribute(
    "href",
    "/santuario?livro=psalms&verso=1",
  );
  await button("Meu céu").tap();
  await expect(page.locator(".sky-shelf .earned")).toHaveCount(1);
  await button("Fechar coleção").tap();
  await button("Mais cinco palavras").tap();
  await expect(prompt).toHaveText(review!);
});
