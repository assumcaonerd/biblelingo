import { grammar, word, type ChapterInsights } from "./word";

// Repeated words share a gloss only when their function in the verse agrees.
const the = grammar("o, a, os, as", "O artigo definido inglês tem a mesma forma no singular e no plural.", "/ðə/");
const first = grammar("eu", "O pronome inglês “I” se escreve sempre com letra maiúscula.", "/aɪ/");
const my = grammar("meu, minha", "Em inglês, “my” também vale para o plural. Em hebraico, a posse pode vir como um sufixo.", "/maɪ/");
const he = grammar("ele", "O pronome retoma o pastor. Em hebraico, a forma do verbo já indica a pessoa.", "/hiː/");
const me = grammar("me", "Aqui “me” recebe a ação do verbo. Em hebraico essa ideia vem num sufixo.", "/miː/");
const and = word("e", "A conjunção liga duas ideias ou imagens.", "וְ", "ve", "e", "/ænd/");
const of = grammar("de", "Liga dois nomes. Em hebraico, a própria forma dos nomes pode indicar essa relação.", "/əv/");
const inPlace = word("em", "A preposição situa a cena em um lugar.", "בְּ", "be", "em, dentro de", "/ɪn/");
const shall = grammar("marca de futuro", "Aqui “shall” expressa confiança no que virá. O inglês atual costuma usar “will”.", "/ʃæl/");
const will = grammar("marca de futuro", "Antes do verbo, “will” indica uma ação futura. Em “I’ll”, ele se junta a “I”.", "/wɪl/");

// 23:1
const yahweh = word("Senhor", "A WEB escreve o nome divino como “Yahweh”. A KJV usa “LORD” em maiúsculas.", "יהוה", "YHWH", "nome próprio do Deus de Israel", "/ˈjɑːweɪ/");
const lord = word("Senhor", "A KJV usa “LORD” em maiúsculas onde a WEB traz “Yahweh”.", "יהוה", "YHWH", "nome divino de quatro letras", "/lɔrd/");
const is = grammar("é", "O inglês precisa de “is” para ligar o sujeito à imagem do pastor. No hebraico, o verbo fica implícito.", "/ɪz/");
const myShepherd = word("meu", "O “meu” de “my shepherd” aparece no final da palavra hebraica.", "רֹעִי", "ro‘i", "meu pastor", "/maɪ/");
const shepherd = word("pastor", "Quem conduz e protege o rebanho. Aqui, o salmista usa essa imagem para falar do cuidado de Deus.", "רֹעֶה", "ro‘eh", "aquele que apascenta o rebanho", "/ˈʃɛpɚd/");
const lack = word("sentir falta de", "Em “I shall lack nothing”, o sentido é “nada me faltará”. O verbo dispensa a preposição “of”.", "חָסֵר", "chaser", "carecer, ter falta de algo", "/læk/");
const nothing = word("nada", "A negação está em “nothing”. A frase hebraica usa uma partícula negativa com o verbo.", "לֹא אֶחְסָר", "lo echsar", "não terei falta", "/ˈnʌθɪŋ/");
const not = word("não", "Vem depois do auxiliar “shall” e antes do verbo principal.", "לֹא", "lo", "não", "/nɑt/");
const want = word("passar necessidade", "No inglês da KJV, “want” pode significar “carecer”. A WEB usa “lack” para expressar o mesmo sentido.", "חָסֵר", "chaser", "ter falta de algo", "/wɑnt/");

