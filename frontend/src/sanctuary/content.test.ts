import { readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { insights, studyTranslation, translations } from "./content";
import { chapterKey, chapters, chapterKeys } from "./chapters";
import { audioRoot, kjvTexts, focusWord, plain, themes, versions, wordAudio, wordRecording, type Track, type Version } from "./library";
import type { Lesson } from "./lesson/progress";
import { trackUrl } from "./useNarration";

type Sample = { type: string; chapterNumber: number; value: string };
type Clip = { start: number; end: number; peaks: number[] };

// Read the monorepo samples only when testing. Docker builds copy just frontend/.
function json<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8"));
}

function hasWaveform(values: number[]) {
  return values.some((x) => x > 0) && values.every((x) => x >= 0 && x <= 1);
}

it("alinha cada palavra WEB e KJV ao cartão, à narração e ao áudio isolado", () => {
  const audio = `public${audioRoot}`;
  const lessons = json<(Lesson & { text: string })[]>("../data/phase2.json");
  const clips = json<Record<string, Clip>>(`${audio}words.json`);
  expect(statSync(`${audio}words.mp3`).size).toBeGreaterThan(0);
  const paths = Object.keys(clips).map((key) => wordAudio(key).split("?")[0]);
  expect(new Set(paths).size).toBe(paths.length);
  for (const path of paths) {
    expect(path).toMatch(/^\/sanctuary\/audio\/words\/[a-z]+\.mp3$/);
    expect(statSync("public" + path).size, path).toBeGreaterThan(0);
  }
  let lastEnd = 0;
  for (const clip of Object.values(clips).sort((a, b) => a.start - b.start)) {
    expect(clip.start).toBeGreaterThanOrEqual(lastEnd);
    expect(clip.end).toBeGreaterThan(clip.start);
    expect(hasWaveform(clip.peaks)).toBe(true);
    lastEnd = clip.end;
  }

  for (const key of chapterKeys) {
    const { book, chapter } = chapters[key];
    const web = json<Sample[]>(`../data/${book}_sample.json`)
      .filter((row) => row.type === "paragraph text" && row.chapterNumber === chapter)
      .map((row) => row.value);
    const kjv = kjvTexts[key];
    expect(themes[key].chapter).toBe(chapter);
    expect(kjv).toHaveLength(web.length);
    expect(translations[key]).toHaveLength(web.length);
    expect(themes[key].comparison).toHaveLength(web.length);
    expect(themes[key].focus).toHaveLength(web.length);
    for (const version of versions) {
      const tracks = json<Track[]>(`${audio}${key}-${version}.json`);
      expect(tracks).toHaveLength(web.length);
      const verses = version === "web" ? web : kjv;
      verses.forEach((text, i) => {
        const verse = i + 1;
        const ref = `${book} ${version} ${chapter}:${verse}`;
        const tokens = text.trim().split(/\s+/);
        const cards = insights(key, version, verse);
        const lesson = lessons.find((l) => l.book === book && l.chapter === chapter && l.verse === verse && l.version === version);
        expect(lesson?.text, ref).toBe(text.trim());
        expect(tokens.map((token) => plain(token).toLowerCase()), ref).toContain(focusWord({ book, chapter, version, verse }));
        const { starts, ends, duration, peaks } = tracks[i];
        const url = trackUrl({ book, chapter, version, verse });
        expect(statSync(`public${url}`).size, ref).toBeGreaterThan(0);
        expect(hasWaveform(peaks), ref).toBe(true);
        expect(studyTranslation(key, version, verse), ref).toMatch(/\S/);
        expect(themes[key].comparison[i], ref).toMatch(/\S/);
        for (const list of [cards, starts, ends]) expect(list, ref).toHaveLength(tokens.length);
        tokens.forEach((token, j) => {
          const label = `${ref} · ${j + 1} · ${token}`;
          expect(clips[plain(token).toLowerCase()], label).toBeDefined();
          expect(starts[j], label).toBeGreaterThanOrEqual(ends[j - 1] ?? 0);
          expect(ends[j], label).toBeGreaterThan(starts[j]);
          expect(ends[j], label).toBeLessThanOrEqual(duration);
          const card = cards[j];
          expect(card.meaning, label).toMatch(/\S/);
          expect(card.note, label).toMatch(/\S/);
          expect(card.ipa, label).toMatch(/^\/.+\/$/);
          if (card.hebrew) {
            expect(card.transliteration, label).toMatch(/\S/);
            expect(card.sourceMeaning, label).toMatch(/\S/);
          }
        });
      });
    }
  }
});

