import { grammar, word, type ChapterInsights } from "./word";

// Salmo 1:1
const opening = [
  word("feliz", "Aqui “blessed” descreve o homem. Diga “BLESS-ed” em duas sílabas. Em Gênesis, ao dizer que Deus abençoou, o verbo “blessed” tem uma só sílaba.", "אַשְׁרֵי", "ashrei", "feliz, bem-aventurado", "/ˈblɛsɪd/"),
  grammar("é", "A frase começa com a qualidade da pessoa. Compare “Blessed is the man” com a ordem mais comum, “The man is blessed”.", "/ɪz/"),
  grammar("o", "Em “the man”, o artigo apresenta a pessoa que as próximas linhas vão descrever.", "/ðə/"),
  word("homem", "O salmo traça o retrato de uma pessoa por meio das escolhas que ela faz.", "אִישׁ", "ish", "homem", "/mæn/"),
];
const who = word("que", "“Who” retoma “the man” e introduz as ações que ele evita.", "אֲשֶׁר", "asher", "que, o qual", "/huː/");
const negative = word("não", "A negação vale para a ação de andar segundo o conselho dos ímpios.", "לֹא", "lo", "não", "/nɑt/");
const walk = word("andar", "“Walk in the counsel of” significa seguir o conselho de alguém. O primeiro movimento do salmo é andar. O l de “walk” é mudo.", "הָלַךְ", "halakh", "andar, seguir", "/wɔk/");
const counsel = [
  grammar("segundo", "Em “walk in the counsel”, a preposição indica a orientação que alguém segue.", "/ɪn/"),
  grammar("o", "O trecho que começa com “of” explica de quem é o conselho.", "/ðə/"),
  word("conselho", "“Counsel” aqui é a orientação que alguém dá. Em inglês, você pode dizer “follow someone’s counsel” para falar em seguir o conselho de alguém.", "עֵצָה", "etsah", "conselho, orientação", "/ˈkaʊnsəl/"),
  grammar("de", "Leia “of the” como uma unidade. Em português, aqui dizemos “dos”.", "/əv/"),
];
const wicked = word("ímpios", "Em “the wicked”, o adjetivo designa um grupo de pessoas. Pronuncie as duas sílabas de “WICK-ed”.", "רְשָׁעִים", "reshaim", "pessoas que agem com maldade", "/ˈwɪkɪd/");
const norStand = grammar("nem", "A primeira ocorrência de “nor” estende a negação ao segundo movimento, ficar de pé.", "/nɔr/");
const stand = word("ficar de pé", "Depois de andar, a pessoa para no caminho. Em “stand”, comece com o s e passe direto ao t.", "עָמַד", "amad", "parar, ficar de pé", "/stænd/");
const thePath = grammar("o", "O artigo aponta para um caminho específico, descrito por “of sinners”.", "/ðə/");
const path = word("caminho", "A imagem de um caminho representa um modo de viver. Para pronunciar “path”, solte o ar entre a língua e os dentes no final.", "דֶּרֶךְ", "derekh", "caminho, conduta", "/pæθ/");
const sinnerGroup = word("pecadores", "“Sin” é pecado e “sinner” é quem peca. Em “sinners”, faça o s final soar como z.", "חַטָּאִים", "chattaim", "pecadores", "/ˈsɪnɚz/");
const sinners = [
  grammar("dos", "Em “of sinners”, o inglês usa apenas a preposição. Em português, dizemos “dos pecadores”.", "/əv/"),
  sinnerGroup,
];
const norSit = grammar("nem", "O segundo “nor” fecha a sequência. Lembre as três posições do corpo para reconstruir a frase.", "/nɔr/");
const sit = word("sentar-se", "“Sit” é o movimento de se sentar. Compare a vogal curta de “sit” com a vogal longa de “seat”.", "יָשַׁב", "yashav", "sentar-se, habitar", "/sɪt/");
const seat = [
  grammar("em", "Aqui “in” indica o lugar ocupado. Junte “in the” ao nome “seat” para dizer “no assento”.", "/ɪn/"),
  grammar("o", "O artigo vem antes de “seat”, o lugar de quem se senta.", "/ðə/"),
  word("assento", "“Seat” é o lugar onde alguém se senta. Alongue a vogal de “seat” ao repetir “sit in the seat”.", "מוֹשַׁב", "moshav", "assento, lugar de reunião", "/siːt/"),
];
const scoffers = word("zombadores", "“To scoff” é zombar. O final de “scoffers” indica as pessoas que fazem isso.", "לֵצִים", "letsim", "zombadores", "/ˈskɔfɚz/");