// 23:2
const makes = word("faz", "Na fala atual, “make” seguido de pessoa e verbo dispensa “to”, como em “makes me lie down”.", "יַרְבִּיצֵנִי", "yarbitseni", "faz-me deitar", "/meɪks/");
const maketh = word("faz", "O final “-eth” marca a terceira pessoa no inglês da KJV. Hoje se diz “makes”.", "יַרְבִּיצֵנִי", "yarbitseni", "faz-me deitar", "/ˈmeɪkɪθ/");
const toLie = grammar("marca de infinitivo", "A KJV traz “maketh me to lie down”. Hoje se diz “makes me lie down”, sem “to”.", "/tə/");
const lie = word("deitar-se", "“Lie down” descreve o gesto de se deitar para descansar.", "רָבַץ", "ravats", "deitar-se, repousar", "/laɪ/");
const down = word("para baixo", "Com “lie”, forma a expressão “deitar-se”. A ideia toda vem em um verbo hebraico.", "רָבַץ", "ravats", "deitar-se", "/daʊn/");
const green = word("verdejantes", "“Green” vem antes de “pastures”. A imagem hebraica é de vegetação fresca.", "דֶּשֶׁא", "deshe", "relva nova", "/ɡriːn/");
const pastures = word("pastos", "Lugares onde o rebanho encontra alimento e repouso. O singular é “pasture”.", "נָוֶה", "naveh", "pastagem, lugar de repouso", "/ˈpæstʃɚz/");
const leads = word("conduz", "Em “leads me”, o pastor acompanha o rebanho até a água. O verbo soa como “needs” no final.", "נָהַל", "nahal", "conduzir, guiar até um lugar de descanso", "/liːdz/");
const leadeth = word("conduz", "“Leadeth” é a forma clássica de “leads”. Aqui o pastor conduz o rebanho até a água.", "נָהַל", "nahal", "conduzir", "/ˈliːdɪθ/");
const beside = word("junto a", "Indica proximidade física. Na imagem do salmo, o pastor leva o rebanho até a margem.", "עַל", "al", "junto a, sobre", "/bɪˈsaɪd/");
const still = word("tranquilas", "Aqui “still” descreve a calma das águas. Em outros contextos pode significar “ainda”.", "מְנֻחוֹת", "menuchot", "descansos, lugares de repouso", "/stɪl/");
const waters = word("águas", "“Water” costuma ser incontável. O plural poético sugere as águas da paisagem.", "מַיִם", "mayim", "água, águas", "/ˈwɔtɚz/");

// 23:3
const restores = word("restaura", "“Restore” traz a ideia de devolver a alguém o vigor que perdeu.", "שׁוּב", "shuv", "voltar, trazer de volta", "/rɪˈstɔrz/");
const restoreth = word("restaura", "A terminação clássica “-eth” dá lugar ao “-s” em “restores”.", "שׁוּב", "shuv", "voltar, trazer de volta", "/rɪˈstɔrɪθ/");
const soul = word("alma", "“My soul” pode abranger a pessoa por inteiro, com sua vida e suas forças.", "נֶפֶשׁ", "nefesh", "vida, ser, alma", "/soʊl/");
const guides = word("guia", "Em “guides me”, o pastor mostra por onde caminhar. O “u” de “guides” é mudo.", "נָחָה", "nachah", "guiar, conduzir", "/ɡaɪdz/");
const leadethPaths = word("guia", "A KJV repete “leadeth” nos versos 2 e 3. A WEB usa “guides” aqui, onde o verbo hebraico muda.", "נָחָה", "nachah", "guiar, conduzir", "/ˈliːdɪθ/");
const paths = word("caminhos", "O plural de “path” evoca trilhas. O salmo usa a caminhada para falar de conduta.", "מַעְגָּל", "ma‘gal", "trilha, caminho", "/pæðz/");
const righteousness = word("justiça", "O sufixo “-ness” transforma “righteous” em um substantivo. A expressão sugere caminhos retos.", "צֶדֶק", "tsedek", "justiça, retidão", "/ˈraɪtʃəsnəs/");
const forSake = word("por amor a", "“For” inicia a expressão “for his name’s sake”, que explica o motivo da ação.", "לְמַעַן", "lema‘an", "por causa de, em favor de", "/fɔr/");
const his = word("seu, dele", "“His” se refere ao pastor. No hebraico, a ideia de posse vem ligada ao nome.", "שְׁמוֹ", "shemo", "seu nome", "/hɪz/");
const name = word("nome", "O final “’s” liga “name” a “sake”. O nome representa também a reputação de quem o carrega.", "שֵׁם", "shem", "nome, reputação", "/neɪmz/");
const sake = word("por amor a", "Leia a expressão inteira “for his name’s sake”. Em português, “por amor ao seu nome”.", "לְמַעַן", "lema‘an", "por causa de", "/seɪk/");

