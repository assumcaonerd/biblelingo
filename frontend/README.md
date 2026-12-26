# BibleLingo — Frontend

Interface web do BibleLingo com Jornada, Santuário, prática de inglês e painel de progresso.

## Tecnologias

- React 18 + TypeScript
- Vite 8
- React Router 7
- Vitest e Playwright para testes de unidade e de ponta a ponta
- Web Speech API (`en-US`) para pronúncia no navegador

## Requisitos

- **Node.js** 20.19+ ou 22.12+

## Instalação e execução

A API precisa estar rodando em `http://127.0.0.1:8000` (veja o [README da API](../api/README.md) ou a raiz do monorepo).

```bash
cd frontend
npm ci   # ou: npm install
cp .env.example .env   # opcional — o proxy do Vite já aponta /api para :8000
npm run dev
```

Abra http://127.0.0.1:5173

### Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Base das chamadas HTTP. Em dev, o Vite faz proxy de `/api` para a API. |

## Scripts

| Comando | Função |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck (`tsc`) + build de produção |
| `npm run preview` | Serve o build localmente |
| `npm test` | Vitest (uma passagem) |
| `npm run test:watch` | Vitest em modo watch |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Testes Playwright com Chromium e API local |

## Tipos e mocks

- Contratos: [`src/types/api.ts`](src/types/api.ts) (espelho de `api/schemas/`)
- Fixtures tipadas: [`src/test/fixtures.ts`](src/test/fixtures.ts)
- Exemplo: [`src/api.test.ts`](src/api.test.ts)

## Estrutura útil

```text
src/
  api.ts              # Cliente HTTP tipado
  api.test.ts         # Testes Vitest com fetch mockado
  auth.tsx            # Sessão JWT + revalidação /v1/me
  types/api.ts        # Contratos TS ↔ Pydantic
  test/fixtures.ts    # Payloads de mock
  components/         # SpeakButton, etc.
  pages/              # Auth, Dashboard, Reader, Review
  game/               # Jornada, mundos e revisão no Céu de Lumi
  sanctuary/          # Leitor, cartões, maestria e prática de voz
```

## Contribuição

1. `npm test` e `npm run build` devem passar.
2. Não comite `.env` — use apenas `.env.example`.
3. Novos endpoints: atualize `types/api.ts` e, se fizer sentido, `test/fixtures.ts`.

## Jornada

O [catálogo](../CATALOGO.md) distribui 58 fases por 16 mundos.

### Torre da Vigília

Abra `/jogar?teste=1&modo=vigilia` para experimentar Salmo 91:5–8 sem alterar as conquistas e revisões da partida principal.

1. Em **De noite e de dia**, ouça *night*, aguarde o fim da pista e arraste a flecha até a resposta. Na próxima rodada, toque diretamente no alvo. Teste também com o som desligado.
2. Em **Ao meio-dia**, toque na tradução correta. Verifique o giro do ponteiro e a passagem da sombra para a luz.
3. Em **À sua direita**, ligue *thousand*, *side*, *ten*, *right* e *near*. Uma resposta errada mantém as estrelas já acesas.
4. Em **Com seus olhos**, complete quatro expressões para ajustar o foco. Na memória, as cartas devem ficar nas mesmas posições e revelar os números de 5 a 8.
5. Saia do teste. Confira o histórico original. Como visitante sem progresso, abra `/jogar?modo=vigilia` e confira se os erros do treino alimentam o Céu sem conceder XP ou estrelas.
6. Retome um registro com 162 estrelas. Abra a fase 55 e confira se a estrela seguinte libera **Lumi da Vigília**. Verifique se o barco deixa o botão da fase 56 acessível por toque. Ao alcançar 174 estrelas, recarregue a página e abra Salmo 91:8 pela carta 58.

### Monte do Refúgio

Abra `/jogar?teste=1&modo=refugio` para experimentar as fases 51 a 54 de Salmo 91:1–4 sem alterar a partida principal.

