import { expect, test, type Page } from "@playwright/test";
import { assertApiHealthy, uniqueEmail } from "./helpers";

const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

test.beforeEach(async ({ request }) => {
  await assertApiHealthy(request);
});

test("a narração completa libera compreensão para o visitante, só na edição ouvida", async ({ page }) => {
  await page.goto("/santuario");
  await click(page, "Ouvir narração");
  await expect(page.getByRole("button", { name: "pastures" })).toBeVisible({ timeout: 12000 });
  await click(page, "Pausar");
  await click(page, "Versículo anterior");
  await click(page, "Prática");
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("heading", { name: "Compreensão" })).toBeVisible();
  await click(page, "Fechar");
  await click(page, "KJV");
  await click(page, "Prática");
  await expect(panel.getByRole("heading", { name: "Escuta atenta" })).toBeVisible();
});

test("a conta retoma o Altar e salva a compreensão antes de pedir o microfone", async ({ page, context }) => {
  await context.grantPermissions([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/auth");
  await click(page, "Criar conta");
  await page.getByLabel("Email").fill(uniqueEmail("mastery"));
  await page.getByLabel("Senha").fill("secret123");
  await page.locator("form").getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: /Olá/ })).toBeVisible();
  await page.getByRole("link", { name: "Santuário" }).click();
  await click(page, "Prática");
  await click(page, "Ouvir versículo");
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("heading", { name: "Compreensão" })).toBeVisible({ timeout: 12000 });
  await click(page, "Nada me deterá.");
  await expect(panel).toContainText("O versículo ficou no Altar");
  await page.reload();
  await click(page, "Prática");
  await click(page, "Altar de revisão");
  await panel.getByRole("button", { name: /Salmos 23:1 · WEB/ }).click();
  await click(page, "Nada me faltará.");
  await click(page, "Praticar a pronúncia");
  await click(page, "Gravar minha voz");
  await expect(panel.getByRole("alert")).toContainText("microfone");
  await page.reload();
  await click(page, "Prática");
  await expect(panel.getByRole("heading", { name: "Voz e ritmo" })).toBeVisible();
  await click(page, "Altar de revisão");
  await expect(panel).toContainText("Tudo em dia");
});
