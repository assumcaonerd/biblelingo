import { grammar, word, type ChapterInsights } from "./word";

// Formas de dicionário do hebraico, exceto quando a expressão inteira é relevante.
// Algumas construções do inglês, como “there was”, funcionam como uma unidade.

const the = grammar("o", "O artigo definido em inglês permanece igual nos dois gêneros.", "/ðə/");
const theF = grammar("a", "O artigo definido em inglês permanece igual nos dois gêneros.", "/ðə/");
const theVowel = grammar("a", "Antes de um som de vogal, costuma-se dizer “the” com som de i.", "/ði/");
const theWaters = grammar("as", "O artigo “the” também acompanha nomes no plural, como “waters”.", "/ðə/");
const and = word("e", "A repetição de “and” dá ritmo à sequência de acontecimentos.", "וְ", "ve", "e", "/ænd/");
const of = grammar("de", "Liga dois nomes. Leia a expressão inteira para entender a relação entre eles.", "/əv/");
const he = grammar("ele", "O pronome retoma “God”, mesmo quando o objeto vem antes do sujeito.", "/hiː/");
const inTime = word("em", "A expressão “in the beginning” equivale a “no princípio”.", "בְּ", "be", "em, no", "/ɪn/");
const beginning = word("princípio", "Observe a sílaba forte no meio de “beginning”. A palavra vem do verbo “begin”, começar.", "רֵאשִׁית", "reshit", "começo, primeira parte", "/bɪˈɡɪnɪŋ/");
const god = word("Deus", "Aqui “God” é nome próprio e leva inicial maiúscula. O verbo no hebraico está no singular.", "אֱלֹהִים", "elohim", "Deus, neste contexto", "/ɡɑd/");
const created = word("criou", "Passado de “create”. Depois do som de t, a terminação “-ed” forma uma sílaba.", "בָּרָא", "bara", "criar", "/kriˈeɪtɪd/");
const heavens = word("céus", "Em “the heavens and the earth”, os dois extremos evocam toda a criação.", "שָׁמַיִם", "shamayim", "céu, céus", "/ˈhɛvənz/");
const earth = word("terra", "Para o som final de “earth”, deixe a ponta da língua entre os dentes e solte o ar.", "אֶרֶץ", "erets", "terra, território", "/ɝθ/");
const theEarth = [theVowel, earth];
const wasState = word("era", "“Was” é o passado de “be” com sujeito singular, aqui “the earth”.", "הָיָה", "hayah", "ser, estar, tornar-se", "/wʌz/");
const formless = word("sem forma", "O sufixo “-less” expressa ausência. A KJV usa duas palavras, “without form”.", "תֹהוּ", "tohu", "desolação, algo sem forma", "/ˈfɔrmləs/");
const empty = word("vazia", "Na expressão “formless and empty”, o segundo adjetivo descreve a terra ainda vazia.", "בֹּהוּ", "bohu", "vazio, ausência de conteúdo", "/ˈɛmpti/");
const darkness = word("escuridão", "O sufixo “-ness” transforma o adjetivo “dark”, escuro, em substantivo.", "חֹשֶׁךְ", "choshekh", "escuridão, trevas", "/ˈdɑrknəs/");
const wasLocation = grammar("estava", "Aqui “was” situa a escuridão em relação às águas. O hebraico dispensa o verbo nessa frase.", "/wʌz/");
const on = word("sobre", "“On the surface” indica a posição da escuridão sobre o abismo.", "עַל", "al", "sobre, acima de", "/ɑn/");
const surface = word("superfície", "A WEB traduz por “surface” a imagem de uma face voltada para cima.", "פָּנִים", "panim", "face, superfície", "/ˈsɝfəs/");
const deep = word("abismo", "Com o artigo “the”, “deep” vira um substantivo que evoca a imensidão das águas.", "תְּהוֹם", "tehom", "profundeza, abismo de águas", "/diːp/");
const gods = { ...god, meaning: "de Deus", note: "A terminação “’s” indica de quem é o Espírito. A KJV expressa a mesma relação com “of God”.", ipa: "/ɡɑdz/" };
const spirit = word("Espírito", "Na expressão “God’s Spirit”, a inicial maiúscula marca a referência ao Espírito de Deus.", "רוּחַ", "ruach", "vento, sopro ou espírito, conforme o contexto", "/ˈspɪrɪt/");
const wasHovering = grammar("estava", "O auxiliar “was” seguido de “hovering” apresenta uma ação em andamento no passado.", "/wʌz/");
const hovering = word("pairando", "“Hover” descreve o movimento de se manter no ar sobre algo.", "רָחַף", "rachaf", "pairar, adejar", "/ˈhʌvərɪŋ/");
const over = word("sobre", "Em “hovering over”, a posição fica acima das águas.", "עַל", "al", "sobre, acima de", "/ˈoʊvɚ/");
const waters = word("águas", "“Water” costuma ser incontável. O plural “waters” evoca aqui uma grande extensão de água.", "מַיִם", "mayim", "água, águas", "/ˈwɔtɚz/");
const theWatersPhrase = [theWaters, waters];
const said = word("disse", "O passado de “say” tem o mesmo som de vogal que “bed”.", "אָמַר", "amar", "dizer, falar", "/sɛd/");
const letThere = grammar("que haja", "“Let there be” introduz uma ordem para que algo passe a existir.", "/lɛt/");
const thereBe = grammar("haja", "Aqui “there” faz parte da construção de existência “let there be” e não indica lugar.", "/ðɛr/");
const be = word("haja", "O verbo “be” fica na forma básica após “let”. Em hebraico, “yehi” concentra a ordem inteira.", "יְהִי", "yehi", "que haja, que exista", "/biː/");
const letThereBe = [letThere, thereBe, be];
const light = word("luz", "Em “let there be light”, “light” aparece sem artigo e designa a própria luz.", "אוֹר", "or", "luz, claridade", "/laɪt/");
const thereWas = [
  grammar("houve", "O inglês usa “there was” para anunciar que algo surgiu ou aconteceu.", "/ðɛr/"),
  word("houve", "“There was” equivale a “houve” nesta narrativa.", "וַיְהִי", "vayehi", "e houve, e aconteceu", "/wʌz/"),
];
const saw = word("viu", "“Saw” é o passado irregular de “see”, ver.", "רָאָה", "ra'ah", "ver, perceber", "/sɔ/");
const that = word("que", "Introduz aquilo que Deus percebeu, na oração “that it was good”.", "כִּי", "ki", "que, aqui introduzindo uma afirmação", "/ðæt/");
const itLight = grammar("ela", "“It” retoma “the light”. No inglês, o pronome para a luz é neutro.", "/ɪt/");
const itGood = grammar("isso", "O pronome “it” retoma o que Deus acabou de fazer.", "/ɪt/");
const wasGood = grammar("era", "Aqui “was” liga o sujeito à qualidade “good”. Essa ligação fica implícita no hebraico.", "/wʌz/");
const good = word("bom", "Deus avalia o que acabou de criar. “Good” permanece igual para nomes masculinos e femininos.", "טוֹב", "tov", "bom, adequado", "/ɡʊd/");
const seeLight = [god, saw, theF, light];
const assessLight = [that, itLight, wasGood, { ...good, meaning: "boa" }];
const divided = word("separou", "“Divided A from B” indica que duas coisas foram separadas uma da outra.", "בָּדַל", "badal", "separar, distinguir", "/dɪˈvaɪdɪd/");
const from = grammar("de", "Depois de “divide”, “from” introduz a outra parte da separação.", "/frʌm/");
const divideLight = [god, divided, theF, light, from, theF, darkness];
const called = word("chamou", "Em “called the light Day”, o objeto vem logo antes do nome que recebeu.", "קָרָא", "qara", "chamar, dar nome", "/kɔld/");
const day = word("dia", "Neste relato, “day” designa tanto o período de luz quanto um ciclo completo.", "יוֹם", "yom", "dia, período de tempo", "/deɪ/");
const night = word("noite", "As letras “gh” ficam em silêncio, como em “light”.", "לַיְלָה", "laylah", "noite", "/naɪt/");
const nameLight = [god, called, theF, light, day, and, theF, darkness, he, called, night];
const evening = word("tarde", "“Evening” é a transição entre o fim do dia e o início da noite.", "עֶרֶב", "erev", "entardecer", "/ˈiːvnɪŋ/");
const morning = word("manhã", "“Evening” e “morning” formam o refrão que encerra cada dia da criação.", "בֹּקֶר", "boqer", "manhã, amanhecer", "/ˈmɔrnɪŋ/");
const cycle = [...thereWas, evening, and, ...thereWas, morning];
const first = word("primeiro", "O inglês usa o ordinal “first”. O hebraico emprega literalmente “dia um”.", "אֶחָד", "echad", "um", "/fɝst/");
const an = grammar("uma", "“An” substitui “a” antes do som de vogal de “expanse”.", "/ən/");
const expanse = word("extensão", "“Expanse” sugere um espaço amplo que se estende entre as águas.", "רָקִיעַ", "raqia", "extensão, firmamento", "/ɪkˈspæns/");
const inPlace = word("em", "Em “in the middle of”, a preposição indica posição.", "בְּ", "be", "em, dentro de", "/ɪn/");
const middle = word("meio", "Leia “in the middle of” como uma expressão só, com o sentido de “no meio de”.", "תָּוֶךְ", "tavekh", "meio, interior", "/ˈmɪdəl/");
const letCommand = grammar("que", "A ordem segue o padrão “let” + sujeito da ação + verbo sem “to”.", "/lɛt/");
const itExpanse = grammar("ela", "“It” retoma “an expanse”, a extensão que separa as águas.", "/ɪt/");
const divide = { ...divided, meaning: "separe", note: "Depois de “let it”, o verbo aparece sem “to” e sem a terminação “-s”.", ipa: "/dɪˈvaɪd/" };
const separateWaters = [divide, ...theWatersPhrase, from, ...theWatersPhrase];
const made = word("fez", "“Made” é o passado irregular de “make”, fazer.", "עָשָׂה", "asah", "fazer, realizar", "/meɪd/");
const which = word("que", "O pronome “which” introduz a descrição que distingue um grupo de águas do outro.", "אֲשֶׁר", "asher", "que, o qual", "/wɪtʃ/");
const were = grammar("estavam", "“Were” concorda com o plural “waters”. O hebraico indica a posição sem usar um verbo separado.", "/wɝ/");
const under = word("debaixo de", "“Under” indica uma posição inferior em relação ao que vem em seguida.", "תַּחַת", "tachat", "debaixo de, abaixo", "/ˈʌndɚ/");
const above = word("acima de", "“Above” contrasta com “under” na descrição das águas.", "מַעַל", "ma'al", "parte superior, acima", "/əˈbʌv/");
const lowerWaters = [...theWatersPhrase, which, were, under];
const upperWaters = [...theWatersPhrase, which, were, above];
const so = word("assim", "A frase “and it was so” confirma que se realizou o que Deus ordenou.", "כֵּן", "ken", "assim, dessa maneira", "/soʊ/");
const fulfilled = [and, grammar("isso", "O inglês pede um sujeito em “it was so”. Em português basta “assim foi”.", "/ɪt/"), word("foi", "Aqui “was” expressa a realização de uma ordem.", "הָיָה", "hayah", "ser, acontecer", "/wʌz/"), so];
const sky = { ...heavens, meaning: "céu", note: "“Sky” é o céu que vemos acima de nós. A KJV usa “heaven” para a mesma palavra hebraica.", ipa: "/skaɪ/" };
const a = grammar("um", "O artigo indefinido “a” vem antes de um som de consoante.", "/ə/");
const second = word("segundo", "O ordinal “second” vem de uma base diferente do numeral “two”.", "שֵׁנִי", "sheni", "segundo", "/ˈsɛkənd/");
const beGathered = grammar("sejam", "“Be” e o particípio “gathered” formam a voz passiva. São as águas que se reúnem.", "/biː/");
const gathered = word("reunidas", "Em “be gathered together”, as águas convergem para um mesmo lugar.", "קָוָה", "qavah", "reunir-se, juntar-se", "/ˈɡæðɚd/");
const together = grammar("juntas", "“Together” reforça a ideia de união já presente em “gather”.", "/təˈɡɛðɚ/");
const to = word("para", "“To” introduz o destino das águas.", "אֶל", "el", "para, em direção a", "/tuː/");
const one = { ...first, meaning: "um só", note: "A ênfase de “one place” está na reunião das águas em um lugar único.", ipa: "/wʌn/" };
const place = word("lugar", "“Place” designa o local para onde as águas se reúnem.", "מָקוֹם", "maqom", "lugar, local", "/pleɪs/");
const dry = word("seca", "Em “dry land”, o adjetivo vem antes do nome. O hebraico expressa os dois em uma palavra.", "יַבָּשָׁה", "yabbashah", "terra seca, solo firme", "/draɪ/");
const land = { ...dry, meaning: "terra", note: "A expressão “dry land” designa a parte que emerge das águas.", ipa: "/lænd/" };
const dryLand = [theF, dry, land];
const appear = word("apareça", "Em “let the dry land appear”, “appear” significa tornar-se visível.", "רָאָה", "ra'ah", "na forma usada aqui, ser visto, aparecer", "/əˈpɪr/");
const emerge = [one, place, and, letCommand, ...dryLand, appear, ...fulfilled];
const gathering = word("ajuntamento", "Após o artigo “the”, a forma em “-ing” funciona como nome para o conjunto das águas.", "מִקְוֶה", "miqveh", "acúmulo de água, reservatório", "/ˈɡæðərɪŋ/");
const nameLand = [god, called, ...dryLand, earth, and, the, gathering, { ...together, meaning: "em conjunto" }, of, ...theWatersPhrase];
const seas = word("mares", "“Seas” é o plural de “sea”. O “s” final tem som de z.", "יַמִּים", "yamim", "mares, plural de “yam”", "/siːz/");
const assessCreation = [god, saw, that, itGood, wasGood, good];
const sprout = word("produza", "Depois de “let the earth”, use “yield” sem “to”. A ordem é para que a terra faça brotar a vegetação.", "דָּשָׁא", "dasha", "brotar, fazer brotar", "/jiːld/");
const yielded = word("produziu", "A ordem do versículo anterior agora se cumpre. O final “-ed” de “yielded” acrescenta uma sílaba porque “yield” termina em d.", "יָצָא", "yatsa", "na forma usada aqui, fazer sair ou produzir", "/ˈjiːldɪd/");
const grass = word("relva", "“Grass” descreve a vegetação rasteira em conjunto. Nesse uso a palavra não recebe “-s”.", "דֶּשֶׁא", "deshe", "relva, vegetação nova", "/ɡræs/");
const herbs = word("ervas", "Aqui “herbs” abrange plantas que produzem sementes. No inglês americano, o h de “herbs” costuma ser mudo.", "עֵשֶׂב", "esev", "erva, planta", "/ɝbz/");
const yielding = word("que produzem", "“Herbs yielding seeds” equivale a “herbs that yield seeds”. A forma em “-ing” descreve as plantas.", "זָרַע", "zara", "semear, produzir semente", "/ˈjiːldɪŋ/");
const seeds = word("sementes", "O plural “seeds” destaca as sementes individuais. O som final é de z.", "זֶרַע", "zera", "semente", "/siːdz/");
const seed = { ...seeds, meaning: "semente", note: "Em “yielding seed”, o singular pode ter sentido coletivo e abranger muitas sementes.", ipa: "/siːd/" };
const fruit = word("fruto", "Em “bearing fruit”, “fruit” designa o que a árvore produz. Pode abranger vários frutos.", "פְּרִי", "peri", "fruto, produto", "/fruːt/");
const fruitModifier = { ...fruit, meaning: "frutíferas", note: "Quando vem antes de “trees”, “fruit” indica o tipo de árvore. Só “trees” recebe a marca do plural." };
const trees = word("árvores", "O plural de “tree” se forma com “-s”. Ouça o som de z no final de “trees”.", "עֵץ", "ets", "árvore, madeira", "/triːz/");
const bearing = word("que dão", "O verbo “bear” tem o sentido de dar fruto. Compare “trees bearing fruit” com “trees that bear fruit”.", "עָשָׂה", "asah", "fazer, produzir", "/ˈberɪŋ/");
const after = grammar("segundo", "Na expressão “after their kind”, “after” indica conformidade. Cada planta produz de acordo com sua espécie.", "/ˈæftɚ/");
const their = grammar("sua", "“Their” marca a relação com um grupo. Em “their kind”, o português usa “sua” porque “espécie” está no singular.", "/ðer/");
const kind = word("espécie", "“Kind” aqui é substantivo e indica um tipo ou grupo. A palavra também existe como adjetivo, com o sentido de “gentil”.", "מִין", "min", "tipo, espécie", "/kaɪnd/");
const accordingToKind = [after, their, kind];
const bearingFruit = [trees, bearing, fruit];
const seedsWithin = [
  grammar("com", "“With” acrescenta uma característica do fruto.", "/wɪð/"),
  { ...their, meaning: "suas", note: "No inglês, “their” permanece igual antes de “kind” ou de “seeds”. Em português usamos “sua espécie” e “suas sementes”." },
  seeds,
  grammar("dentro de", "Em “in it”, “in” indica o interior do fruto.", "/ɪn/"),
  grammar("dele", "O pronome “it” retoma “fruit”. As sementes estão dentro do fruto.", "/ɪt/"),
];
const third = word("terceiro", "Para indicar posição, troque “three” por “third”. Comece com a ponta da língua entre os dentes e deixe passar o ar.", "שְׁלִישִׁי", "shelishi", "terceiro", "/θɝd/");

