import { grammar, word, type ChapterInsights } from "./word";

export const psalms91Translations = [
  "Quem habita no lugar secreto do Altíssimo descansará à sombra do Todo-Poderoso.",
  "Direi do Senhor que ele é meu refúgio e minha fortaleza, meu Deus, em quem confio.",
  "Pois ele livrará você do laço do caçador de aves e da peste mortal.",
  "Ele cobrirá você com suas penas. Debaixo de suas asas você encontrará refúgio. A fidelidade dele é seu escudo e sua muralha.",
  "Você não terá medo do terror da noite, nem da flecha que voa de dia,",
  "nem da peste que anda na escuridão, nem da destruição que devasta ao meio-dia.",
  "Mil podem cair ao seu lado e dez mil à sua direita, mas o perigo não chegará perto de você.",
  "Você apenas olhará com seus olhos e verá a retribuição dos ímpios.",
];

// Salmo 91:1
const person = grammar("aquele", "Quem é esse “He”? A descrição logo depois do pronome apresenta a pessoa que procura abrigo.", "/hiː/");
const dwells = word("habita", "Comece “dwells” unindo d e w numa só sílaba. O s final soa como z. Compare “I dwell” com “he dwells”.", "יָשַׁב", "yashav", "habitar, morar", "/dwɛlz/");
const secretPlace = [
  grammar("em", "A preposição diz onde a pessoa habita. Junte “in the” para dizer “no”.", "/ɪn/"),
  grammar("o", "Em “the secret place”, o artigo acompanha o nome “place”, mesmo com “secret” entre os dois.", "/ðə/"),
  word("secreto", "Em inglês o adjetivo vem antes do nome. Leia “secret place” e inverta a ordem em português, “lugar secreto”.", "סֵתֶר", "seter", "esconderijo, abrigo", "/ˈsiːkrət/"),
  word("lugar", "O hebraico usa uma só palavra para o lugar em que alguém se esconde. As duas edições dizem “secret place”.", "סֵתֶר", "seter", "esconderijo, abrigo", "/pleɪs/"),
  grammar("de", "De quem é o lugar secreto? A resposta começa com “of the”.", "/əv/"),
  grammar("o", "O artigo introduz um título de Deus. Em português, junte “de” e “o” para dizer “do Altíssimo”.", "/ðə/"),
  word("mais", "Em “the Most High”, “most” expressa o grau máximo. A KJV escreve “the most High”.", "עֶלְיוֹן", "elyon", "Altíssimo", "/moʊst/"),
  word("alto", "Leia “the Most High” como um título, “o Altíssimo”. Em “high”, as letras gh são mudas. A palavra rima com “my”.", "עֶלְיוֹן", "elyon", "Altíssimo", "/haɪ/"),
];
const rest = word("descansar", "“Will rest” é “descansará”. A imagem é a de alguém que pode passar a noite em segurança. Na KJV, procure “shall abide”.", "לוּן", "lun", "passar a noite, hospedar-se", "/rɛst/");
const shadow = [
  grammar("a", "O artigo vem antes de “shadow”. Em português, a expressão inteira começa com “à sombra”.", "/ðə/"),
  word("sombra", "Na WEB, diga “in the shadow”. Na KJV, diga “under the shadow”. A sombra sugere abrigo nas duas expressões.", "צֵל", "tsel", "sombra, proteção", "/ˈʃædoʊ/"),
  grammar("de", "Esta segunda ocorrência de “of” liga a sombra a quem oferece proteção.", "/əv/"),
  grammar("o", "Antes da vogal de “Almighty”, o artigo “the” costuma soar como “thee”.", "/ðiː/"),
  word("Todo-Poderoso", "Ouça a sílaba forte no meio de “Almighty”. Compare os dois títulos do versículo, “the Most High” e “the Almighty”.", "שַׁדַּי", "Shaddai", "Todo-Poderoso", "/ɔlˈmaɪti/"),
];

