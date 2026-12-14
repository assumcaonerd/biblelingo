import { expect, test } from "@playwright/test";
import { riverLines } from "../src/game/riverLines";
import { lookup } from "../src/game/sky";

test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });

test("o Rio de Luz libera o segundo trecho, salva a travessia e leva o erro ao Céu", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/jogar");
  await button("Jogar Rio de Luz").tap();
  await expect(page).toHaveURL(/modo=rio/);
  await button("Sem pressa").tap();
  await expect(button("Sem pressa")).toHaveAttribute("aria-pressed", "true");
  await button("Zarpar").tap();
  await button("Desligar som").tap();

  const gates = page.locator(".r-gate:enabled");
  const cue = page.locator(".r-cue h2");
  const seen = new Set<string>();
  let missed = "";
  for (let i = 0; i < 6; i++) {
    await expect(gates).toHaveCount(2);
    await expect(cue).toBeVisible();
    const en = await cue.textContent();
    const line = riverLines[0].find((l) => l.en === en)!;
    expect(seen.has(line.key)).toBe(false);
    seen.add(line.key);
    const answer = lookup.get(line.key)!.pt;
    await expect(button(answer)).toBeVisible();
    if (i === 0) {
      missed = answer;
      await gates.filter({ hasNotText: answer }).tap();
    } else {
      await button(answer).tap();
    }
  }
  await expect(page.locator(".r-summary")).toBeVisible();
  await expect(button("Próximo trecho")).toBeEnabled();
  await button("Revisar no Céu").tap();
  await expect(page).toHaveURL(/modo=estrelas/);
  await expect(page.locator(".sky-prompt h2")).toHaveText(missed);
  await expect(page.locator(".sky-prompt small")).toContainText("Revisão");
  await page.reload();
  await expect(page.locator(".sky-prompt h2")).toHaveText(missed);
  const record = await page.evaluate(
    () => JSON.parse(localStorage.getItem("biblelingo.journey.1.guest")!).river[0],
  );
  expect(record.hits).toBe(5);
  expect(record.score).toBeGreaterThan(0);
});

test("a pausa conserva a instrução e o teclado escolhe o portal no modo cronometrado", async ({ page }) => {
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).tap();
  await page.goto("/jogar?modo=rio");
  await tap("Zarpar");
  await tap("Desligar som");
  const cue = page.locator(".r-cue h2");
  const gates = page.locator(".r-gate:enabled");
  await expect(cue).toBeVisible();
  const first = await cue.textContent();
  await tap("Pausar");
  await tap("Continuar");
  await expect(cue).toHaveText(first!);
  await page.keyboard.press("1");
  await expect(gates).toHaveCount(0, { timeout: 1500 });
  await expect(gates).toHaveCount(2);
  await expect(cue).not.toHaveText(first!);
});

test("sem a gravação, mostra a frase e ainda aceita o toque na água", async ({ page }) => {
  await page.route("**/game/river/shepherd.mp3", (route) => route.abort());
  await page.goto("/jogar?modo=rio");
  await page.getByRole("button", { name: "Zarpar" }).tap();
  await expect(page.locator(".r-cue h2")).toHaveText("Find the shepherd.");
  const boat = page.locator(".r-boat");
  const center = () =>
    boat.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.left + box.width / 2;
    });
  await page.touchscreen.tap(75, 526);
  await expect.poll(center).toBeLessThan(120);
  await page.touchscreen.tap(320, 510);
  await expect.poll(center).toBeGreaterThan(273);
  await page.getByRole("button", { name: "pastor", exact: true }).tap();
  await expect(page.getByRole("status")).toContainText("Rumo certo!");
});