// 23:4
const even = word("mesmo", "Junto de “though”, reforça o contraste entre o perigo e a confiança.", "גַּם", "gam", "também, até mesmo", "/ˈiːvən/");
const though = word("ainda que", "“Though” introduz uma circunstância que poderia abalar a confiança do salmista. O “gh” final é mudo.", "גַּם כִּי", "gam ki", "mesmo que", "/ðoʊ/");
const yea = word("sim", "A KJV abre o verso com esta afirmação enfática. A WEB usa “even though”.", "גַּם", "gam", "também, até mesmo", "/jeɪ/");
const walk = word("caminhar", "Em “walk through”, o movimento atravessa uma paisagem. O “l” de “walk” é mudo.", "הָלַךְ", "halakh", "ir, caminhar", "/wɔk/");
const through = word("através de", "Junto de “walk”, indica que a pessoa atravessa o vale a pé.", "בְּ", "be", "em, por", "/θruː/");
const valley = word("vale", "Um trecho baixo entre elevações. A imagem dá forma à passagem por uma situação de perigo.", "גַּיְא", "gai", "vale, ravina", "/ˈvæli/");
const shadow = word("sombra", "A expressão “shadow of death” traduz uma só palavra hebraica, também entendida como “escuridão profunda”.", "צַלְמָוֶת", "tsalmavet", "trevas profundas, sombra da morte", "/ˈʃædoʊ/");
const death = word("morte", "Em “shadow of death”, a tradução inglesa desdobra uma única palavra do texto hebraico.", "צַלְמָוֶת", "tsalmavet", "trevas profundas, sombra da morte", "/dɛθ/");
const fear = word("temer", "Em “I will fear no evil”, “fear” é verbo. Também pode ser o substantivo “medo”.", "יָרֵא", "yare", "temer, sentir medo", "/fɪr/");
const noEvil = word("nenhum", "Antes do substantivo “evil”, “no” expressa a negação que o hebraico liga ao verbo.", "לֹא", "lo", "não", "/noʊ/");
const evil = word("mal", "Aqui “evil” é substantivo. “No evil” corresponde a “mal algum”.", "רָע", "ra‘", "mal, dano, adversidade", "/ˈiːvəl/");
const because = word("pois", "Aqui “for” introduz o motivo da confiança e equivale a “because”.", "כִּי", "ki", "pois, porque", "/fɔr/");
const you = word("tu", "O salmista passa de “he” a “you”. Agora ele fala diretamente com o pastor.", "אַתָּה", "atah", "tu", "/juː/");
const thou = word("tu", "“Thou” era o pronome de segunda pessoa do singular. Hoje se usa “you”.", "אַתָּה", "atah", "tu", "/ðaʊ/");
const are = grammar("estás", "Com “you”, usa-se “are”. No hebraico, o verbo fica implícito.", "/ɑr/");
const art = grammar("estás", "“Thou art” corresponde ao atual “you are”. O verbo fica implícito no hebraico.", "/ɑrt/");
const withMe = word("com", "“With me” indica companhia. Em hebraico, a expressão cabe em uma palavra.", "עִמָּדִי", "immadi", "comigo", "/wɪð/");
const meCompanion = word("comigo", "Depois de uma preposição como “with”, usa-se “me” para falar de si.", "עִמָּדִי", "immadi", "comigo", "/miː/");
const your = grammar("teu, tua", "“Your” indica que a vara e o cajado pertencem ao pastor. No hebraico, a posse vem num sufixo.", "/jʊr/");
const thy = grammar("teu, tua", "“Thy” é a forma possessiva de “thou”. A WEB usa “your” para o mesmo sentido.", "/ðaɪ/");
const rod = word("vara", "A vara nas mãos do pastor evoca proteção. “Rod” também pode indicar uma haste.", "שֵׁבֶט", "shevet", "vara, bastão", "/rɑd/");
const staff = word("cajado", "Aqui “staff” designa um bastão de apoio usado pelo pastor.", "מִשְׁעֶנֶת", "mish‘enet", "apoio, cajado", "/stæf/");
const they = word("eles", "O pronome retoma a vara e o cajado, reforçando o papel dos dois.", "הֵמָּה", "hemah", "eles", "/ðeɪ/");
const comfort = word("consolam", "O sujeito é plural, “they”. Por isso o verbo “comfort” aparece sem “-s”.", "נָחַם", "nacham", "consolar, aliviar a aflição", "/ˈkʌmfɚt/");