// Salmo 91:2
const declaration = [
  grammar("eu", "No primeiro versículo o poeta falava de “He”. Agora ele usa “I” para declarar sua própria confiança.", "/aɪ/"),
  grammar("marca de futuro", "“I will say” significa “direi”. Na conversa, você também pode ouvir a forma curta “I’ll say”.", "/wɪl/"),
  word("dizer", "Depois de “will”, use o verbo na forma básica. Compare “I say”, eu digo, com “I will say”, eu direi.", "אָמַר", "amar", "dizer, falar", "/seɪ/"),
  grammar("de", "Em “say of”, “of” apresenta a pessoa sobre quem se fala. Hoje também se diz “say about”.", "/əv/"),
  grammar("o", "Leia “of the LORD” como um bloco para dizer “do Senhor”.", "/ðə/"),
  word("SENHOR", "As quatro letras maiúsculas de “LORD” indicam que o texto hebraico traz aqui o nome divino.", "יהוה", "YHWH", "nome divino", "/lɔrd/"),
  grammar("ele", "“He” agora retoma “the LORD”. Volte ao primeiro versículo e compare a quem “He” se refere ali.", "/hiː/"),
  grammar("é", "“Is” liga “He” às duas imagens de proteção que vêm a seguir. Em português, dizemos “ele é”.", "/ɪz/"),
  word("meu", "Esta é a primeira de três ocorrências de “my”. Procure o que vem depois de cada uma.", "מַחְסִי", "machsi", "meu refúgio", "/maɪ/"),
  word("refúgio", "Um “refuge” é um lugar seguro. Dê força à primeira sílaba. Compare com “refugee”, pessoa refugiada, que tem a última sílaba forte.", "מַחֲסֶה", "machaseh", "refúgio, abrigo", "/ˈrɛfjuːdʒ/"),
  grammar("e", "“And” une “my refuge” e “my fortress”. Você pode ler os dois nomes com uma única forma de “is”.", "/ænd/"),
  word("minha", "Em inglês, “my” fica igual em “my refuge” e “my fortress”. Em português, troque “meu” por “minha” diante de “fortaleza”.", "מְצוּדָתִי", "metsudati", "minha fortaleza", "/maɪ/"),
  word("fortaleza", "“Fortress” é um lugar fortificado contra ataques. A imagem das muralhas dá força à ideia de proteção.", "מְצוּדָה", "metsudah", "fortaleza, lugar fortificado", "/ˈfɔrtrəs/"),
  word("meu", "Na terceira vez, “my” acompanha “God”. No hebraico, o final da palavra expressa essa relação.", "אֱלֹהַי", "Elohai", "meu Deus", "/maɪ/"),
  word("Deus", "Em “my God”, o poeta diz de quem vinha falando ao mencionar o refúgio e a fortaleza.", "אֱלֹהִים", "Elohim", "Deus", "/ɡɑd/"),
  grammar("em", "O inglês usa “trust in” para falar de confiança em alguém. Aqui a preposição vem antes do pronome.", "/ɪn/"),
];
const trust = word("confio", "Em “in whom I trust”, o salmista diz em quem confia. Uma forma direta de expressar a mesma ideia é “I trust in God”.", "בָּטַח", "batach", "confiar, sentir-se seguro", "/trʌst/");

// Salmo 91:3
const rescuer = word("ele", "O pronome retoma o Deus em quem o poeta confia. Agora ele fala com outra pessoa sobre o que Deus fará.", "הוּא", "hu", "ele", "/hiː/");
const deliver = word("livrar", "Aprenda “deliver someone from” como “livrar alguém de”. Procure os dois perigos que vêm depois de “from”.", "הִצִּיל", "hitsil", "salvar, livrar", "/dɪˈlɪvɚ/");
const trap = [
  grammar("de", "O primeiro “from” apresenta o perigo de que a pessoa será livrada. Em “from the snare”, dizemos “do laço”.", "/frəm/"),
  grammar("o", "O artigo acompanha “snare”. O trecho depois de “of” explica de quem é o laço.", "/ðə/"),
  word("laço", "Um “snare” é uma armadilha. Imagine um laço que se fecha quando a ave pisa nele. Diga s e n juntos no começo.", "פַּח", "pach", "laço, armadilha", "/snɛr/"),
  grammar("de", "“Of” liga o laço a quem o armou. Quem aparece depois de “of the”?", "/əv/"),
  grammar("o", "Em “of the fowler”, junte a preposição e o artigo para dizer “do caçador de aves”.", "/ðə/"),
  word("caçador de aves", "Na KJV de Gênesis 1, “fowl” se refere a aves. O final de “fowler” indica quem as caça.", "יָקוּשׁ", "yakush", "caçador que arma laços", "/ˈfaʊlɚ/"),
  grammar("e", "“And” acrescenta um segundo perigo. O verbo “deliver” vale para os dois.", "/ænd/"),
  grammar("de", "O segundo “from” retoma a ideia de livramento. O nome agora é “pestilence”, por isso em português dizemos “da peste”.", "/frəm/"),
  grammar("a", "O artigo acompanha “pestilence”. Observe que a palavra que descreve a peste vem entre os dois.", "/ðə/"),
];
const deadly = word("mortal", "“Deadly” descreve algo capaz de causar a morte. Apesar do final “-ly”, aqui a palavra funciona como adjetivo.", "הַוּוֹת", "havvot", "calamidades, destruição", "/ˈdɛdli/");
const plague = word("peste", "“Pestilence” é uma doença grave que se espalha. Dê força à primeira sílaba. É o segundo perigo citado no versículo.", "דֶּבֶר", "dever", "peste, epidemia", "/ˈpɛstələns/");