// Salmo 1:2
const contrast = word("mas", "Depois das três ações que o homem evita, “but” introduz o que lhe dá alegria.", "כִּי אִם", "ki im", "mas, pelo contrário", "/bʌt/");
const delight = [
  contrast,
  grammar("seu", "Em “his delight”, o prazer é do homem apresentado no primeiro versículo.", "/hɪz/"),
  word("prazer", "“His delight” é aquilo que o alegra. Acentue a segunda sílaba de “de-LIGHT”. O final soa como “night”.", "חֵפֶץ", "chefets", "prazer, desejo", "/dɪˈlaɪt/"),
  grammar("está", "O sujeito de “is” é “his delight”. Repare que “delight” está no singular.", "/ɪz/"),
  grammar("em", "Em “delight is in”, a palavra “in” abre a resposta à pergunta “Em que ele encontra prazer?”.", "/ɪn/"),
];
const law = word("lei", "O inglês “law” traduz “torah”. No salmo, a palavra inclui a ideia de instrução que orienta a vida.", "תּוֹרָה", "torah", "lei, instrução", "/lɔ/");
const lord = word("SENHOR", "A palavra em maiúsculas representa as quatro letras do nome divino no texto hebraico.", "יְהוָה", "YHWH", "nome divino", "/lɔrd/");
const hisLaw = [
  grammar("sua", "Em “his law”, “his” se refere ao Senhor. Compare com “his delight”, que se refere ao homem.", "/hɪz/"),
  { ...law, note: "“His law” retoma a lei do Senhor. A repetição liga o prazer de uma frase à meditação da outra." },
];
const heMeditates = grammar("ele", "“He” retoma o homem do primeiro versículo. É ele quem medita na lei do Senhor.", "/hiː/");
const meditates = word("medita", "“Meditates” termina em s porque o sujeito é “he”. Diga “MED-i-tates” e termine com os sons de t e s juntos.", "הָגָה", "hagah", "meditar, murmurar", "/ˈmɛdəteɪts/");
const dayAndNight = [
  word("dia", "Aqui “day” indica o período diurno. Junte “day and night” para expressar uma prática constante.", "יוֹמָם", "yomam", "de dia", "/deɪ/"),
  grammar("e", "A conjunção une os dois extremos do dia. Encurte “and” entre as duas sílabas fortes.", "/ənd/"),
  word("noite", "Em “night”, as letras gh são mudas. Compare os finais de “delight” e “night”.", "לַיְלָה", "laylah", "noite", "/naɪt/"),
];

