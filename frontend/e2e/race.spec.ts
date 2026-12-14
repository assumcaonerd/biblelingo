import { expect, test } from "@playwright/test";
import { missions } from "../src/game/missions";

test("visitante pausa, acerta uma tradução no treino livre e volta ao mapa", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/jogar");
  await button("Corrida").click();
  await button("Treinar sem tempo").click();

  const race = page.getByRole("region", { name: "Corrida de Lumi" });
  await expect(race.getByText("Toque na tradução")).toBeVisible();
  await expect(race.getByText("Treino sem tempo")).toBeVisible();
  const word = await race.locator('[lang="en"]').innerText();
  const answer = missions.flatMap((mission) => mission.pairs).find((pair) => pair.en === word);
  if (!answer) throw new Error(`Palavra sem tradução na corrida: ${word}`);

  await button("Pausar corrida").click();
  await expect(race.getByRole("heading", { name: "Corrida pausada" })).toBeVisible();
  await expect(button(answer.pt)).toBeDisabled();
  await button("Continuar").click();
  await button(answer.pt).click();
  await expect(race.getByLabel("100 pontos")).toBeVisible();
  await expect(race.getByText("2/10", { exact: true })).toBeVisible();

  await button("Sair da corrida").click();
  await expect(race).toHaveCount(0);
  await expect(button("Jogar")).toBeVisible();
});
