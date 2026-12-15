import type { ChapterTheme } from "../library";
import { grammar, word, type ChapterInsights } from "./word";

export const genesis2Translations: string[] = [
  "Assim foram concluídos os céus e a terra, com o vasto conjunto de tudo o que há neles.",
  "No sétimo dia, Deus concluiu sua obra. Nesse sétimo dia, descansou de toda a obra que havia feito.",
  "Deus abençoou o sétimo dia e o tornou santo, porque nele descansou de toda a obra de criação que havia realizado.",
  "Este é o relato das origens dos céus e da terra, quando foram criados, no dia em que o SENHOR Deus fez a terra e os céus.",
  "Ainda não havia na terra nenhuma planta do campo, e nenhuma erva do campo havia brotado. O SENHOR Deus ainda não tinha feito chover sobre a terra, e não havia ninguém para cultivar o solo.",
  "Mas uma névoa subiu da terra e regou toda a superfície do solo.",
  "O SENHOR Deus formou o ser humano do pó do solo e soprou em suas narinas o fôlego de vida. Assim o ser humano se tornou um ser vivente.",
];

export const genesis2Theme: ChapterTheme = {
  title: "Gênesis",
  chapter: 2,
  subtitle: "O sétimo dia e o fôlego de vida",
  focus: [
    { web: "array", kjv: "host" }, "rested", { web: "holy", kjv: "sanctified" },
    { web: "history", kjv: "generations" }, "till", "mist", "breath",
  ],
  history:
    "O relato dos seis dias se fecha com o descanso no sétimo. O verbo hebraico shavat indica cessar uma atividade e tem a mesma raiz de shabbat, sábado. No versículo 4, a narrativa volta aos céus e à terra. Daí em diante, observe a semelhança sonora entre adam, ser humano, e adamah, solo.",
  comparison: [
    "A WEB usa “their vast array” e a KJV, “the host of them”. As duas expressões reúnem tudo o que há nos céus e na terra. Na WEB, “their” vem antes de “array”. Na KJV, “of them” vem depois de “host”.",
    "Para falar do fim da obra, a WEB usa “finished” e a KJV, “ended”. Ouça a diferença no final dos verbos. Em “finished”, o som final é de t. Em “ended” e “rested”, a terminação forma uma sílaba.",
    "A WEB diz “made it holy”, tornou o dia santo. Na KJV, “sanctified it” expressa a mesma ação em um só verbo. Procure o que vem depois de “because” para descobrir o motivo.",
    "A WEB usa “This is” com o singular “history”. A KJV usa “These are” com o plural “generations”. Na New Living Translation (NLT), “account” também significa relato. Qual das duas aberturas combina com esse nome no singular?",
    "A WEB usa “yet” para dizer o que ainda não havia acontecido. A KJV apresenta as plantas com “before”, antes de. Ambas usam “till” no sentido de cultivar o solo. Na NLT, o verbo é “cultivate”.",
    "Na WEB, “a mist” vem antes de “went up”. Na KJV, vem depois. As duas dizem que uma névoa subiu. A NLT traduz a palavra hebraica de outra forma, com “springs”, nascentes.",
    "A WEB usa “from the dust” e a KJV, “of the dust”. Ambas dizem “a living soul”. Compare com “a living person” na NLT. Tanto em “living soul” como em “living person”, o adjetivo “living” vem antes do nome.",
  ],
};