// Salmo 91:4
const protector = grammar("ele", "O sujeito continua sendo Deus. Para descobrir como o salmo retrata seu cuidado, observe os nomes depois de “his”.", "/hiː/");
const cover = word("cobrir", "Em “cover someone with”, diga primeiro quem recebe a proteção e depois o que o cobre. Ouça o som da primeira vogal de “cover”, como em “love”.", "יָסֵךְ", "yasekh", "cobrirá, protegerá", "/ˈkʌvɚ/");
const feathers = [
  grammar("com", "“With” apresenta o que cobre a pessoa. Compare “with his feathers” com a imagem das asas na linha seguinte.", "/wɪð/"),
  grammar("suas", "Em “his feathers”, o possessivo indica de quem são as penas. Em inglês, “his” fica igual no singular e no plural.", "/hɪz/"),
  word("penas", "Uma pena é “a feather”. Para falar de várias, acrescente um s com som de z. Para o th, encoste a língua nos dentes e use a voz, como em “this”.", "אֶבְרָה", "evrah", "asa, plumagem", "/ˈfɛðɚz/"),
];
const wings = [
  word("debaixo de", "“Under” coloca você na cena. Compare “under his wings” com “under the shadow” no primeiro versículo da KJV.", "תַּחַת", "tachat", "debaixo de, sob", "/ˈʌndɚ/"),
  grammar("suas", "Aqui “his” acompanha “wings”. A imagem é a de uma ave que abre as asas para abrigar os filhotes.", "/hɪz/"),
  word("asas", "Uma asa é “a wing”. No plural “wings”, termine com o som nasal de “sing” seguido de z. Compare “wings” e “winds”, ventos.", "כָּנָף", "kanaf", "asa", "/wɪŋz/"),
];
const care = grammar("dele", "O terceiro “his” introduz a qualidade de Deus que o poeta compara a um escudo.", "/hɪz/");
const faithfulness = word("fidelidade", "De “faithful”, fiel, vem “faithfulness”, fidelidade. A KJV usa “truth” para falar da confiança que se pode depositar em Deus.", "אֱמֶת", "emet", "verdade, fidelidade", "/ˈfeɪθfəlnəs/");
const shield = word("escudo", "Um “shield” protege o corpo. Para dizer a palavra, comece como em “she”, alongue a vogal e termine com l e d.", "צִנָּה", "tsinnah", "escudo grande", "/ʃiːld/");
const and = grammar("e", "“And” liga as duas imagens de defesa que fecham o versículo.", "/ænd/");
const rampart = word("muralha", "“Rampart” é uma barreira construída para defender um lugar. A KJV usa “buckler”, um escudo pequeno, como segunda imagem de proteção.", "סֹחֵרָה", "socherah", "defesa que cerca, proteção", "/ˈræmpɑrt/");

// Salmo 91:5
const fear = [
  word("não", "A negação aparece uma vez antes de “be afraid”. Cada “nor” prolonga essa negação até o fim do versículo 6.", "לֹא", "lo", "não", "/nɑt/"),
  grammar("estar", "Para dizer “ter medo”, o inglês usa “be afraid”. Experimente dizer “I am afraid” no presente.", "/biː/"),
  word("com medo", "A sílaba forte de “afraid” rima com “made”. Aprenda “be afraid of” como “ter medo de”. A KJV usa “for” neste trecho.", "יָרֵא", "yare", "temer", "/əˈfreɪd/"),
];
const night = [
  grammar("o", "Em “the terror”, o primeiro som de “terror” é uma consoante. Ouça a vogal breve do artigo.", "/ðə/"),
  word("terror", "“Terror” é um medo intenso ou aquilo que o provoca. Em inglês, acentue a primeira sílaba.", "פַּחַד", "pachad", "pavor, terror", "/ˈtɛrɚ/"),
  grammar("à", "“By night” indica quando algo acontece. Em português, diga “à noite”. A expressão “at night” também é comum.", "/baɪ/"),
  word("noite", "“Night” tem uma sílaba. As letras gh são mudas, como em “light”. Que palavra aparece depois do próximo “by”?", "לַיְלָה", "laylah", "noite", "/naɪt/"),
  grammar("nem", "“Nor” acrescenta um segundo perigo ao primeiro. Ao ler o trecho, retome a ideia de não ter medo antes de mencionar a flecha.", "/nɔr/"),
];
const arrow = [
  grammar("a", "Antes do som inicial de “arrow”, o artigo “the” costuma terminar com a vogal de “see”.", "/ðiː/"),
  word("flecha", "Um arco é “a bow” e uma flecha é “an arrow”. Em “arrow”, destaque a primeira sílaba e arredonde os lábios no final.", "חֵץ", "chets", "flecha", "/ˈæroʊ/"),
  grammar("que", "“That” retoma “the arrow” e introduz o que a flecha faz. É ela que voa.", "/ðæt/"),
];
const flies = word("voa", "Do verbo “fly” vem “flies”. Troque y por ies ao falar de uma só flecha. A palavra continua com uma sílaba e termina com som de z.", "עוּף", "uf", "voar", "/flaɪz/");
const byDay = [
  grammar("de", "Compare “by night”, à noite, com “by day”, de dia. O inglês repete a mesma preposição nas duas expressões.", "/baɪ/"),
  word("dia", "“By day” descreve o período em que há luz. Na linha seguinte, procure a palavra para o meio do dia.", "יוֹמָם", "yomam", "de dia", "/deɪ/"),
];

