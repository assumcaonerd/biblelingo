import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 390, height: 670 } });

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function open(page: Page, url: string) {
  const bank: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/words.mp3")) bank.push(request.url());
  });
  await page.addInitScript(() => {
    // Iniciar com um gesto explícito também funciona nos navegadores que bloqueiam autoplay.
    localStorage.setItem("biblelingo.game.audio", "off");
    // Simule um navegador que ignora saltos no MP3, sem simular a reprodução nem o fim da faixa.
    const proto = HTMLMediaElement.prototype;
    const clock = Object.getOwnPropertyDescriptor(proto, "currentTime")!;
    Object.defineProperty(proto, "currentTime", {
      ...clock,
      set(seconds: number) {
        if (seconds === 0) clock.set!.call(this, seconds);
      },
    });
    for (const type of ["play", "ended"]) {
      document.addEventListener(
        type,
        (event) => {
          const el = event.target;
          if (!(el instanceof HTMLAudioElement)) return;
          el.dataset[type] = String(Number(el.dataset[type] ?? 0) + 1);
        },
        true,
      );
    }
  });
  await page.goto(url);
  return bank;
}

async function finished(audio: Locator, word: string, ends: number) {
  await expect(audio).toHaveAttribute("data-ended", String(ends));
  const clip = await audio.evaluate((el: HTMLAudioElement) => ({
    path: new URL(el.currentSrc).pathname,
    seconds: el.duration,
    stopped: el.paused && el.ended,
  }));
  expect(clip.path).toBe(`/sanctuary/audio/words/${word}.mp3`);
  expect(clip.seconds).toBeGreaterThan(0.4);
  expect(clip.seconds).toBeLessThan(1.5);
  expect(clip.stopped).toBe(true);
}

test("Aurora toca set uma vez, aceita repetição rápida e só toca them após o acerto", async ({ page }) => {
  const bank = await open(page, "/jogar?modo=aurora");
  const audio = page.locator(".quest audio");
  await expect(page.locator(".q-middle")).toContainText("Treino 23");
  await button(page, "Ligar som").tap();
  await finished(audio, "set", 1);
  const listen = button(page, "Ouvir palavra");
  await listen.tap();
  await finished(audio, "set", 2);
  await expect(audio).toHaveAttribute("data-play", "2");
  await listen.evaluate((el: HTMLButtonElement) => {
    el.click();
    el.click();
  });
  await finished(audio, "set", 3);
  await button(page, "colocou").tap();
  await expect(page.locator(".da-cue mark")).toHaveText("them");
  await finished(audio, "them", 4);
  expect(bank).toEqual([]);
});

test("no treino antigo, silenciar, ocultar e sair interrompem a palavra em curso", async ({ page }) => {
  const bank = await open(page, "/jogar?modo=luminares");
  const audio = page.locator(".quest audio");
  await button(page, "Ligar som").tap();
  await finished(audio, "day", 1);
  for (const [trigger, action] of [
    ["Ouvir palavra", "ocultar"],
    ["Ouvir palavra", "Desligar som"],
    ["Ligar som", "Sair da fase"],
  ]) {
    // Interrompa no evento real de início, sem depender da velocidade do executor.
    await audio.evaluate((el: HTMLAudioElement, command) => {
      delete el.dataset.interrupted;
      el.addEventListener(
        "playing",
        () => {
          if (command === "ocultar") {
            Object.defineProperty(document, "hidden", { configurable: true, value: true });
            document.dispatchEvent(new Event("visibilitychange"));
            Reflect.deleteProperty(document, "hidden");
          } else {
            document.querySelector<HTMLButtonElement>(`.q-hud button[aria-label="${command}"]`)!.click();
          }
          el.dataset.interrupted = command;
        },
        { once: true },
      );
    }, action);
    await button(page, trigger).tap();
    await expect(audio).toHaveAttribute("data-interrupted", action);
    await expect(audio).toHaveJSProperty("paused", true);
    await expect(audio).toHaveJSProperty("ended", false);
    await expect(audio).toHaveAttribute("data-ended", "1");
  }
  await page.getByRole("dialog").getByRole("button", { name: "Sair da fase" }).tap();
  await expect(page.locator(".j-map")).toBeVisible();
  expect(bank).toEqual([]);
});

test("o cartão de set toca somente a palavra sem disparar a leitura do versículo", async ({ page }) => {
  const bank = await open(page, "/santuario?livro=genesis&verso=17");
  await button(page, "set").tap();
  const audio = page.getByRole("dialog").locator("audio");
  await button(page, "Ouvir palavra").tap();
  await finished(audio, "set", 1);
  await expect(audio).toHaveAttribute("data-play", "1");
  await expect(page.locator("footer audio")).toHaveJSProperty("paused", true);
  await expect(page.locator("footer audio")).not.toHaveAttribute("data-play", /.+/);
  expect(bank).toEqual([]);
});