// Salmo 1:3
const he = grammar("ele", "O pronome retoma o homem que medita de dia e de noite. A imagem da árvore descreve essa pessoa.", "/hiː/");
const shall = grammar("vai", "“Shall” indica futuro e é seguido da forma básica do verbo. Em inglês atual, também se usa “will”.", "/ʃæl/");
const tree = [
  word("ser", "Com o auxiliar de futuro, “be like” significa “será como”. Procure a imagem que vem logo depois.", "הָיָה", "hayah", "ser, tornar-se", "/biː/"),
  word("como", "“Like” introduz a comparação entre o homem e a árvore. Qual imagem o poeta escolhe para completar “be like”?", "כְּ", "ke", "como", "/laɪk/"),
  grammar("uma", "O artigo “a” apresenta pela primeira vez a árvore da comparação. Diga-o bem curto.", "/ə/"),
  word("árvore", "Em “a tree planted”, a palavra depois de “tree” descreve a árvore. Alongue a vogal de “tree”.", "עֵץ", "ets", "árvore, madeira", "/triː/"),
  word("plantada", "“A tree planted” equivale a “a tree that was planted”. Depois do t de “plant”, “-ed” forma outra sílaba.", "שָׁתוּל", "shatul", "plantado, transplantado", "/ˈplæntɪd/"),
  word("junto a", "A preposição “by” indica a localização da árvore, bem perto da água.", "עַל", "al", "junto a, sobre", "/baɪ/"),
  grammar("os", "O artigo “the” acompanha um nome no plural. Em português, “junto a” e “os” formam “junto aos”.", "/ðə/"),
];
const streams = word("riachos", "Um “stream” é um pequeno curso de água. Em “streams”, comece com os três sons de str e faça o s final soar como z.", "פַּלְגֵי", "palgei", "canais de, cursos de", "/striːmz/");
const water = [
  grammar("de", "Leia “of water” de uma vez. Essa expressão diz o que corre pelos canais.", "/əv/"),
  word("água", "“Water” é incontável aqui. A palavra que vem antes de “of” está no plural porque há vários cursos de água.", "מָיִם", "mayim", "água, águas", "/ˈwɔtɚ/"),
  word("que", "“That” retoma “tree”. É a árvore que dá fruto, embora “water” apareça mais perto.", "אֲשֶׁר", "asher", "que, a qual", "/ðæt/"),
];
const produces = word("produz", "“Produces” concorda com “tree”, no singular. Acentue a segunda sílaba de “pro-DUC-es”.", "נָתַן", "natan", "dar, produzir", "/prəˈduːsɪz/");
const fruit = [
  word("fruto", "Em “fruit”, ui representa um único som longo. O salmo apresenta o fruto como algo que a árvore dá no tempo certo.", "פְּרִי", "peri", "fruto", "/fruːt/"),
  grammar("em", "“In” indica tempo em “in its season” e “in his season”. Compare com “in spring”, na primavera.", "/ɪn/"),
];
const season = word("época", "“Season” é a época em que essa árvore dá fruto. O primeiro s tem som de s e o segundo, de z.", "עֵת", "et", "tempo, ocasião", "/ˈsiːzən/");
const leaf = [
  word("folha", "“Leaf” está no singular. No plural, o som de f muda para v em “leaves”.", "עָלֶה", "aleh", "folha", "/liːf/"),
  grammar("também", "“Also” acrescenta outro detalhe sobre a árvore. Além de dar fruto, ela conserva a folha.", "/ˈɔlsoʊ/"),
];
const wither = [
  { ...negative, note: "A palavra “not” nega “wither”. A folha continua viçosa." },
  word("murchar", "“Wither” descreve o que ocorre quando uma folha perde o viço. O th no meio da palavra tem voz, como em “the”.", "נָבֵל", "navel", "murchar, secar", "/ˈwɪðɚ/"),
];
const whatever = word("tudo o que", "“Whatever” reúne em uma só palavra a ideia de “everything that”. A atenção volta da árvore para as ações do homem.", "כֹּל אֲשֶׁר", "kol asher", "tudo o que", "/wʌtˈɛvɚ/");
const heDoes = grammar("ele", "O pronome volta a apontar para a pessoa comparada à árvore.", "/hiː/");
const does = word("faz", "Em “whatever he does”, “does” é o verbo principal. Compare com “does not wither”, em que “does” ajuda a fazer a negação.", "עָשָׂה", "asah", "fazer, realizar", "/dʌz/");
const prosper = [
  { ...shall, note: "Leia “shall prosper” como “prosperará”. Mesmo com um sujeito no singular, o verbo depois de “shall” fica sem s." },
  word("prosperar", "“Prosper” significa ter êxito. O que prospera? Volte ao trecho que diz “tudo o que ele faz”.", "צָלַח", "tsalach", "prosperar, ter sucesso", "/ˈprɑspɚ/"),
];

