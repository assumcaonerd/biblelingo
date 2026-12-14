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

test("Gênesis passa dos mares ao terceiro dia com notas e áudio nas duas edições", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/santuario?livro=genesis&verso=10");
  const next = button(page, "Próximo versículo");
  const panel = page.getByRole("dialog");
  const track = page.locator("footer audio");
  await expect(button(page, "seas")).toBeVisible();
  await next.click();
  await expect(track).toHaveAttribute("src", /genesis-web-11\.mp3$/);
  await button(page, "yield").click();
  await expect(panel.locator("h3")).toHaveText("produza");
  await expect(panel.locator("[lang=he]")).toHaveText("דָּשָׁא");
  await button(page, "Fechar").click();
  await button(page, "KJV").click();
  await expect(track).toHaveAttribute("src", /genesis-kjv-11\.mp3$/);
  await expect(button(page, "bring")).toBeVisible();
  await next.click();
  await expect(button(page, "brought")).toBeVisible();
  await button(page, "Notas de leitura").click();
  await expect(panel).toContainText("brought forth");
  await expect(panel).toContainText("yielded");
  await button(page, "Fechar").click();
  await button(page, "WEB").click();
  await expect(button(page, "yielded")).toBeVisible();
  await button(page, "Biblioteca").click();
  await button(page, "Gênesis 1:13").click();
  await expect(button(page, "third")).toBeVisible();
  await expect(page.locator(".translation")).toContainText("terceiro dia");
  await expect(track).toHaveAttribute("src", /genesis-web-13\.mp3$/);
});

type GenesisCard = {
  word: string;
  pt: string;
  occurrences?: number;
};

type GenesisPassage = GenesisCard & {
  verse: number;
  focus?: string;
  kjvCard?: GenesisCard;
  extraCard?: GenesisCard;
  translation: string;
  web: string;
  kjv: string;
};

async function checkGenesis(page: Page, passages: GenesisPassage[]) {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(`/santuario?livro=genesis&verso=${passages[0].verse - 1}`);
  const panel = page.getByRole("dialog");
  const track = page.locator("footer audio");
  for (const passage of passages) {
    await button(page, "Próximo versículo").click();
    for (const version of ["web", "kjv"] as const) {
      await button(page, version.toUpperCase()).click();
      const card = version === "kjv" && passage.kjvCard ? passage.kjvCard : passage;
      const src = `/sanctuary/audio/genesis-${version}-${passage.verse}.mp3`;
      await expect(track).toHaveAttribute("src", src);
      await expect(page.locator(".passage h1")).toContainText(passage[version]);
      await expect(page.locator(".translation")).toContainText(passage.translation);
      await expect(page.locator(".passage button[data-focus=true]")).toHaveAttribute("aria-label", passage.focus ?? card.word);
      await button(page, "Ouvir narração").click();
      await expect(page.locator(".passage button[data-lit=true]")).toBeVisible();
      for (const target of passage.extraCard ? [card, passage.extraCard] : [card]) {
        const words = page.locator(".passage h1").getByRole("button", { name: target.word, exact: true });
        await expect(words).toHaveCount(target.occurrences ?? 1);
        await words.last().click();
        await expect(track).toHaveJSProperty("paused", true);
        await expect(panel.locator("h3")).toHaveText(target.pt);
        await expect(button(page, "Ouvir palavra")).toBeEnabled();
        await button(page, "Fechar").click();
      }
      await button(page, "Prática").click();
      await expect(panel.locator("blockquote")).toContainText(passage[version]);
      await expect(panel.locator("audio")).toHaveAttribute("src", src);
      await button(page, "Fechar").click();
    }
  }
}

test("Gênesis 1:14–16 mantém texto, narração, cartões e prática na edição escolhida", async ({ page }) => {
  await checkGenesis(page, [
    { verse: 14, word: "seasons", pt: "estações", translation: "as estações", web: "expanse of the sky", kjv: "firmament of the heaven" },
    { verse: 15, word: "give", pt: "dar", translation: "iluminar a terra", web: "give light on the earth", kjv: "give light upon the earth" },
    { verse: 16, word: "stars", pt: "estrelas", focus: "greater", translation: "as estrelas", web: "He also made the stars", kjv: "he made the stars also" },
  ]);
});

test("Gênesis 1:17–19 mantém texto, narração, cartões e prática na edição escolhida", async ({ page }) => {
  await checkGenesis(page, [
    { verse: 17, word: "set", pt: "colocou", translation: "colocou", web: "give light to the earth", kjv: "give light upon the earth" },
    { verse: 18, word: "rule", pt: "governar", translation: "governar", web: "darkness. God saw", kjv: "darkness: and God saw" },
    { verse: 19, word: "fourth", pt: "quarto", translation: "quarto dia", web: "morning, a fourth day", kjv: "morning were the fourth day" },
  ]);
});