1. Em **À sombra do Altíssimo**, arraste Lumi até a palavra que ouviu. Repita tocando na resposta. Alterne entre retrato e paisagem. Cada pista deve tocar uma única vez e parar até o próximo comando.
2. Em **A fortaleza**, escolha as chaves em português que traduzem *say*, *refuge*, *fortress* e *trust*. Toque em uma chave errada e confira se a correção preserva os acertos.
3. Em **Livre do laço**, complete os trechos em inglês para libertar a pomba. Encontre *snare* (laço) e *fowler* (caçador de aves).
4. Em **Sob as asas**, arraste o escudo ou toque na resposta. Depois, complete os trechos de memória. As quatro cartas devem ficar nas mesmas posições até o fim do desafio.
5. Saia do modo de teste e confira o progresso e as revisões originais. Em um navegador sem progresso, abra `/jogar?modo=refugio`. Os erros do treino devem ir para o Céu de Lumi, sem alterar estrelas, XP ou sequência de dias.
6. Retome uma partida com 50 fases concluídas e 150 estrelas. A fase 51 deve estar aberta. A 151ª estrela libera **Lumi do Refúgio**. Complete as quatro fases sem errar, recarregue a página e confira as 162 estrelas, as conquistas e as datas de revisão. Na coleção, a carta 54 deve abrir Salmo 91:4.

### Colina dos Ventos

Abra `/jogar?teste=1&modo=ventos` no celular. O atalho permite testar as fases 48 a 50 sem alterar o progresso nem as revisões da partida principal.

1. Em **Palha ao vento**, deslize a palha para o lado da palavra que falta em cada trecho. Repita tocando nas opções em inglês. Erre uma vez e confira a dica. Cada gravação deve terminar sozinha.
2. Em **A balança do juízo**, toque em “ficar de pé” para traduzir *stand* e confira o movimento dos pratos. Troque a tradução de uma palavra de propósito e confira se o jogo mantém os pares já resolvidos.
3. Em **Os dois caminhos**, siga as pistas de áudio. Em **Reconstrua o salmo**, escolha *counsel*, *delight*, *streams*, *chaff*, *judgment* e *way*, na ordem dos seis versículos. Confira se há uma pista visual suficiente para jogar também com o som desligado.
4. Experimente as três fases em pé e na horizontal. Toque em **Sair do teste** e confirme que a partida principal mantém as estrelas, os dias e as datas de revisão.
5. Em um navegador sem progresso, acesse `/jogar?modo=ventos`. Os erros do treino devem entrar no Céu de Lumi sem alterar estrelas, XP ou sequência de dias.
6. Retome uma partida com 47 fases concluídas e 141 estrelas. A fase 48 deve estar aberta. A 142ª estrela libera **Lumi dos Ventos**. Complete as três fases sem errar, recarregue a página e confira as 150 estrelas, as conquistas anteriores, as revisões e a abertura da fase 51. Na coleção, a carta 50 deve abrir a narração de Salmo 1:6.

### Vale dos Riachos

Abra `/jogar?teste=1&modo=ribeiros` no celular para experimentar as fases 45 a 47 de Salmo 1:1–3 em uma partida de teste.

1. Em **Guie Lumi pela trilha**, ouça cada palavra e toque na placa que a traduz. Procure “andar”, “conselho”, “ficar de pé”, “caminho”, “sentar-se” e “assento”. Erre uma vez e confira a dica antes de continuar.
2. Em **Decifre o pergaminho**, memorize as posições. Encontre *delight*, *law*, *meditates*, *day* e *night* nessa ordem. Tente *light* no lugar de *law*, toque em **Espiar** e verifique se os acertos e as posições se mantêm.
3. Em **Regue as raízes**, arraste a gota até *planted* e toque em *streams*. Complete os trechos seguintes com *fruit* e *leaf*. Tente *withers*, leia a correção e escolha *wither*. Termine com *prosper*. Repita usando apenas toques.
4. Confira se o áudio de cada pista termina sozinho. Repita com o som desligado e em tela horizontal. Toque em **Sair do teste** e confira se o progresso e as revisões da partida principal continuam iguais.
5. Como visitante em um navegador sem progresso, abra `/jogar?modo=ribeiros`. Verifique se os erros do treino entram no Céu de Lumi sem mudar as estrelas, o XP ou a sequência de dias.
6. Retome uma partida com 44 fases concluídas e 132 estrelas. A fase 45 deve estar aberta. Conquiste a 133ª estrela para liberar **Lumi dos Riachos**. Complete as três fases com três estrelas cada e confira o total de 141 e a abertura da fase 48. Recarregue a página e confira as conquistas e as datas de revisão.

### Vale da Neblina

Abra `/jogar?modo=neblina` em tela de celular para conferir as fases 41 a 44 de Gênesis 2:4–7.