// Salmo 1:4
const theWicked = grammar("os", "“The” com “wicked” nomeia um grupo. Por isso, em “the wicked are”, o verbo está no plural.", "/ðə/");
const theUngodly = grammar("os", "Antes do som de vogal em “ungodly”, o artigo costuma terminar com som de i. O conjunto se refere a várias pessoas.", "/ði/");
const ungodly = { ...wicked, ipa: "/ʌnˈɡɑdli/", note: "A KJV usa “the ungodly” para as pessoas que vivem sem levar Deus em conta. Acentue a sílaba do meio." };
const comparison = [
  grammar("são", "Pense em “they are”, eles são. O sujeito vem no início e inclui várias pessoas.", "/ɑr/"),
  { ...negative, note: "“Not” interrompe a comparação com a árvore do versículo anterior. O que vem depois de “but”?" },
  word("assim", "“Not so” significa “não assim”. O salmista acaba de descrever uma árvore que dá fruto e conserva as folhas.", "כֵּן", "ken", "assim, desse modo", "/soʊ/"),
  { ...contrast, note: "“But” introduz uma nova imagem para o grupo que o salmo acaba de mencionar. Acompanhe a mudança da árvore para a palha." },
  grammar("são", "Em “but are like”, o sujeito continua o mesmo. Ao traduzir, você pode dizer “mas são como” sem repeti-lo.", "/ɑr/"),
  word("como", "No versículo 3, “like a tree” introduz a árvore. Aqui, “like the chaff” apresenta a palha. Compare o peso das duas imagens.", "כְּ", "ke", "como", "/laɪk/"),
  grammar("a", "O artigo acompanha “chaff”, que aqui designa a palha em conjunto.", "/ðə/"),
  word("palha", "“Chaff” é a casca leve que se separa do grão. Em inglês, diga “chaff” sem s, mesmo quando o vento leva muitas casquinhas.", "מֹץ", "mots", "palha, casca do grão", "/tʃæf/"),
  word("que", "“Which” retoma a palha. Em “which the wind…”, quem age é o vento e o que ele leva é a palha.", "אֲשֶׁר", "asher", "que, a qual", "/wɪtʃ/"),
  grammar("o", "“The wind” é o sujeito da parte que começa com “which”. Diga o artigo de leve e destaque “wind”.", "/ðə/"),
  word("vento", "Aqui “wind” é o ar em movimento. Use a vogal curta de “sit”. Em “wind a clock”, dar corda num relógio, a mesma grafia tem o som de “find”.", "רוּחַ", "ruach", "vento, sopro", "/wɪnd/"),
];
const drives = word("leva", "O verbo “drive” pode significar conduzir ou empurrar. Junte “drives” a “away” para imaginar o vento levando a palha para longe.", "נָדַף", "nadaf", "dispersar, levar pelo vento", "/draɪvz/");
const away = grammar("para longe", "Em “drive away”, esta palavra indica a direção do movimento. Acentue a segunda sílaba de “a-WAY”.", "/əˈweɪ/");

// Salmo 1:5
const therefore = word("por isso", "“Therefore” liga uma causa à sua consequência. Pense na palha levada pelo vento e procure o resultado descrito a seguir.", "עַל־כֵּן", "al ken", "por isso, portanto", "/ˈðɛrfɔr/");
const judgment = [
  { ...shall, meaning: "vão", note: "Em “shall not stand”, o auxiliar indica futuro. O grupo inteiro equivale a “não ficarão de pé”." },
  { ...negative, note: "Coloque “not” entre o auxiliar “shall” e o verbo “stand”. A palavra “nor” estenderá a negação aos pecadores." },
  word("ficar de pé", "Aqui “stand” traz a ideia de se sustentar diante do juízo. O inglês repete o verbo do versículo 1, mas o hebraico usa outra palavra.", "קוּם", "qum", "levantar-se, manter-se de pé", "/stænd/"),
  grammar("em", "“In” situa a ação no momento do juízo. Com “the”, forma o que em português dizemos em uma palavra, “no”.", "/ɪn/"),
  grammar("o", "“The” acompanha “judgment”. Ouça a sílaba fraca do artigo antes da sílaba forte de “JUDG-ment”.", "/ðə/"),
  word("juízo", "“Judgment” está ligado a “judge”, julgar. A expressão “in the judgment” fala do momento em que se julgam as ações.", "מִשְׁפָּט", "mishpat", "juízo, julgamento", "/ˈdʒʌdʒmənt/"),
  grammar("nem", "Depois de “shall not stand”, basta “nor” para incluir outro grupo na negação. O leitor entende que o mesmo verbo vale para ambos.", "/nɔr/"),
  { ...sinnerGroup, note: "“Sinners” é o segundo grupo mencionado. Para entender a frase, recupere o que ficou implícito depois dele, “shall not stand”." },
  grammar("em", "O segundo “in” apresenta uma reunião de pessoas. Compare “in the judgment”, no juízo, e “in the congregation”, na assembleia.", "/ɪn/"),
  grammar("a", "O artigo aponta para a assembleia que o final do verso identifica. Em português, “em” e “a” se juntam em “na”.", "/ðə/"),
  word("assembleia", "Uma “congregation” é um grupo reunido. Marque a terceira sílaba em “con-gre-GA-tion”.", "עֲדַת", "adat", "assembleia de", "/ˌkɑŋɡrəˈɡeɪʃən/"),
  grammar("de", "Quem forma essa assembleia? A expressão que começa com “of” responde à pergunta.", "/əv/"),
  grammar("os", "Com “righteous”, o artigo permite falar de um grupo de pessoas sem acrescentar “people”.", "/ðə/"),
];
const righteous = word("justos", "“The righteous” reúne aqueles que agem com justiça. Em “righteous”, as letras gh são mudas e o t soa como tch.", "צַדִּיקִים", "tsadikim", "os que agem com justiça", "/ˈraɪtʃəs/");