it("distingue as luzes do céu e a expressão que descreve sua função nas duas edições", () => {
  const web = json<Sample[]>("../data/genesis_sample.json")
    .filter((row) => row.type === "paragraph text" && row.chapterNumber === 1)
    .map((row) => row.value);
  const kjv = json<string[]>("src/sanctuary/content/genesis-kjv.json");
  for (const version of versions) {
    const verses = version === "web" ? web : kjv;
    function cards(verse: number, word: string) {
      const words = verses[verse - 1].trim().split(/\s+/).map(plain);
      return insights("genesis", version, verse).filter((_, i) => words[i] === word);
    }
    for (const verse of [14, 15, 16]) {
      expect(cards(verse, "lights")).toMatchObject([{ meaning: "luzes", hebrew: "מָאוֹר" }]);
      expect(cards(verse, focusWord({ book: "genesis", chapter: 1, version, verse }))).toHaveLength(1);
    }
    expect(cards(15, "give")).toMatchObject([{ meaning: "dar", hebrew: "הֵאִיר" }]);
    expect(cards(15, "light")).toMatchObject([{ meaning: "luz", hebrew: "הֵאִיר" }]);
    expect(cards(16, "light").map((card) => card.hebrew)).toEqual(["מָאוֹר", "מָאוֹר"]);
    expect(cards(16, "greater")).toMatchObject([{ meaning: "maior" }]);
    expect(cards(16, "lesser")).toMatchObject([{ meaning: "menor" }]);
    expect(cards(16, "also")).toMatchObject([{ meaning: "também" }]);
    expect(cards(17, "set")).toMatchObject([{ meaning: "colocou", hebrew: "נָתַן" }]);
    expect(cards(17, "them")).toMatchObject([{ meaning: "as", hebrew: "אֹתָם" }]);
    if (version === "web") {
      expect(cards(17, "to").map((card) => card.meaning)).toEqual(["para", "a"]);
      expect(cards(17, "sky")).toMatchObject([{ meaning: "céu" }]);
    } else {
      expect(cards(17, "upon")).toMatchObject([{ meaning: "sobre" }]);
      expect(cards(17, "heaven")).toMatchObject([{ meaning: "céu" }]);
    }
    expect(cards(18, "rule")).toMatchObject([{ meaning: "governar", hebrew: "מָשַׁל" }]);
    expect(cards(18, "over").map((card) => card.meaning)).toEqual(["sobre", "sobre"]);
    expect(cards(18, "divide")).toMatchObject([{ meaning: "separar", hebrew: "בָּדַל" }]);
    expect(cards(18, "light")).toMatchObject([{ meaning: "luz", hebrew: "אוֹר" }]);
    expect(cards(18, "darkness")).toMatchObject([{ meaning: "escuridão" }]);
    expect(cards(19, "evening")).toMatchObject([{ meaning: "tarde" }]);
    expect(cards(19, "morning")).toMatchObject([{ meaning: "manhã" }]);
    expect(cards(19, "fourth")).toMatchObject([{ meaning: "quarto", hebrew: "רְבִיעִי", ipa: "/fɔrθ/" }]);
  }
});