const and = word("e", "A repetição de “and” liga os elementos da lista ou as ações em sequência.", "וְ", "ve", "e", "/ænd/");
const the = grammar("o", "O artigo “the” identifica algo que o texto já apresentou.", "/ðə/");
const heavens = [
  { ...the, meaning: "os", note: "Em “the heavens”, o artigo acompanha um nome no plural." },
  word("céus", "“Heavens” retoma a abertura de Gênesis. Ao pronunciar o plural, faça o s final soar como z.", "שָׁמַיִם", "shamayim", "céus", "/ˈhɛvənz/"),
];
const earth = [
  grammar("a", "Antes da vogal de “earth”, diga “the” com som de i.", "/ði/"),
  word("terra", "Os céus e a terra voltam a aparecer juntos. Para terminar “earth”, solte o ar entre a língua e os dentes.", "אֶרֶץ", "erets", "terra", "/ɝθ/"),
];
const all = word("todo", "“All” abrange o conjunto por inteiro. Na WEB vem antes de “their” e na KJV, antes de “the”.", "כֹּל", "kol", "todo, tudo", "/ɔl/");
const array = word("conjunto", "Leia “their vast array” como o vasto conjunto de tudo o que há nos céus e na terra. Acentue a segunda sílaba de “ar-RAY”.", "צָבָא", "tsava", "multidão, conjunto organizado", "/əˈreɪ/");
const finished = word("concluídos", "Em “were finished”, os céus e a terra recebem a ação. O final “-ed” de “finished” soa como t depois de sh.", "כָּלָה", "kalah", "completar, chegar ao fim", "/ˈfɪnɪʃt/");
const wereFinished = [
  grammar("foram", "Use “were” no plural com “the heavens” e “the earth”. Junto com “finished”, o verbo forma a voz passiva.", "/wɝ/"),
  finished,
];
const vastArray = [
  grammar("seu", "O possessivo “their” retoma os céus e a terra juntos. A KJV usa “of them”, deles.", "/ðer/"),
  grammar("vasto", "“Vast” indica grande extensão ou quantidade. Na WEB, o adjetivo vem antes de “array”.", "/væst/"),
  array,
];
const hostOfThem = [
  the,
  { ...array, note: "“Host” pode significar anfitrião. Em “all the host of them”, a palavra designa a multidão de tudo o que há nos céus e na terra.", ipa: "/hoʊst/" },
  grammar("de", "“Of” liga “host” ao pronome “them”, que vem depois dele.", "/əv/"),
  grammar("eles", "“Of them” significa “deles” e retoma os céus e a terra. A WEB usa “their” antes do nome.", "/ðɛm/"),
];

const god = word("Deus", "“God” é o sujeito das ações de concluir a obra e abençoar o dia. O nome vem com inicial maiúscula.", "אֱלֹהִים", "elohim", "Deus", "/ɡɑd/");
const day = word("dia", "Em “the seventh day”, o ordinal “seventh” vem antes do nome “day”.", "יוֹם", "yom", "dia", "/deɪ/");
const seventhDay = [
  the,
  word("sétimo", "“Seven” conta os dias. “Seventh” indica a posição depois de “sixth”, sexto. Solte o ar no th final.", "שְׁבִיעִי", "shevi'i", "sétimo", "/ˈsɛvənθ/"),
  day,
];
const onDay = [
  word("em", "Para situar uma ação em certo dia, o inglês usa “on”. Em português, “on the seventh day” vira “no sétimo dia”.", "בְּ", "be", "em", "/ɑn/"),
  ...seventhDay,
];
const hisWork = [
  grammar("sua", "“His” indica de quem é a obra. Em “his work”, o possessivo remete a Deus.", "/hɪz/"),
  word("obra", "“Work” reúne tudo o que Deus fez. Neste uso, o inglês mantém “work” no singular.", "מְלָאכָה", "melakhah", "trabalho, obra", "/wɝk/"),
];
const which = word("que", "“Which” retoma a obra e introduz o que foi feito.", "אֲשֶׁר", "asher", "que, a qual", "/wɪtʃ/");
const he = grammar("ele", "O pronome “he” retoma Deus. Em português é possível deixar o sujeito subentendido.", "/hiː/");
const had = grammar("havia", "“Had” junto a um particípio indica que algo já tinha acontecido antes de outra ação passada.", "/hæd/");
const done = word("feito", "“Done” é o particípio de “do”. Diga “had done”, havia feito. A vogal de “done” soa como a de “sun”.", "עָשָׂה", "asah", "fazer", "/dʌn/");
const hadDone = [which, he, had, done];
const hadMade = [
  which, he, had,
  { ...done, note: "“Made” é o particípio de “make”. Aqui a KJV diz “had made” e a WEB, “had done”. Ambos significam “havia feito”.", ipa: "/meɪd/" },
];
const rested = word("descansou", "“Rested” indica que Deus cessou seu trabalho. A terminação “-ed” acrescenta uma sílaba depois do t de “rest”.", "שָׁבַת", "shavat", "cessar, descansar", "/ˈrɛstɪd/");
const fromWork = [
  word("de", "“From” apresenta a atividade que chegou ao fim. Leia “rested from” como “descansou de”.", "מִן", "min", "de, a partir de", "/frəm/"),
  { ...all, meaning: "toda", note: "“All his work” inclui a obra inteira. Coloque “all” antes do possessivo “his”." }, ...hisWork,
];
const restOnDay = [and, he, rested, ...onDay, ...fromWork];