// Gênesis 1:14–16. “Lights” designa os astros e “give light” descreve o que eles fazem.
const lights = word("luzes", "O plural “lights” indica coisas que emitem luz. Ouça o t seguido do s no fim da palavra.", "מָאוֹר", "ma’or", "luminar, fonte de luz", "/laɪts/");
const inSky = { ...inPlace, note: "A preposição “in” situa as luzes no céu." };
const inExpanse = [inSky, theVowel, { ...expanse, note: "Em “the expanse of the sky”, a palavra indica a vastidão do céu." }, of, the, sky];
const lightsInSky = [lights, ...inExpanse];
const purpose = grammar("para", "O verbo depois de “to” indica uma finalidade. Experimente perguntar “para quê?” ao ler o trecho.", "/tə/");
const dayAndNight = [
  purpose,
  { ...divide, meaning: "separar", note: "Leia “divide A from B” como “separar A de B”. Aqui, as luzes separam o dia da noite." },
  the, day, from, theF, night,
];
const letThemBe = [
  and, letCommand,
  grammar("elas", "Depois de “let”, use “them” para retomar “lights”. Em português dizemos “que elas”.", "/ðɛm/"),
  word("sirvam", "Leia “let them be for” como “que elas sirvam de”. O verbo fica na forma básica depois de “let them”.", "הָיָה", "hayah", "ser, tornar-se", "/biː/"),
  word("de", "A expressão “be for” apresenta a função das luzes.", "לְ", "le", "para, com a finalidade de", "/fɚ/"),
];
const signs = word("sinais", "Em “signs”, o g é mudo. O som da vogal é o mesmo de “light”.", "אוֹת", "ot", "sinal, marca", "/saɪnz/");
const mark = grammar("marcar", "A WEB usa “mark” para explicar como as luzes ajudam a reconhecer períodos de tempo.", "/mɑrk/");
const seasons = word("estações", "Além das estações do ano, “seasons” pode indicar épocas determinadas. A primeira sílaba é a mais forte.", "מוֹעֵד", "mo’ed", "tempo determinado, ocasião", "/ˈsiːzənz/");
const days = { ...day, meaning: "dias", note: "Os dias aparecem entre as estações e os anos como unidades de tempo. O s final de “days” soa como z.", ipa: "/deɪz/" };
const years = word("anos", "Comece “years” com o mesmo som de y de “yes”. O s do plural soa como z.", "שָׁנָה", "shanah", "ano", "/jɪrz/");
const give = word("dar", "“Give light” significa dar luz ou iluminar. O hebraico expressa essa ação com um verbo.", "הֵאִיר", "he’ir", "iluminar, dar luz", "/ɡɪv/");
const giveLight = [
  purpose, give,
  { ...give, meaning: "luz", note: "Em “give light”, “light” indica a claridade que as luzes do céu fornecem. Em hebraico, a expressão corresponde a um único verbo.", ipa: light.ipa },
];
const theLights = { ...theF, meaning: "as", note: "O artigo “the” acompanha o plural “lights”, mesmo com outras palavras entre eles." };
const twoGreatLights = [
  word("duas", "O w de “two” é mudo. Diga a palavra em uma única sílaba.", "שְׁנֵי", "shnei", "dois, antes do nome contado", "/tuː/"),
  word("grandes", "O adjetivo inglês fica igual no singular e no plural. Compare “a great light” e “two great lights”.", "גָּדוֹל", "gadol", "grande", "/ɡreɪt/"),
  lights,
];
const greater = word("maior", "Ao comparar as duas luzes, “great” ganha “-er”. Em português, “the greater light” é “a luz maior”.", "גָּדוֹל", "gadol", "grande, maior nesta comparação", "/ˈɡreɪtɚ/");
const lesser = word("menor", "“The lesser light” é a menor das duas luzes mencionadas. Compare “greater” e “lesser”.", "קָטֹן", "qaton", "pequeno, menor nesta comparação", "/ˈlɛsɚ/");
const luminary = { ...lights, meaning: "luz", note: "Aqui “light” designa uma das duas grandes luzes do céu. A palavra se refere ao próprio astro.", ipa: "/laɪt/" };
const rule = word("governar", "O verbo “rule” indica a função de cada luz. A maior governa o dia e a menor governa a noite.", "מֶמְשָׁלָה", "memshalah", "governo, domínio", "/ruːl/");
const govern = [theF, greater, luminary, purpose, rule, the, day, and, theF, lesser, luminary, purpose, rule, theF, night];
const theStars = [
  { ...theF, meaning: "as", note: "Em “the stars”, o artigo definido acompanha um nome plural." },
  word("estrelas", "Comece “stars” pelo som de s e passe direto para o t. O final da palavra tem som de z.", "כּוֹכָב", "kokhav", "estrela", "/stɑrz/"),
];
const also = grammar("também", "“Also” acrescenta as estrelas às duas grandes luzes já mencionadas.", "/ˈɔlsoʊ/");

