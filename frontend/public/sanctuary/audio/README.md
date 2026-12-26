# Narração do Santuário

Protótipo com voz sintética em inglês americano, sem gravações comerciais ou chamadas a serviços de voz durante a leitura. As marcas de tempo são estimativas do sintetizador. Antes de uma edição comercial, revise a dicção, a prosódia e a sincronia com um leitor humano, em especial nos nomes próprios e nas formas antigas da KJV.

## Fontes e preparação

- Os textos WEB vêm de `data/psalms_sample.json` e `data/genesis_sample.json`. As leituras KJV usam as listas em `frontend/src/sanctuary/content/*-kjv.json`. O catálogo cobre Gênesis 1, Gênesis 2:1–7, os Salmos 1 e 23 e Salmo 91:1–8 nas duas edições.
- Modelo [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0 (Apache-2.0), arquivos [kokoro-v1.0.onnx e voices-v1.0.bin](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), kokoro-onnx 0.6.1, ONNX Runtime 1.32.0. O estilo mistura os vetores de am_michael (70%) e am_onyx (30%).
- Pronúncia com o léxico americano [Misaki](https://github.com/hexgrad/misaki) 0.9.4 e ajustes manuais de ênfase, flexão e palavras ausentes. O texto para síntese trata LORD como Lord e preserva uma unidade por palavra. Velocidade padrão de 0,80 nos versículos e 0,87 nas palavras isoladas. Na expansão, algumas palavras usam velocidades de 0,84 a 1,00. A tomada de “whose” usa apenas am_michael. Alguns períodos usam tomadas por frase a 0,79 para alongar as pausas.
- Para obter os tempos no modelo ONNX indicado, exponha `/encoder/Gather_output_0` como segunda saída `duration` via Identity (int64). Use `create_timed` com fonemas, sem corte ou pausas adicionais. Agrupe os intervalos dos fonemas por palavra, antecipe a transição visual interna em cerca de 90 ms e compense os cortes de silêncio e a junção de frases. Confira se cada intervalo contém sinal. A nova síntese exige novos tempos e picos.
- Áudio mono a 24 kHz, com fades breves, normalização de nível e MP3 a 80 kbit/s via FFmpeg/libmp3lame. Os picos vêm da amplitude absoluta máxima em janelas de mesma duração, normalizada ao máximo da faixa e elevada a 0,64 para exibição.

## Acrescentar versículos

Mantenha o gerador fora da API. No ambiente de áudio, use Python 3.12 com NumPy, kokoro-onnx, ONNX Runtime e FFmpeg. Prepare uma pasta com o modelo `timed.onnx` descrito acima, as vozes em `voices.bin` e o léxico americano de Misaki em `gold.json`. Conserve a pasta local `dict/` com as tomadas PCM originais para evitar recompressão do material antigo. Quando faltam matrizes, o gerador copia os quadros MP3 do banco publicado até o início de um quadro de 24 ms dentro da pausa final de 350 ms. O FFmpeg une esse trecho às novas pronúncias sem recomprimir as antigas. O gerador confere se as amostras de cada lado desse corte permanecem idênticas.

Após inserir as duas edições do novo trecho **no fim** das respectivas listas, execute os comandos abaixo na raiz do projeto. Para o Salmo 91, o gerador seleciona os registros WEB com `chapterNumber` igual a 91 e usa o arquivo KJV `frontend/src/sanctuary/content/psalms91-kjv.json`. Em ambas as edições, a lista do capítulo começa no versículo 1. Para Gênesis 2, use `--book genesis --chapter 2`.

```sh
python scripts/expand_audio.py --assets /caminho/dos/modelos --book psalms --chapter 91
python scripts/split_words.py
cd frontend
npm test -- src/sanctuary/content.test.ts
```

O gerador de narrações compara o tamanho de cada lista com o número de faixas existentes, acrescenta as narrações e inclui no fim do áudio de palavras somente as formas novas. Os tempos antigos permanecem iguais. Se faltar uma pronúncia, confira os fonemas e acrescente a entrada em `PHONES`. A síntese das novas palavras admite ajustes de ritmo em `CLIPS`. Alterações em textos já publicados requerem revisão específica dos áudios correspondentes.

O segundo comando decodifica o banco de palavras uma vez e produz um MP3 curto por pronúncia em `words/`. Ele cria apenas os arquivos ausentes e compara a duração e a forma de onda de todos os clipes com os intervalos originais. Se uma tomada mudar intencionalmente, mova o MP3 individual antigo para uma pasta de trabalho e repita o comando. Inclua os novos MP3 no mesmo commit do banco e do índice.

Para conferir a pasta de clipes sem criar arquivos, execute `python scripts/split_words.py --check` na raiz do projeto com NumPy e FFmpeg instalados. Essa verificação também identifica palavras ausentes e colisões entre nomes de arquivos.

## Contrato

Gênesis 1 e Salmo 23 mantêm os caminhos originais sem o número do capítulo e são os padrões quando se omite `--chapter`. Para os demais capítulos, use `{livro}-{capítulo}-{versão}.json` como índice de tempo e `{livro}-{capítulo}-{versão}-{versículo}.mp3` para cada leitura. Por exemplo, `genesis-2-web.json` reúne os tempos da WEB e `genesis-2-web-1.mp3` contém a leitura de Gênesis 2:1.

Cada índice contém uma entrada por versículo, na ordem do texto. O MP3 correspondente usa o número do versículo a partir de 1. `duration`, `starts` e `ends` estão em segundos no áudio local. Os vetores seguem as palavras separadas por espaço em branco. `peaks` contém 100 valores de 0 a 1.

`words.json` indexa tomadas individuais no arquivo `words.mp3`. Use a grafia em minúsculas, remova a pontuação externa e conserve o apóstrofo tipográfico interno. Cada entrada informa `start` e `end` em segundos e 48 valores em `peaks`. As tomadas têm 350 ms de silêncio entre si. Alguns sons isolados usam recortes da narração. Se trocar essas faixas, revise os intervalos em `EXCERPTS`.

O jogo e os cartões tocam `words/<nome>.mp3`. O nome é a chave de `words.json` em minúsculas sem apóstrofos, por exemplo `god’s` gera `words/gods.mp3`. Cada arquivo contém somente as amostras entre `start` e `end` da palavra, em mono a 24 kHz, codificadas a 128 kbit/s. A reprodução começa no zero e termina no próprio fim do arquivo, inclusive quando o navegador suspende a atualização da tela. Preserve `words.mp3` como matriz de geração e para clientes antigos.

Em Gênesis 1:14–16, a voz separa as orações da KJV com uma pausa depois de *night*. Na WEB, os intervalos em `PLURAL_ENDINGS` realçam o som final de *seasons* e *years*. A última palavra da leitura de Gênesis 1:16 usa a tomada isolada de *stars*, com uma transição breve após *the*. Se mudar o modelo, a velocidade ou o texto, confira os intervalos na nova forma de onda antes de aplicar o ganho. As palavras *signs* e *seasons* usam a leitura da KJV em Gênesis 1:14.

Gênesis 1:17–19 acrescenta *set* e *fourth* ao banco de palavras. Para destacar o /s/ inicial, o cartão de *set* usa um recorte da tomada “God, set” a partir de 0,840 s. O cartão de *fourth* realça o /θ/ final a partir de 0,750 s da tomada original. Em inglês americano, *fourth* (quarto) e *forth* (para fora, em *bring forth*) soam iguais. Confira o ordinal na expressão *fourth day* e preserve as duas grafias no índice. Na WEB, a leitura de Gênesis 1:18 usa velocidade 0,79 para ajudar a distinguir *day and over*.

Gênesis 1:20–23 acrescenta oito leituras e 28 pronúncias individuais. Os cartões de *fill* e *fifth* usam recortes da WEB em 1:22 e 1:23 para conservar o /f/ inicial. O de *hath* usa a KJV em 1:20. Confira os três intervalos de `EXCERPTS` se regenerar essas leituras. As tomadas de *abound*, *moves* e *sea* usam velocidade 0,95. Em ambas as edições, *winged* tem uma sílaba e *blessed* é a forma verbal /blɛst/.

Gênesis 1:24–25 acrescenta quatro leituras e 12 pronúncias individuais. Em 1:24 na WEB, *produce* é verbo, com a sílaba tônica no fim /prəˈduːs/. A leitura e o cartão usam a entrada `DEFAULT` de Misaki. Preserve o /z/ de *things* e *animals*. Em 1:25, *everything* na WEB recebe um marcador e *every thing* na KJV recebe dois.

Os cartões de *creeps* e *creepeth* usam recortes das leituras de 1:25 na WEB e na KJV, respectivamente. Se regenerar essas faixas, confira os intervalos de `EXCERPTS` para preservar o /k/ inicial e o contraste entre o /s/ de *creeps* e o /θ/ de *creepeth*. As tomadas de *beast* e *creeping* usam velocidade 0,95.

Gênesis 1:26–28 acrescenta seis leituras, 224 marcadores e 17 pronúncias individuais. Em 1:26, *Let’s* tem um marcador na WEB e *Let us* tem dois na KJV. Em 1:27, confira o /z/ do possessivo *God’s* na WEB e o contraste entre *him* e *them* nas duas versões. Os cartões usam `words/lets.mp3` e `words/gods.mp3` para as formas com apóstrofo. A gravação individual de *God’s* já fazia parte do catálogo.

As tomadas de *let’s* e *us* usam velocidade 0,84 e a palavra de apoio *God*. Os cortes em `CLIP_STARTS`, a 0,835 s e 0,910 s, conservam apenas cada palavra do cartão. *Fish* e *image* vêm da leitura WEB de 1:26 e *air* da KJV de 1:26. Ao regenerar essas leituras, confira os três intervalos em `EXCERPTS`. As tomadas de *dominion*, *have*, *male* e *our* usam velocidade 0,95.

Gênesis 1:29–31 conclui o capítulo com seis leituras e 200 marcadores, 94 na WEB e 106 na KJV. A palavra *everything* recebe um marcador na WEB e *every thing* recebe dois na KJV, tanto em 1:30 quanto em 1:31. As dez pronúncias novas completam o banco de 259 clipes. O desafio de memória reutiliza os arquivos de *light*, *sky*, *seed*, *stars*, *birds* e *man*.

A tomada isolada de *had* usa velocidade 0,95 e uma pausa inicial em `CLIPS`. Os cartões de *meat* e *sixth* usam recortes da KJV em 1:30 e da WEB em 1:31, respectivamente. Se regenerar essas duas leituras, confira os limites de `EXCERPTS` para conservar o /t/ de *meat* e o final /ksθ/ de *sixth* sem incluir o início de *day*.

Gênesis 2:1–3 acrescenta seis leituras e 129 marcadores, 62 na WEB e 67 na KJV. São 14 pronúncias novas no banco compartilhado. Preserve o final /t/ de *finished*, o /d/ de *sanctified* e a sílaba /ɪd/ de *ended* e *rested*. O ordinal *seventh* termina em /θ/ e se repete duas vezes em 2:2 nas duas edições.

Os cartões de *finished* e *host* usam recortes da KJV de Gênesis 2:1. Ao regenerar a faixa, confira os intervalos de `EXCERPTS` para conservar o /f/ e o /h/ iniciais. Para as pronúncias individuais, `CLIPS` usa velocidade 0,84 em *vast*, 0,90 em *rested* e 0,95 em *ended*, *holy* e *seventh*.

Gênesis 2:4–7 acrescenta oito leituras e 231 marcadores, 115 na WEB e 116 na KJV. As 26 pronúncias novas completam 299 clipes. Em 2:6, a ordem de *a mist went up* na WEB muda para *there went up a mist* na KJV. Em 2:7, confira a vogal e a consoante final de *breath* /brɛθ/ em contraste com a forma verbal *breathed* /briːðd/. A entrada em `PHONES` fornece a pronúncia do verbo em ambas as edições.

Em 2:5, as duas leituras realçam o /t/ de *plant* antes de *of* para evitar confusão com *plan*. O cartão de *mist* usa um recorte de 2:6 na WEB, de 0,405 s a 0,880 s. Ao regenerar a faixa, confira em `EXCERPTS` se o recorte preserva o /st/ final e termina antes de *went*. O cartão de *up* usa a tomada “God, up” a 0,84, com corte em `CLIP_STARTS` a 0,925 s para conservar apenas *up*. O cartão de *watered* usa velocidade 1,00.

Salmo 1:1–3 acrescenta seis leituras, com 73 marcadores na WEB e 81 na KJV. As 39 novas entradas completam 338 palavras no banco. Na WEB, *doesn’t* e *LORD’s* têm um marcador cada e usam `words/doesnt.mp3` e `words/lords.mp3`. Na KJV, confira o /θ/ final em *walketh*, *standeth*, *sitteth*, *doth*, *bringeth* e *doeth*.

Em Salmo 1:1, o adjetivo *blessed* /ˈblɛsɪd/ tem duas sílabas em ambas as leituras. O cartão usa uma tomada contextual a 0,95 em `psalms-1-blessed.mp3`, com os 48 picos em `psalms-1-blessed.json`. Esse clipe fica fora do banco de palavras para preservar a pronúncia verbal /blɛst/ de Gênesis em `words/blessed.mp3`.

Ao regenerar Salmo 1, confira em `EXCERPTS` os cortes de *standeth* (KJV, 1:1), *meditates* (WEB, 1:2) e *streams* (WEB, 1:3). Para *leaf*, *seat*, *sinners*, *sit* e *sitteth*, a síntese usa a palavra de apoio *God*, removida em `CLIP_STARTS`. Verifique a vogal curta em *sit* /sɪt/, a longa em *seat* /siːt/ e o /t/ final que distingue *seat* de *seed*.

Salmo 1:4–6 conclui o capítulo com seis leituras e mais 98 marcadores, 49 em cada edição. Com as 12 novas pronúncias, o banco contém 350 palavras. O catálogo tem 100 narrações e 2.373 marcações nas duas edições. Use *wind* /wɪnd/ como substantivo em 1:4. Compare *drives* e *knows* na WEB com *driveth* e *knoweth* na KJV.

Os cartões de *chaff* (KJV, 1:4), *judgment* (WEB, 1:5) e *knoweth* (KJV, 1:6) usam recortes de `EXCERPTS`. Ao refazer as narrações, preserve o /tʃ/ de *chaff*, o /t/ final de *judgment* e o /θ/ de *knoweth*. Confira a passagem contínua de 1:3 para 1:4 e a pausa em 1:6 com a repetição desligada.

Salmo 91:1–4 acrescenta oito narrações e 152 marcadores, 75 na WEB e 77 na KJV. O catálogo passa a 108 leituras e 2.525 marcações. As 30 pronúncias novas completam 380 clipes no banco, além do adjetivo *blessed*. Na WEB, as aspas de 91:2 delimitam a fala e não criam marcadores. Em 91:4, as três frases da WEB pertencem à mesma faixa.

Em 91:1, confira a diferença entre a sílaba única de *dwells* /dwɛlz/ na WEB e as duas de *dwelleth* /ˈdwɛlɪθ/ na KJV. Em 91:4, verifique o /ð/ de *feathers*, o /z/ final de *wings* e o /t/ de *shalt* antes de *thou* na KJV. A entrada de cada forma em `PHONES` atende à narração e à pronúncia isolada.

O cartão de *trust* usa o fim da leitura de 91:2 na KJV. Se alterar a faixa, ajuste `EXCERPTS` para excluir o *I* que a precede. Os clipes de *fortress*, *pestilence*, *secret*, *take*, *thee* e *whom* usam a palavra de apoio *God*. Confira o início da consoante de cada cartão após os cortes de `CLIP_STARTS`.

Salmo 91:5–8 acrescenta oito narrações e 138 marcadores, 69 por edição. O catálogo chega a 116 leituras e 2.663 marcações. As 27 novas pronúncias completam 407 clipes no banco, além do adjetivo *blessed*. Em 91:7, *ten thousand* tem dois marcadores em ambas as edições. Em 91:8, *eyes* /aɪz/ recebe um só marcador desde o início do ditongo.

Compare os finais de *flies*, *walks* e *wastes* na WEB com a sílaba extra de *flieth*, *walketh* e *wasteth* na KJV. Nos cartões de *arrow*, *at*, *eyes*, *fall*, *flieth*, *see*, *terror*, *thine*, *wastes* e *wasteth*, `CLIPS` inclui uma pausa longa depois de *God*. Ao regenerar essas tomadas, confira os cortes em `CLIP_STARTS` para que só a palavra do cartão seja ouvida. Preserve o /t/ de *at* e o /s/ final de *wastes*.