const blessing = [
  god,
  word("abençoou", "Em Gênesis 1:28, Deus abençoou as pessoas. Aqui, o objeto do mesmo verbo é “the seventh day”. Como verbo no passado, “blessed” tem uma sílaba.", "בָּרַךְ", "barakh", "abençoar", "/blɛst/"),
  ...seventhDay, and,
];
const holy = word("santo", "Em “made it holy”, o adjetivo indica como o dia passou a ser. A expressão completa equivale ao verbo “sanctified” na KJV.", "קִדֵּשׁ", "qiddesh", "santificou, tornou santo", "/ˈhoʊli/");
const it = word("o", "“It” retoma “the seventh day”. Em português, o pronome “o” vem antes do verbo, como em “o santificou”.", "אֹתוֹ", "oto", "a ele, o", "/ɪt/");
const because = word("porque", "A palavra “because” introduz o motivo da bênção e da santificação do dia.", "כִּי", "ki", "pois, porque", "/bɪˈkʌz/");
const inIt = [
  grammar("em", "Junte “in” e “it” para dizer “nele”, referindo-se ao dia.", "/ɪn/"),
  word("ele", "O segundo “it” volta a indicar o sétimo dia. A expressão “in it” significa “nesse dia”.", "בּוֹ", "bo", "nele", "/ɪt/"),
];
const created = word("criou", "“Created” é o passado de “create”. A WEB expressa essa ideia com o nome “creation”.", "בָּרָא", "bara", "criar", "/kriˈeɪtɪd/");

