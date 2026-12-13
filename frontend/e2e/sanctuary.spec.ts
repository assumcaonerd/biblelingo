import { test, expect, type Page } from "@playwright/test";
import { assertApiHealthy, uniqueEmail } from "./helpers";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test.beforeEach(async ({ request }) => {
  await assertApiHealthy(request);
});

test("leitura livre, sincronia, pronúncia e diário no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/santuario");
  const word = button(page, "shepherd");
  await expect(word).toBeVisible();
  await expect(page.getByText("Nada me faltará.", { exact: false })).toBeVisible();
  await button(page, "Ouvir narração").click();
  await expect(word).toHaveAttribute("data-lit", "true");
  await word.click();
  const panel = page.getByRole("dialog");
  await expect(panel).toContainText("ro‘eh");
  await expect(page.locator("footer audio")).toHaveJSProperty("paused", true);
  await button(page, "Ouvir palavra").click();
  const clip = panel.locator("audio");
  await expect(clip).toHaveJSProperty("paused", false);
  await expect(clip).toHaveJSProperty("paused", true);
  await button(page, "Salvar no diário").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await button(page, "Diário").click();
  await expect(panel).toContainText("Yahweh is my shepherd:");
  await button(page, "Ver significado").click();
  await expect(panel).toContainText("pastor");
  await button(page, "Ouvir trecho").click();
  await expect(panel.locator("audio")).toHaveJSProperty("paused", false);
  await button(page, "Fechar").click();
  await button(page, "KJV").click();
  await expect(button(page, "want")).toBeVisible();
  await button(page, "Notas de leitura").click();
  await expect(panel).toContainText("lack nothing");
  await button(page, "Fechar").click();
  await button(page, "Biblioteca").click();
  await button(page, "Gênesis 1:2").click();
  await expect(button(page, "void")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("navegação e repetição da narração respeitam o relógio do áudio", async ({ page }) => {
  await page.goto("/santuario");
  await button(page, "Velocidade da narração, 1 vezes").click();
  await button(page, "Ouvir narração").click();
  const audio = page.locator("footer audio");
  await expect(audio).toHaveJSProperty("playbackRate", 1.25);
  await expect(button(page, "pastures")).toBeVisible({ timeout: 12000 });
  await expect(audio).toHaveJSProperty("paused", false);
  await expect(audio).toHaveJSProperty("playbackRate", 1.25);
  await button(page, "Repetir versículo").click();
  await page.getByRole("slider").fill("10.05");
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeLessThan(2);
  await expect(button(page, "pastures")).toBeVisible();
  await button(page, "Pausar").click();
  await page.getByRole("slider").fill("18");
  await expect(button(page, "valley")).toBeVisible();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(0.2);
  await button(page, "Sons de ambiente").click();
  await button(page, "Chuva").click();
  await button(page, "Fechar").click();
  await expect(button(page, "Sons de ambiente")).toHaveAttribute("aria-pressed", "true");
});

test("palavra WEB entra na revisão da conta com o versículo de origem", async ({ page }) => {
  await page.goto("/auth");
  await button(page, "Criar conta").click();
  await page.getByLabel("Email").fill(uniqueEmail("sanctuary"));
  await page.getByLabel("Senha").fill("secret123");
  await page.locator("form").getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: /Olá/ })).toBeVisible();
  await page.getByRole("link", { name: "Santuário" }).click();
  await button(page, "Próximo versículo").click();
  await button(page, "pastures").click();
  await button(page, "Salvar no diário").click();
  await expect(button(page, "Salva no diário")).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Minha conta").click();
  await page.getByRole("link", { name: "Praticar vocabulário" }).click();
  await expect(page.getByText(/Psalms 23:2/)).toBeVisible();
  await expect(page.getByText(/He makes me lie down in green pastures/)).toBeVisible();
});
