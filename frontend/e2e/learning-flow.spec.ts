import { test, expect } from "@playwright/test";
import { assertApiHealthy, uniqueEmail } from "./helpers";

test.beforeEach(async ({ request }) => {
  await assertApiHealthy(request);
});

test("registrar, ver dashboard e abrir leitor", async ({ page }) => {
  const email = uniqueEmail("dash");
  const password = "secret123";

  await page.goto("/auth");
  await expect(page.getByRole("heading", { name: "BibleLingo" })).toBeVisible();

  await page.getByRole("button", { name: "Criar conta" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page
    .locator("form")
    .getByRole("button", { name: "Criar conta" })
    .click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Olá/i })).toBeVisible({
    timeout: 20_000,
  });

  await page.getByRole("link", { name: /Ler Gênesis 1/i }).click();
  await expect(page).toHaveURL(/\/read/);
  await expect(page.getByRole("heading", { name: /Gênesis 1/i })).toBeVisible();
  await expect(page.getByText(/In the beginning/i)).toBeVisible();

  const lessons = page.getByLabel("Lição");
  await expect(lessons.locator('option[value="genesis:2"]')).toHaveText("Gênesis 2:1–7");
  await lessons.selectOption("genesis:2");
  await expect(page.getByRole("heading", { name: "Gênesis 2:1-7 (amostra)" })).toBeVisible();
  await expect(page.locator(".verse-list .verse")).toHaveCount(7);
  await expect(page.locator(".verse-list .verse").last()).toContainText("the breath of life");
  await expect(page.getByText(/amostra parcial/)).toBeVisible();
  await expect(lessons.locator('option[value="psalms:1"]')).toHaveText("Salmos 1");
  await lessons.selectOption("psalms:1");
  await expect(page.getByRole("heading", { name: "Salmos 1", exact: true })).toBeVisible();
  await expect(page.locator(".verse-list .verse")).toHaveCount(6);
  await expect(page.locator(".verse-list .verse").nth(2)).toContainText("the streams of water");
  await expect(page.locator(".verse-list .verse").nth(3)).toContainText("the chaff which the wind drives away");
  await expect(page.locator(".verse-list .verse").last()).toContainText("the way of the wicked shall perish");
  await expect(page.getByText(/amostra parcial/)).toHaveCount(0);
  await lessons.selectOption("psalms:23");
  await expect(page.getByRole("heading", { name: "Salmos 23" })).toBeVisible();
  await expect(page.locator(".verse-list .verse")).toHaveCount(6);
  await expect(page.locator(".verse-list .verse").first()).toContainText("Yahweh is my shepherd");
  await expect(page.getByText(/amostra parcial/)).toHaveCount(0);
  await expect(lessons.locator('option[value="psalms:91"]')).toHaveText("Salmos 91:1–8");
  await lessons.selectOption("psalms:91");
  await expect(page.getByRole("heading", { name: "Salmos 91:1-8 (amostra)" })).toBeVisible();
  await expect(page.locator(".verse-list .verse")).toHaveCount(8);
  await expect(page.locator(".verse-list .verse").first()).toContainText("the secret place of the Most High");
  await expect(page.locator(".verse-list .verse").nth(3)).toContainText("your shield and rampart");
  await expect(page.locator(".verse-list .verse").nth(4)).toContainText("the arrow that flies by day");
  await expect(page.locator(".verse-list .verse").last()).toContainText("the recompense of the wicked");
  await expect(page.getByText(/amostra parcial/)).toBeVisible();
});

test("seed do capítulo e tela de prática", async ({ page }) => {
  const email = uniqueEmail("practice");
  const password = "secret123";

  await page.goto("/auth");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page
    .locator("form")
    .getByRole("button", { name: "Criar conta" })
    .click();
  await expect(page.getByRole("heading", { name: /Olá/i })).toBeVisible({
    timeout: 20_000,
  });

  await page.goto("/read");
  await expect(page.getByRole("heading", { name: /Gênesis 1/i })).toBeVisible();

  await page
    .getByRole("button", { name: /Praticar palavras deste capítulo/i })
    .click();

  await expect(page).toHaveURL(/\/review/, { timeout: 30_000 });

  const pratica = page.getByRole("heading", { name: /Prática/i });
  const vazia = page.getByText(/Nenhuma palavra vencida/i);
  await expect(pratica.or(vazia)).toBeVisible({ timeout: 20_000 });
});