// Gênesis 1:17–19. A frase que começa no versículo 17 continua no 18.
const setThem = [
  god,
  word("colocou", "O passado de “set” também se escreve “set”. Compare “God sets”, no presente, com “God set”, no passado.", "נָתַן", "natan", "dar, colocar", "/sɛt/"),
  word("as", "“Them” retoma as luzes e as estrelas. Em inglês, o pronome vem depois do verbo em “God set them”. Em português dizemos “Deus as colocou”.", "אֹתָם", "otam", "pronome de objeto direto, masculino plural em hebraico", "/ðɛm/"),
];
const toEarth = word("a", "O primeiro “to” introduz a ação de dar luz. Este indica quem a recebe. Em português, “a” e o artigo de “a terra” formam “à terra”.", "עַל", "al", "sobre", "/tə/");
const ruleOver = word("governar", "Compare “rule the day” no versículo 16 com “rule over the day” aqui. As duas formas significam “governar o dia”.", "מָשַׁל", "mashal", "governar, exercer domínio", "/ruːl/");
const overTime = grammar("sobre", "Em “rule over”, a preposição liga o verbo àquilo que se governa. Ela se repete antes de “the day” e de “the night”.", "/ˈoʊvɚ/");
const roles = [
  and, purpose, ruleOver, overTime, the, day, and, overTime, theF, night, and, purpose,
  { ...divide, meaning: "separar", note: "Em “divide the light from the darkness”, “divide” vem antes da luz e “from” introduz a escuridão." },
  theF, { ...light, note: "Aqui “light” é a claridade que se distingue da escuridão. No versículo 16, cada “light” era um astro." }, from, theF, darkness,
];
const fourth = word("quarto", "Use “four days” para contar quatro dias e “fourth day” para indicar o quarto dia da sequência. Solte o ar entre os dentes no final de “fourth”.", "רְבִיעִי", "revi’i", "quarto", "/fɔrθ/");

