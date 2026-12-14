# Evolução dos versículos do BibleLingo

Registro de 14 de dezembro de 2026. A Jornada cobre 19 passagens, cada uma com uma fase, uma ilustração e duas lições narradas. O Santuário oferece 38 leituras com tradução de estudo, explicações por palavra e prática de escuta, compreensão, voz e memória. A maestria é independente por edição.

| Fases | Mundo | Passagens | Leituras WEB e KJV |
| --- | --- | --- | ---: |
| 1–6 | Vale do Pastor | Salmo 23:1–6 | 12 |
| 7–11 | A primeira luz | Gênesis 1:1–5 | 10 |
| 12–16 | Terra e mar | Gênesis 1:6–10 | 10 |
| 17–19 | Jardim da Criação | Gênesis 1:11–13 | 6 |

## Jardim da Criação

Acesse o [Jardim](https://biblelingo-production.up.railway.app/jogar?modo=jardim). Antes da conclusão da fase 16, o atalho abre o treino. As respostas erradas podem entrar no Céu de Lumi. O treino preserva as estrelas, o XP e a sequência de dias.

| Passagem | Ação | Objetivo em inglês |
| --- | --- | --- |
| [Gênesis 1:11](https://biblelingo-production.up.railway.app/santuario?livro=genesis&verso=11) | Plantar pelo que se ouve | Identificar *seeds*, *grass* e *trees* e montar *Let the earth yield grass*. |
| [Gênesis 1:12](https://biblelingo-production.up.railway.app/santuario?livro=genesis&verso=12) | Colher a maçã que completa cada expressão | Distinguir *yield*, *yielded* e *yielding*. Na KJV, comparar *bring forth* e *brought forth*. |
| [Gênesis 1:13](https://biblelingo-production.up.railway.app/santuario?livro=genesis&verso=13) | Colocar as cenas dos três dias em ordem | Associar *first*, *second* e *third* às posições e relembrar *evening* e *morning*. |

Os textos de Gênesis 1:11–13 foram conferidos com a [World English Bible](https://ebible.org/engwebp/GEN01.htm) e a [King James Version](https://ebible.org/eng-kjv/GEN01.htm). As traduções em português são apoios de estudo. Os seis áudios sintéticos passaram pela comparação automática de transcrição. A escuta editorial humana e a validação em um iPhone físico continuam pendentes.

## Próximos lotes

A rotina a cada dois dias deve comparar a versão publicada com este registro e retomar o primeiro lote incompleto. A frequência de revisão de conteúdo é independente dos intervalos de revisão de cada aluno, que seguem em 1, 3, 7, 14 e 30 dias.

| Ordem | Gênesis 1 | Foco sugerido |
| ---: | --- | --- |
| 1 | 14–16 | Distinguir dia e noite e comparar as duas grandes luzes. |
| 2 | 17–19 | Localizar as luzes e ordenar os acontecimentos do quarto dia. |
| 3 | 20–23 | Distinguir verbos de movimento nas águas e no céu. |
| 4 | 24–25 | Classificar animais e reconhecer expressões de espécie. |
| 5 | 26–28 | Reconhecer pronomes e seguir uma sequência de instruções. |
| 6 | 29–31 | Retomar sementes e frutos e reconstruir a sequência dos seis dias. |

Depois de Gênesis 1, o roteiro segue para Gênesis 2:1–3, Salmo 1, Salmo 91 e João 1. Antes de acrescentar outro capítulo de um livro já presente, inclua o capítulo na identidade das passagens do aplicativo, dos áudios, dos favoritos e dos links antigos. Hoje a interface assume um capítulo por livro.

## Como ampliar o catálogo com segurança

1. Acrescente as novas passagens ao fim das listas WEB e KJV, sem mudar a ordem das fases. Atualize o intervalo e o estado de conclusão do capítulo em `data/content_manifest.json`, o dicionário e as duas lições por versículo em `data/phase2.json`. A API calcula o total de fases a partir das referências únicas presentes nas duas edições e rejeita duplicatas e pares incompletos.
2. Registre o tamanho publicado anterior em `journey_legacy_sizes`. Na próxima expansão, a lista passa a ser `[16, 19]`. O servidor completa com zeros as novas posições e guarda a melhor nota por fase. O navegador reconhece os mesmos tamanhos pelas fronteiras dos mundos. A verificação em `progress.test.ts` compara os dois conjuntos.
3. Acrescente um mundo de até seis fases em `frontend/src/game/progress.ts`. Defina o primeiro índice a partir de zero, 19 para a próxima expansão. Preserve os índices de `missions.ts`, os arquivos `story-N.webp` já publicados e as chaves das palavras do Céu. Inclua arte e atividade próprias para o novo lote. O mapa calcula a extensão de cada mundo e o total de estrelas.
4. Confira os cartões contextuais, a tradução, os focos, as comparações e a prática de voz. Siga as [instruções de geração de áudio](frontend/public/sanctuary/audio/README.md). Confira os tempos por palavra, a pronúncia e a sincronia nas duas edições. O índice e a gravação compartilhada das palavras usam uma URL que muda com o tamanho do catálogo.
5. Valide as duas bases de dados, a migração de visitantes e contas, as respostas de clientes antigos e o jogo em tela pequena. Execute as verificações de código, os testes de unidade e as partidas de ponta a ponta do [fluxo de integração contínua](.github/workflows/ci.yml).
6. Confira em produção o commit no Railway, a conexão com PostgreSQL em `/health/ready`, as lições em `/api/v1/mastery/lessons`, a primeira e a última fase do lote e os áudios. Atualize a cobertura e registre as pendências de revisão.