1. Em **Revele as origens**, toque em “relato”, “céus”, “terra” e “criados” para retirar as peças do mosaico. Erre uma tradução e confira se as peças anteriores continuam fora do mosaico.
2. Em **É o que diz o texto?**, julgue as quatro frases em inglês. Para *God had not sent rain yet*, deslize o cartão para a direita. Para *A plant of the field was already growing*, deslize para a esquerda. Use a tradução e os botões **Sim** e **Não** nas outras duas frases.
3. Em **Eleve a névoa**, comece pela fileira de baixo. Tente *storm*, leia a dica e escolha *mist*. Suba pelas pedras *up*, *watered* e *ground*. Verifique se cada pronúncia termina após a palavra escolhida.
4. Em **Guie o sopro**, arraste a luz até *formed* e toque em *dust*. Tente *breath* na lacuna de *breathed into his nostrils*. Confira a correção e termine com *breathed*, *breath* e *soul*. Repita o desafio usando apenas toques.
5. Repita sem som e com a tela na horizontal. Como visitante sem progresso, confira se os erros do treino entram no Céu de Lumi e se as estrelas, o XP e a sequência de dias permanecem iguais.
6. Retome uma partida com as 40 fases concluídas e 120 estrelas. Verifique a abertura da fase 41. A 121ª estrela libera **Lumi da Neblina**. Conclua as quatro fases com três estrelas cada e confira o total de 132 e a abertura da fase 45. Recarregue e confira as conquistas anteriores e as datas de revisão.

### Vale do Descanso

Abra `/jogar?modo=descanso` em tela de celular para conferir as fases 38 a 40 de Gênesis 2:1–3.

1. Em **Ligue as estrelas**, toque nas traduções de *heavens*, *earth*, *vast*, *array* e *finished*. Erre uma estrela e tente de novo. Confira se as demais mantêm as posições e se os traços já desenhados continuam visíveis. Cada pronúncia deve terminar sozinha.
2. Em **Guie o barco**, toque nos cristais *seventh*, *finished*, *work* e *rested* para preencher as lacunas. Tente *sixth* na primeira rodada e confira a pista de correção. Depois do quarto acerto, as ondas devem se acalmar.
3. Em **Acenda os sete raios**, complete os trechos com *blessed*, *seventh*, *day*, *made*, *holy*, *rested* e *creation*. Confira se o **7** central só é ativado com o último acerto. Toque nele para recolher o selo e seguir para os exercícios.
4. Repita com o som desligado e em tela horizontal. Sem progresso anterior, confira se os erros de treino entram no Céu de Lumi e se as estrelas, o XP e a sequência de dias permanecem iguais.
5. Retome uma partida com as 37 fases concluídas e 111 estrelas. Verifique a abertura da fase 38. A 112ª estrela libera **Lumi do Descanso**. Complete o mundo com três estrelas por fase e confira as 120 estrelas e a abertura da fase 41. Recarregue e confira conquistas e datas de revisão.

### Colina da Colheita

Abra `/jogar?modo=colheita` para conferir Gênesis 1:29–31. Em `/jogar?modo=seisdias`, a partida começa direto na fase 37.

1. Em **Cesta da provisão**, ouça *seed*, *tree*, *fruit* e *food*. Toque na tradução de cada palavra. A cesta deve ir até a coluna escolhida e receber uma peça a cada acerto. Verifique se cada pronúncia termina sozinha.
2. Em **Rotas da vida**, siga as linhas do bezerro, da arara e do lagarto. Toque na folha no fim da trilha do animal indicado. Complete *every ___ herb* com *green*.
3. Em **Os seis dias**, toque nas cenas embaralhadas para ouvir as palavras e anote as posições. Toque em **Virar cartas**. Encontre *light*, *sky*, *seed*, *stars*, *birds* e *man*, nessa ordem. Erre uma posição e use **Rever cartas**. Confirme que as posições e os acertos se mantêm. Ao final, confira se as cartas aparecem em ordem, de 1 a 6, e aceitam toques para repetir a pronúncia. Toque em **Continuar** e complete os cinco exercícios.
4. Repita com o som desligado e em tela horizontal. Como visitante sem progresso, confira se os erros do treino entram na revisão sem alterar as estrelas, o XP e a sequência de dias. O primeiro atalho abre a Jornada a partir de 34 fases concluídas e o segundo a partir de 36.
5. Retome um registro de 34 fases. Confira a abertura da fase 35, o desbloqueio de **Lumi da Colheita** com 103 estrelas e a abertura da fase 38 ao concluir a fase 37. Recarregue a página e confira as conquistas e as datas de revisão.