// Gênesis 1:20–23. As águas se enchem de vida e as aves ganham o céu.
const abound = word("se encham", "Leia “abound with” como “estar cheio de”. O que vem depois de “with” existe em grande quantidade.", "שָׁרַץ", "sharats", "fervilhar, pulular", "/əˈbaʊnd/");
const living = word("viva", "O adjetivo “living” descreve um ser que tem vida. Vem antes do nome “creature”.", "חַי", "chai", "vivo", "/ˈlɪvɪŋ/");
const creature = word("criatura", "Em “living creature”, as duas palavras juntas significam “ser vivo”. Ouça o som de tch na segunda sílaba.", "נֶפֶשׁ", "nefesh", "ser, vida", "/ˈkriːtʃɚ/");
const livingCreatures = [
  abound, grammar("de", "Em “abound with”, a preposição introduz aquilo que enche as águas.", "/wɪð/"),
  { ...living, meaning: "vivas", note: "“Living” permanece igual em “living creature” e “living creatures”. O nome é que recebe o s do plural." },
  { ...creature, meaning: "criaturas", note: "Ao ouvir “living creatures”, procure o som de z no fim de “creatures”. Ele marca o plural.", ipa: "/ˈkriːtʃɚz/" },
];
const birds = word("aves", "“Birds” é o plural de “bird”. Ao dizer a palavra, passe do d para o som de z sem acrescentar uma vogal.", "עוֹף", "of", "ave, conjunto das aves", "/bɝdz/");
const fly = word("voar", "Em “let birds fly”, use o verbo “fly” sem “to”. Em português, a ordem fica “que as aves voem”.", "עוּף", "uf", "voar", "/flaɪ/");
const flightPath = [
  word("acima de", "“Above the earth” situa o voo das aves acima do solo. Dê força à segunda sílaba de “above”.", "עַל", "al", "sobre, acima de", "/əˈbʌv/"),
  ...theEarth, grammar("em", "“In” indica o espaço em que as aves voam.", "/ɪn/"), theVowel,
  grammar("aberta", "“Open” descreve um espaço amplo, livre para o voo das aves.", "/ˈoʊpən/"),
];
const seaCreatures = word("criaturas", "Diga “sea creatures” para falar das criaturas do mar. A KJV usa “whales”, baleias.", "תַּנִּין", "tannin", "grande criatura das águas", "/ˈkriːtʃɚz/");
const large = word("grandes", "Em “large sea creatures”, “large” indica o tamanho das criaturas. O e no fim é mudo.", "גָּדוֹל", "gadol", "grande", "/lɑrdʒ/");
const every = word("cada", "Depois de “every”, o nome vem no singular. Compare “every bird” com “all birds”.", "כֹּל", "kol", "todo, cada", "/ˈɛvri/");
const relative = grammar("que", "“That” introduz uma característica do ser mencionado logo antes.", "/ðæt/");
const everyCreature = [and, every, living, creature, relative];
const moves = word("se move", "Em “every living creature that moves”, o verbo recebe s porque “creature” está no singular.", "רָמַשׂ", "ramas", "mover-se, rastejar", "/muːvz/");
const swarmed = { ...abound, meaning: "fervilhavam", note: "“The waters swarmed” retrata águas cheias de seres em movimento. Em “swarmed”, a terminação “-ed” soa como d.", ipa: "/swɔrmd/" };
const animalAfter = { ...after, meaning: "conforme", note: "Em “after their kind”, “after” indica que os animais se agrupam conforme a espécie." };
const winged = word("com asas", "“Wing” é asa. Aqui, a terminação “-ed” forma um adjetivo que descreve a ave.", "כָּנָף", "kanaf", "asa", "/wɪŋd/");
const byKind = [animalAfter, their, kind, and, every, winged];
const bird = { ...birds, meaning: "ave", note: "Compare “birds”, no plural, com “every winged bird”, cada ave com asas.", ipa: "/bɝd/" };
const multiply = word("multipliquem-se", "“Multiply” é uma ordem dirigida às criaturas. O verbo indica que elas terão filhotes e aumentarão em número.", "רָבָה", "ravah", "aumentar, multiplicar-se", "/ˈmʌltəplaɪ/");
const blessing = [
  god, word("abençoou", "Depois do som de s de “bless”, o final “-ed” soa como t. Aqui “blessed” tem uma sílaba.", "בָּרַךְ", "barakh", "abençoar", "/blɛst/"),
  word("os", "Na frase “God blessed them”, o pronome “them” retoma os seres das águas e as aves.", "אֹתָם", "otam", "pronome de objeto direto, masculino plural em hebraico", "/ðɛm/"),
  word("dizendo", "“Saying” vem de “say” e apresenta as palavras da bênção.", "לֵאמֹר", "lemor", "dizendo", "/ˈseɪɪŋ/"),
  grammar("sejam", "O imperativo “be” liga os seres que recebem a bênção à qualidade “fruitful”.", "/biː/"),
  word("fecundos", "Reconhece “fruit” em “fruitful”? Nesta bênção, ser fecundo significa gerar muitos descendentes.", "פָּרָה", "parah", "dar fruto, ser fecundo", "/ˈfruːtfəl/"),
  and, multiply, and,
  word("encham", "Em “fill the waters”, o que deve ficar cheio vem logo depois do verbo. Ouça a vogal curta de “fill”.", "מָלֵא", "male", "encher", "/fɪl/"),
  ...theWatersPhrase, { ...inPlace, note: "“In the seas” localiza as águas. Em português, dizemos “as águas dos mares”." },
  { ...the, meaning: "os" }, seas, and, letCommand,
];
const multiplyBirds = { ...multiply, meaning: "se multipliquem", note: "Na segunda vez, “let” introduz a ordem e as aves são o sujeito de “multiply”. Em português dizemos “que as aves se multipliquem”." };
const fifth = word("quinto", "“Five” indica quantidade. Para indicar a posição do dia, use “fifth”. O v de “five” dá lugar a um f antes do th.", "חֲמִישִׁי", "chamishi", "quinto", "/fɪfθ/");

// Gênesis 1:24–25. Os grupos de animais e seus modos de se mover.
const produce = word("produza", "Em “Let the earth produce”, o verbo fica na forma básica, mesmo com “earth” no singular. A sílaba forte é a segunda.", "הוֹצִיא", "hotsi", "fazer sair, produzir", "/prəˈduːs/");
const produceLife = [
  produce,
  { ...living, meaning: "vivas", note: "Assim como nas águas do quinto dia, “living” descreve aqui as criaturas que têm vida." },
  { ...creature, meaning: "criaturas", note: "“Living creatures” significa “seres vivos”. A lista a seguir dá exemplos de animais terrestres.", ipa: "/ˈkriːtʃɚz/" },
];
const livestock = word("gado", "“Livestock” reúne os animais criados pelas pessoas, como bois e ovelhas. A palavra já designa o conjunto e dispensa o s de plural.", "בְּהֵמָה", "behemah", "animal, gado", "/ˈlaɪvstɑk/");
const creeping = word("que rastejam", "“Creeping” descreve como esses seres se movem. Compare “creeping things” com “things that creep”.", "רֶמֶשׂ", "remes", "ser que se move rente ao chão", "/ˈkriːpɪŋ/");
const things = { ...creeping, meaning: "seres", note: "Aqui “things” designa seres vivos. Em hebraico, uma palavra reúne as duas ideias de “creeping things”.", ipa: "/θɪŋz/" };
const animals = word("animais", "“Animals of the earth” designa os animais terrestres. Ouça o som de z no fim de “animals”.", "חַיָּה", "chayyah", "animal, fera", "/ˈænəməlz/");
const landAnimals = [animals, of, ...theEarth];
const theirSpecies = [animalAfter, their, kind];
const everything = { ...every, meaning: "tudo", note: "“Everything” se escreve em uma palavra na WEB e pede verbo no singular. A KJV traz “every thing”.", ipa: "/ˈɛvriθɪŋ/" };
const creeps = { ...creeping, meaning: "rasteja", note: "O s de “creeps” acompanha o singular “everything”. Em “creeping things”, a forma em “-ing” descrevia os seres.", ipa: "/kriːps/" };
const ground = word("solo", "Em “on the ground”, o solo é a superfície por onde os seres se movem. A KJV usa “upon the earth”.", "אֲדָמָה", "adamah", "solo, terra", "/ɡraʊnd/");
const onTheGround = [grammar("sobre", "A preposição “on” indica contato com o solo.", "/ɑn/"), the, ground];
const itsSpecies = [
  { ...animalAfter, note: "“After its kind” indica que cada ser foi feito conforme a sua espécie." },
  grammar("sua", "“Its” retoma “everything that creeps”, no singular. Compare com “their” nos dois grupos anteriores.", "/ɪts/"), kind,
];

// Escolhas específicas da King James Version.
const heaven = { ...heavens, meaning: "céu", note: "A KJV usa o singular “heaven” onde a WEB usa “heavens”.", ipa: "/ˈhɛvən/" };
const without = grammar("sem", "“Without form” corresponde a “formless” na WEB. Uma palavra hebraica expressa a ideia toda.", "/wɪˈðaʊt/");
const form = { ...formless, meaning: "forma", note: "Em “without form”, o substantivo “form” descreve a forma que a terra ainda não tinha.", ipa: "/fɔrm/" };
const voidWord = { ...empty, note: "“Void” aqui é adjetivo. A WEB prefere a palavra mais corrente “empty”.", ipa: "/vɔɪd/" };
const upon = { ...on, note: "A preposição “upon” tem registro mais formal que “on”.", ipa: "/əˈpɑn/" };
const face = { ...surface, note: "“Face” evoca aqui a superfície de algo, como em “the face of the earth”.", ipa: "/feɪs/" };
const uponFace = [upon, theF, face, of];
const moved = { ...hovering, meaning: "movia-se", note: "A KJV realça o movimento. Na WEB, “was hovering” sugere o ato de pairar.", ipa: "/muːvd/" };
const kjvCycle = [and, theVowel, evening, and, theF, morning, grammar("foram", "“Were” está no plural porque “the evening and the morning” formam um sujeito composto.", "/wɝ/"), the];
const firmament = { ...expanse, meaning: "firmamento", note: "Palavra de uso literário para a extensão do céu. A WEB prefere “expanse”.", ipa: "/ˈfɝməmənt/" };
const midst = { ...middle, note: "“In the midst of” é uma maneira mais solene de dizer “in the middle of”.", ipa: "/mɪdst/" };
const kjvSky = { ...heaven, note: "Aqui “heaven” nomeia o céu visível. A WEB emprega “sky”." };
const unto = { ...to, note: "“Unto” é uma forma antiga de indicar destino. Em inglês atual, use “to”.", ipa: "/ˈʌntuː/" };
const bring = { ...sprout, note: "Leia “bring forth” como uma unidade. Na KJV, a expressão pede que a terra faça brotar a relva.", ipa: "/brɪŋ/" };
const brought = { ...yielded, note: "“Brought” é o passado irregular de “bring”. Compare a ordem “bring forth” com o resultado “brought forth”.", ipa: "/brɔt/" };
const forth = grammar("para fora", "“Forth” completa o sentido de “bring”. Juntas, as duas palavras expressam a ideia de produzir.", "/fɔrθ/");
const herb = { ...herbs, meaning: "erva", note: "A KJV usa “herb” no singular para se referir a um tipo de planta. A WEB emprega o plural “herbs”.", ipa: "/ɝb/" };
const tree = { ...trees, meaning: "árvore", note: "A KJV usa “tree” no singular onde a WEB fala de “trees” no plural.", ipa: "/triː/" };
const hisKind = [after, grammar("sua", "Na expressão antiga “after his kind”, “his” pode se referir a uma planta. Hoje, no singular, seria comum dizer “its kind”.", "/hɪz/"), kind];
const whoseSeed = [
  grammar("cuja", "“Whose” relaciona a árvore à sua semente. Também pode indicar posse para seres não humanos.", "/huːz/"),
  { ...seed, note: "O singular “seed” é o sujeito da oração introduzida por “whose”." },
];
const withinItself = [
  grammar("em", "“In” indica onde a semente se encontra.", "/ɪn/"),
  grammar("si mesma", "“Itself” retoma a própria árvore que produz o fruto e a semente.", "/ɪtˈsɛlf/"),
];
const kjvHerb = [herb, { ...yielding, meaning: "que produz", note: "O trecho “herb yielding seed” descreve uma planta que produz semente." }, seed];
const kjvFruit = [tree, { ...bearing, meaning: "que dá", note: "A KJV repete “yielding” para a erva e a árvore. A WEB usa “bearing” para a árvore.", ipa: "/ˈjiːldɪŋ/" }, fruit];