// 23:5
const addressed = grammar("tu", "O salmista continua a se dirigir ao Senhor. A forma hebraica do verbo já indica a segunda pessoa.", "/juː/");
const addressedKjv = grammar("tu", "O pronome clássico “thou” vira “you” no inglês atual. O verbo hebraico já marca a pessoa.", "/ðaʊ/");
const prepare = word("preparas", "“Prepare a table” evoca o cuidado de um anfitrião ao pôr a mesa.", "עָרַךְ", "arakh", "dispor, preparar, pôr em ordem", "/prɪˈpɛr/");
const preparest = word("preparas", "O final “-st” acompanha “thou”. Hoje se diz “you prepare”.", "עָרַךְ", "arakh", "dispor, preparar, pôr em ordem", "/prɪˈpɛrɪst/");
const article = grammar("uma", "O artigo indefinido apresenta a mesa pela primeira vez. Não há artigo indefinido correspondente em hebraico.", "/ə/");
const table = word("mesa", "A imagem muda do campo para uma refeição em que o salmista é recebido como hóspede.", "שֻׁלְחָן", "shulchan", "mesa", "/ˈteɪbəl/");
const before = word("diante de", "Aqui “before” indica posição. A mesa é posta diante do salmista.", "לְפָנַי", "lefanai", "diante de mim", "/bɪˈfɔr/");
const meGuest = word("mim", "Em “before me”, “me” vem depois da preposição e corresponde a “mim”.", "לְפָנַי", "lefanai", "diante de mim", "/miː/");
const inPresence = word("na", "A expressão inteira “in the presence of” significa “na presença de” ou “à vista de”.", "נֶגֶד", "neged", "diante de", "/ɪn/");
const presence = word("presença", "“In the presence of” sugere que os inimigos podem ver a mesa preparada.", "נֶגֶד", "neged", "diante de, à vista de", "/ˈprɛzəns/");
const mine = grammar("meus", "Na KJV, “mine” pode vir antes de uma palavra iniciada por vogal. Hoje se diz “my enemies”.", "/maɪn/");
const enemies = word("inimigos", "No plural de “enemy”, troca-se o “y” depois de consoante por “ies”.", "צֹרְרָי", "tsorerai", "meus adversários", "/ˈɛnəmiz/");
const anoint = word("unges", "“Anoint” descreve passar óleo na cabeça, aqui um gesto de acolhimento e honra.", "דִּשַּׁנְתָּ", "dishanta", "enriqueceste, ungiste com abundância", "/əˈnɔɪnt/");
const anointest = word("unges", "“Thou anointest” equivale a “you anoint”. O gesto de passar óleo comunica honra.", "דִּשַּׁנְתָּ", "dishanta", "enriqueceste, ungiste com abundância", "/əˈnɔɪntɪst/");
const head = word("cabeça", "Em “my head”, o inglês usa o possessivo para identificar a parte do corpo.", "רֹאשׁ", "rosh", "cabeça", "/hɛd/");
const withOil = word("com", "Aqui “with” indica o que se usa na ação. O óleo é aplicado à cabeça.", "בְּ", "be", "com, por meio de", "/wɪð/");
const oil = word("óleo", "O óleo perfumado podia fazer parte da hospitalidade no mundo antigo.", "שֶׁמֶן", "shemen", "óleo, azeite", "/ɔɪl/");
const cup = word("cálice", "“Cup” pode indicar o recipiente e, por extensão, a porção oferecida ao hóspede.", "כּוֹס", "kos", "taça, cálice", "/kʌp/");
const runs = word("transborda", "Com “over”, o verbo “run” descreve um líquido que passa da borda do recipiente.", "רְוָיָה", "revayah", "fartura, abundância", "/rʌnz/");
const runneth = word("transborda", "“Runneth over” é a forma clássica de “runs over”. A imagem sugere fartura.", "רְוָיָה", "revayah", "fartura, abundância", "/ˈrʌnɪθ/");
const over = word("além da borda", "Junto ao verbo “run”, forma a expressão que descreve o cálice transbordando.", "רְוָיָה", "revayah", "fartura, abundância", "/ˈoʊvɚ/");

