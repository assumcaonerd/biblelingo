# Voz e ritmo

O navegador pede permissão ao gravar, mantém a voz em memória até sair ou repetir e encerra as faixas do microfone ao parar, ao fechar ou após o limite de tempo. Usa HTTPS (ou localhost), MediaRecorder e Web Audio. A requisição de progresso contém a nota inteira de 0 a 100. O áudio, as curvas e as características espectrais do aluno permanecem no navegador.

## Interpretação

A nota estima semelhança acústica com uma narração específica. O sistema não transcreve a fala, não identifica falantes e não certifica a correção de cada fonema. O resultado pode variar com o ruído, a distância ao microfone, o sotaque e o ritmo. O alinhamento por palavra é aproximado.

1. `signal.ts` reamostra o áudio para 8 kHz e estima a energia, o tom por autocorrelação e o espectro em 18 bandas mel a cada 20 ms. Normaliza o tom em semitons em relação à mediana de cada voz. Alinha as duas sequências por programação dinâmica (DTW), limitando o alongamento local a 2:1. Trechos sem fala suficiente ou de duração incompatível permitem outra tentativa sem nota.
2. A regressão logística em `evaluate.ts` usa quatro atributos por palavra alinhada. São a média e o percentil 75 da distância espectral de cosseno, a diferença média de energia normalizada e a fração de quadros sem tom simultâneo.
3. A nota por palavra combina 66% de aproximação acústica, 19% de duração e 15% de tom relativo. A potência 0,65 suaviza diferenças de timbre. Quando faltam quadros sonoros suficientes para comparar o tom, seu peso volta à aproximação acústica. A média arredondada alimenta a etapa de pronúncia. A marca de 70 pontos é uma escolha pedagógica inicial.

## Reprodução do modelo experimental

A geração fica fora do build. Use uma pasta temporária vazia e um ambiente Python 3.12 separado. Obtenha os arquivos originais [kokoro-v1.0.onnx e voices-v1.0.bin](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) e coloque-os nessa pasta. Requer também Node 24 e FFmpeg. Defina `TRAIN` como o caminho absoluto desta subpasta `training`. As leituras usam os fonemas de estudo das 32 faixas WEB e KJV e o modelo Kokoro-82M. As referências MP3 e os tempos vêm de `frontend/public/sanctuary/audio`.

```sh
python -m pip install kokoro-onnx==0.6.1 onnxruntime==1.32.0 scikit-learn==1.8.0
python "$TRAIN/synthesize.py"
node "$TRAIN/features.mjs"
python "$TRAIN/fit.py"
```

O treino usa as vozes sintéticas af_sky e am_eric. Para cada recitação, inclui o áudio original e uma variante com ruído e eco. Cada caso positivo compara leituras do mesmo versículo. Os negativos usam um trecho de outro livro com duração parecida, as duas metades trocadas e essa última sequência invertida. Os rótulos são fracos, atribuídos à palavra com base no par de leituras.

O ajuste reproduziu AUC ROC de 0,908 na distinção desses pares por palavra com três vozes sintéticas reservadas (bf_emma, bm_george e af_heart). Todas as vozes usam o mesmo sintetizador e os mesmos textos. Essa métrica não mede a precisão com pessoas. Antes de usar a nota para avaliar proficiência, validar com falantes reais, diferentes sotaques e dispositivos. Ajustar a calibração e o limiar conforme esse estudo.