test("Gênesis 1:20–23 alterna o foco entre creatures e whales e mantém a prática do quinto dia", async ({ page }) => {
  await checkGenesis(page, [
    { verse: 20, word: "fly", pt: "voar", translation: "aves voem acima da terra", web: "let birds fly above the earth", kjv: "fowl that may fly above the earth" },
    {
      verse: 21,
      word: "creatures",
      pt: "criaturas",
      kjvCard: { word: "whales", pt: "baleias" },
      translation: "grandes criaturas marinhas",
      web: "the large sea creatures",
      kjv: "great whales",
    },
    { verse: 22, word: "fill", pt: "encham", translation: "encham as águas dos mares", web: "let birds multiply on the earth", kjv: "let fowl multiply in the earth" },
    { verse: 23, word: "fifth", pt: "quinto", translation: "quinto dia", web: "morning, a fifth day", kjv: "morning were the fifth day" },
  ]);
});

test("Gênesis 1:24–25 acompanha a criação dos animais em WEB e KJV", async ({ page }) => {
  await checkGenesis(page, [
    {
      verse: 24,
      word: "produce",
      pt: "produza",
      kjvCard: { word: "cattle", pt: "gado" },
      translation: "a terra produza criaturas vivas",
      web: "produce living creatures",
      kjv: "cattle, and creeping thing",
    },
    {
      verse: 25,
      word: "creeps",
      pt: "rasteja",
      kjvCard: { word: "creepeth", pt: "rasteja" },
      translation: "tudo o que rasteja sobre o solo",
      web: "everything that creeps on the ground",
      kjv: "every thing that creepeth upon the earth",
    },
  ]);
});

test("Gênesis 1:26–28 distingue a segunda ocorrência de image e compara fill com replenish", async ({ page }) => {
  await checkGenesis(page, [
    {
      verse: 26,
      word: "image",
      pt: "imagem",
      translation: "Façamos o ser humano à nossa imagem",
      web: "Let’s make man in our image",
      kjv: "Let us make man in our image",
    },
    {
      verse: 27,
      word: "him",
      pt: "o",
      extraCard: { word: "image", pt: "imagem", occurrences: 2 },
      translation: "À imagem de Deus o criou",
      web: "In God’s image he created him",
      kjv: "in the image of God created he him",
    },
    {
      verse: 28,
      word: "fill",
      pt: "encham",
      kjvCard: { word: "replenish", pt: "encham" },
      translation: "encham a terra e sujeitem-na",
      web: "fill the earth, and subdue it",
      kjv: "replenish the earth, and subdue it",
    },
  ]);
});

test("Gênesis 1:29–31 compara food e meat e acompanha a conclusão do sexto dia", async ({ page }) => {
  await checkGenesis(page, [
    {
      verse: 29,
      word: "food",
      pt: "alimento",
      kjvCard: { word: "meat", pt: "alimento" },
      extraCard: { word: "given", pt: "dado" },
      translation: "Vejam, eu lhes dei",
      web: "It will be your food",
      kjv: "to you it shall be for meat",
    },
    {
      verse: 30,
      word: "green",
      pt: "verde",
      extraCard: { word: "life", pt: "vida" },
      translation: "toda erva verde como alimento",
      web: "every green herb for food",
      kjv: "every green herb for meat",
    },
    {
      verse: 31,
      word: "sixth",
      pt: "sexto",
      extraCard: { word: "very", pt: "muito" },
      translation: "tudo era muito bom",
      web: "morning, a sixth day",
      kjv: "morning were the sixth day",
    },
  ]);
});

test("a biblioteca oferece os 31 versículos e a narração só recomeça quando o leitor pede", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/santuario");
  await button(page, "Biblioteca").click();
  const library = page.getByRole("dialog");
  await expect(library.getByRole("button", { name: /^Gênesis 1:\d+$/ })).toHaveCount(31);
  await expect(library).not.toContainText("Amostra");
  await button(page, "Gênesis 1:31").click();

  const track = page.locator("footer audio");
  const editions = { web: "World English Bible", kjv: "King James Version" };
  for (const version of ["web", "kjv"] as const) {
    await button(page, version.toUpperCase()).click();
    await expect(button(page, "Próximo versículo")).toBeDisabled();
    await expect(track).toHaveAttribute("src", `/sanctuary/audio/genesis-${version}-31.mp3`);
    await button(page, "Ouvir narração").click();
    await expect(page.getByRole("status")).toHaveText(`Capítulo concluído · ${editions[version]}`, { timeout: 20000 });
    await expect(track).toHaveJSProperty("ended", true);
    await expect(button(page, "Escolher passagem, Gênesis 1:31")).toBeVisible();
  }

  await button(page, "Ouvir narração").click();
  await expect(track).toHaveAttribute("src", "/sanctuary/audio/genesis-kjv-1.mp3");
  await expect(button(page, "Versículo anterior")).toBeDisabled();
  await button(page, "Pausar").click();
});
