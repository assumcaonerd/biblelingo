import { expect, test, type Request } from "@playwright/test";
import { assertApiHealthy, uniqueEmail } from "./helpers";
import { finishQuest } from "./playQuest";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

test("o teste da conta separa Jornada, diário e prática e devolve as conquistas da fase 40", async ({
  baseURL,
  page,
  request,
}) => {
  test.skip(
    !baseURL || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(baseURL).hostname),
    "Este teste cria uma conta apenas no ambiente local.",
  );
  await assertApiHealthy(request);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });
  await page.goto("/auth");
  await button("Criar conta").tap();
  await page.getByLabel("Email").fill(uniqueEmail("trial"));
  await page.getByLabel("Senha").fill("secret123");
  const registration = page.waitForResponse(
    (r) => r.url().endsWith("/v1/auth/register") && r.status() === 201,
  );
  await page.locator("form").getByRole("button", { name: "Criar conta" }).tap();
  const { access_token } = await (await registration).json();
  await expect(page.getByRole("heading", { name: /Olá/ })).toBeVisible();
  const headers = { Authorization: "Bearer " + access_token };
  const read = async (path: string) => {
    const response = await request.get("/api/v1/" + path, { headers });
    expect(response.ok()).toBe(true);
    return response.json();
  };
  const seeded = await request.post("/api/v1/journey", {
    headers,
    data: {
      stars: Array(40).fill(3),
      best: 1650,
      days: ["2025-12-10"],
      sky: { words: { shepherd: { at: 1555, box: 4 } }, charts: {} },
    },
  });
  expect(seeded.ok()).toBe(true);
  const original = await seeded.json();
  // A conta já ouviu o trecho, mas o teste deve começar pela escuta novamente.
  const heard = await request.post("/api/v1/mastery", {
    headers,
    data: {
      event_id: "trial-previous-listen",
      book: "psalms",
      chapter: 23,
      verse: 1,
      version: "web",
      kind: "listen",
      evidence: { coverage: 1 },
    },
  });
  expect(heard.ok()).toBe(true);
  const mastery = await read("mastery");
  expect(mastery.items).toMatchObject([{ stage: "heard" }]);
  await page.evaluate(() =>
    localStorage.setItem(
      "biblelingo.journey.1.guest",
      JSON.stringify({ stars: Array(16).fill(2), days: [], best: 444 }),
    ),
  );
  await page.goto("/jogar");
  await expect(button("Tesouros de Lumi, 120 estrelas")).toBeVisible();
  await button("Opções do jogo").tap();
  await expect(page.getByRole("dialog")).toContainText("Salvo na sua conta");
  await button("Fechar").tap();
  const localProgress = () =>
    page.evaluate(() =>
      Object.fromEntries(
        Object.entries(localStorage).filter(([key]) =>
          /^biblelingo\.(journey|sanctuary|mastery)\./.test(key),
        ),
      ),
    );
  const before = await localProgress();

  const writes: string[] = [];
  const observe = (req: Request) => {
    if (req.method() === "POST") writes.push(new URL(req.url()).pathname);
  };
  page.on("request", observe);
  await page.goto("/jogar?teste=1");
  await expect(button("Tesouros de Lumi, 0 estrelas")).toBeVisible();
  await button("Jogar").tap();
  await expect(page.locator(".q-middle")).toContainText("O bom pastor");
  // O erro de shepherd alteraria a revisão já agendada se as jornadas fossem misturadas.
  await button("vale").tap();
  await expect(page.getByRole("status")).toContainText("pastor");
  await finishQuest(page, 0);
  await link("Ouvir o versículo e praticar a voz").tap();
  await expect(page).toHaveURL(/\/santuario\?livro=psalms&verso=1&teste=1$/);
  await button("shepherd").tap();
  await button("Salvar no diário").tap();
  await expect(button("Salva no diário")).toBeVisible();
  await button("Fechar").tap();
  await button("Prática").tap();
  await button("Ouvir versículo").tap();
  await button("Nada me faltará.").tap();
  await expect(button("Praticar a pronúncia")).toBeVisible();
  await button("Fechar").tap();
  await link("Jogar").tap();
  await expect(page.getByText("Pastos verdes", { exact: true })).toBeVisible();
  await expect(button("Tesouros de Lumi, 2 estrelas")).toBeVisible();
  expect(await localProgress()).toEqual(before);
  page.off("request", observe);
  expect(writes).toEqual([]);

  await button("Sair do teste").or(link("Sair do teste")).tap();
  await expect(page).toHaveURL(/\/jogar$/);
  await expect(button("Tesouros de Lumi, 120 estrelas")).toBeVisible();
  await button("Opções do jogo").tap();
  await expect(page.getByRole("dialog")).toContainText("Salvo na sua conta");
  expect(await localProgress()).toEqual(before);
  expect(await read("journey")).toEqual(original);
  expect(await read("mastery")).toEqual(mastery);
  expect(await read("reviews/due")).toMatchObject({ count: 0 });
});