### Vale dos Reflexos

Para conferir Gênesis 1:26–28, abra `/jogar?modo=reflexos` em uma tela de celular.

1. Em **Prisma de luz**, arraste a luz do cristal até “imagem”. Para *our*, tente “domínio” e depois arraste a partir da linha de luz até “nossa”. Toque nas traduções seguintes e verifique se os quatro raios permanecem acesos ao completar o desafio. Confira se cada pronúncia termina após a palavra em destaque.
2. Em **Vitral da criação**, arraste *his* para o vitral e toque em *own*. Complete os dois trechos seguintes com *him* e *them*. Repita a fase com o som desligado.
3. Em **A bênção**, associe os comandos às ações em português e observe as mudanças no vale. No **Eco da bênção**, use a lâmpada para obter uma pista. Toque em *fruitful*, *multiply*, *fill* e *subdue* nessa ordem.
4. Sem progresso anterior, confirme que o treino preserva estrelas, XP e sequência de dias. Com 31 fases concluídas, entre na fase 32 da Jornada. Verifique o desbloqueio de Lumi de Cristal com 94 estrelas. Recarregue a página e confira as conquistas anteriores.

### Savana das Pegadas

Para conferir Gênesis 1:24–25, abra `/jogar?modo=savana` em uma tela de celular.

1. Em **Safári de fotos**, toque nos seis animais seguindo as pistas *livestock*, *creeping things* e *animals of the earth*. Confira se a pronúncia termina após a palavra em destaque.
2. Em **Ponte dos filhotes**, faça as três travessias. Deslize pelas pedras em uma delas e responda por toque em outra. Escolha *their* para os animais e o gado e *its* para *everything that creeps*.
3. Na travessia da lagartixa, tente *their* no lugar de *its*. Confira se *its* entra na revisão do Céu de Lumi e se os demais cartões mantêm as datas previstas.
4. Em um navegador sem progresso, confirme que o treino mantém estrelas, XP e sequência de dias. Com 29 fases concluídas, entre na fase 30 da Jornada. Verifique o desbloqueio de Lumi da Savana com 88 estrelas. Recarregue a página e confira as conquistas anteriores.

### Arquipélago da Vida

Para conferir Gênesis 1:20–23, abra `/jogar?modo=arquipelago` em uma tela de celular.

1. Arraste a arara até um aro e tente a próxima resposta por toque. Confira se o áudio termina após a palavra em destaque.
2. Use o sonar, espere os números substituírem as traduções nas conchas e encontre a resposta de memória.
3. Faça o cardume crescer com *multiply* e ocupar o recife com *fill the waters*. Confira a última ação com as aves.
4. Siga os ordinais em inglês até a quinta ilha. Repita o percurso com o som desligado.

Com 25 fases concluídas, o jogador entra na fase 26 da Jornada. Confira o desbloqueio de Lumi das Marés com 76 estrelas.

### Testes da Jornada

Com a API local em execução, instale o navegador de teste com `npx playwright install chromium` e execute `npm run test:e2e`. O teste `src/game/progress.test.ts` compara os tamanhos dos registros antigos com o manifesto da API. Para verificar os jogos de Gênesis 2 e dos Salmos 1 e 91, as leituras e a compatibilidade entre capítulos, execute estes testes em `frontend/`.

```bash
npm test -- src/game/refuge.test.ts src/game/wind.test.ts src/game/brook.test.ts src/game/sky.test.ts src/game/rest.test.ts src/game/progress.test.ts src/sanctuary/chapters.test.ts src/sanctuary/content.test.ts src/sanctuary/coach/shadow.test.ts
npx playwright test e2e/refuge.spec.ts e2e/wind.spec.ts e2e/brook.spec.ts e2e/rest.spec.ts e2e/mist.spec.ts e2e/word-audio.spec.ts e2e/sanctuary.spec.ts
```

## Santuário · protótipo de leitura imersiva

Abra `/santuario` com a API em execução. Funciona sem login. A entrada também está na navegação do aplicativo. O leitor anterior continua em `/read`. Para usar outra porta de API durante o desenvolvimento, defina `API_PROXY_TARGET` ao iniciar o Vite. Use uma versão recente do Node 22 LTS para os testes e o build.