const inFirmament = [inSky, the, firmament, of, the, kjvSky];
const lightsInFirmament = [lights, ...inFirmament];
const forTime = word("para", "A KJV repete “for” ao enumerar os períodos de tempo que as luzes ajudam a identificar.", "לְ", "le", "para", "/fɚ/");
const abundantly = grammar("em abundância", "A terminação “-ly” forma um advérbio. “Abundantly” indica a grande quantidade de seres que surgem nas águas.", "/əˈbʌndəntli/");
const hasLife = [
  { ...abound, meaning: "produzam", note: "Compare a ordem “bring forth abundantly” com o resultado “brought forth abundantly” no versículo seguinte.", ipa: "/brɪŋ/" },
  forth, abundantly, theF,
  word("que se move", "Em “moving creature”, a forma em “-ing” descreve o movimento da criatura.", "שֶׁרֶץ", "sherets", "ser que se move em grande número", "/ˈmuːvɪŋ/"),
  { ...creature, note: "O singular “the moving creature” pode abranger muitos animais. A WEB usa “living creatures” no plural." }, relative,
  grammar("tem", "A forma antiga “hath” equivale a “has”. Leia “that hath life” como “that has life”.", "/hæθ/"),
  { ...living, meaning: "vida", note: "A KJV diz “that hath life”, que tem vida. Na WEB, “living” expressa a mesma ideia.", ipa: "/laɪf/" },
];
const fowl = { ...birds, note: "A KJV usa “fowl” como nome coletivo para as aves. A WEB usa “birds”.", ipa: "/faʊl/" };
const mayFly = [
  fowl, relative, grammar("podem", "“May” é um verbo auxiliar. A ação que vem depois fica na forma básica.", "/meɪ/"),
  { ...fly, note: "Use “fly” logo após “may”, sem “to”. “Fowl that may fly” significa “aves que podem voar”." },
];
const greatWhales = [
  { ...large, note: "Em “great whales”, o adjetivo “great” descreve o tamanho. A WEB diz “large”.", ipa: "/ɡreɪt/" },
  { ...seaCreatures, meaning: "baleias", note: "A KJV usa “whales” para um termo hebraico que abrange grandes seres das águas. A WEB diz “sea creatures”.", ipa: "/weɪlz/" },
];
const moveth = { ...moves, note: "Depois de “creature”, a terminação antiga “-eth” corresponde ao s de “moves” no inglês de hoje.", ipa: "/ˈmuːvəθ/" };
const broughtForth = [
  grammar("que", "“Which” retoma a criatura que as águas produziram em abundância.", "/wɪtʃ/"), ...theWatersPhrase,
  { ...swarmed, meaning: "produziram", note: "“Brought” é o passado de “bring”. Aqui as águas cumprem a ordem do versículo anterior.", ipa: "/brɔt/" }, forth, abundantly,
];
const bringForthLife = [
  { ...produce, note: "“Bring forth” pede que a terra dê origem aos seres vivos. A WEB reúne a ideia no verbo “produce”.", ipa: "/brɪŋ/" },
  forth, theF, living, creature,
];
const hisSpecies = [
  { ...animalAfter, note: "Na expressão “after his kind”, “after” significa “conforme”." },
  grammar("sua", "Aqui “his” retoma um animal no singular. Em inglês atual, o mais comum nesse contexto é “its”.", "/hɪz/"), kind,
];
const cattle = { ...livestock, note: "“Cattle” designa o gado. Em inglês atual, costuma indicar os bovinos e leva verbo no plural, como em “the cattle are here”.", ipa: "/ˈkætəl/" };
const thing = { ...things, meaning: "ser", note: "Neste trecho, “thing” indica um ser vivo. A palavra está no singular.", ipa: "/θɪŋ/" };
const creepingThing = [{ ...creeping, meaning: "que rasteja", note: "O singular “creeping thing” da KJV corresponde ao plural “creeping things” na WEB." }, thing];
const beast = { ...animals, meaning: "animal", note: "“Beast” pode significar “fera”. Aqui a expressão “beast of the earth” abrange os animais terrestres.", ipa: "/biːst/" };
const landBeast = [beast, of, ...theEarth];
const creepeth = { ...creeps, note: "O final “-eth” marca a terceira pessoa do singular. O verbo “creepeth” da KJV equivale a “creeps” na WEB.", ipa: "/ˈkriːpəθ/" };
const uponTheGround = [
  grammar("sobre", "A KJV diz “upon the earth” onde a WEB usa “on the ground”.", "/əˈpɑn/"), theVowel,
  { ...ground, meaning: "terra", note: "O segundo “earth” do versículo indica o solo. A WEB destaca esse sentido com “ground”.", ipa: "/ɝθ/" },
];

// Gênesis 1:26–28. A imagem de Deus, os pronomes e a bênção.
const lets = grammar("vamos", "“Let’s” junta “let” e “us”. Leia “Let’s make” como “façamos”. O apóstrofo marca a contração.", "/lɛts/");
const letUs = [
  grammar("vamos", "Na KJV, “Let us” introduz uma ação que inclui quem fala. Na WEB, as duas palavras formam “Let’s”.", "/lɛt/"),
  grammar("nós", "Em “Let us make”, o pronome “us” inclui quem fala na ação de fazer. A expressão toda significa “façamos”.", "/ʌs/"),
];
const man = word("ser humano", "Aqui “man” se refere à humanidade. No versículo 27, “male” e “female” apresentam o homem e a mulher.", "אָדָם", "adam", "ser humano, humanidade", "/mæn/");
const inImage = word("à", "Na expressão “in the image of”, o português usa “à imagem de”.", "בְּ", "be", "em", "/ɪn/");
const our = grammar("nossa", "“Our” indica a quem pertence a imagem. Em português, “nossa” concorda com “imagem”.", "/ˈaʊər/");
const image = word("imagem", "Acentue a primeira sílaba de “image”. A palavra termina com o som de dj, como em “bridge”.", "צֶלֶם", "tselem", "imagem, representação", "/ˈɪmɪdʒ/");
const makeMan = [
  word("fazer", "Junte “make” às palavras que vêm antes. Tanto “let us make” quanto “let’s make” correspondem a “façamos”.", "נַעֲשֶׂה", "na'aseh", "façamos", "/meɪk/"),
  man, inImage, our, image,
  word("conforme", "Compare “after our likeness” com “after their kind”. Nos dois trechos, “after” indica correspondência.", "כְּ", "ke", "como, conforme", "/ˈæftɚ/"),
  { ...our, note: "A repetição de “our” liga “our image” a “our likeness”. Nas duas expressões, o possessivo vem antes do nome." },
  word("semelhança", "Em “likeness”, “like” expressa semelhança e “-ness” forma um substantivo. A primeira sílaba é a mais forte.", "דְּמוּת", "demut", "semelhança, forma", "/ˈlaɪknəs/"),
];
const letThemRule = [letCommand, grammar("eles", "Em “let them have”, “them” indica quem terá domínio. A frase passa de “man”, no singular, para os seres humanos em conjunto.", "/ðɛm/")];
const overGroup = grammar("sobre", "Em “have dominion over”, a preposição introduz cada grupo mencionado na sequência.", "/ˈoʊvɚ/");
const haveDominion = [
  grammar("tenham", "Leia “have dominion” como “ter domínio”. A expressão em inglês corresponde a um verbo em hebraico.", "/hæv/"),
  word("domínio", "“Dominion” indica autoridade para governar. Marque a segunda sílaba ao dizer “do-MIN-ion”.", "רָדָה", "radah", "governar, exercer domínio", "/dəˈmɪnjən/"),
  overGroup, { ...the, meaning: "os" },
  word("peixes", "Aqui “fish” está no plural. Compare “one fish” com “many fish”. A forma é a mesma.", "דָּגָה", "dagah", "conjunto dos peixes", "/fɪʃ/"),
  of, the, word("mar", "“The fish of the sea” significa “os peixes do mar”. A vogal de “sea” soa como a de “see”.", "יָם", "yam", "mar", "/siː/"),
];
const overBirds = [overGroup, { ...theF, meaning: "as" }, birds, of, the, sky];
const overFowl = [
  overGroup, { ...theF, meaning: "as" }, fowl, of, { ...theVowel, meaning: "o" },
  { ...heavens, meaning: "ar", note: "“Fowl of the air” é a expressão da KJV para as aves do céu. A WEB diz “birds of the sky”.", ipa: "/ɛr/" },
];
const overAll = [and, overGroup, { ...every, meaning: "toda", note: "“All” vem antes do artigo em “all the earth”. A expressão abrange a terra inteira.", ipa: "/ɔl/" }, ...theEarth];
const overCreeping = [and, overGroup, every, ...creepingThing, relative];
const creepsHere = { ...moves, meaning: "rasteja", note: "O verbo “creeps” retoma “creeping thing”. O s aparece porque “every creeping thing” está no singular.", ipa: "/kriːps/" };
const creepethHere = { ...creepsHere, note: creepeth.note, ipa: creepeth.ipa };
const onEarth = [{ ...on, note: "“On the earth” indica a superfície onde os seres se movem." }, ...theEarth];
const uponEarth = [{ ...upon, note: "Em “upon the earth”, a KJV usa “upon” onde a WEB usa “on”." }, ...theEarth];

