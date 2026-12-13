# Narração do Santuário

Protótipo com voz sintética em inglês americano, sem gravações comerciais ou chamadas a serviços de voz durante a leitura. As marcas de tempo são estimativas do sintetizador. Antes de uma edição comercial, revise a dicção, a prosódia e a sincronia com um leitor humano, em especial nos nomes próprios e nas formas antigas da KJV.

## Fontes e preparação

- Os textos WEB vêm de `data/psalms_sample.json` e `data/genesis_sample.json`. As leituras KJV usam as listas em `frontend/src/sanctuary/content/*-kjv.json`. O recorte cobre Salmos 23 e Gênesis 1:1–10.
- Modelo [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0 (Apache-2.0), arquivos [kokoro-v1.0.onnx e voices-v1.0.bin](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), kokoro-onnx 0.6.1, ONNX Runtime 1.32.0. O estilo mistura os vetores de am_michael (70%) e am_onyx (30%).
- Pronúncia com o léxico americano [Misaki](https://github.com/hexgrad/misaki) 0.9.4 e ajustes manuais de ênfase, flexão e palavras ausentes. O texto para síntese trata LORD como Lord e preserva uma unidade por palavra. Velocidade de 0,80 nos versículos e 0,87 nas palavras isoladas. Alguns períodos usam tomadas por frase a 0,79 para alongar as pausas.
- Para obter os tempos no modelo ONNX indicado, exponha `/encoder/Gather_output_0` como segunda saída `duration` via Identity (int64). Use `create_timed` com fonemas, sem corte ou pausas adicionais. Agrupe os intervalos dos fonemas por palavra, antecipe a transição visual interna em cerca de 90 ms e compense os cortes de silêncio e a junção de frases. Confira se cada intervalo contém sinal. A nova síntese exige novos tempos e picos.
- Áudio mono a 24 kHz, com fades breves, normalização de nível e MP3 a 80 kbit/s via FFmpeg/libmp3lame. Os picos vêm da amplitude absoluta máxima em janelas de mesma duração, normalizada ao máximo da faixa e elevada a 0,64 para exibição.

## Contrato

Cada arquivo `{livro}-{versão}.json` contém uma entrada por versículo, na ordem do texto. O MP3 correspondente usa o número do versículo a partir de 1. `duration`, `starts` e `ends` estão em segundos no áudio local. Os vetores seguem as palavras separadas por espaço em branco. `peaks` contém 100 valores de 0 a 1.

`words.json` indexa tomadas individuais no arquivo `words.mp3`. Use a grafia em minúsculas, remova a pontuação externa e conserve o apóstrofo tipográfico interno. Cada entrada informa `start` e `end` em segundos e 48 valores em `peaks`. As tomadas têm 350 ms de silêncio entre si.
