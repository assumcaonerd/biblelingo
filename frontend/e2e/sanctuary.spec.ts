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

async function createAccount(page: Page) {
  await page.goto("/auth");
  await button(page, "Criar conta").click();
  await page.getByLabel("Email").fill(uniqueEmail("sanctuary"));
  await page.getByLabel("Senha").fill("secret123");
  await page.locator("form").getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: /Olá/ })).toBeVisible();
}

test("palavra WEB entra na revisão da conta com o versículo de origem", async ({ page }) => {
  await createAccount(page);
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

type PassageCard = {
  word: string;
  pt: string;
  occurrences?: number;
  recording?: string;
};

type Passage = PassageCard & {
  verse: number;
  focus?: string;
  kjvCard?: PassageCard;
  extraCard?: PassageCard;
  playWord?: boolean;
  translation: string;
  kjvTranslation?: string;
  web: string;
  kjv: string;
};

async function checkPassage(page: Page, passages: Passage[], chapter = 1, book = "genesis") {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 667 });
  const prefix = book === "genesis" && chapter === 1 ? "genesis-" : `${book}-${chapter}-`;
  const start = Math.max(1, passages[0].verse - 1);
  await page.goto(`/santuario?livro=${book}&capitulo=${chapter}&verso=${start}`);
  const panel = page.getByRole("dialog");
  const track = page.locator("footer audio");
  for (const passage of passages) {
    if (passage.verse !== start) await button(page, "Próximo versículo").click();
    for (const version of ["web", "kjv"] as const) {
      await button(page, version.toUpperCase()).click();
      const card = version === "kjv" && passage.kjvCard ? passage.kjvCard : passage;
      const src = `/sanctuary/audio/${prefix}${version}-${passage.verse}.mp3`;
      await expect(track).toHaveAttribute("src", src);
      await expect(page.locator(".passage h1")).toContainText(passage[version]);
      const translation = version === "kjv" ? passage.kjvTranslation ?? passage.translation : passage.translation;
      await expect(page.locator(".translation")).toContainText(translation);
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
        if (passage.playWord) {
          const clip = panel.locator("audio");
          await expect(clip).toHaveAttribute("src", target.recording ?? new RegExp(`/words/${target.word}\\.mp3\\?`));
          await button(page, "Ouvir palavra").click();
          await expect(clip).toHaveJSProperty("ended", true);
          await expect(track).toHaveJSProperty("paused", true);
        }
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
  await checkPassage(page, [
    { verse: 14, word: "seasons", pt: "estações", translation: "as estações", web: "expanse of the sky", kjv: "firmament of the heaven" },
    { verse: 15, word: "give", pt: "dar", translation: "iluminar a terra", web: "give light on the earth", kjv: "give light upon the earth" },
    { verse: 16, word: "stars", pt: "estrelas", focus: "greater", translation: "as estrelas", web: "He also made the stars", kjv: "he made the stars also" },
  ]);
});

test("Gênesis 1:17–19 mantém texto, narração, cartões e prática na edição escolhida", async ({ page }) => {
  await checkPassage(page, [
    { verse: 17, word: "set", pt: "colocou", translation: "colocou", web: "give light to the earth", kjv: "give light upon the earth" },
    { verse: 18, word: "rule", pt: "governar", translation: "governar", web: "darkness. God saw", kjv: "darkness: and God saw" },
    { verse: 19, word: "fourth", pt: "quarto", translation: "quarto dia", web: "morning, a fourth day", kjv: "morning were the fourth day" },
  ]);
});

test("Gênesis 1:20–23 alterna o foco entre creatures e whales e mantém a prática do quinto dia", async ({ page }) => {
  await checkPassage(page, [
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
  await checkPassage(page, [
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
  await checkPassage(page, [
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
  await checkPassage(page, [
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
  const firstChapter = library.locator(".collection").filter({ has: button(page, "Gênesis 1:1") });
  await expect(firstChapter).toHaveCount(1);
  await expect(firstChapter).not.toContainText("Amostra");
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

test("Gênesis 2:1–3 abre as seis leituras do sétimo dia com seus cartões e sua prática", async ({ page }) => {
  await checkPassage(page, [
    {
      verse: 1,
      word: "array",
      pt: "conjunto",
      kjvCard: { word: "host", pt: "conjunto" },
      translation: "os céus e a terra",
      web: "all their vast array were finished",
      kjv: "all the host of them",
    },
    {
      verse: 2,
      word: "rested",
      pt: "descansou",
      translation: "No sétimo dia, Deus concluiu sua obra",
      web: "God finished his work",
      kjv: "God ended his work",
    },
    {
      verse: 3,
      word: "holy",
      pt: "santo",
      kjvCard: { word: "sanctified", pt: "santificou" },
      translation: "Deus abençoou o sétimo dia e o tornou santo",
      web: "made it holy",
      kjv: "sanctified it",
    },
  ], 2);
});

test("Gênesis 2:4–7 liga as oito leituras às práticas e distingue breathed de breath", async ({ page }) => {
  await checkPassage(page, [
    {
      verse: 4,
      word: "history",
      pt: "relato",
      kjvCard: { word: "generations", pt: "gerações" },
      translation: "relato das origens",
      web: "This is the history of the generations",
      kjv: "These are the generations",
    },
    {
      verse: 5,
      word: "till",
      pt: "cultivar",
      translation: "ninguém para cultivar o solo",
      web: "no herb of the field had yet sprung up",
      kjv: "every herb of the field before it grew",
    },
    {
      verse: 6,
      word: "mist",
      pt: "névoa",
      translation: "uma névoa subiu da terra",
      web: "a mist went up from the earth",
      kjv: "there went up a mist from the earth",
    },
    {
      verse: 7,
      word: "breath",
      pt: "fôlego",
      extraCard: { word: "breathed", pt: "soprou" },
      playWord: true,
      translation: "soprou em suas narinas o fôlego de vida",
      web: "formed man from the dust",
      kjv: "formed man of the dust",
    },
  ], 2);
});

const genesisTwoStart = "/santuario?livro=genesis&capitulo=2&verso=1";

test("a biblioteca mantém a edição ao trocar de capítulo e o áudio para no fim da amostra", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/santuario?livro=genesis&verso=1");
  const track = page.locator("footer audio");
  await expect(track).toHaveAttribute("src", "/sanctuary/audio/genesis-web-1.mp3");
  await button(page, "KJV").click();
  await button(page, "Biblioteca").click();
  const panel = page.getByRole("dialog");
  const chapter = panel.locator(".collection").filter({ has: button(page, "Gênesis 2:1") });
  await expect(chapter).toContainText("Amostra 1–7");
  await expect(chapter.getByRole("button", { name: /^Gênesis 2:\d+$/ })).toHaveCount(7);
  await button(page, "Gênesis 2:1").click();
  await expect(track).toHaveAttribute("src", "/sanctuary/audio/genesis-2-kjv-1.mp3");
  await expect(button(page, "Versículo anterior")).toBeDisabled();
  await button(page, "Notas de leitura").click();
  await expect(panel).toContainText("vast array");
  await expect(panel).toContainText("host of them");
  await button(page, "Fechar").click();
  await button(page, "Biblioteca").click();
  await expect(button(page, "Gênesis 1:1")).toHaveAttribute("aria-pressed", "false");
  await expect(button(page, "Gênesis 2:1")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Gênesis 2:3").click();
  await button(page, "Próximo versículo").click();
  await expect(track).toHaveAttribute("src", "/sanctuary/audio/genesis-2-kjv-4.mp3");
  await button(page, "Biblioteca").click();
  await button(page, "Gênesis 2:7").click();
  const editions = { web: "World English Bible", kjv: "King James Version" };
  for (const version of ["web", "kjv"] as const) {
    await button(page, version.toUpperCase()).click();
    await expect(button(page, "Próximo versículo")).toBeDisabled();
    await expect(track).toHaveAttribute("src", `/sanctuary/audio/genesis-2-${version}-7.mp3`);
    await button(page, "Ouvir narração").click();
    await expect(page.getByRole("status")).toHaveText(`Amostra concluída · ${editions[version]}`, { timeout: 24000 });
    await expect(track).toHaveJSProperty("ended", true);
  }
  await button(page, "Ouvir narração").click();
  await expect(track).toHaveAttribute("src", "/sanctuary/audio/genesis-2-kjv-1.mp3");
  await button(page, "Pausar").click();
  await button(page, "Biblioteca").click();
  await button(page, "Gênesis 1:1").click();
  await expect(track).toHaveAttribute("src", "/sanctuary/audio/genesis-kjv-1.mp3");
});

test("o diário antigo e os novos favoritos distinguem Gênesis 1:1 de 2:1 após recarregar", async ({ page }) => {
  await page.goto("/santuario");
  await page.evaluate(() => {
    localStorage.setItem("biblelingo.sanctuary.v1.guest", JSON.stringify([
      { book: "genesis", verse: 1, version: "web" },
    ]));
  });
  await page.goto(genesisTwoStart);
  const marker = button(page, "Marcar versículo");
  await expect(marker).toHaveAttribute("aria-pressed", "false");
  await marker.click();
  await expect(marker).toHaveAttribute("aria-pressed", "true");
  await button(page, "KJV").click();
  await expect(marker).toHaveAttribute("aria-pressed", "false");
  await button(page, "host").click();
  await button(page, "Salvar no diário").click();
  await button(page, "Fechar").click();
  await page.reload();
  await expect(marker).toHaveAttribute("aria-pressed", "true");
  await button(page, "Diário").click();
  const entries = page.locator("article.entry");
  await expect(entries).toHaveCount(3);
  const old = entries.filter({ hasText: "In the beginning" });
  await expect(old).toContainText("Gênesis 1:1");
  await expect(old.locator("audio")).toHaveAttribute("src", "/sanctuary/audio/genesis-web-1.mp3");
  const recent = entries.filter({ hasText: "vast array" });
  await expect(recent).toContainText("Gênesis 2:1");
  await expect(recent.locator("audio")).toHaveAttribute("src", "/sanctuary/audio/genesis-2-web-1.mp3");
  const saved = entries.filter({ hasText: "host of them" });
  await expect(saved).toContainText("Gênesis 2:1");
  await saved.getByRole("button", { name: "Ver significado" }).click();
  await expect(saved).toContainText("conjunto");
  await saved.getByRole("button", { name: "Abrir" }).click();
  await expect(page.getByRole("dialog").locator("h3")).toHaveText("conjunto");
  await expect(page.locator("footer audio")).toHaveAttribute("src", "/sanctuary/audio/genesis-2-kjv-1.mp3");
});

test("a conta guarda o vocabulário e retoma o treino de voz de Gênesis 2:1 no capítulo certo", async ({ page }) => {
  await createAccount(page);
  await page.goto(genesisTwoStart);
  await button(page, "array").click();
  const adding = page.waitForResponse((response) =>
    response.url().endsWith("/v1/vocabulary/seed") && response.request().method() === "POST"
  );
  await button(page, "Salvar no diário").click();
  const result = await adding;
  expect(result.ok()).toBe(true);
  expect(result.request().postDataJSON()).toMatchObject({
    book: "genesis",
    chapter: 2,
    verse_number: 1,
    words: ["array"],
  });
  await expect(button(page, "Salva no diário")).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Prática").click();
  await button(page, "Ouvir versículo").click();
  await button(page, "Aos céus e à terra").click();
  await button(page, "Praticar a pronúncia").click();
  await button(page, "Ensaiar trecho: were finished").click();
  await expect(page.locator(".coach-graph")).toBeVisible();
  await page.reload();
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Voz e ritmo" })).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Biblioteca").click();
  await button(page, "Gênesis 1:1").click();
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Escuta atenta" })).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Minha conta").click();
  await page.getByRole("link", { name: "Praticar vocabulário" }).click();
  await expect(page.getByText(/Genesis 2:1/)).toBeVisible();
  await expect(page.getByText(/all their vast array were finished/)).toBeVisible();
});

test("Salmos 1:1–3 alinha as seis leituras, a pronúncia de Blessed e os dois cursos de água", async ({ page }) => {
  await checkPassage(page, [
    {
      verse: 1, word: "counsel", pt: "conselho",
      extraCard: { word: "Blessed", pt: "feliz", recording: "/sanctuary/audio/psalms-1-blessed.mp3" },
      playWord: true,
      translation: "o conselho dos ímpios",
      web: "who doesn’t walk in the counsel of the wicked",
      kjv: "that walketh not in the counsel of the ungodly",
    },
    {
      verse: 2, word: "delight", pt: "prazer",
      translation: "medita dia e noite",
      web: "his delight is in the LORD’s law",
      kjv: "his delight is in the law of the LORD",
    },
    {
      verse: 3, word: "streams", pt: "riachos",
      kjvCard: { word: "rivers", pt: "rios" },
      extraCard: { word: "wither", pt: "murchar" },
      playWord: true,
      translation: "cuja folha não murcha",
      web: "by the streams of water",
      kjv: "by the rivers of water",
    },
  ], 1, "psalms");
  await expect(button(page, "Próximo versículo")).toBeEnabled();
  await button(page, "Notas de leitura").click();
  await expect(page.getByRole("dialog").locator("p").first()).toContainText("“by the rivers”");
  await button(page, "Fechar").click();
  await button(page, "Biblioteca").click();
  const list = page.getByRole("dialog");
  const firstPsalm = list.locator(".collection").filter({ has: button(page, "Salmos 1:1") });
  await expect(firstPsalm.getByRole("button", { name: /^Salmos 1:\d+$/ })).toHaveCount(6);
  await expect(firstPsalm).not.toContainText("Amostra");
  await expect(list.getByRole("button", { name: /^Salmos 23:\d+$/ })).toHaveCount(6);
  await button(page, "Salmos 23:1").click();
  await expect(page.locator("footer audio")).toHaveAttribute("src", "/sanctuary/audio/psalms-kjv-1.mp3");
  await expect(button(page, "want")).toBeVisible();
});

test("a conta sincroniza Salmos 1:2 e 1:4 e o teste em outra edição preserva sua prática e seu diário", async ({ page }) => {
  await createAccount(page);
  const url = "/santuario?livro=psalms&capitulo=1&verso=2";
  await page.goto(url);
  const saved = page.waitForRequest((req) => req.url().endsWith("/v1/vocabulary/seed") && req.method() === "POST");
  await button(page, "delight").click();
  await button(page, "Salvar no diário").click();
  expect((await saved).postDataJSON()).toMatchObject({
    book: "psalms", chapter: 1, verse_number: 2, words: ["delight"],
  });
  await expect(button(page, "Salva no diário")).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Prática").click();
  await button(page, "Ouvir versículo").click();
  await button(page, "Na lei do Senhor").click();
  await button(page, "Praticar a pronúncia").click();
  await button(page, "Ensaiar trecho: day and night").click();
  await expect(page.locator(".coach-graph")).toBeVisible();

  const writes: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "POST") writes.push(req.url());
  });
  await page.goto(url + "&teste=1");
  await expect(button(page, "Modo de teste")).toBeVisible();
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Escuta atenta" })).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "delight").click();
  await button(page, "Salvar no diário").click();
  await expect(button(page, "Salva no diário")).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "KJV").click();
  await button(page, "Prática").click();
  await button(page, "Ouvir versículo").click();
  await button(page, "He meditates day and night.").click();
  await expect(button(page, "Praticar a pronúncia")).toBeVisible();
  expect(writes).toEqual([]);

  await page.goto(url);
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Voz e ritmo" })).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "KJV").click();
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Escuta atenta" })).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Diário").click();
  await expect(page.locator("article.entry")).toHaveCount(1);
  await expect(page.locator("article.entry audio")).toHaveAttribute("src", "/sanctuary/audio/psalms-1-web-2.mp3");

  await page.goto("/santuario?livro=psalms&capitulo=1&verso=4");
  await button(page, "Prática").click();
  await button(page, "Ouvir versículo").click();
  const record = page.waitForRequest((req) =>
    req.url().endsWith("/v1/mastery") && req.method() === "POST" && req.postDataJSON().kind === "understand",
  );
  await button(page, "A palha").click();
  expect((await record).postDataJSON()).toMatchObject({
    book: "psalms", chapter: 1, verse: 4, version: "web", kind: "understand",
  });
  await expect(button(page, "Praticar a pronúncia")).toBeVisible();
  await page.reload();
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Voz e ritmo" })).toBeVisible();
  await button(page, "Ensaiar trecho: the wind drives away").click();
  await expect(page.locator(".coach-graph")).toBeVisible();
});

test("Salmos 1:4–6 liga as duas edições à palha, ao juízo e aos dois caminhos", async ({ page }) => {
  await checkPassage(page, [
    {
      verse: 4, word: "chaff", pt: "palha",
      extraCard: { word: "wind", pt: "vento" },
      playWord: true,
      translation: "a palha que o vento leva para longe",
      web: "the chaff which the wind drives away",
      kjv: "the chaff which the wind driveth away",
    },
    {
      verse: 5, word: "judgment", pt: "juízo",
      extraCard: { word: "congregation", pt: "assembleia" },
      translation: "na assembleia dos justos",
      web: "the wicked shall not stand in the judgment",
      kjv: "the ungodly shall not stand in the judgment",
    },
    {
      verse: 6, word: "way", pt: "caminho", occurrences: 2,
      extraCard: { word: "perish", pt: "perecer" },
      playWord: true,
      translation: "o caminho dos ímpios perecerá",
      web: "the LORD knows the way of the righteous",
      kjv: "the LORD knoweth the way of the righteous",
    },
  ], 1, "psalms");
  await button(page, "Notas de leitura").click();
  const note = page.getByRole("dialog").locator("p").first();
  await expect(note).toContainText("knows");
  await expect(note).toContainText("knoweth");
});

for (const [version, edition] of [["web", "World English Bible"], ["kjv", "King James Version"]]) {
  test(`Salmos 1 na ${version} narra de 1:3 até 1:6 e só recomeça a pedido`, async ({ page }) => {
    test.setTimeout(80000);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/santuario?livro=psalms&capitulo=1&verso=3");
    const track = page.locator("footer audio");
    const file = (verse: number) => `/sanctuary/audio/psalms-1-${version}-${verse}.mp3`;
    await button(page, version.toUpperCase()).click();
    await expect(track).toHaveAttribute("src", file(3));
    await button(page, "Velocidade da narração, 1 vezes").click();
    await button(page, "Velocidade da narração, 1.25 vezes").click();
    await button(page, "Ouvir narração").click();
    for (const verse of [4, 5, 6]) {
      await expect(track).toHaveAttribute("src", file(verse), { timeout: 20000 });
      await expect(button(page, "Escolher passagem, Salmos 1:" + verse)).toBeVisible();
      await expect(track).toHaveJSProperty("paused", false);
      await expect(button(page, "Pausar")).toBeInViewport({ ratio: 0.99 });
    }
    await expect(button(page, "Próximo versículo")).toBeDisabled();
    await expect(page.getByRole("status")).toHaveText("Salmo concluído · " + edition, { timeout: 15000 });
    await expect(track).toHaveJSProperty("ended", true);
    await expect(track).toHaveJSProperty("paused", true);
    await button(page, "Ouvir narração").click();
    await expect(track).toHaveAttribute("src", file(1));
    await expect(button(page, "Versículo anterior")).toBeDisabled();
    await button(page, "Pausar").click();
  });
}

test("Salmos 91:1–4 abre oito leituras com cartões, áudio e prática da edição escolhida", async ({ page }) => {
  await checkPassage(page, [
    {
      verse: 1, word: "dwells", pt: "habita",
      kjvCard: { word: "dwelleth", pt: "habita" },
      extraCard: { word: "shadow", pt: "sombra" },
      playWord: true,
      translation: "descansará à sombra do Todo-Poderoso",
      kjvTranslation: "permanecerá à sombra do Todo-Poderoso",
      web: "He who dwells in the secret place",
      kjv: "He that dwelleth in the secret place",
    },
    {
      verse: 2, word: "refuge", pt: "refúgio",
      extraCard: { word: "fortress", pt: "fortaleza" },
      translation: "em quem confio",
      kjvTranslation: "Nele confiarei",
      web: "in whom I trust",
      kjv: "in him will I trust",
    },
    {
      verse: 3, word: "snare", pt: "laço",
      translation: "da peste mortal",
      kjvTranslation: "da peste nociva",
      web: "he will deliver you from the snare",
      kjv: "he shall deliver thee from the snare",
    },
    {
      verse: 4, word: "wings", pt: "asas",
      extraCard: { word: "shield", pt: "escudo" },
      playWord: true,
      translation: "seu escudo e sua muralha",
      kjvTranslation: "teu escudo e teu broquel",
      web: "your shield and rampart",
      kjv: "thy shield and buckler",
    },
  ], 91, "psalms");
  await button(page, "Notas de leitura").click();
  const note = page.getByRole("dialog").locator("p").first();
  await expect(note).toContainText("rampart");
  await expect(note).toContainText("buckler");
});

test("Salmos 91:5–8 alterna os cartões e a pronúncia em oito leituras", async ({ page }) => {
  await checkPassage(page, [
    {
      verse: 5, word: "arrow", pt: "flecha",
      extraCard: { word: "night", pt: "noite" },
      playWord: true,
      translation: "Você não terá medo",
      kjvTranslation: "Não terás medo",
      web: "the arrow that flies by day",
      kjv: "the arrow that flieth by day",
    },
    {
      verse: 6, word: "noonday", pt: "meio-dia",
      extraCard: { word: "darkness", pt: "escuridão" },
      translation: "que devasta ao meio-dia",
      web: "destruction that wastes at noonday",
      kjv: "destruction that wasteth at noonday",
    },
    {
      verse: 7, word: "near", pt: "perto",
      kjvCard: { word: "nigh", pt: "perto" },
      extraCard: { word: "thousand", pt: "mil", occurrences: 2 },
      translation: "Mil podem cair ao seu lado",
      kjvTranslation: "Mil cairão ao teu lado",
      web: "will not come near you",
      kjv: "shall not come nigh thee",
    },
    {
      verse: 8, word: "recompense", pt: "retribuição",
      kjvCard: { word: "reward", pt: "retribuição" },
      extraCard: { word: "eyes", pt: "olhos" },
      playWord: true,
      translation: "com seus olhos",
      kjvTranslation: "com teus olhos",
      web: "see the recompense of the wicked",
      kjv: "see the reward of the wicked",
    },
  ], 91, "psalms");
  await button(page, "Notas de leitura").click();
  const note = page.getByRole("dialog").locator("p").first();
  await expect(note).toContainText("recompense");
  await expect(note).toContainText("reward");
});

test("a amostra de Salmos 91 para no verso 8 e preserva os links e favoritos dos Salmos 1 e 23", async ({ page }) => {
  test.setTimeout(80000);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/santuario?livro=psalms&verso=4");
  const audio = page.locator("footer audio");
  const panel = page.getByRole("dialog");
  await expect(audio).toHaveAttribute("src", "/sanctuary/audio/psalms-web-4.mp3");
  await button(page, "Marcar versículo").click();
  await button(page, "Biblioteca").click();
  await button(page, "Salmos 1:4").click();
  await expect(button(page, "Marcar versículo")).toHaveAttribute("aria-pressed", "false");
  await button(page, "Marcar versículo").click();
  await button(page, "KJV").click();
  await button(page, "Biblioteca").click();
  const sample = panel.locator(".collection").filter({ has: button(page, "Salmos 91:1") });
  await expect(sample).toContainText("Amostra 1–8");
  await expect(sample.getByRole("button", { name: /^Salmos 91:\d+$/ })).toHaveCount(8);
  await button(page, "Salmos 91:4").click();
  await expect(audio).toHaveAttribute("src", "/sanctuary/audio/psalms-91-kjv-4.mp3");
  await expect(button(page, "Marcar versículo")).toHaveAttribute("aria-pressed", "false");
  await button(page, "Marcar versículo").click();
  await button(page, "Próximo versículo").click();
  await expect(audio).toHaveAttribute("src", "/sanctuary/audio/psalms-91-kjv-5.mp3");
  await button(page, "Biblioteca").click();
  await button(page, "Salmos 91:8").click();
  await button(page, "Marcar versículo").click();
  for (const [version, name] of [["kjv", "King James Version"], ["web", "World English Bible"]]) {
    await button(page, version.toUpperCase()).click();
    await expect(button(page, "Próximo versículo")).toBeDisabled();
    await expect(audio).toHaveAttribute("src", `/sanctuary/audio/psalms-91-${version}-8.mp3`);
    await expect(button(page, "Ouvir narração")).toBeInViewport({ ratio: 0.99 });
    await button(page, "Ouvir narração").click();
    await expect(page.getByRole("status")).toHaveText("Amostra concluída · " + name, { timeout: 22000 });
    await expect(audio).toHaveJSProperty("ended", true);
    await expect(audio).toHaveJSProperty("paused", true);
  }
  await page.reload();
  await button(page, "Diário").click();
  await expect(panel.locator("article.entry")).toHaveCount(4);
  for (const file of ["psalms-web-4", "psalms-1-web-4", "psalms-91-kjv-4", "psalms-91-kjv-8"]) {
    await expect(panel.locator(`article.entry audio[src="/sanctuary/audio/${file}.mp3"]`)).toHaveCount(1);
  }
});

test("a conta retoma a voz de Salmos 91:2 sem antecipar a prática da outra edição", async ({ page }) => {
  await createAccount(page);
  await page.goto("/santuario?livro=psalms&capitulo=91&verso=2");
  const save = page.waitForRequest((req) => req.url().endsWith("/v1/vocabulary/seed") && req.method() === "POST");
  await button(page, "fortress").click();
  await button(page, "Salvar no diário").click();
  expect((await save).postDataJSON()).toMatchObject({
    book: "psalms", chapter: 91, verse_number: 2, words: ["fortress"],
  });
  await expect(button(page, "Salva no diário")).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "Prática").click();
  await button(page, "Ouvir versículo").click();
  const attempt = page.waitForRequest((req) =>
    req.url().endsWith("/v1/mastery") && req.method() === "POST" && req.postDataJSON().kind === "understand",
  );
  await button(page, "É nele que encontro proteção.").click();
  expect((await attempt).postDataJSON()).toMatchObject({
    book: "psalms", chapter: 91, verse: 2, version: "web", kind: "understand",
  });
  await expect(button(page, "Praticar a pronúncia")).toBeVisible();
  await page.reload();
  await button(page, "Prática").click();
  await button(page, "Ensaiar trecho: my refuge and my fortress").click();
  await expect(page.locator(".coach-graph")).toBeVisible();
  await button(page, "Fechar").click();
  await button(page, "KJV").click();
  await button(page, "Prática").click();
  await expect(page.getByRole("heading", { name: "Escuta atenta" })).toBeVisible();
});