const inHisImage = [
  god, created, man, inImage,
  grammar("sua", "Em “his own image”, “his” remete a Deus. Em português, o possessivo acompanha a palavra “imagem”.", "/hɪz/"),
  grammar("própria", "“Own” reforça o possessivo “his”. Compare “his image”, sua imagem, com “his own image”, sua própria imagem.", "/oʊn/"),
  image,
];
const inGodsImage = [
  inImage, { ...gods, note: "“God’s image” equivale a “the image of God”. Aqui o final “’s” indica de quem é a imagem." },
  { ...image, note: "A segunda ocorrência de “image” esclarece a quem o possessivo “his” se refere. É a imagem de Deus." },
];
const imageOfGod = [inImage, theVowel, { ...image, note: "Na KJV, “of God” vem depois de “image”. A WEB coloca “God’s” antes de “image”." }, of, god];
const creator = { ...he, note: "“He” retoma Deus, o sujeito de “created”. Compare com “him”, que recebe a ação." };
const creatorAfterVerb = { ...he, note: "A KJV coloca “he” depois de “created”. Na ordem atual da WEB, o sujeito vem primeiro em “he created”." };
const him = word("o", "“Him” retoma “man”, o ser humano no singular. Em português, “he created him” se torna “ele o criou”.", "אֹתוֹ", "oto", "pronome de objeto direto, masculino singular", "/hɪm/");
const maleAndFemale = [
  word("homem", "Aqui “male” designa o homem no par “male and female”. Já “man”, no início do versículo, abrange o ser humano.", "זָכָר", "zakhar", "masculino", "/meɪl/"),
  and, word("mulher", "A palavra “female” designa a mulher neste trecho. Ouça a primeira sílaba forte de “FE-male”.", "נְקֵבָה", "neqevah", "feminino", "/ˈfiːmeɪl/"),
];
const createdThem = word("os", "“Them” retoma o homem e a mulher juntos. Compare o singular “o criou” com o plural “os criou”.", "אֹתָם", "otam", "pronome de objeto direto, plural", "/ðɛm/");

const blessedThem = [
  god, word("abençoou", "Em “God blessed them”, “blessed” é um verbo no passado. Diga a palavra em uma sílaba, terminando em t.", "בָּרַךְ", "barakh", "abençoar", "/blɛst/"),
  { ...createdThem, note: "O primeiro “them” indica quem recebeu a bênção. “God blessed them” significa “Deus os abençoou”." },
];
const saidToThem = word("lhes", "O segundo “them” indica a quem Deus falou. Em português, “Deus lhes disse” também pode ser dito “Deus disse a eles”.", "לָהֶם", "lahem", "a eles", "/ðɛm/");
const beFruitful = [
  grammar("sejam", "“Be” no início da fala introduz a bênção dirigida ao homem e à mulher.", "/biː/"),
  word("fecundos", "A expressão “Be fruitful” retoma a bênção do quinto dia. Aqui ela é dirigida aos seres humanos.", "פָּרָה", "parah", "dar fruto, ser fecundo", "/ˈfruːtfəl/"),
];
const multiplyPeople = { ...multiply, note: "O verbo “multiply” pede que os seres humanos cresçam em número. Marque a primeira sílaba de “MUL-ti-ply”." };
const fillEarth = word("encham", "Em “fill the earth”, a terra é o que deve ficar cheio. Compare com “fill the waters” no versículo 22.", "מָלֵא", "male", "encher", "/fɪl/");
const replenish = { ...fillEarth, note: "A KJV emprega “replenish” no sentido antigo de encher. Na WEB, aparece “fill” no mesmo lugar.", ipa: "/rəˈplɛnɪʃ/" };
const subdueIt = [
  ...theEarth, and,
  word("sujeitem", "Em “subdue it”, o verbo tem o sentido de pôr sob domínio. A sílaba forte é a última, “sub-DUE”.", "כָּבַשׁ", "kavash", "sujeitar, submeter", "/səbˈduː/"),
  grammar("a", "“It” retoma “the earth”. Em português, ao juntar “sujeitem” ao pronome “a”, dizemos “sujeitem-na”.", "/ɪt/"),
];
const overLiving = [
  and, overGroup, every,
  { ...living, meaning: "vivo", note: "Em “every living thing”, “living” descreve cada ser que tem vida." },
  word("ser", "A expressão “living thing” significa “ser vivo”. O nome “thing” fica no singular depois de “every”.", "חַיָּה", "chayyah", "ser vivo, animal", "/θɪŋ/"),
  relative,
];

// Gênesis 1:29–31. Alimento para as pessoas e os animais, e o encerramento do sexto dia.
const behold = word("vejam", "“Behold” chama a atenção de quem ouve. Em inglês atual, experimente dizer “Look!” antes do que vem a seguir.", "הִנֵּה", "hinneh", "eis, vejam", "/bɪˈhoʊld/");
const giver = grammar("eu", "Em “I have given”, quem fala é Deus. Em inglês, o pronome “I” se escreve sempre com maiúscula.", "/aɪ/");
const haveGiven = grammar("auxiliar de “given”", "“Have” se junta ao particípio “given”. Leia os três termos juntos, “I have given”, como “eu dei”.", "/hæv/");
const given = word("dado", "“Given” é o particípio de “give”. Compare “I gave” e “I have given”. A segunda forma destaca a relação do que foi dado com o presente.", "נָתַן", "natan", "dar, entregar", "/ˈɡɪvən/");
const you = word("a vocês", "Em “I have given you”, o pronome indica quem recebe. Deus fala ao homem e à mulher do versículo anterior.", "לָכֶם", "lakhem", "a vocês", "/juː/");
const gift = [god, said, behold, giver, haveGiven, given, you, every];
const plant = { ...herb, note: "Aqui “herb” abrange as plantas que servem de alimento. Na pronúncia americana, comece pela vogal e deixe o h mudo." };
const yieldingSeed = { ...yielding, meaning: "que produz", note: "Em “yielding seed”, a forma “yielding” descreve algo que produz semente. Compare com “yielded”, o verbo no passado em 1:12." };
const plantLocation = [
  seed, { ...which, note: "“Which” retoma “every herb” e introduz a parte que diz onde a planta se encontra." },
  grammar("está", "O verbo fica no singular porque “every herb” se refere a cada planta.", "/ɪz/"),
];
const fruitTree = [
  { ...every, meaning: "toda", note: "“All the earth” abrange a terra inteira. Compare com “every tree”, que considera cada árvore.", ipa: "/ɔl/" },
  ...theEarth, and, every, { ...tree, note: "Depois de “every”, diga “tree” no singular. Compare “every tree”, cada árvore, com “trees”, árvores." },
];
const produceFood = [
  { ...which, note: "O segundo “which” retoma “every tree” e introduz o que a árvore produz." },
  grammar("dá", "Em “a tree which bears fruit”, o verbo “bear” recebe s porque “tree” está no singular.", "/bɛrz/"),
  { ...fruit, note: "“Bears fruit” significa “dá fruto”. A palavra “fruit” também pode designar os frutos em conjunto." },
];
const food = word("alimento", "“Food” designa aquilo que se come. Alongue a vogal de “food” e compare com a vogal curta de “good” no fim do capítulo.", "אָכְלָה", "okhlah", "alimento, comida", "/fuːd/");
const meat = { ...food, note: "A KJV usa “meat” no sentido antigo de alimento em geral. O texto fala de plantas. Hoje, “meat” costuma significar carne.", ipa: "/miːt/" };
const itFood = grammar("isso", "O pronome “it” retoma em conjunto o que Deus acaba de oferecer como alimento.", "/ɪt/");
const willBe = grammar("vai", "“Will” indica futuro. Leia “it will be” como “isso será” ou “isso vai ser”.", "/wɪl/");
const futureBe = word("ser", "O verbo “be” aparece na forma básica depois de “will” na WEB e de “shall” na KJV.", "יִהְיֶה", "yihyeh", "será", "/biː/");
const forFood = { ...forTime, meaning: "como", note: "A preposição “for” indica a finalidade. O que foi dado serve como alimento." };
const fruitOfTree = [
  grammar("em", "Em “in the which”, a preposição liga o fruto à árvore em que ele se encontra.", "/ɪn/"),
  grammar("a", "Na expressão antiga “in the which”, o inglês de hoje costuma omitir “the”.", "/ðə/"),
  { ...which, meaning: "qual", note: "“In the which” corresponde a “in which”, na qual. Aqui “which” retoma “tree”." },
  grammar("está", "Em “in the which is the fruit”, o verbo vem antes do sujeito “the fruit”.", "/ɪz/"),
  the, { ...fruit, note: "Em “the fruit of a tree”, leia “of” como “de”. O trecho significa “o fruto de uma árvore”." },
  of, { ...a, meaning: "uma" }, { ...tree, note: "Na segunda ocorrência, “a tree yielding seed” descreve uma árvore que produz semente." },
];
const toYou = [
  grammar("a", "“To you” aparece no início da oração para destacar os destinatários.", "/tə/"),
  { ...you, meaning: "vocês", note: "A KJV repete “you” em “to you”. Nesse ponto a WEB usa o possessivo “your”." },
];