function passageLessons(version: Version, first: number, last: number, chapter = 1, book = "genesis") {
  const lessons = json<(Lesson & { text: string })[]>("../data/phase2.json")
    .filter((l) => l.book === book && l.chapter === chapter && l.version === version && l.verse >= first && l.verse <= last);
  expect(lessons.map((l) => l.verse)).toEqual(Array.from({ length: last - first + 1 }, (_, i) => first + i));
  for (const lesson of lessons) {
    expect(new Set(lesson.options).size).toBe(3);
    expect(lesson.options).toContain(lesson.answer);
  }
  function cards(verse: number, word: string) {
    const words = lessons[verse - first].text.split(/\s+/).map(plain);
    return insights(chapterKey(lessons[verse - first]), version, verse).filter((_, i) => words[i] === word);
  }
  return { lessons, cards };
}

it.each(versions)("distingue os seres, as ações e as duas ordens do quinto dia em %s", (version) => {
  const { lessons, cards } = passageLessons(version, 20, 23);
  const web = version === "web";
  expect(lessons.map(focusWord)).toEqual(["fly", web ? "creatures" : "whales", "fill", "fifth"]);
  expect(cards(20, "fly")).toMatchObject([{ meaning: "voar", hebrew: "עוּף", ipa: "/flaɪ/" }]);
  expect(cards(20, "above")).toMatchObject([{ meaning: "acima de" }]);
  expect(cards(20, web ? "birds" : "fowl")).toMatchObject([{ meaning: "aves" }]);
  if (web) {
    expect(cards(20, "creatures")).toMatchObject([{ meaning: "criaturas", hebrew: "נֶפֶשׁ" }]);
    expect(cards(21, "creatures")).toMatchObject([{ meaning: "criaturas", hebrew: "תַּנִּין" }]);
  } else {
    expect(cards(20, "hath")).toMatchObject([{ meaning: "tem", ipa: "/hæθ/" }]);
    expect(cards(21, "whales")).toMatchObject([{ meaning: "baleias", hebrew: "תַּנִּין" }]);
  }
  expect(cards(21, "winged")).toMatchObject([{ meaning: "com asas" }]);
  expect(cards(21, web ? "moves" : "moveth")).toMatchObject([{ meaning: "se move" }]);
  expect(cards(22, "fruitful")).toMatchObject([{ meaning: "fecundos" }]);
  expect(cards(22, "multiply").map((c) => c.meaning)).toEqual(["multipliquem-se", "se multipliquem"]);
  expect(cards(22, "fill")).toMatchObject([{ meaning: "encham", hebrew: "מָלֵא" }]);
  expect(cards(23, "evening")).toMatchObject([{ meaning: "tarde" }]);
  expect(cards(23, "morning")).toMatchObject([{ meaning: "manhã" }]);
  expect(cards(23, "fifth")).toMatchObject([{ meaning: "quinto", hebrew: "חֲמִישִׁי", ipa: "/fɪfθ/" }]);
});