// Gênesis 2:4. A abertura muda de singular para plural conforme a edição.
const of = grammar("de", "A preposição “of” liga o nome ao complemento que vem depois dele.", "/əv/");
const generations = word("gerações", "A palavra hebraica é usada em vários pontos de Gênesis para introduzir um relato. Aqui o assunto é a origem dos céus e da terra.", "תּוֹלְדוֹת", "toledot", "gerações, origens", "/ˌdʒɛnəˈreɪʃənz/");
const lordGod = [
  { ...the, note: "Em “the LORD God”, coloque o artigo antes de “LORD”. Leia as três palavras em conjunto." },
  word("SENHOR", "As letras maiúsculas em “LORD” indicam o nome divino no texto hebraico. Leia a palavra inteira como “Lord”.", "יהוה", "YHWH", "nome divino", "/lɔrd/"),
  { ...god, note: "“The LORD God” corresponde a “o SENHOR Deus”. Nesta passagem, procure quem realiza cada ação." },
];
const origins = [
  generations, of, ...heavens, and, of, ...earth,
  grammar("quando", "“When” inicia a parte que diz em que momento isso ocorreu.", "/wɛn/"),
  grammar("eles", "“They” retoma os céus e a terra, que juntos formam um sujeito plural.", "/ðeɪ/"),
  { ...wereFinished[0], note: "“Were” concorda com “they”. Junte o verbo ao particípio “created” para expressar “foram criados”." },
  { ...created, meaning: "criados", note: "Em “God created”, Deus criou. Em “they were created”, os céus e a terra receberam a ação." },
  grammar("em", "Nesta expressão, “in the day” equivale a “no dia”. Compare com “on the seventh day” em 2:2.", "/ɪn/"),
  the, { ...day, note: "Leia o grupo todo, “in the day that”, como “no dia em que”." },
  grammar("em que", "“That” liga “day” à ação que ocorreu naquele dia.", "/ðæt/"),
  ...lordGod,
  { ...done, meaning: "fez", note: "“Made” é o passado de “make”. Observe a ordem dos dois objetos do verbo no fim do versículo.", ipa: "/meɪd/" },
  ...earth, and, ...heavens,
];
const history = [
  grammar("este", "“This” aponta para um nome no singular, “history”. Na KJV aparece o plural “these”.", "/ðɪs/"),
  grammar("é", "Use “is” com “this” e “are” com “these”.", "/ɪz/"),
  { ...the, note: "O artigo apresenta o relato. Em inglês, comece “history” com um sopro de ar no h." },
  { ...generations, meaning: "relato", note: "A WEB traduz “toledot” com a expressão “history of the generations”. O sentido é “relato das origens”.", ipa: "/ˈhɪstəri/" },
  of, { ...the, meaning: "as", note: "Junte “of” a “the” antes de “generations”. Em português, diga “das”." }, ...origins,
];
const theseAre = [
  grammar("estas", "“These” é o plural de “this”. O nome que vem a seguir, “generations”, também está no plural.", "/ðiːz/"),
  grammar("são", "“These are” é a abertura no plural. Compare com “This is” na WEB.", "/ɑr/"),
  { ...the, meaning: "as", note: "O artigo “the” tem a mesma forma antes de um nome no singular ou no plural." }, ...origins,
];