1. Em Salmos 23, toque em **shepherd**. Ouça a palavra, alterne a velocidade e abra o diário depois de salvar.
2. Toque em **KJV** e em **Notas de leitura** para explorar a mudança de “lack nothing” para “not want”.
3. Inicie o áudio. Teste a repetição do versículo, a busca na onda e os sons opcionais. Com a repetição desligada, a narração avança até o fim do capítulo.
4. Abra **Biblioteca** e confira se Gênesis 1 oferece os 31 versículos sem o rótulo de amostra. A arte e a paleta mudam. **Aa** ajusta o tamanho da fonte e a tradução de apoio em português.
5. Abra `/santuario?livro=genesis&verso=20` e compare *let birds fly* com *fowl that may fly*. No versículo 21, confira o destaque de **creatures** na WEB e **whales** na KJV.
6. No versículo 22, toque nas duas ocorrências de *multiply* e confira o sentido de cada uma. No versículo 23, compare os ensaios de voz de *a fifth day* na WEB e *the fifth day* na KJV.
7. Abra `/santuario?livro=genesis&verso=24` e compare *livestock* na WEB com *cattle* na KJV. Avance ao versículo 25 e ouça *creeps on the ground* e *creepeth upon the earth* na prática de voz de cada edição.
8. Abra `/santuario?livro=genesis&verso=26`, toque em **image** e compare *Let’s make* na WEB com *Let us make* na KJV. No versículo 27, toque em **him** e ouça *he created him* e *created he him*. No versículo 28, confira o destaque de **fill** na WEB e **replenish** na KJV.
9. Abra `/santuario?livro=genesis&verso=29`. Compare *food* e *meat* e ouça *I have given you*. No versículo 30, confira a tradução de *green* e os ensaios de *every green herb for food* e *every green herb for meat*.
10. Em 1:31, compare *a sixth day* e *the sixth day*. Teste as duas edições até o fim da narração. O leitor deve exibir **Capítulo concluído**, manter o último versículo e desativar **Próximo versículo**. Toque em **Ouvir narração** para voltar a 1:1 na edição escolhida.
11. Abra `/santuario?livro=genesis&capitulo=2&verso=1`. Na **Biblioteca**, confira **Amostra 1–7** e os sete versículos. Compare *array* na WEB com *host* na KJV. Em 2:2, ouça *he rested on the seventh day*. Em 2:3, compare *made it holy* e *sanctified it*.
12. Deixe a narração de 2:3 avançar para 2:4 e compare com a abertura direta de `/santuario?livro=genesis&capitulo=2&verso=4`. Confira *history* na WEB e *generations* na KJV. Em 2:5, pratique *to till the ground*. Em 2:6, escute *a mist went up* e *there went up a mist*. Confira a nota sobre *springs* na NLT.
13. Em 2:7, toque em *breathed* e *breath* e ouça as duas pronúncias. Pratique *the breath of life*. Ao fim da narração de 2:7, confira **Amostra concluída** e o botão **Próximo versículo** desativado. Reinicie o áudio e verifique se a faixa é a de 2:1 na mesma edição.
14. Como visitante e depois com uma conta, salve cartões em 1:1 e 2:1. Troque de capítulo, alterne a edição e recarregue. Confira no diário as referências, os cartões e a faixa de cada favorito. Ouvir 2:1 na WEB deve liberar a compreensão apenas nessa leitura.
15. Abra `/santuario?livro=psalms&capitulo=1&verso=1`. Toque em *Blessed* nas duas edições e confira as duas sílabas do adjetivo. Em Gênesis 2:3, o cartão de *blessed* deve tocar o verbo com uma sílaba. Abra `/santuario?livro=psalms&verso=1` e verifique se o link antigo leva a Salmo 23:1.
16. Em Salmo 1:2, ensaie *day and night*. Em 1:3, compare *streams* na WEB com *rivers* na KJV. Com a repetição desligada, deixe a narração passar de 1:3 a 1:4 em cada edição. Na **Biblioteca**, verifique se o Salmo 1 tem seis versículos e aparece como capítulo completo.
17. Abra `/santuario?livro=psalms&capitulo=1&verso=4`. Toque em *chaff* e compare *the wind drives away* com *the wind driveth away*. Em 1:5, abra *judgment* e pratique *shall not stand in the judgment*. Em 1:6, toque nas duas ocorrências de *way* e compare *knows* com *knoweth*.
18. Nas duas edições, confira o aviso **Salmo concluído** ao fim de 1:6 e o botão **Próximo versículo** desativado. Reinicie a narração e verifique se ela volta a 1:1 na mesma edição. Salve palavras do Salmo 1 e do Salmo 23 e retome cada uma pelo diário.
19. Abra `/santuario?livro=psalms&capitulo=91&verso=1`. Compare *dwells* e *dwelleth*. Em 91:2, ensaie *my refuge and my fortress*. Em 91:3, repita *deliver you from the snare* na WEB e troque *you* por *thee* na KJV.
20. Em 91:4, toque em *wings*, salve o cartão e confirme a edição e a passagem ao reabrir o diário. Deixe o áudio avançar para 91:5 e compare *flies* e *flieth*.
21. Em 91:6, confira *noonday*. Em 91:7, alterne entre *near* e *nigh*. Em 91:8, abra *recompense* e compare com *reward*. Com a repetição desligada, a narração deve parar em 91:8 e exibir **Amostra concluída**. Reinicie a narração e confira 91:1 na mesma edição. Verifique os links anteriores dos Salmos 1 e 23.