// Salmo 91:6
const norPlague = grammar("nem", "Este versículo continua a lista iniciada em “not be afraid”. O que aparece agora depois de “nor”?", "/nɔr/");
const plagueAtNight = [
  grammar("a", "O artigo acompanha “pestilence”. O trecho que começa com “that” descreve essa peste.", "/ðə/"),
  { ...plague, note: "Você já encontrou “pestilence” no versículo 3. Aqui o poeta apresenta a doença como alguém que anda no escuro." },
  grammar("que", "“That” faz a ponte entre “pestilence” e o verbo que descreve como a doença se move.", "/ðæt/"),
];
const walks = word("anda", "Em “walks”, o l é mudo. Termine com os sons de k e s juntos. Compare “I walk” com “it walks”.", "הָלַךְ", "halakh", "andar, caminhar", "/wɔks/");
const darkness = [
  grammar("em", "“In darkness” indica em que ambiente a peste anda. O inglês omite o artigo e em português dizemos “na escuridão”.", "/ɪn/"),
  word("escuridão", "O adjetivo “dark”, escuro, ganha o final “-ness” e vira um nome. Compare “darkness” aqui e em Gênesis 1.", "אֹפֶל", "ofel", "trevas, escuridão", "/ˈdɑrknəs/"),
  grammar("nem", "Este último “nor” introduz a quarta ameaça. Compare as duas metades do versículo e ouça o que muda de uma para a outra.", "/nɔr/"),
];
const destruction = [
  grammar("a", "“The” agora acompanha “destruction”. Em português a expressão inteira começa com “da destruição”.", "/ðə/"),
  word("destruição", "Em “destruction”, marque a sílaba do meio. O final “-tion” soa como o de “creation”.", "קֶטֶב", "qetev", "destruição, flagelo", "/dɪˈstrʌkʃən/"),
  grammar("que", "Desta vez “that” retoma “the destruction”. Leia o que vem depois para descobrir quando ela devasta.", "/ðæt/"),
];
const wastes = word("devasta", "Aqui “wastes” descreve algo que causa danos graves. Em “wastes time”, o mesmo verbo significa “desperdiça tempo”.", "שׁוּד", "shud", "devastar", "/weɪsts/");
const noon = [
  grammar("ao", "Use “at” para marcar a hora. Compare “at noon”, ao meio-dia, e “at six”, às seis.", "/æt/"),
  word("meio-dia", "Junte “noon” e “day”. O salmo contrapõe a escuridão à plena luz do meio-dia. Na conversa, é comum dizer apenas “noon”.", "צָהֳרַיִם", "tsohorayim", "meio-dia", "/ˈnuːndeɪ/"),
];