// Gênesis 2:5. A ausência de plantas e os motivos que o texto apresenta.
const field = [
  of, the,
  word("campo", "Diga “field” em uma sílaba, com a vogal longa de “see”. A expressão “of the field” identifica o ambiente da planta.", "שָׂדֶה", "sadeh", "campo", "/fiːld/"),
];
const plant = word("planta", "Aqui “plant” é um nome. Em “plant a tree”, a mesma palavra é o verbo plantar.", "שִׂיחַ", "siach", "arbusto, planta", "/plænt/");
const herb = word("erva", "Neste trecho, “herb” indica a vegetação do campo. No inglês americano, a palavra começa pelo som da vogal.", "עֵשֶׂב", "esev", "erva, vegetação", "/ɝb/");
const yet = word("ainda", "Em uma frase negativa, “yet” indica que algo ainda não aconteceu até o momento descrito.", "טֶרֶם", "terem", "antes de, ainda não", "/jɛt/");
const was = grammar("estava", "O verbo concorda com “plant”, que está no singular. Ao falar da existência de plantas, em português podemos dizer “havia”.", "/wəz/");
const onEarth = [{ ...onDay[0], meaning: "sobre", note: "“On the earth” situa a ação sobre a terra. O mesmo “on” pode introduzir um dia em outros trechos." }, ...earth];
const no = grammar("nenhuma", "“No” antes do nome já indica a ausência de algo. Leia “no plant” como “nenhuma planta”.", "/noʊ/");
const before = { ...yet, meaning: "antes de", note: "“Before” introduz uma ação ou um estado que ainda estava por acontecer.", ipa: "/bɪˈfɔr/" };
const every = word("cada", "“Every” considera cada planta individualmente, por isso “plant” e “herb” ficam no singular.", "כֹּל", "kol", "todo, cada", "/ˈɛvri/");
const rain = [
  { ...because, meaning: "pois", note: "Nesta posição, “for” dá o motivo. Você também pode usar “because” para introduzir uma causa.", ipa: "/fɔr/" },
  ...lordGod, had,
  word("não", "O grupo “had not” nega uma ação anterior. No inglês falado, também se ouve “hadn’t”.", "לֹא", "lo", "não", "/nɑt/"),
  word("feito", "Em “caused it to rain”, o verbo “cause” expressa a ideia de fazer algo acontecer. Em português, diga “fez chover”.", "הִמְטִיר", "himtir", "fez chover", "/kɔzd/"),
  grammar("sujeito de “rain”", "O inglês usa “it” ao falar do tempo, como em “it rains”. Em português, basta dizer “chove”.", "/ɪt/"),
  grammar("marca do infinitivo", "Depois de “caused it”, coloque “to” antes do verbo na forma básica.", "/tə/"),
  word("chover", "“Rain” pode nomear a chuva ou indicar a ação de chover. Aqui, “to rain” é o verbo.", "הִמְטִיר", "himtir", "fez chover", "/reɪn/"),
];
const ground = [
  the,
  word("solo", "“Ground” é o solo sob os pés. Note o som comum de “adamah”, solo, e “adam”, ser humano.", "אֲדָמָה", "adamah", "solo, terra cultivável", "/ɡraʊnd/"),
];
const man = word("ser humano", "A palavra hebraica “adam” designa o ser humano. Procure a semelhança sonora com “adamah”, solo.", "אָדָם", "adam", "ser humano", "/mæn/");
const cultivate = [
  grammar("parte de “there was”", "Junte “there” e “was” para indicar que algo ou alguém existia no passado.", "/ðer/"),
  grammar("havia", "“There was” está no singular porque o texto fala de “a man”. No plural, seria “there were”.", "/wəz/"),
  grammar("não", "Ao traduzir “there was not”, coloque a negação no início, “não havia”.", "/nɑt/"),
  grammar("um", "O artigo “a” apresenta uma pessoa. O grupo “not a man” pode ser traduzido como “ninguém”.", "/ə/"), man,
  grammar("para", "“To” indica a tarefa a realizar. Diga “to till” como “para cultivar”.", "/tə/"),
  word("cultivar", "Aqui “till” é o verbo que significa preparar e trabalhar a terra. Em “till tomorrow”, significa “até”.", "עָבַד", "avad", "trabalhar, cultivar", "/tɪl/"),
  ...ground,
];
const noPlant = [
  no, plant, ...field, was, yet, ...onEarth,
  and, { ...no, note: "A repetição de “no” antes de “herb” mostra que também faltavam as ervas do campo." }, herb, ...field, had,
  { ...yet, note: "“Yet” vem entre “had” e “sprung”. A negação aparece antes, em “no herb”." },
  word("brotado", "“Sprung” é o particípio de “spring”. Para falar do que já havia brotado, use “had sprung up”.", "צָמַח", "tsamach", "brotar, crescer", "/sprʌŋ/"),
  grammar("parte de “sprung up”", "Junte “up” ao verbo “spring” para falar da planta que brota do solo.", "/ʌp/"),
  ...rain, ...onEarth, ...cultivate,
];
const beforeGrowth = [
  and, every, plant, ...field, before, grammar("ela", "O primeiro “it” retoma “plant”.", "/ɪt/"), was,
  grammar("em", "A KJV diz “in the earth”, na terra. Compare com “on the earth” na WEB.", "/ɪn/"), ...earth,
  and, every, herb, ...field, before, grammar("ela", "Aqui “it” retoma “herb”.", "/ɪt/"),
  word("cresceu", "“Grew” é o passado de “grow”. No contexto, “before it grew” equivale a “antes que crescesse”.", "צָמַח", "tsamach", "brotar, crescer", "/ɡruː/"),
  ...rain, { ...onEarth[0], note: "Onde a KJV diz “upon the earth”, a WEB usa “on the earth”.", ipa: "/əˈpɑn/" }, ...earth,
  and, ...cultivate,
];