// Salmo 1:6
const reason = [
  word("pois", "No início da frase, “for” apresenta uma razão. Aqui você pode trocá-lo por “because”, porque.", "כִּי", "ki", "pois, porque", "/fɔr/"),
  grammar("o", "O artigo acompanha “LORD”. O sujeito “the LORD” está no singular.", "/ðə/"),
  { ...lord, note: "O sujeito desta frase é o Senhor. No versículo 2, o salmo já mencionou a lei dele. Repare nas quatro letras maiúsculas de “LORD”." },
];
const knows = word("conhece", "O Senhor conhece o caminho dos justos. Em “knows”, o k é mudo e o s final soa como z. “Knows” e “nose” têm a mesma pronúncia.", "יֹדֵעַ", "yodea", "conhece, sabe", "/noʊz/");
const way = { ...path, ipa: "/weɪ/", note: "“Way” descreve como alguém vive. Este primeiro caminho é o dos justos. Diga “the way of the righteous” em uma só sequência." };
const twoWays = [
  grammar("o", "Este primeiro “the way” introduz o que o Senhor conhece. No fim do verso, o mesmo grupo de palavras tem outra função.", "/ðə/"),
  way,
  grammar("de", "“Of” liga o caminho a quem o percorre. Junte “of” e “the” para dizer “dos”.", "/əv/"),
  grammar("os", "O artigo transforma “righteous” em uma expressão que nomeia pessoas. Compare “the righteous” com “righteous people”.", "/ðə/"),
  { ...righteous, note: "No verso anterior, os justos aparecem reunidos na assembleia. Agora, o foco recai sobre o caminho que eles percorrem." },
  word("mas", "Aqui “but” separa os dois caminhos. Qual será o destino do segundo?", "וְ", "ve", "e, mas", "/bʌt/"),
  grammar("o", "O segundo “the way” é o sujeito de “shall perish”. Observe como a repetição muda o foco da frase.", "/ðə/"),
  { ...way, note: "Este é o segundo caminho. Agora, as palavras que vêm depois de “of” mudam e identificam quem o segue." },
  grammar("de", "A preposição se repete com o mesmo sentido. Compare os dois grupos que vêm depois de “of the” neste versículo.", "/əv/"),
];
const end = [
  { ...shall, note: "Depois de “shall”, o verbo fica na forma básica. Leia “shall perish” como “perecerá”." },
  word("perecer", "“Perish” significa chegar ao fim. O sujeito é o caminho dos ímpios. Compare o som de sh no fim de “perish” e no começo de “shall”.", "אָבַד", "avad", "perecer, desaparecer", "/ˈpɛrɪʃ/"),
];