// Salmo 91:7
const aThousand = [
  grammar("um", "“A thousand” e “one thousand” indicam a mesma quantidade. Em português, basta dizer “mil”.", "/ə/"),
  word("mil", "Para dizer “thousand”, solte o ar entre a língua e os dentes. Depois use o som de “ow” em “now”.", "אֶלֶף", "elef", "mil", "/ˈθaʊzənd/"),
];
const falling = [
  word("cair", "O verbo “fall” vale também para o grupo de dez mil que aparece a seguir. O poeta deixa que você complete essa segunda parte.", "נָפַל", "nafal", "cair", "/fɔl/"),
  grammar("ao", "Depois de “fall”, a preposição “at” indica o lugar da queda. No versículo anterior, ela indicava a hora.", "/æt/"),
];
const numbers = [
  word("lado", "Em “at your side” ou “at thy side”, imagine alguém ao seu lado. “Side” rima com “hide”.", "צַד", "tsad", "lado", "/saɪd/"),
  grammar("e", "“And” liga os dois grupos. O segundo número é quantas vezes maior que o primeiro?", "/ænd/"),
  word("dez", "Em “ten thousand”, multiplique mil por dez. O hebraico usa uma só palavra para essa quantidade.", "רְבָבָה", "revavah", "dez mil", "/tɛn/"),
  word("mil", "Mesmo depois de “ten”, diga “thousand” sem s. Para uma quantidade indefinida, use “thousands of”, milhares de.", "רְבָבָה", "revavah", "dez mil", "/ˈθaʊzənd/"),
  grammar("à", "O segundo “at” aponta para um lado específico. Leia até “hand” e diga em que lado o poeta situa os dez mil.", "/æt/"),
];
const rightHand = [
  word("direita", "Aqui “right” indica o lado oposto a “left”, esquerda. Em “right” e “night”, as letras gh são mudas.", "יָמִין", "yamin", "direita, mão direita", "/raɪt/"),
  word("mão", "Em inglês, “right” vem antes de “hand”. Em português, dizemos “mão direita”. A expressão inteira indica a posição à direita de alguém.", "יָמִין", "yamin", "direita, mão direita", "/hænd/"),
  grammar("mas", "“But” marca a virada do versículo. Compare o que acontece ao redor com o que o poeta diz sobre você.", "/bʌt/"),
  grammar("isso", "O pronome “it” retoma o perigo descrito no salmo. Em português, podemos dizer “isso” ou repetir “o perigo”.", "/ɪt/"),
];
const keepAway = [
  word("não", "“Not” vem entre o auxiliar de futuro e o verbo “come”. Que parte do versículo essa palavra nega?", "לֹא", "lo", "não", "/nɑt/"),
  word("vir", "Diga “come” com a vogal de “love”. Junto da palavra seguinte, o verbo expressa a ideia de se aproximar.", "נָגַשׁ", "nagash", "aproximar-se", "/kʌm/"),
];
const near = word("perto", "“Come near you” significa “chegar perto de você”. Em inglês “near” pode vir diretamente antes de “you”.", "נָגַשׁ", "nagash", "aproximar-se", "/nɪr/");

// Salmo 91:8
const only = word("apenas", "“Only” limita o papel de quem observa a cena. A WEB o coloca depois de “will”. Na KJV, ele abre o versículo.", "רַק", "raq", "somente, apenas", "/ˈoʊnli/");
const look = word("olhar", "“Look” é dirigir o olhar. Experimente “look at the sky”, olhar para o céu. Compare com o verbo “see” mais adiante.", "נָבַט", "navat", "olhar, observar", "/lʊk/");
const withEyes = grammar("com", "Em “with … eyes”, a preposição indica o meio usado para observar. Compare “with my eyes” e “with my ears”.", "/wɪð/");
const eyes = word("olhos", "Uma palavra curta com dois sons. Para formar o plural de “eye”, acrescente o som de z. “Eyes” rima com “flies”.", "עַיִן", "ayin", "olho", "/aɪz/");
const seeing = [
  grammar("e", "“And” liga as ações de observar e ver. O mesmo sujeito realiza as duas.", "/ænd/"),
  word("ver", "“See” descreve o que você percebe com os olhos. Diga “I look at the sky. I see a bird.” O que você vê no salmo?", "רָאָה", "raah", "ver", "/siː/"),
  grammar("a", "O primeiro “the” acompanha aquilo que a pessoa verá. Quem recebe essa retribuição?", "/ðə/"),
];
const recompense = word("retribuição", "“Recompense” aqui é o que alguém recebe pelo que fez. Como substantivo, tem a primeira sílaba forte. O final soa como “pence”.", "שִׁלֻּמַת", "shillumat", "retribuição de", "/ˈrɛkəmpɛns/");
const wicked = [
  grammar("de", "A expressão que começa com “of” identifica quem recebe a retribuição. Em português, junte “de” e “os” para dizer “dos”.", "/əv/"),
  grammar("os", "Em “the wicked”, o artigo transforma o adjetivo em nome de um grupo. O mesmo acontece em “the rich”, os ricos.", "/ðə/"),
  word("ímpios", "“The wicked” são os que praticam o mal. Volte ao Salmo 1 e procure a mesma expressão na WEB. Diga “wicked” em duas sílabas.", "רְשָׁעִים", "reshaim", "ímpios, malfeitores", "/ˈwɪkɪd/"),
];