// Gênesis 2:6. A KJV desloca o sujeito para depois de “went up”.
const but = word("mas", "“But” marca o contraste com a falta de chuva. O texto passa a explicar como o solo recebeu água.", "וְ", "ve", "e, mas", "/bʌt/");
const mist = [
  grammar("uma", "O artigo “a” apresenta uma névoa. Marque a palavra seguinte ao pronunciar o grupo.", "/ə/"),
  word("névoa", "“Mist” descreve gotículas de água suspensas no ar. A palavra hebraica é rara e a NLT opta por “springs”, nascentes.", "אֵד", "ed", "névoa, vapor", "/mɪst/"),
];
const wentUp = [
  word("subiu", "O passado de “go” é “went”. Para dizer “subiu”, troque “go up” por “went up”.", "עָלָה", "alah", "subir", "/wɛnt/"),
  grammar("para cima", "“Up” indica a direção do movimento. Compare “went up”, subiu, e “went down”, desceu.", "/ʌp/"),
];
const fromEarth = [
  { ...fromWork[0], note: "“From” aponta a origem do movimento. A névoa subiu da terra." }, ...earth, and,
  word("regou", "“Water” é água. Como verbo, significa regar. Em “watered”, o som final de “-ed” é d.", "שָׁקָה", "shaqah", "dar de beber, irrigar", "/ˈwɔtɚd/"),
  { ...the, meaning: "a", note: "Em “the whole surface” ou “the whole face”, leia “the whole” como “toda a”." },
  { ...all, meaning: "toda", note: "“Whole” descreve algo inteiro. O w inicial é mudo, como em “who”.", ipa: "/hoʊl/" },
];
const surface = word("superfície", "A expressão “surface of the ground” aponta para a camada externa do solo. A KJV usa “face” no mesmo lugar.", "פְּנֵי", "penei", "face de, superfície de", "/ˈsɝfɪs/");
const face = { ...surface, note: "“Face” também significa rosto. Na expressão “face of the ground”, significa superfície.", ipa: "/feɪs/" };

// Gênesis 2:7. “Breathed” é a ação e “breath” é o nome.
const formation = [
  ...lordGod,
  word("formou", "“Formed” é o passado de “form”. O verbo indica dar forma a algo. Termine a palavra com o som de d.", "יָצַר", "yatsar", "formar, modelar", "/fɔrmd/"),
  { ...man, note: "Aqui “man” recebe a ação de “formed”. Na parte final do versículo, procure a mesma palavra antes de “became”." },
];
const dust = [
  the, word("pó", "“Dust” nomeia partículas finas de terra. Termine a palavra com os sons de s e t juntos.", "עָפָר", "afar", "pó, terra solta", "/dʌst/"),
  of, ...ground,
];
const breathing = [
  and,
  word("soprou", "“Breathed” é o passado de “breathe”. Alongue a vogal e use a voz no th antes do d final. Compare com o nome “breath”.", "נָפַח", "nafach", "soprar", "/briːðd/"),
  grammar("em", "“Into” marca um movimento para dentro. Em “into his nostrils”, o ar entra pelas narinas.", "/ˈɪntu/"),
  grammar("suas", "O possessivo “his” refere-se ao ser humano que acaba de ser formado.", "/hɪz/"),
  word("narinas", "“Nostrils” está no plural. No singular, cada uma das duas aberturas do nariz é uma “nostril”.", "אַפָּיו", "apav", "suas narinas", "/ˈnɑstrəlz/"),
  the, word("fôlego", "“Breath” é um nome. Diga a vogal curta de “bed” e solte o ar no th final sem fazer vibrar a voz.", "נְשָׁמָה", "neshamah", "fôlego, respiração", "/brɛθ/"),
  of, word("vida", "Em “the breath of life”, a preposição “of” une dois nomes. Diga “o fôlego de vida”.", "חַיִּים", "chayyim", "vida", "/laɪf/"),
  and, { ...man, note: "O ser humano agora é o sujeito de “became”, o verbo que indica uma mudança." },
  word("tornou-se", "“Became” é o passado de “become”. Depois dele, o texto diz em que o ser humano se tornou.", "הָיָה", "hayah", "ser, tornar-se", "/bɪˈkeɪm/"),
  grammar("uma", "“A” acompanha o nome “soul”, mesmo com o adjetivo “living” entre as duas palavras.", "/ə/"),
  word("vivente", "Aqui “living” funciona como adjetivo. Compare “a living soul” com “living creatures” em Gênesis 1.", "חַיָּה", "chayyah", "viva, vivente", "/ˈlɪvɪŋ/"),
  word("alma", "A expressão “living soul” descreve aqui o ser humano vivo como um todo. Em português, lemos “ser vivente”.", "נֶפֶשׁ", "nefesh", "ser, vida, alma", "/soʊl/"),
];