it.each(versions)("distingue grupos, espécies e formas de rastejar em Gênesis 1:24–25 na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 24, 25);
  const web = version === "web";
  expect(lessons.map(focusWord)).toEqual(web ? ["produce", "creeps"] : ["cattle", "creepeth"]);
  expect(lessons[0].text).not.toContain("¶");
  expect(cards(24, "creeping")).toMatchObject([{ meaning: web ? "que rastejam" : "que rasteja" }]);
  expect(cards(25, web ? "creeps" : "creepeth")).toMatchObject([{ meaning: "rasteja", hebrew: "רֶמֶשׂ" }]);
  for (const verse of [24, 25]) {
    expect(cards(verse, web ? "livestock" : "cattle")).toMatchObject([{ meaning: "gado", hebrew: "בְּהֵמָה" }]);
    expect(cards(verse, "kind")).toHaveLength(verse === 24 ? 2 : 3);
    for (const card of cards(verse, "kind")) expect(card).toMatchObject({ meaning: "espécie", hebrew: "מִין" });
  }
  if (web) {
    expect(lessons[0].text).toContain("kind;” and it was so.");
    expect(cards(24, "produce")).toMatchObject([{ meaning: "produza", ipa: "/prəˈduːs/" }]);
    expect(cards(25, "animals")).toMatchObject([{ meaning: "animais" }]);
    expect(cards(25, "everything")).toMatchObject([{ meaning: "tudo" }]);
    expect(cards(25, "ground")).toMatchObject([{ meaning: "solo", hebrew: "אֲדָמָה" }]);
  } else {
    expect(cards(24, "bring")).toMatchObject([{ meaning: "produza" }]);
    expect(cards(25, "beast")).toMatchObject([{ meaning: "animal" }]);
    expect(cards(25, "thing")).toMatchObject([{ meaning: "ser" }]);
    expect(cards(25, "earth").map((c) => c.hebrew)).toEqual(["אֶרֶץ", "אֲדָמָה"]);
  }
});

it.each(versions)("distingue quem cria, quem recebe a ação e a bênção em Gênesis 1:26–28 na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 26, 28);
  const web = version === "web";
  const fill = web ? "fill" : "replenish";
  expect(lessons.map(focusWord)).toEqual(["image", "him", fill]);
  expect(lessons[0].text).toMatch(web ? /^God said, “Let’s make/ : /^And God said, Let us make/);
  expect(cards(26, "our").map((c) => c.meaning)).toEqual(["nossa", "nossa"]);
  expect(cards(26, "image")).toMatchObject([{ meaning: "imagem", hebrew: "צֶלֶם" }]);
  expect(cards(26, "likeness")).toMatchObject([{ meaning: "semelhança", hebrew: "דְּמוּת" }]);
  expect(cards(26, "them")).toMatchObject([{ meaning: "eles" }]);
  for (const verse of [26, 27]) {
    expect(cards(verse, "man")).toMatchObject([{ meaning: "ser humano", hebrew: "אָדָם" }]);
  }
  expect(cards(27, "image").map((c) => c.meaning)).toEqual(["imagem", "imagem"]);
  expect(cards(27, "his")).toMatchObject([{ meaning: "sua" }]);
  expect(cards(27, "own")).toMatchObject([{ meaning: "própria", ipa: "/oʊn/" }]);
  expect(cards(27, "he").map((c) => c.meaning)).toEqual(["ele", "ele"]);
  expect(cards(27, "him")).toMatchObject([{ meaning: "o", hebrew: "אֹתוֹ" }]);
  expect(cards(27, "them")).toMatchObject([{ meaning: "os", hebrew: "אֹתָם" }]);
  expect(cards(27, "male")).toMatchObject([{ meaning: "homem", hebrew: "זָכָר" }]);
  expect(cards(27, "female")).toMatchObject([{ meaning: "mulher", hebrew: "נְקֵבָה" }]);
  expect(cards(28, "them").map((c) => c.meaning)).toEqual(["os", "lhes"]);
  expect(cards(28, fill)).toMatchObject([{ meaning: "encham", hebrew: "מָלֵא" }]);
  expect(cards(28, "subdue")).toMatchObject([{ meaning: "sujeitem", hebrew: "כָּבַשׁ" }]);
  for (const verse of [26, 28]) {
    expect(cards(verse, "dominion")).toMatchObject([{ meaning: "domínio", hebrew: "רָדָה" }]);
    expect(cards(verse, "fish")).toMatchObject([{ meaning: "peixes", hebrew: "דָּגָה" }]);
  }
});