test("a arara toca fly uma vez e aguarda a resposta antes de tocar birds", async ({ page }) => {
  const bank = await open(page, "/jogar?modo=arquipelago");
  const audio = page.locator(".quest audio");
  await button(page, "Ligar som").tap();
  await finished(audio, "fly", 1);
  await button(page, "nadar").tap();
  await expect(page.getByRole("status")).toContainText("voar");
  await expect(audio).toHaveAttribute("data-play", "1");
  await button(page, "voar").tap();
  await expect(page.locator(".rf-cue mark")).toHaveText("birds");
  await finished(audio, "birds", 2);
  await expect(audio).toHaveAttribute("data-play", "2");
  expect(bank).toEqual([]);
});

test("o safári espera a foto certa antes de tocar a próxima pista uma única vez", async ({ page }) => {
  const bank = await open(page, "/jogar?modo=savana");
  const audio = page.locator(".quest audio");
  await button(page, "Ligar som").tap();
  await finished(audio, "livestock", 1);
  await button(page, "Elefante").tap();
  await expect(page.getByRole("status")).toContainText("gado");
  await expect(audio).toHaveAttribute("data-play", "1");
  await button(page, "Ovelha").tap();
  const cue = page.locator(".sv-cue mark");
  await expect(cue).toHaveText(/^(creeping|animals)$/);
  await finished(audio, (await cue.innerText()).trim(), 2);
  await expect(audio).toHaveAttribute("data-play", "2");
  expect(bank).toEqual([]);
});

test("o mosaico espera a tradução certa e respeita o som desligado ao avançar", async ({ page }) => {
  const bank = await open(page, "/jogar?modo=neblina");
  const audio = page.locator(".quest audio");
  await button(page, "Ligar som").tap();
  await finished(audio, "history", 1);
  await button(page, "céus").tap();
  await expect(page.getByRole("status")).toContainText("relato");
  await expect(audio).toHaveAttribute("data-play", "1");
  await button(page, "relato").tap();
  await finished(audio, "heavens", 2);
  await button(page, "Desligar som").tap();
  await button(page, "céus").tap();
  await expect(page.locator(".rs-cue mark")).toHaveText("earth");
  await expect(audio).toHaveAttribute("data-play", "2");
  await expect(audio).toHaveJSProperty("paused", true);
  expect(bank).toEqual([]);
});

test("a luz pronuncia breathed e breath em clipes distintos e para em cada lacuna", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "biblelingo.journey.1.guest",
      JSON.stringify({ stars: [...Array(43).fill(3), 0], days: [], best: 0 }),
    ),
  );
  const bank = await open(page, "/jogar");
  await button(page, "Jogar").tap();
  await expect(page.locator(".mg-wind")).toBeVisible();
  const audio = page.locator(".quest audio");
  await button(page, "Ligar som").tap();
  for (const [i, word] of ["formed", "dust", "breathed", "breath"].entries()) {
    await finished(audio, word, i + 1);
    await expect(audio).toHaveAttribute("data-play", String(i + 1));
    if (word === "breathed") {
      await button(page, "breath").tap();
      await expect(page.getByRole("status")).toContainText("breathed");
      await expect(audio).toHaveJSProperty("ended", true);
    }
    if (word !== "breath") await button(page, word).tap();
  }
  expect(bank).toEqual([]);
});

test("o atalho de teste do Salmo 1 isola a revisão e toca sit e seat uma vez por rodada", async ({
  page,
}) => {
  const key = "biblelingo.journey.1.guest";
  const main = JSON.stringify({
    stars: Array(44).fill(3),
    days: ["2025-12-10"],
    best: 350,
    sky: { words: { walk: { box: 5, at: 1555 } }, charts: {} },
  });
  await page.addInitScript(({ key, main }) => localStorage.setItem(key, main), { key, main });
  const bank = await open(page, "/jogar?teste=1&modo=ribeiros");
  await expect(page.locator(".q-middle")).toContainText("Teste · Treino 45");
  const audio = page.locator(".quest audio");
  await button(page, "Ligar som").tap();
  for (const [i, word] of ["walk", "counsel", "stand", "path", "sit", "seat"].entries()) {
    await finished(audio, word, i + 1);
    if (i === 0) {
      await page.locator(".bk-fork button").filter({ hasNotText: "andar" }).tap();
      await expect(page.getByRole("status")).toContainText("andar");
      await expect
        .poll(() =>
          page.evaluate(
            (key) =>
              JSON.parse(sessionStorage.getItem("biblelingo.test.v1.guest:" + key) ?? "{}").sky?.words?.walk
                ?.box,
            key,
          ),
        )
        .toBe(0);
    }
    await expect(audio).toHaveAttribute("data-play", String(i + 1));
    if (word !== "seat")
      await button(page, ["andar", "conselho", "ficar de pé", "caminho", "sentar-se"][i]).tap();
  }
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(main);
  expect(await page.evaluate(() => localStorage.getItem("biblelingo.game.audio"))).toBe("off");
  expect(bank).toEqual([]);
});