// 23:6
const surely = word("certamente", "No início do verso, “surely” dá à afirmação um tom de certeza.", "אַךְ", "akh", "de fato, certamente", "/ˈʃʊrli/");
const goodness = word("bondade", "O sufixo “-ness” transforma o adjetivo “good” no substantivo “goodness”.", "טוֹב", "tov", "bem, bondade", "/ˈɡʊdnəs/");
const loving = word("amorosa", "Em “loving kindness”, duas palavras inglesas expressam uma só ideia hebraica de amor fiel.", "חֶסֶד", "chesed", "amor leal, bondade", "/ˈlʌvɪŋ/");
const kindness = word("bondade", "Leia “loving kindness” em conjunto. A expressão transmite um amor que se mostra em gestos de cuidado.", "חֶסֶד", "chesed", "amor leal, bondade", "/ˈkaɪndnəs/");
const mercy = word("misericórdia", "Onde a KJV traz “mercy”, a WEB usa “loving kindness”. As duas escolhas iluminam aspectos de “chesed”.", "חֶסֶד", "chesed", "amor leal, bondade", "/ˈmɝsi/");
const follow = word("acompanhar", "A bondade e o amor são descritos como quem vai atrás de alguém. O verbo hebraico pode até indicar perseguição.", "רָדַף", "radaf", "ir atrás, perseguir", "/ˈfɑloʊ/");
const all = word("todos", "Em “all the days”, “all” vem antes do artigo “the”.", "כָּל", "kol", "todo, o conjunto de", "/ɔl/");
const days = word("dias", "Em “days”, o “s” do plural soa como “z” depois da vogal.", "יוֹם", "yom", "dia", "/deɪz/");
const life = word("vida", "A expressão “all the days of my life” abrange toda a vida do salmista.", "חַיִּים", "chayim", "vida", "/laɪf/");
const dwell = word("habitar", "“Dwell” tem tom literário. No dia a dia, “live” costuma expressar a ideia de morar. A forma hebraica também admite a leitura “voltarei”.", "וְשַׁבְתִּי", "veshavti", "e voltarei, tradicionalmente lido como “e habitarei”", "/dwɛl/");
const possessive = word("do Senhor", "O “’s” indica posse. “Yahweh’s house” corresponde a “the house of the LORD” na KJV.", "יהוה", "YHWH", "nome divino de quatro letras", "/ˈjɑːweɪz/");
const house = word("casa", "Na expressão “casa do Senhor”, o lugar de habitação também evoca o santuário.", "בַּיִת", "bayit", "casa, habitação", "/haʊs/");
const forever = word("para sempre", "A WEB escreve “forever” em uma palavra. A KJV separa “for ever”.", "לְאֹרֶךְ יָמִים", "le’orekh yamim", "por longos dias", "/fɚˈɛvɚ/");
const forEver = word("para", "“For ever” expressa duração. Na WEB, a mesma expressão forma uma palavra, “forever”.", "לְאֹרֶךְ יָמִים", "le’orekh yamim", "por longos dias", "/fɔr/");
const ever = word("sempre", "A KJV separa “for ever” em duas palavras. A WEB usa a grafia “forever”.", "לְאֹרֶךְ יָמִים", "le’orekh yamim", "por longos dias", "/ˈɛvɚ/");

const valleyLine = [first, walk, through, the, valley, of, the, shadow, of, death, first, will, fear, noEvil, evil, because];
const tableLine = [article, table, before, meGuest, inPresence, the, presence, of];
const closingLine = [shall, follow, me, all, the, days, of, my, life, and, first, will, dwell, inPlace];

export const psalms: ChapterInsights = {
  web: [
    [yahweh, is, myShepherd, shepherd, first, shall, lack, nothing],
    [he, makes, me, lie, down, inPlace, green, pastures, he, leads, me, beside, still, waters],
    [he, restores, my, soul, he, guides, me, inPlace, the, paths, of, righteousness, forSake, his, name, sake],
    [even, though, ...valleyLine, you, are, withMe, meCompanion, your, rod, and, your, staff, they, comfort, me],
    [addressed, prepare, ...tableLine, my, enemies, addressed, anoint, my, head, withOil, oil, my, cup, runs, over],
    [surely, goodness, and, loving, kindness, ...closingLine, possessive, house, forever],
  ],
  kjv: [
    [the, lord, is, myShepherd, shepherd, first, shall, not, want],
    [he, maketh, me, toLie, lie, down, inPlace, green, pastures, he, leadeth, me, beside, the, still, waters],
    [he, restoreth, my, soul, he, leadethPaths, me, inPlace, the, paths, of, righteousness, forSake, his, name, sake],
    [yea, though, ...valleyLine, thou, art, withMe, meCompanion, thy, rod, and, thy, staff, they, comfort, me],
    [addressedKjv, preparest, ...tableLine, mine, enemies, addressedKjv, anointest, my, head, withOil, oil, my, cup, runneth, over],
    [surely, goodness, and, mercy, ...closingLine, the, house, of, the, lord, forEver, ever],
  ],
};