const recipient = word("a", "A preposição “to” indica quem recebe o alimento. A lista começa com os animais da terra e segue com as aves.", "לְ", "le", "a, para", "/tə/");
const animal = { ...animals, meaning: "animal", note: "A WEB diz “every animal” onde a KJV diz “every beast”. Em “AN-i-mal”, destaque a primeira sílaba.", ipa: "/ˈænəməl/" };
const toBird = [and, recipient, every];
const toCrawlers = [and, recipient];
const inWhich = [
  grammar("em", "Leia “in which” em conjunto. Na KJV, uma palavra só, “wherein”, expressa a mesma relação.", "/ɪn/"),
  { ...which, note: "A expressão “in which there is life” indica que esses seres têm vida." },
];
const wherein = word("em que", "“Wherein” equivale a “in which”. Experimente trocar uma forma pela outra antes de “there is life”.", "אֲשֶׁר בּוֹ", "asher bo", "em que, no qual", "/wɛrˈɪn/");
const greenPlants = [
  grammar("há", "“There” inicia a expressão “there is”, que indica existência. No fim do capítulo, ouça a forma passada “there was”.", "/ðɛr/"),
  grammar("há", "Diga “there is life” para expressar “há vida”. O verbo fica no singular com “life”.", "/ɪz/"),
  word("vida", "“Life” é o nome que indica vida. Compare com o adjetivo “living” em “living thing” no versículo 28.", "נֶפֶשׁ חַיָּה", "nefesh chayyah", "ser vivo, vida", "/laɪf/"),
  { ...giver, note: "Depois da longa lista dos que recebem o alimento, o pronome “I” identifica de novo quem o dá." },
  haveGiven, grammar("dado", "As duas edições retomam “I have given”. Em hebraico, essa ação fica subentendida a partir do versículo anterior.", "/ˈɡɪvən/"),
  { ...every, meaning: "toda", note: "Leia “every green herb” como “toda erva verde”. “Every” acompanha o grupo inteiro." },
  word("verde", "O adjetivo “green” vem antes do nome “herb”. Alongue a vogal de “green”, como em “seed”.", "יֶרֶק", "yereq", "verdor, vegetação verde", "/ɡriːn/"),
  { ...plant, note: "Compare a ordem em “green herb” e “erva verde”. Em inglês o nome “herb” vem depois da cor." }, forFood,
];

const veryGood = [
  { ...which, note: "“That” introduz a ação de Deus e retoma tudo o que ele fez.", ipa: "/ðæt/" },
  { ...he, note: "O sujeito “he” retoma Deus em “he had made”." },
  grammar("havia", "“Had” mais o particípio “made” indica uma ação anterior a “saw”. Primeiro Deus fez, depois viu o que havia feito.", "/hæd/"),
  { ...made, meaning: "feito", note: "“Made” também é o particípio de “make”. Compare “God made”, Deus fez, com “he had made”, ele havia feito." },
  and, { ...behold, meaning: "eis que", note: "“Behold” volta a chamar a atenção. Agora o destaque recai sobre a avaliação de tudo o que foi criado." },
  { ...itGood, meaning: "tudo", note: "O pronome singular “it” retoma a criação inteira." },
  wasGood, word("muito", "Coloque “very” antes do adjetivo que quer intensificar. Compare “good” com “very good”.", "מְאֹד", "me'od", "muito, intensamente", "/ˈvɛri/"),
  { ...good, note: "No versículo 25, a avaliação era “good”. Aqui, Deus vê a criação inteira e o texto diz “very good”, muito bom." },
];
const sixth = word("sexto", "O número “six” indica quantidade. Em “sixth day”, o final th marca a posição do dia na sequência.", "שִׁשִּׁי", "shishi", "sexto", "/sɪksθ/");