it.each(versions)("distingue o alimento, a vida e a conclusão do sexto dia em Gênesis 1:29–31 na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 29, 31);
  const web = version === "web";
  const food = web ? "food" : "meat";
  expect(lessons.map(focusWord)).toEqual([food, "green", "sixth"]);
  expect(lessons[0].text).not.toContain("¶");
  for (const verse of [29, 30]) {
    expect(cards(verse, food)).toMatchObject([{ meaning: "alimento", hebrew: "אָכְלָה", ipa: web ? "/fuːd/" : "/miːt/" }]);
    expect(cards(verse, "given")).toMatchObject([{ meaning: "dado" }]);
    expect(cards(verse, "herb")).toMatchObject([{ meaning: "erva", hebrew: "עֵשֶׂב", ipa: "/ɝb/" }]);
  }
  expect(cards(29, "seed").map((c) => c.meaning)).toEqual(["semente", "semente"]);
  expect(cards(29, "tree").map((c) => c.meaning)).toEqual(web ? ["árvore"] : ["árvore", "árvore"]);
  expect(cards(29, "you").map((c) => c.meaning)).toEqual(web ? ["a vocês"] : ["a vocês", "vocês"]);
  expect(cards(29, "given")[0].hebrew).toBe("נָתַן");
  expect(cards(30, "given")[0].hebrew).toBeUndefined();
  expect(cards(30, web ? "animal" : "beast")).toMatchObject([{ meaning: "animal" }]);
  expect(cards(30, web ? "bird" : "fowl")).toMatchObject([{ meaning: "ave" }]);
  expect(cards(30, "life")).toMatchObject([{ meaning: "vida", hebrew: "נֶפֶשׁ חַיָּה" }]);
  expect(cards(30, "green")).toMatchObject([{ meaning: "verde", hebrew: "יֶרֶק" }]);
  expect(cards(31, "made")).toMatchObject([{ meaning: "feito" }]);
  expect(cards(31, "very")).toMatchObject([{ meaning: "muito", hebrew: "מְאֹד" }]);
  expect(cards(31, "good")).toMatchObject([{ meaning: "bom", ipa: "/ɡʊd/" }]);
  expect(cards(31, "sixth")).toMatchObject([{ meaning: "sexto", hebrew: "שִׁשִּׁי", ipa: "/sɪksθ/" }]);
  expect(lessons[2].text).toMatch(web ? /a sixth day\.$/ : /the sixth day\.$/);
});

it.each(versions)("distingue a conclusão da obra e o descanso de Gênesis 2:1–3 na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 1, 3, 2);
  const web = version === "web";
  const group = web ? "array" : "host";
  const holy = web ? "holy" : "sanctified";
  expect(lessons.map(focusWord)).toEqual([group, "rested", holy]);
  expect(cards(1, group)).toMatchObject([{ meaning: "conjunto", hebrew: "צָבָא" }]);
  expect(cards(1, "finished")).toMatchObject([{ meaning: "concluídos" }]);
  expect(cards(2, web ? "finished" : "ended")).toMatchObject([{ meaning: "concluiu" }]);
  expect(cards(2, "seventh").map((card) => card.meaning)).toEqual(["sétimo", "sétimo"]);
  expect(cards(2, "rested")).toMatchObject([{ meaning: "descansou", hebrew: "שָׁבַת" }]);
  expect(cards(3, "rested")).toMatchObject([{ meaning: web ? "descansou" : "descansado", hebrew: "שָׁבַת" }]);
  expect(cards(3, "blessed")).toMatchObject([{ meaning: "abençoou" }]);
  expect(cards(3, holy)).toMatchObject([{ meaning: web ? "santo" : "santificou", hebrew: "קִדֵּשׁ" }]);
});