export const psalms1: ChapterInsights = {
  web: [
    [
      ...opening,
      who,
      { ...negative, ipa: "/ˈdʌzənt/", note: "“Doesn’t” junta “does” e “not”. Depois dessa forma negativa, use “walk” sem s." },
      walk,
      ...counsel,
      grammar("os", "Junto com “wicked”, o artigo forma o grupo “os ímpios”.", "/ðə/"),
      wicked,
      norStand,
      stand,
      grammar("em", "Para dizer “no caminho”, a WEB usa “on the path”. A KJV emprega “in the way”.", "/ɑn/"),
      thePath,
      path,
      ...sinners,
      norSit,
      sit,
      ...seat,
      grammar("dos", "“Of scoffers” mostra de quem é o assento. Aqui o inglês dispensa o artigo antes de “scoffers”.", "/əv/"),
      scoffers,
    ],
    [
      ...delight,
      grammar("o", "O artigo faz parte de “the LORD”. Compare “the LORD’s law” com “the law of the LORD”.", "/ðə/"),
      { ...lord, meaning: "do SENHOR", ipa: "/lɔrdz/", note: "O final ’s mostra de quem é a lei e soa como z. Em “the LORD’s law”, o nome vem antes de “law”." },
      law,
      grammar("em", "Normalmente “on” vem depois de “meditate”. A WEB põe “On his law” no início para destacar o assunto da meditação.", "/ɑn/"),
      ...hisLaw,
      heMeditates,
      meditates,
      ...dayAndNight,
    ],
    [
      he,
      { ...shall, ipa: "/wɪl/", note: "Leia “will be” como “será”. Depois de “will” sempre se usa a forma básica “be”." },
      ...tree,
      streams,
      ...water,
      produces,
      grammar("seu", "“Its” retoma “tree” e indica que o fruto é da árvore. Escreva o possessivo sem apóstrofo.", "/ɪts/"),
      ...fruit,
      grammar("sua", "O segundo “its” liga a época à árvore. Em português, o possessivo muda de “seu fruto” para “sua época”.", "/ɪts/"),
      season,
      grammar("cuja", "“Whose leaf” significa “cuja folha”. A folha pertence à árvore, e “whose” faz a ligação entre as duas.", "/huːz/"),
      ...leaf,
      grammar("auxiliar de negação", "Em “does not wither”, o auxiliar “does” acompanha “leaf”, no singular. O verbo “wither” fica sem s.", "/dʌz/"),
      ...wither,
      whatever,
      heDoes,
      does,
      ...prosper,
    ],
    [theWicked, { ...wicked, note: "O verso retoma “the wicked” do versículo 1. Estas são as pessoas que o salmo compara à palha." }, ...comparison, drives, away],
    [therefore, { ...theWicked, note: "O artigo volta a apontar para o grupo comparado à palha." }, wicked, ...judgment, righteous],
    [
      ...reason,
      knows,
      ...twoWays,
      { ...theWicked, note: "Este artigo com “wicked” identifica o segundo grupo. Compare com “the righteous” no início do verso." },
      { ...wicked, note: "Desta vez, “the wicked” completa “the way of”. É o caminho dos ímpios que perecerá." },
      ...end,
    ],
  ],
  kjv: [
    [
      ...opening,
      { ...who, ipa: "/ðæt/", note: "“That” retoma “the man”. Para introduzir essa descrição de uma pessoa, a WEB prefere “who”." },
      { ...walk, meaning: "anda", ipa: "/ˈwɔkɪθ/", note: "“Walketh” corresponde a “walks”. Ao ouvir “walketh not”, pense na forma atual “does not walk”." },
      negative,
      ...counsel,
      grammar("os", "Antes da vogal de “ungodly”, pronuncie “the” com som de i.", "/ði/"),
      { ...wicked, ipa: "/ʌnˈɡɑdli/", note: "“Godly” descreve alguém dedicado a Deus. O prefixo “un-” inverte o sentido. Marque a sílaba do meio em “un-GOD-ly”." },
      norStand,
      { ...stand, meaning: "fica de pé", ipa: "/ˈstændɪθ/", note: "“Standeth” é a forma antiga de “stands”. Repita o final de “walketh” ao dizer “standeth”." },
      grammar("em", "A expressão “in the way of sinners” apresenta a conduta dos pecadores como um caminho.", "/ɪn/"),
      thePath,
      { ...path, ipa: "/weɪ/", note: "“Way” pode indicar o trajeto de uma viagem ou uma maneira de viver. Aqui, “of sinners” aponta para a segunda ideia." },
      ...sinners,
      norSit,
      { ...sit, meaning: "senta-se", ipa: "/ˈsɪtɪθ/", note: "“Sitteth” equivale a “sits”. Ouça o mesmo final em “walketh”, “standeth” e “sitteth”." },
      ...seat,
      grammar("de", "Junte “of” a “the” para dizer “dos”. A expressão indica de quem é o assento.", "/əv/"),
      grammar("os", "O artigo “the” transforma a descrição “scornful” em um nome para esse grupo de pessoas.", "/ðə/"),
      { ...scoffers, ipa: "/ˈskɔrnfəl/", note: "“Scorn” é desprezo. “The scornful” são aqueles que mostram desprezo pelos outros. A WEB os chama de “scoffers”." },
    ],
    [
      ...delight,
      grammar("a", "Em “the law of the LORD”, o primeiro artigo acompanha “law”.", "/ðə/"),
      law,
      grammar("de", "“Of” liga a lei ao Senhor. Na WEB, a mesma relação aparece no final ’s de “LORD’s”.", "/əv/"),
      grammar("o", "Este segundo artigo acompanha “LORD”. Junte “of the” para dizer “do”.", "/ðə/"),
      lord,
      grammar("e", "A conjunção liga o prazer na lei ao hábito de meditar nela.", "/ænd/"),
      grammar("em", "A KJV usa “in his law” para apresentar o tema da meditação. No inglês de hoje, é comum dizer “meditate on his law”.", "/ɪn/"),
      ...hisLaw,
      grammar("auxiliar do presente", "“Doth” é a forma antiga de “does”. Mesmo com “doth” antes de “he”, o salmista faz uma afirmação.", "/dʌθ/"),
      heMeditates,
      { ...meditates, meaning: "meditar", ipa: "/ˈmɛdəteɪt/", note: "O auxiliar “doth” já indica a terceira pessoa. Leia “doth he meditate” como “he meditates”, ele medita." },
      ...dayAndNight,
    ],
    [
      grammar("e", "“And” liga o hábito de meditar à comparação com a árvore.", "/ænd/"),
      he,
      shall,
      ...tree,
      { ...streams, meaning: "rios", ipa: "/ˈrɪvɚz/", note: "A KJV usa “rivers” para os cursos de água que passam junto à árvore. A WEB usa “streams”, riachos." },
      ...water,
      { ...produces, ipa: "/ˈbrɪŋɪθ/", note: "“Bringeth” é a forma antiga de “brings”. Em “bringeth forth”, os dois termos juntos significam “produz”." },
      grammar("para fora", "“Forth” indica movimento para fora. Aprenda a expressão inteira “bring forth fruit”, dar fruto.", "/fɔrθ/"),
      grammar("seu", "Neste trecho da KJV, “his” indica que o fruto é da árvore. No inglês atual, é comum usar “its” para a árvore.", "/hɪz/"),
      ...fruit,
      grammar("sua", "Em “in his season”, o possessivo liga a estação à árvore. A WEB usa “in its season”.", "/hɪz/"),
      season,
      grammar("sua", "Em “his leaf”, é a árvore que tem a folha. É a terceira vez que “his” se refere à árvore neste versículo.", "/hɪz/"),
      ...leaf,
      { ...shall, note: "Junto com “not”, o auxiliar nega uma ação no futuro. Leia “shall not wither” como “não murchará”." },
      ...wither,
      grammar("e", "A conjunção fecha a descrição da árvore e retoma o homem do início do salmo.", "/ænd/"),
      { ...whatever, ipa: "/ˌwʌtsoʊˈɛvɚ/", note: "“Whatsoever” dá ênfase à ideia de totalidade. A WEB usa a forma mais curta “whatever”." },
      heDoes,
      { ...does, ipa: "/ˈduːɪθ/", note: "“Doeth” é uma forma antiga de “does”. Ao contrário do auxiliar “doth” no versículo anterior, aqui o próprio verbo significa fazer." },
      ...prosper,
    ],
    [
      theUngodly,
      ungodly,
      ...comparison,
      { ...drives, ipa: "/ˈdraɪvɪθ/", note: "“Driveth” corresponde ao atual “drives”. Ouça a sílaba extra no fim da forma antiga. O vento leva a palha para longe." },
      away,
    ],
    [
      therefore,
      { ...theUngodly, note: "O artigo retoma o grupo da comparação com a palha. Junte o som de i de “the” ao começo de “ungodly”." },
      { ...ungodly, note: "Os ímpios são o sujeito de “shall not stand”. O prefixo “un-” em “ungodly” inverte o sentido de “godly”, piedoso." },
      ...judgment,
      righteous,
    ],
    [
      ...reason,
      { ...knows, ipa: "/ˈnoʊɪθ/", note: "Em inglês atual, “knoweth” se diz “knows”. O k é mudo nas duas formas. Na KJV, ouça a sílaba extra no final." },
      ...twoWays,
      { ...theUngodly, note: "Em “of the ungodly”, junte o artigo à preposição para formar “dos” em português." },
      { ...ungodly, note: "“The ungodly” retoma o grupo que apareceu no conselho do versículo 1. Aqui o poeta fala do caminho desse grupo." },
      ...end,
    ],
  ],
};