A rota é carregada sob demanda. Ela usa Tailwind CSS 4 sem Preflight global, variáveis por livro, Framer Motion, Lucide, DM Sans e Source Serif 4. As fontes são locais. As imagens de ambientação são ilustrações geradas para o protótipo. A tela cheia depende da Fullscreen API. Os sons de vento, chuva e harpa são sintetizados no dispositivo e começam desligados.

### Dados e limites

- O Santuário obtém a WEB em `GET /v1/chapters/{book}/{chapter}`. Os textos da KJV e os cartões editoriais ficam em `src/sanctuary/content/`. As notas em português são de estudo. O hebraico mostra um lema, uma forma ou uma expressão do texto de origem. Nem toda palavra gramatical inglesa possui equivalente isolado.
- O áudio e suas marcações são locais. Consulte o [contrato das faixas](public/sanctuary/audio/README.md). Ao editar uma edição, confira a ordem das palavras, revise os cartões e gere o áudio e os tempos novamente. O teste `content.test.ts` confere a estrutura com os textos de `../data`.
- O diário guarda no navegador o livro, o capítulo, o versículo, a edição e, para cada cartão, a posição da palavra. Há listas separadas para o visitante e para cada conta. A remoção afeta só o diário local. Uma palavra WEB salva com login também entra no vocabulário via `/v1/vocabulary/seed`. A API preserva o primeiro contexto existente e só cria perguntas para palavras com tradução no dicionário. A KJV fica no dispositivo.
- O registro `src/sanctuary/chapters.ts` associa cada capítulo à chave usada nos textos, cartões, ensaios e prefixos de áudio. As faixas WEB de Gênesis 2:1, Salmo 1:1 e Salmo 91:1 são `genesis-2-web-1.mp3`, `psalms-1-web-1.mp3` e `psalms-91-web-1.mp3`. Os prefixos `genesis` e `psalms` continuam reservados para Gênesis 1 e Salmo 23. Veja as [regras de compatibilidade](../CATALOGO.md#compatibilidade-entre-capítulos).
- Faltam a escuta humana das narrações e a validação em iPhone físico, inclusive com o microfone. Antes da oferta comercial, valide hebraico, IPA e sincronização com revisores e confira os direitos territoriais de distribuição da KJV, especialmente no Reino Unido.

### Decisão de produto

O primeiro teste é verificar se ouvir, entender e reencontrar a palavra em contexto melhora a leitura de uma segunda passagem. Compare o leitor atual e o Santuário com o mesmo trecho e tempo de exposição. Alterne a ordem e os trechos entre participantes. Observe se conseguem consultar uma palavra sem ajuda e voltar à narração. No dia seguinte, teste a compreensão da mesma palavra em outra frase, sem mostrar a tradução. Registre separadamente o interesse em assinar após experimentar. Nenhuma telemetria foi adicionada.

A segunda etapa proposta é versionar os textos, áudios e cartões juntos no domínio Python. Use uma chave de edição, livro, capítulo, versículo, revisão e posição da palavra. Separe as evidências de maestria por versículo do XP atual. Ouvir requer reprodução do trecho, compreender exige uma resposta contextual, pronunciar requer prática oral avaliada e memorizar exige recuperação posterior sem pistas. Abrir um cartão não comprova compreensão. Adie a migração da pontuação até validar esses critérios com alunos.