export const genesis: ChapterInsights = {
  web: [
    [inTime, the, beginning, god, created, { ...the, meaning: "os" }, heavens, and, ...theEarth],
    [...theEarth, wasState, formless, and, empty, darkness, wasLocation, on, theF, surface, of, the, deep, and, gods, spirit, wasHovering, hovering, over, theF, surface, of, ...theWatersPhrase],
    [god, said, ...letThereBe, light, and, ...thereWas, light],
    [...seeLight, and, saw, ...assessLight, ...divideLight],
    [...nameLight, ...cycle, the, first, day],
    [god, said, ...letThereBe, an, expanse, inPlace, the, middle, of, ...theWatersPhrase, and, letCommand, itExpanse, ...separateWaters],
    [god, made, theVowel, expanse, and, divided, ...lowerWaters, theVowel, expanse, from, ...upperWaters, theVowel, expanse, ...fulfilled],
    [god, called, theVowel, expanse, sky, ...cycle, a, second, day],
    [god, said, letCommand, ...theWatersPhrase, under, the, sky, beGathered, gathered, together, to, ...emerge],
    [...nameLand, he, called, seas, ...assessCreation],
    [god, said, letCommand, ...theEarth, sprout, grass, herbs, yielding, seeds, and, fruitModifier, ...bearingFruit, ...accordingToKind, ...seedsWithin, { ...on, note: "“On the earth” localiza a vegetação na superfície da terra." }, ...theEarth, ...fulfilled],
    [...theEarth, yielded, grass, herbs, { ...yielding, note: "A forma “yielding” descreve as ervas. Já “yielded” informa o que a terra produziu." }, seed, ...accordingToKind, and, ...bearingFruit, ...seedsWithin, ...accordingToKind, and, ...assessCreation],
    [...cycle, a, third, day],
    [god, said, ...letThereBe, ...lightsInSky, ...dayAndNight, ...letThemBe, signs, purpose, mark, seasons, days, and, years],
    [...letThemBe, ...lightsInSky, ...giveLight, { ...on, note: "“On the earth” mostra onde chega a luz. A KJV usa “upon”." }, ...theEarth, ...fulfilled],
    [god, made, theLights, ...twoGreatLights, ...govern, he, also, made, ...theStars],
    [...setThem, ...inExpanse, ...giveLight, toEarth, ...theEarth],
    [...roles, ...assessCreation],
    [...cycle, a, fourth, day],
    [god, said, letCommand, ...theWatersPhrase, ...livingCreatures, and, letCommand, birds, fly, ...flightPath,
      { ...expanse, note: "A expressão “open expanse” sugere a imensidão do céu onde as aves voam." }, of, the, sky],
    [god, created, { ...theF, meaning: "as" }, large, { ...seas, meaning: "mar", note: "Em “sea creatures”, o nome “sea” descreve onde vivem as criaturas.", ipa: "/siː/" }, seaCreatures,
      ...everyCreature, moves, grammar("com", "Leia “with which” como “com as quais”. A expressão liga as criaturas às águas cheias de vida.", "/wɪð/"),
      grammar("as quais", "“Which” retoma as criaturas que enchem as águas.", "/wɪtʃ/"), ...theWatersPhrase, swarmed,
      ...byKind, bird, animalAfter, grammar("sua", "“Its” remete a “bird”, no singular. Compare com “their kind” para o grupo de criaturas.", "/ɪts/"), kind, ...assessCreation],
    [...blessing, birds, multiplyBirds, { ...on, note: "“On the earth” indica onde as aves vão se multiplicar." }, ...theEarth],
    [...cycle, a, fifth, day],
    [god, said, letCommand, ...theEarth, ...produceLife, ...theirSpecies, livestock, creeping, things, and,
      ...landAnimals, ...theirSpecies, ...fulfilled],
    [god, made, { ...theVowel, meaning: "os" }, ...landAnimals, ...theirSpecies, and, the, livestock, ...theirSpecies,
      and, everything, relative, creeps, ...onTheGround, ...itsSpecies, ...assessCreation],
    [god, said, lets, ...makeMan, ...letThemRule, ...haveDominion, and, ...overBirds, and, overGroup, the, livestock,
      ...overAll, ...overCreeping, creepsHere, ...onEarth],
    [...inHisImage, ...inGodsImage, creator, created, him, ...maleAndFemale, creator, created, createdThem],
    [...blessedThem, god, said, { ...to, meaning: "a", note: "Depois de “said”, “to” introduz as pessoas que ouvem as palavras de Deus." }, saidToThem,
      ...beFruitful, multiplyPeople, fillEarth, ...subdueIt, ...haveDominion, ...overBirds, ...overLiving,
      { ...moves, note: "Depois de “every living thing”, “moves” fica no singular. A KJV traz “moveth”." }, ...onEarth],
    [...gift, plant, yieldingSeed, ...plantLocation, { ...on, note: "Leia “on the surface” como “sobre a superfície” da terra." },
      theF, surface, of, ...fruitTree, ...produceFood, yieldingSeed, seed, itFood, willBe, futureBe,
      { ...you, meaning: "de vocês", note: "O possessivo “your” liga o alimento às pessoas que o recebem. Leia “your food” como “o alimento de vocês”.", ipa: "/jʊr/" }, food],
    [recipient, every, animal, of, ...theEarth, ...toBird, { ...bird, note: "Em “every bird”, a palavra “bird” fica no singular depois de “every”." },
      of, the, { ...sky, note: "A expressão “bird of the sky” equivale a “fowl of the air” na KJV." },
      ...toCrawlers, everything, relative, { ...creepsHere, note: "“Creeps” descreve o modo como esses seres se movem. O s acompanha o singular “everything”." },
      ...onEarth, ...inWhich, ...greenPlants, food, ...fulfilled],
    [god, saw, everything, ...veryGood, ...cycle, a, sixth, day],
  ],
  kjv: [
    [inTime, the, beginning, god, created, the, heaven, and, ...theEarth],
    [and, ...theEarth, wasState, without, form, and, voidWord, and, darkness, wasLocation, ...uponFace, the, deep, and, the, { ...spirit, note: "“The Spirit of God” corresponde a “God’s Spirit” na WEB." }, of, god, moved, ...uponFace, ...theWatersPhrase],
    [and, god, said, ...letThereBe, light, and, ...thereWas, light],
    [and, ...seeLight, ...assessLight, and, ...divideLight],
    [and, ...nameLight, ...kjvCycle, first, day],
    [and, god, said, ...letThereBe, a, firmament, { ...inPlace, note: "A expressão “in the midst of” situa algo no meio de outra coisa." }, the, midst, of, ...theWatersPhrase, and, letCommand, grammar("ele", "O pronome retoma “a firmament”, o firmamento.", "/ɪt/"), ...separateWaters],
    [and, god, made, the, firmament, and, divided, ...lowerWaters, the, firmament, from, ...upperWaters, the, firmament, ...fulfilled],
    [and, god, called, the, firmament, kjvSky, ...kjvCycle, second, day],
    [and, god, said, letCommand, ...theWatersPhrase, under, the, kjvSky, beGathered, gathered, together, unto, ...emerge],
    [and, ...nameLand, { ...called, note: "A inversão literária “called he” equivale à ordem atual “he called”." }, he, seas, and, ...assessCreation],
    [and, god, said, letCommand, ...theEarth, bring, forth, grass, { ...theVowel, meaning: "a" }, ...kjvHerb, and, theF, { ...fruitModifier, meaning: "frutífera", note: "A expressão “fruit tree” designa uma árvore que dá frutos." }, ...kjvFruit, ...hisKind, ...whoseSeed, grammar("está", "“Is” indica onde a semente se encontra. O verbo concorda com “seed”, no singular.", "/ɪz/"), ...withinItself, upon, ...theEarth, ...fulfilled],
    [and, ...theEarth, brought, forth, grass, and, ...kjvHerb, ...hisKind, and, theF, ...kjvFruit, ...whoseSeed, { ...wasLocation, note: "O passado “was” acompanha o relato do que aconteceu. No versículo anterior, a KJV emprega “is”." }, ...withinItself, ...hisKind, and, ...assessCreation],
    [...kjvCycle, third, day],
    [and, god, said, ...letThereBe, ...lightsInFirmament, ...dayAndNight, ...letThemBe, signs, and, forTime, seasons, and, forTime, days, and, years],
    [...letThemBe, ...lightsInFirmament, ...giveLight, upon, ...theEarth, ...fulfilled],
    [and, god, made, ...twoGreatLights, ...govern, he, made, ...theStars, also],
    [and, ...setThem, ...inFirmament, ...giveLight, { ...upon, note: "A KJV conserva “upon the earth” do versículo 15. A WEB agora usa “to the earth” para indicar o destino da luz." }, ...theEarth],
    [...roles, and, ...assessCreation],
    [...kjvCycle, fourth, day],
    [and, god, said, letCommand, ...theWatersPhrase, ...hasLife, and, ...mayFly, ...flightPath, firmament, of, kjvSky],
    [and, god, created, ...greatWhales, ...everyCreature, moveth, ...broughtForth,
      ...byKind, { ...fowl, meaning: "ave", note: "Em “every winged fowl”, “every” destaca cada ave do grupo." }, animalAfter,
      grammar("sua", "“His” se refere a “fowl”. Na expressão atual da WEB, lê-se “after its kind”.", "/hɪz/"), kind, and, ...assessCreation],
    [and, ...blessing, fowl, multiplyBirds, { ...inPlace, meaning: "sobre", note: "A KJV usa “in the earth” para situar as aves na terra. A WEB diz “on the earth”." }, ...theEarth],
    [...kjvCycle, fifth, day],
    [and, god, said, letCommand, ...theEarth, ...bringForthLife, ...hisSpecies, cattle, and, ...creepingThing,
      and, ...landBeast, ...hisSpecies, ...fulfilled],
    [and, god, made, the, ...landBeast, ...hisSpecies, and, cattle, ...theirSpecies,
      and, every, thing, relative, creepeth, ...uponTheGround, ...hisSpecies, and, ...assessCreation],
    [and, god, said, ...letUs, ...makeMan, and, ...letThemRule, ...haveDominion, and, ...overFowl, and, overGroup, the, cattle,
      ...overAll, ...overCreeping, creepethHere, ...uponEarth],
    [{ ...so, note: "“So” liga a decisão do versículo 26 à criação do ser humano no versículo 27." }, ...inHisImage, ...imageOfGod,
      created, creatorAfterVerb, him, ...maleAndFemale, created, creatorAfterVerb, createdThem],
    [and, ...blessedThem, and, god, said, { ...unto, meaning: "a", note: "A KJV usa “said unto them” para indicar a quem Deus falou. Na WEB, leia “said to them”." }, saidToThem,
      ...beFruitful, and, multiplyPeople, and, replenish, ...subdueIt, and, ...haveDominion, and, ...overFowl, ...overLiving,
      { ...moveth, note: "O verbo “moveth” acompanha “every living thing”. Hoje, nessa posição, dizemos “moves”." }, ...uponEarth],
    [and, ...gift, plant, { ...yieldingSeed, note: "“Bearing seed” descreve uma planta que produz semente. No mesmo ponto a WEB usa “yielding seed”.", ipa: "/ˈbɛrɪŋ/" },
      ...plantLocation, ...uponFace, ...fruitTree, ...fruitOfTree, yieldingSeed, seed, ...toYou, itFood,
      { ...willBe, note: "O auxiliar “shall” indica futuro em “it shall be”. A WEB usa “it will be”.", ipa: "/ʃæl/" }, futureBe, forFood, meat],
    [and, recipient, every, ...landBeast, ...toBird, { ...fowl, meaning: "ave", note: "“Every fowl” significa “cada ave”. No mesmo ponto, a WEB diz “every bird”." },
      of, { ...theVowel, meaning: "o" }, { ...heavens, meaning: "ar", note: "“Of the air” especifica as aves do céu.", ipa: "/ɛr/" },
      ...toCrawlers, every, thing, relative, creepethHere, ...uponEarth, wherein, ...greenPlants, meat, ...fulfilled],
    [and, god, saw, every, grammar("coisa", "A KJV escreve “every thing” em duas palavras. Aqui a expressão equivale a “everything”, tudo.", "/θɪŋ/"),
      ...veryGood, ...kjvCycle, sixth, day],
  ],
};