export const psalms91: ChapterInsights = {
  web: [
    [
      person,
      grammar("que", "Em “He who dwells”, “who” apresenta o que a pessoa faz. Você pode traduzir “He who” por “aquele que” ou “quem”.", "/huː/"),
      dwells,
      ...secretPlace,
      grammar("marca de futuro", "Depois da descrição de quem habita no lugar secreto, “will” anuncia o que acontecerá com essa pessoa.", "/wɪl/"),
      rest,
      grammar("em", "Para falar de repouso à sombra, a WEB usa “in the shadow”. Em português, dizemos “à sombra”.", "/ɪn/"),
      ...shadow,
    ],
    [
      ...declaration,
      grammar("quem", "Depois da preposição “in”, “whom” retoma “my God”. Leia “my God, in whom I trust” como “meu Deus, em quem confio”.", "/huːm/"),
      grammar("eu", "Este segundo “I” é o sujeito de “trust”. Em português, o próprio final de “confio” indica quem fala.", "/aɪ/"),
      trust,
    ],
    [
      word("pois", "Aqui “For” introduz o motivo da confiança. O que Deus fará para proteger a pessoa?", "כִּי", "ki", "pois, porque", "/fɔr/"),
      rescuer,
      grammar("marca de futuro", "“Will” anuncia o que Deus fará. Em “he will deliver”, o verbo depois de “will” fica sem s.", "/wɪl/"),
      deliver,
      grammar("você", "O poeta falava de si mesmo em “I trust”. Agora ele se dirige a outra pessoa. Em “deliver you”, “you” recebe a ação.", "/juː/"),
      ...trap,
      deadly,
      plague,
    ],
    [
      protector,
      grammar("marca de futuro", "Em “He will cover”, “will” apresenta uma promessa de proteção. Diga “ele cobrirá”.", "/wɪl/"),
      cover,
      grammar("você", "Neste primeiro “you”, a pessoa recebe a proteção. Veja como o papel de “you” muda depois de “wings”.", "/juː/"),
      ...feathers,
      ...wings,
      grammar("você", "Neste segundo “you”, a pessoa realiza a ação de se refugiar. “You” pode ser sujeito ou objeto.", "/juː/"),
      grammar("marca de futuro", "Antes, o sujeito era “He”. Agora “you” vem antes de “will”. A forma do auxiliar permanece igual.", "/wɪl/"),
      word("buscar", "Aprenda “take refuge” como uma expressão, “buscar abrigo” ou “refugiar-se”. Em “you will take refuge”, a ideia é que você encontrará refúgio.", "חָסָה", "chasah", "buscar abrigo", "/teɪk/"),
      word("refúgio", "No versículo 2, “my refuge” dá nome ao abrigo. Aqui “take refuge” descreve a ação de se refugiar.", "חָסָה", "chasah", "buscar abrigo", "/ˈrɛfjuːdʒ/"),
      care,
      faithfulness,
      grammar("é", "“Faithfulness” é um nome singular. Por isso dizemos “is”, mesmo com duas imagens de proteção depois do verbo.", "/ɪz/"),
      grammar("seu", "Compare “his faithfulness”, a fidelidade dele, com “your shield”, o escudo que protege você.", "/jʊr/"),
      shield,
      and,
      rampart,
    ],
    [
      grammar("você", "O salmista continua falando diretamente com quem busca refúgio. É a mesma pessoa de “you will take refuge”.", "/juː/"),
      grammar("marca de futuro", "“You shall not be afraid” expressa confiança no que virá. Você também pode dizer “you will not be afraid”.", "/ʃæl/"),
      ...fear,
      grammar("de", "Em “afraid of”, a preposição apresenta o que causa medo. O primeiro exemplo é o terror da noite.", "/əv/"),
      ...night,
      grammar("de", "O segundo “of” ainda depende de “afraid”. Leia “nor of the arrow” como “nem da flecha”.", "/əv/"),
      ...arrow,
      flies,
      ...byDay,
    ],
    [
      norPlague,
      grammar("de", "Retome “afraid of” do versículo anterior. Desta vez a expressão introduz uma doença.", "/əv/"),
      ...plagueAtNight,
      walks,
      ...darkness,
      grammar("de", "Qual é o último nome que acompanha “afraid of”? Leia “nor of the destruction” como “nem da destruição”.", "/əv/"),
      ...destruction,
      wastes,
      ...noon,
    ],
    [
      ...aThousand,
      grammar("podem", "Aqui “may” indica possibilidade. Em “A thousand may fall”, o salmista imagina o que pode acontecer.", "/meɪ/"),
      ...falling,
      word("seu", "O primeiro “your” acompanha “side”. Leia “at your side” como “ao seu lado”.", "מִצִּדְּךָ", "mitsidekha", "ao seu lado", "/jʊr/"),
      ...numbers,
      word("sua", "Em “your right hand”, o possessivo vem antes do adjetivo. “At your right hand” significa “à sua direita”.", "מִימִינֶךָ", "miminekha", "à sua direita", "/jʊr/"),
      ...rightHand,
      grammar("marca de futuro", "Compare “may fall”, podem cair, com “will not come”, não virá. O primeiro expressa possibilidade e o segundo, certeza.", "/wɪl/"),
      ...keepAway,
      near,
      word("você", "Aqui “you” encerra a frase e indica de quem o perigo não chegará perto. No versículo seguinte, “you” assume outro papel.", "אֵלֶיךָ", "elekha", "em sua direção", "/juː/"),
    ],
    [
      grammar("você", "Agora “You” é o sujeito de dois verbos. Quais ações você realizará com os olhos?", "/juː/"),
      grammar("marca de futuro", "O auxiliar “will” vale para “look” e “see”. Em português, diga “olhará” e “verá”.", "/wɪl/"),
      only,
      look,
      withEyes,
      word("seus", "O possessivo “your” acompanha o plural “eyes”. Compare com “your side” no singular. O inglês mantém a mesma forma.", "בְּעֵינֶיךָ", "be'einekha", "com seus olhos", "/jʊr/"),
      eyes,
      ...seeing,
      recompense,
      ...wicked,
    ],
  ],
  kjv: [
    [
      person,
      grammar("que", "Neste trecho, “that” retoma uma pessoa. Compare “He that” na KJV com “He who” na WEB.", "/ðæt/"),
      { ...dwells, ipa: "/ˈdwɛlɪθ/", note: "“Dwelleth” é a forma antiga de “dwells”. Ouça a sílaba extra e solte o ar entre a língua e os dentes no final." },
      ...secretPlace,
      grammar("marca de futuro", "“Shall” anuncia o que acontecerá a quem habita no lugar secreto. A WEB usa “will”.", "/ʃæl/"),
      { ...rest, meaning: "permanecer", ipa: "/əˈbaɪd/", note: "“Abide” aqui significa ficar ou permanecer. A nota da KJV traz “lodge”, passar a noite. A WEB destaca o descanso com “rest”." },
      grammar("debaixo de", "Em “under the shadow”, “under” mostra a pessoa abrigada sob a sombra. Compare “under his wings” no versículo 4.", "/ˈʌndɚ/"),
      ...shadow,
    ],
    [
      ...declaration,
      grammar("ele", "“Him” é a forma de “he” que aparece depois de “in”. Em português, juntamos “em” e “ele” para dizer “nele”.", "/hɪm/"),
      grammar("marca de futuro", "Aqui “will” vem antes de “I”. Leia como uma afirmação. Na ordem mais comum hoje, “I will trust in him”.", "/wɪl/"),
      grammar("eu", "Nesta frase, o segundo “I” vem depois de “will”. Quem faz a declaração é também quem confia.", "/aɪ/"),
      { ...trust, meaning: "confiar", note: "Em “in him will I trust”, a KJV destaca a pessoa em quem o salmista confiará. Para dizer “nele confiarei”, coloque “in him” no início." },
    ],
    [
      word("certamente", "“Surely” reforça a certeza de que Deus livrará a pessoa. A WEB começa este versículo com “For”, pois.", "כִּי", "ki", "certamente, pois", "/ˈʃʊrli/"),
      rescuer,
      grammar("marca de futuro", "“Shall deliver” corresponde a “will deliver” na WEB. Leia as duas palavras como “livrará”.", "/ʃæl/"),
      deliver,
      grammar("te", "“Thee” é a forma antiga de “you” quando uma pessoa recebe a ação. Aprenda “deliver thee” como “livrar-te”.", "/ðiː/"),
      ...trap,
      { ...deadly, meaning: "nociva", ipa: "/ˈnɔɪsəm/", note: "Na KJV, “noisome” descreve algo que faz mal. Cuidado com “noisy”, que significa barulhento. A WEB usa “deadly”, mortal." },
      plague,
    ],
    [
      protector,
      grammar("marca de futuro", "Compare o começo dos dois versículos. Depois de “he shall deliver”, vem “He shall cover”.", "/ʃæl/"),
      cover,
      grammar("te", "Em “cover thee”, “thee” recebe a ação. Mais adiante, procure “thou” para ver a mesma pessoa como sujeito.", "/ðiː/"),
      ...feathers,
      grammar("e", "Na KJV, “and” une a imagem das penas à das asas. A WEB inicia uma nova frase nesse ponto.", "/ænd/"),
      ...wings,
      grammar("marca de futuro", "Com “thou”, o auxiliar “shall” ganha t no final. Em “shalt thou trust”, o auxiliar vem antes do sujeito.", "/ʃælt/"),
      grammar("tu", "“Thou” é o sujeito de “trust”. Compare “thou” (tu) com “thee” (te) e “thy” (teu).", "/ðaʊ/"),
      word("confiar", "Em ordem direta, “thou shalt trust” significa “tu confiarás”. A WEB diz “you will take refuge”, você encontrará refúgio.", "חָסָה", "chasah", "buscar abrigo", "/trʌst/"),
      care,
      { ...faithfulness, meaning: "verdade", ipa: "/truːθ/", note: "“His truth” é a verdade de Deus. Nesta imagem de proteção, a WEB escolhe “His faithfulness”, a fidelidade dele." },
      grammar("marca de futuro", "Aqui “shall” volta a acompanhar um sujeito na terceira pessoa. Junte “shall be” para dizer “será”.", "/ʃæl/"),
      grammar("ser", "Depois de “shall”, use a forma básica “be”. Compare “shall be” com “is”, no presente da WEB.", "/biː/"),
      grammar("teu", "Em “thy shield”, “thy” indica a quem pertence o escudo. Hoje diríamos “your shield”.", "/ðaɪ/"),
      shield,
      and,
      { ...rampart, meaning: "escudo pequeno", ipa: "/ˈbʌklɚ/", note: "“Buckler” é um escudo pequeno que se segura com uma mão. Compare a dupla “shield and buckler” com “shield and rampart” na WEB." },
    ],
    [
      grammar("tu", "“Thou” é o sujeito da frase. A WEB usa “you” para a mesma pessoa.", "/ðaʊ/"),
      grammar("marca de futuro", "Leia “thou shalt” como uma unidade. Na WEB, “you shall” perde o t final de “shalt”.", "/ʃælt/"),
      ...fear,
      grammar("de", "Na KJV, “afraid for” apresenta o que causa medo. Hoje “afraid for someone” costuma expressar preocupação com alguém.", "/fɔr/"),
      ...night,
      grammar("de", "O segundo “for” liga a flecha à expressão “afraid”. A WEB usa “of” nas duas vezes.", "/fɔr/"),
      ...arrow,
      { ...flies, ipa: "/ˈflaɪɪθ/", note: "“Flieth” é a forma antiga de “flies”. Ouça as duas sílabas. Faça o som de “fly” e solte o ar entre os dentes no fim da segunda." },
      ...byDay,
    ],
    [
      norPlague,
      grammar("de", "Volte a “afraid for” na KJV do versículo 5. “For” apresenta o terceiro perigo da lista.", "/fɔr/"),
      ...plagueAtNight,
      { ...walks, ipa: "/ˈwɔkɪθ/", note: "O final “-eth” marca a terceira pessoa do singular. No Salmo 1, “walketh” descreve o que um homem faz. Aqui, quem anda?" },
      ...darkness,
      grammar("de", "Para passar à WEB, troque o grupo “nor for” por “nor of”. A ideia continua sendo “nem da”.", "/fɔr/"),
      ...destruction,
      { ...wastes, ipa: "/ˈweɪstɪθ/", note: "Assim como “walketh” vira “walks”, “wasteth” vira “wastes”. A KJV pronuncia uma sílaba a mais no final do verbo." },
      ...noon,
    ],
    [
      ...aThousand,
      grammar("marca de futuro", "Na KJV, “shall fall” anuncia uma queda futura. Compare com o sentido de possibilidade de “may fall” na WEB.", "/ʃæl/"),
      ...falling,
      word("teu", "“Thy” é a forma possessiva de “thou”. Procure o nome que acompanha esse primeiro “thy”.", "מִצִּדְּךָ", "mitsidekha", "ao teu lado", "/ðaɪ/"),
      ...numbers,
      word("tua", "Antes de “right hand”, “thy” equivale a “tua”. O possessivo fica igual ao de “thy side”.", "מִימִינֶךָ", "miminekha", "à tua direita", "/ðaɪ/"),
      ...rightHand,
      grammar("marca de futuro", "Leia as duas ocorrências de “shall”. A primeira vem antes de “fall”. Aqui a negação entra antes de “come”.", "/ʃæl/"),
      ...keepAway,
      { ...near, ipa: "/naɪ/", note: "“Nigh” é uma palavra antiga para “near”, perto. Pronuncie como “night” sem o som de t no final." },
      word("ti", "Em “nigh thee”, “thee” é quem fica a salvo do perigo. Em português, diga “perto de ti”.", "אֵלֶיךָ", "elekha", "em tua direção", "/ðiː/"),
    ],
    [
      only,
      withEyes,
      word("teus", "Na KJV, o possessivo pode virar “thine” antes de um som de vogal. Compare “thy side” e “thine eyes”.", "בְּעֵינֶיךָ", "be'einekha", "com teus olhos", "/ðaɪn/"),
      eyes,
      grammar("marca de futuro", "Embora “shalt” venha antes do sujeito, esta é uma afirmação. Na ordem direta da KJV, “thou shalt behold”.", "/ʃælt/"),
      grammar("tu", "“Thou” indica quem vai observar a cena. O poeta já apresentou os olhos dessa pessoa em “thine eyes”.", "/ðaʊ/"),
      { ...look, meaning: "contemplar", ipa: "/bɪˈhoʊld/", note: "“Behold” significa observar com atenção. Aqui ele vem depois de “shalt thou”. Em Gênesis 1, também aparece como um convite para olhar." },
      ...seeing,
      { ...recompense, ipa: "/rɪˈwɔrd/", note: "“Reward” costuma ser um prêmio. Em “the reward of the wicked”, o contexto aponta para a consequência dos atos dos ímpios." },
      ...wicked,
    ],
  ],
};