export const genesis2: ChapterInsights = {
  web: [
    [...heavens, ...earth, and, all, ...vastArray, ...wereFinished],
    [...onDay, god, { ...finished, meaning: "concluiu", note: "Em “God finished his work”, Deus realiza a ação. Compare com “were finished”, foram concluídos, no versículo anterior." },
      ...hisWork, ...hadDone, ...restOnDay, ...hadDone],
    [...blessing, { ...holy, meaning: "tornou", note: "“Made” com um objeto e um adjetivo indica mudança. Leia “made it holy” como “o tornou santo”.", ipa: "/meɪd/" },
      it, holy, because, he, rested, ...inIt, ...fromWork, grammar("de", "“Of” especifica de que obra se trata em “work of creation”.", "/əv/"),
      { ...created, meaning: "criação", note: "Compare o verbo “create”, criar, com o nome “creation”, criação. Na KJV, procure o verbo no passado “created”.", ipa: "/kriˈeɪʃən/" }, ...hadDone],
    history,
    noPlant,
    [but, ...mist, ...wentUp, ...fromEarth, surface, of, ...ground],
    [...formation, { ...fromWork[0], note: "“From” indica o material de origem. A WEB diz “formed man from the dust”." }, ...dust, ...breathing],
  ],
  kjv: [
    [grammar("assim", "“Thus” liga esta frase ao relato dos seis dias e anuncia o resultado.", "/ðʌs/"), ...heavens, and, ...earth, ...wereFinished, and, all, ...hostOfThem],
    [and, ...onDay, god, { ...finished, meaning: "concluiu", note: "“Ended” é o passado de “end”. A WEB usa “finished” para dizer que Deus concluiu sua obra.", ipa: "/ˈɛndɪd/" },
      ...hisWork, ...hadMade, ...restOnDay, ...hadMade],
    [and, ...blessing, { ...holy, meaning: "santificou", note: "O verbo “sanctify” troca o y por i antes de receber “-ed”. A WEB usa “made it holy” para expressar a mesma ação.", ipa: "/ˈsæŋktəfaɪd/" },
      it, because, grammar("que", "A forma antiga “because that” corresponde a “because” no inglês atual. Em português, basta “porque”.", "/ðæt/"),
      ...inIt, he, had, { ...rested, meaning: "descansado", note: "“He had rested” equivale a “ele havia descansado”. A WEB usa o passado simples, “he rested”." },
      ...fromWork, which, god, created, and, { ...done, meaning: "fez", note: "Em “created and made”, os dois verbos estão no passado. “Made” vem de “make”.", ipa: "/meɪd/" }],
    theseAre,
    beforeGrowth,
    [but, grammar("introduz a cena", "Na KJV, “there went up a mist” tem o sujeito depois do verbo. Na WEB, leia “a mist went up”.", "/ðer/"),
      ...wentUp, ...mist, ...fromEarth, face, of, ...ground],
    [and, ...formation, { ...of, note: "A KJV introduz o material com “of” em “formed man of the dust”. A WEB usa “from”." }, ...dust, ...breathing],
  ],
};