it.each(versions)("liga o relato, a terra e o fôlego aos cartões de Gênesis 2:4–7 na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 4, 7, 2);
  const web = version === "web";
  const account = web ? "history" : "generations";
  expect(lessons.map(focusWord)).toEqual([account, "till", "mist", "breath"]);
  expect(cards(4, account)).toMatchObject([{ meaning: web ? "relato" : "gerações", hebrew: "תּוֹלְדוֹת" }]);
  expect(cards(4, "day")).toMatchObject([{ meaning: "dia", hebrew: "יוֹם" }]);
  expect(cards(4, "heavens").map((card) => card.meaning)).toEqual(["céus", "céus"]);
  expect(cards(5, "till")).toMatchObject([{ meaning: "cultivar", hebrew: "עָבַד", ipa: "/tɪl/" }]);
  expect(cards(6, "mist")).toMatchObject([{ meaning: "névoa", hebrew: "אֵד", ipa: "/mɪst/" }]);
  expect(themes["genesis-2"].comparison[5]).toContain("springs");
  expect(cards(7, "breathed")).toMatchObject([{ meaning: "soprou", hebrew: "נָפַח", ipa: "/briːðd/" }]);
  expect(cards(7, "breath")).toMatchObject([{ meaning: "fôlego", hebrew: "נְשָׁמָה", ipa: "/brɛθ/" }]);
});

it.each(versions)("distingue o adjetivo de Salmos 1 e o verbo de Gênesis na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 1, 3, 1, "psalms");
  const web = version === "web";
  const water = web ? "streams" : "rivers";
  expect(lessons.map(focusWord)).toEqual(["counsel", "delight", water]);
  expect(cards(1, "Blessed")).toMatchObject([{ meaning: "feliz", hebrew: "אַשְׁרֵי", ipa: "/ˈblɛsɪd/" }]);
  expect(cards(1, "counsel")).toMatchObject([{ meaning: "conselho", hebrew: "עֵצָה" }]);
  expect(cards(2, "delight")).toMatchObject([{ meaning: "prazer", hebrew: "חֵפֶץ" }]);
  expect(cards(3, water)).toMatchObject([{ meaning: web ? "riachos" : "rios", hebrew: "פַּלְגֵי" }]);
  expect(cards(3, "wither")).toMatchObject([{ meaning: "murchar", hebrew: "נָבֵל" }]);
  const creation = passageLessons(version, 3, 3, 2);
  expect(creation.cards(3, "blessed")).toMatchObject([{ meaning: "abençoou", ipa: "/blɛst/" }]);
  expect(wordRecording("blessed", "genesis-2").src).toBe(wordAudio("blessed"));
  const adjective = wordRecording("Blessed", "psalms-1");
  expect(adjective.src).toBe(audioRoot + "psalms-1-blessed.mp3");
  expect(statSync("public" + adjective.src).size).toBeGreaterThan(0);
  const clip = json<Record<string, Clip>>("public" + adjective.index).blessed;
  expect(hasWaveform(clip.peaks)).toBe(true);
  expect(clip.end).toBeGreaterThan(clip.start);
});

it.each(versions)("distingue o vento, o juízo e os dois caminhos do Salmo 1 na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 4, 6, 1, "psalms");
  const web = version === "web";
  expect(lessons.map(focusWord)).toEqual(["chaff", "judgment", "way"]);
  expect(cards(4, "chaff")).toMatchObject([{ meaning: "palha", hebrew: "מֹץ", ipa: "/tʃæf/" }]);
  expect(cards(4, "wind")).toMatchObject([{ meaning: "vento", ipa: "/wɪnd/" }]);
  expect(cards(4, web ? "drives" : "driveth")).toMatchObject([{ meaning: "leva" }]);
  expect(cards(5, "judgment")).toMatchObject([{ meaning: "juízo", hebrew: "מִשְׁפָּט" }]);
  expect(cards(5, "congregation")).toMatchObject([{ meaning: "assembleia" }]);
  expect(cards(6, web ? "knows" : "knoweth")).toMatchObject([{ meaning: "conhece" }]);
  const ways = cards(6, "way");
  expect(ways.map((w) => w.meaning)).toEqual(["caminho", "caminho"]);
  expect(ways[0].note).not.toBe(ways[1].note);
  expect(cards(6, "perish")).toMatchObject([{ meaning: "perecer" }]);
});

