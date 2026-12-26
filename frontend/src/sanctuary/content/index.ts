import { genesis } from "./genesis";
import { genesis2, genesis2Translations } from "./genesis2";
import type { ChapterKey } from "../chapters";
import { psalms } from "./psalms";
import { psalms1 } from "./psalms1";
import { psalms91, psalms91Translations } from "./psalms91";
import type { ChapterInsights, WordInsight } from "./word";

export type { WordInsight } from "./word";
export { chapterKey } from "../chapters";

const chapters: Record<ChapterKey, ChapterInsights> = {
  psalms,
  genesis,
  "genesis-2": genesis2,
  "psalms-1": psalms1,
  "psalms-91": psalms91,
};

// Verse numbers are one-based. Each entry corresponds to a whitespace-delimited
// token, including contractions like “name’s”, in the selected edition.
export function insights(key: ChapterKey, version: keyof ChapterInsights, verse: number): WordInsight[] {
  return chapters[key][version][verse - 1] ?? [];
}

// Default Portuguese renderings. Some images or verb forms differ by edition.
export const translations: Record<ChapterKey, string[]> = {
  "genesis-2": genesis2Translations,
  "psalms-91": psalms91Translations,
  "psalms-1": [
    "Feliz o homem que não segue o conselho dos ímpios, nem se detém no caminho dos pecadores, nem se senta na roda dos zombadores,",
    "mas encontra prazer na lei do Senhor e nela medita dia e noite.",
    "Ele será como uma árvore plantada junto a riachos, que dá fruto na estação certa e cuja folha não murcha. Tudo o que ele fizer prosperará.",
    "Os ímpios não são assim. São como a palha que o vento leva para longe.",
    "Por isso, os ímpios não se manterão de pé no juízo, nem os pecadores na assembleia dos justos.",
    "Pois o Senhor conhece o caminho dos justos, mas o caminho dos ímpios perecerá.",
  ],
  psalms: [
    "O Senhor é meu pastor. Nada me faltará.",
    "Ele me faz deitar em pastos verdejantes e me conduz junto a águas tranquilas.",
    "Ele restaura a minha alma e me guia por caminhos de justiça por amor ao seu nome.",
    "Mesmo que eu atravesse o vale da sombra da morte, não temerei mal algum, pois tu estás comigo. A tua vara e o teu cajado me consolam.",
    "Preparas uma mesa diante de mim, à vista dos meus inimigos. Unges minha cabeça com óleo. Meu cálice transborda.",
    "Certamente a bondade e o amor fiel me acompanharão todos os dias da minha vida, e habitarei na casa do Senhor para sempre.",
  ],
  genesis: [
    "No princípio, Deus criou os céus e a terra.",
    "A terra era sem forma e vazia. Havia escuridão sobre o abismo, e o Espírito de Deus pairava sobre as águas.",
    "Deus disse “Haja luz”, e houve luz.",
    "Deus viu que a luz era boa e separou a luz da escuridão.",
    "Deus chamou a luz de dia e a escuridão de noite. Veio a tarde e depois a manhã. Foi o primeiro dia.",
    "Deus disse “Haja uma extensão no meio das águas, separando as águas umas das outras”.",
    "Deus fez a extensão e separou as águas que estavam abaixo dela das que estavam acima. E assim foi.",
    "Deus chamou a extensão de céu. Veio a tarde e depois a manhã. Foi o segundo dia.",
    "Deus disse “Que as águas debaixo do céu se juntem num só lugar e apareça a terra seca”. E assim foi.",
    "Deus chamou a parte seca de terra e as águas reunidas de mares. Deus viu que isso era bom.",
    "Deus disse “Que a terra produza relva, ervas que deem sementes e árvores frutíferas que deem frutos de acordo com sua espécie, com as sementes dentro dos frutos, sobre a terra”. E assim foi.",
    "A terra produziu relva, ervas que dão sementes de acordo com sua espécie e árvores que dão frutos com sementes dentro deles, cada uma conforme sua espécie. Deus viu que isso era bom.",
    "Veio a tarde e depois a manhã. Foi o terceiro dia.",
    "Deus disse “Haja luzes na extensão do céu para separar o dia da noite. Que elas sirvam de sinais para marcar as estações, os dias e os anos”.",
    "“E que elas sirvam de luzes na extensão do céu para iluminar a terra”. E assim foi.",
    "Deus fez as duas grandes luzes, a maior para governar o dia e a menor para governar a noite. Fez também as estrelas.",
    "Deus as colocou na extensão do céu para dar luz à terra,",
    "para governar o dia e a noite e separar a luz da escuridão. Deus viu que isso era bom.",
    "Veio a tarde e depois a manhã. Foi o quarto dia.",
    "Deus disse “Que as águas se encham de criaturas vivas e que as aves voem acima da terra, na imensidão do céu”.",
    "Deus criou as grandes criaturas marinhas e todos os seres vivos que se movem e enchem as águas, conforme suas espécies, e todas as aves com asas, cada uma conforme sua espécie. Deus viu que isso era bom.",
    "Deus os abençoou, dizendo “Sejam fecundos, multipliquem-se e encham as águas dos mares. Que as aves se multipliquem sobre a terra”.",
    "Veio a tarde e depois a manhã. Foi o quinto dia.",
    "Deus disse “Que a terra produza criaturas vivas conforme suas espécies, o gado, os seres que rastejam e os animais da terra, cada um conforme sua espécie”. E assim foi.",
    "Deus fez os animais da terra conforme suas espécies, o gado conforme suas espécies e tudo o que rasteja sobre o solo conforme sua espécie. Deus viu que isso era bom.",
    "Deus disse “Façamos o ser humano à nossa imagem, conforme a nossa semelhança. Que os seres humanos tenham domínio sobre os peixes do mar, as aves do céu, o gado, toda a terra e todos os seres que rastejam sobre a terra”.",
    "Deus criou o ser humano à sua própria imagem. À imagem de Deus o criou. Homem e mulher os criou.",
    "Deus os abençoou e lhes disse “Sejam fecundos, multipliquem-se, encham a terra e sujeitem-na. Tenham domínio sobre os peixes do mar, as aves do céu e todos os seres vivos que se movem sobre a terra”.",
    "Deus disse “Vejam, eu lhes dei toda erva que produz sementes na superfície da terra inteira e toda árvore que dá fruto com sementes. Isso será o alimento de vocês”.",
    "“A cada animal da terra, a cada ave do céu e a tudo o que rasteja sobre a terra e tem vida, dei toda erva verde como alimento”. E assim foi.",
    "Deus viu tudo o que havia feito e eis que tudo era muito bom. Veio a tarde e depois a manhã. Foi o sexto dia.",
  ],
};

const kjvTranslations: Partial<Record<ChapterKey, string[]>> = {
  "psalms-91": [
    "Quem habita no lugar secreto do Altíssimo permanecerá à sombra do Todo-Poderoso.",
    "Direi do Senhor que ele é meu refúgio e minha fortaleza, meu Deus. Nele confiarei.",
    "Certamente ele te livrará do laço do caçador de aves e da peste nociva.",
    "Ele te cobrirá com suas penas, e debaixo de suas asas confiarás. A verdade dele será teu escudo e teu broquel.",
    "Não terás medo do terror da noite, nem da flecha que voa de dia,",
    "nem da peste que anda na escuridão, nem da destruição que devasta ao meio-dia.",
    "Mil cairão ao teu lado e dez mil à tua direita, mas o perigo não chegará perto de ti.",
    "Apenas com teus olhos contemplarás e verás a retribuição dos ímpios.",
  ],
};

export function studyTranslation(key: ChapterKey, version: keyof ChapterInsights, verse: number) {
  const edition = version === "kjv" ? kjvTranslations[key] : undefined;
  return edition?.[verse - 1] ?? translations[key][verse - 1];
}
