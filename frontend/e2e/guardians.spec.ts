import { test, expect } from "@playwright/test";
import { guardianPhrases, guardianWords } from "../src/game/guardianWords";

test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });

test("o portal aceita toque, bloqueia a segunda região e encaminha erros dos cristais ao Céu", async ({
  page,
}) => {
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).tap();
  await page.goto("/jogar");
  await tap("Jogar Guardiões");
  await expect(page).toHaveURL(/modo=guardioes/);
  await tap("Próxima região");
  await expect(page.getByText("Vença Auron para liberar esta região.")).toBeVisible();
  await tap("Voltar à região atual");
  await tap("Jogar · Cristais");
  const prompt = page.locator(".g-battle:not(.correct) h2");
  await expect(prompt).toHaveText("cajado");
  await page.locator(".g-choices button").filter({ hasNotText: "staff" }).first().tap();
  await expect(page.getByRole("status")).toContainText("Tente de novo");
  await page.getByRole("button", { name: /Dica de luz/ }).tap();
  await expect(page.locator(".g-choices .hint")).toHaveText("staff");
  for (let i = 0; i < 4; i++) {
    await expect(page.locator(".g-trial-top")).toContainText("Cristal " + (i + 1) + " de 4");
    const pt = await prompt.textContent();
    await tap(guardianWords[0].find((w) => w.pt === pt)!.en);
  }
  await expect(page.locator(".g-summary")).toContainText("+40 XP");
  await page.reload();
  await expect(page.locator(".g-node.active")).toContainText("Eco");
  await tap("Voltar ao mapa");
  await tap("Céu de Lumi");
  await expect(page.locator(".sky-prompt h2")).toHaveText("cajado");
  await expect(page.locator(".sky-prompt small")).toContainText("Revisão");
});

test("os três escudos do chefe liberam o bosque e a evolução Solar, sem apagar a Jornada", async ({
  page,
}) => {
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).tap();
  await page.goto("/jogar?modo=guardioes");
  await expect(page.locator(".g-gate")).toBeVisible();
  await page.evaluate(() => {
    const key = "biblelingo.journey.1.guest";
    const save = JSON.parse(localStorage.getItem(key)!);
    save.stars[0] = 3;
    save.guardians = [3, 3, 0, 0, 0, 0, 0, 0, 0];
    localStorage.setItem(key, JSON.stringify(save));
  });
  await page.reload();
  await tap("Enfrentar Auron");
  for (const [i, phrase] of guardianPhrases[0].entries()) {
    await expect(page.locator(".g-prompt h2")).toHaveText(phrase.pt);
    await expect(page.locator(".g-shields .broken")).toHaveCount(i);
    for (const part of phrase.en) await tap(part);
  }
  await expect(page.locator(".g-summary")).toContainText("+90 XP");
  await expect(page.locator(".g-title h2")).toHaveText("Lumi Solar");
  await tap("Explorar próxima região");
  await expect(page.locator(".g-title h2")).toHaveText("Bosque das Águas");
  await page.reload();
  await tap("Evoluções de Lumi, nível 2");
  await expect(page.locator(".g-skins button:enabled")).toHaveCount(2);
  await tap("Fechar evoluções");
  await tap("Voltar ao mapa");
  await expect(page.locator(".j-lamb")).toHaveAttribute("src", "/game/form-1.webp");
  await expect(page.getByRole("button", { name: "240 XP de jogo" })).toBeVisible();
  await expect(page.getByText("Pastos verdes", { exact: true })).toBeVisible();
});