it.each(versions)("liga as imagens de proteção de Salmos 91:1–4 às pistas da %s", (version) => {
  const { lessons, cards } = passageLessons(version, 1, 4, 91, "psalms");
  const web = version === "web";
  const dwells = web ? "dwells" : "dwelleth";
  const study = lessons.map((l) => studyTranslation("psalms-91", version, l.verse));
  expect(study[0]).toContain(web ? "descansará" : "permanecerá");
  expect(study[1]).toContain(web ? "em quem confio" : "Nele confiarei");
  expect(study[2]).toContain(web ? "peste mortal" : "peste nociva");
  expect(study[3]).toContain(web ? "muralha" : "broquel");
  expect(lessons.map(focusWord)).toEqual([dwells, "refuge", "snare", "wings"]);
  expect(cards(1, dwells)).toMatchObject([{ meaning: "habita", ipa: web ? "/dwɛlz/" : "/ˈdwɛlɪθ/" }]);
  expect(cards(1, "shadow")).toMatchObject([{ meaning: "sombra" }]);
  expect(cards(2, "refuge")).toMatchObject([{ meaning: "refúgio", hebrew: "מַחֲסֶה" }]);
  expect(cards(2, "fortress")).toMatchObject([{ meaning: "fortaleza" }]);
  expect(cards(3, "snare")).toMatchObject([{ meaning: "laço", hebrew: "פַּח" }]);
  expect(cards(4, "wings")).toMatchObject([{ meaning: "asas", ipa: "/wɪŋz/" }]);
  expect(cards(4, "shield")).toMatchObject([{ meaning: "escudo" }]);
  expect(cards(4, web ? "rampart" : "buckler")).toMatchObject([{ meaning: web ? "muralha" : "escudo pequeno" }]);
});

it.each(versions)("associa os contrastes de Salmos 91:5–8 às ocorrências na %s", (version) => {
  const { lessons, cards } = passageLessons(version, 5, 8, 91, "psalms");
  const web = version === "web";
  const study = lessons.map((l) => studyTranslation("psalms-91", version, l.verse));
  const near = web ? "near" : "nigh";
  const recompense = web ? "recompense" : "reward";
  expect(lessons.map(focusWord)).toEqual(["arrow", "noonday", near, recompense]);
  expect(study[0]).toContain(web ? "Você não terá medo" : "Não terás medo");
  expect(study[1]).toContain("devasta ao meio-dia");
  expect(study[2]).toContain(web ? "Mil podem cair" : "Mil cairão");
  expect(study[3]).toContain(web ? "seus olhos" : "teus olhos");
  expect(cards(5, "by").map((c) => c.meaning)).toEqual(["à", "de"]);
  expect(cards(5, web ? "flies" : "flieth")).toMatchObject([{ meaning: "voa", ipa: web ? "/flaɪz/" : "/ˈflaɪɪθ/" }]);
  expect(cards(6, web ? "walks" : "walketh")).toMatchObject([{ meaning: "anda" }]);
  expect(cards(6, web ? "wastes" : "wasteth")).toMatchObject([{ meaning: "devasta" }]);
  expect(cards(6, "noonday")).toMatchObject([{ meaning: "meio-dia", hebrew: "צָהֳרַיִם" }]);
  expect(cards(7, "thousand").map((c) => c.sourceMeaning)).toEqual(["mil", "dez mil"]);
  expect(cards(7, near)).toMatchObject([{ meaning: "perto", ipa: web ? "/nɪr/" : "/naɪ/" }]);
  expect(cards(8, "eyes")).toMatchObject([{ meaning: "olhos" }]);
  expect(cards(8, recompense)).toMatchObject([{ meaning: "retribuição" }]);
  expect(cards(8, "wicked")).toMatchObject([{ meaning: "ímpios" }]);
});
