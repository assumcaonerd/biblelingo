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

O [catálogo](../CATALOGO.md) distribui 37 fases por dez mundos.

### Colina da Colheita

Abra `/jogar?modo=colheita` para conferir Gênesis 1:29–31. Em `/jogar?modo=seisdias`, a partida começa direto na fase 37.

1. Em **Cesta da provisão**, ouça *seed*, *tree*, *fruit* e *food*. Toque na tradução de cada palavra. A cesta deve ir até a coluna escolhida e receber uma peça a cada acerto. Verifique se cada pronúncia termina sozinha.
2. Em **Rotas da vida**, siga as linhas do bezerro, da arara e do lagarto. Toque na folha no fim da trilha do animal indicado. Complete *every ___ herb* com *green*.
3. Em **Os seis dias**, toque nas cenas embaralhadas para ouvir as palavras e anote as posições. Toque em **Virar cartas**. Encontre *light*, *sky*, *seed*, *stars*, *birds* e *man*, nessa ordem. Erre uma posição e use **Rever cartas**. Confirme que as posições e os acertos se mantêm. Ao final, confira se as cartas aparecem em ordem, de 1 a 6, e aceitam toques para repetir a pronúncia. Toque em **Continuar** e complete os cinco exercícios.
4. Repita com o som desligado e em tela horizontal. Como visitante sem progresso, confira se os erros do treino entram na revisão sem alterar as estrelas, o XP e a sequência de dias. O primeiro atalho abre a Jornada a partir de 34 fases concluídas e o segundo a partir de 36.
5. Retome um registro de 34 fases. Confira a abertura da fase 35, o desbloqueio de **Lumi da Colheita** com 103 estrelas e o máximo de 111 estrelas. Recarregue a página e confira as conquistas e as datas de revisão.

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

Com a API local em execução, instale o navegador de teste com `npx playwright install chromium` e execute `npm run test:e2e`. Os testes de migração em `src/game/progress.test.ts` comparam os tamanhos dos registros antigos com o manifesto da API.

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

A rota é carregada sob demanda. Ela usa Tailwind CSS 4 sem Preflight global, variáveis por livro, Framer Motion, Lucide, DM Sans e Source Serif 4. As fontes são locais. As imagens de ambientação são ilustrações geradas para o protótipo. A tela cheia depende da Fullscreen API. Os sons de vento, chuva e harpa são sintetizados no dispositivo e começam desligados.

### Dados e limites

- A WEB é obtida de `GET /v1/chapters`. Os textos da KJV e os cartões editoriais ficam em `src/sanctuary/content/`. As notas em português são de estudo. O hebraico mostra um lema, uma forma ou uma expressão do texto de origem. Nem toda palavra gramatical inglesa possui equivalente isolado.
- O áudio e suas marcações são locais. Consulte o [contrato das faixas](public/sanctuary/audio/README.md). Ao editar uma edição, confira a ordem das palavras, revise os cartões e gere o áudio e os tempos novamente. O teste `content.test.ts` confere a estrutura com os textos de `../data`.
- O diário guarda referências à edição, ao versículo e à posição da palavra no navegador. Há listas separadas para o visitante e para cada conta. A remoção afeta só o diário local. Uma palavra WEB salva com login também entra no vocabulário via `/v1/vocabulary/seed`. A API preserva o primeiro contexto existente e só cria perguntas para palavras com tradução no dicionário. A KJV fica no dispositivo.
- Antes de incluir Gênesis 2:1–3, acrescente o capítulo a `Place`, `idOf`, aos dados da biblioteca, aos índices e endereços de áudio e aos links da Jornada. Teste a [migração dos registros antigos](../CATALOGO.md#antes-de-abrir-gênesis-2) sem mesclar Gênesis 1:1 e 2:1.
- Faltam a escuta humana das narrações e a validação em iPhone físico, inclusive com o microfone. Antes da oferta comercial, valide hebraico, IPA e sincronização com revisores e confira os direitos territoriais de distribuição da KJV, especialmente no Reino Unido.

### Decisão de produto

O primeiro teste é verificar se ouvir, entender e reencontrar a palavra em contexto melhora a leitura de uma segunda passagem. Compare o leitor atual e o Santuário com o mesmo trecho e tempo de exposição. Alterne a ordem e os trechos entre participantes. Observe se conseguem consultar uma palavra sem ajuda e voltar à narração. No dia seguinte, teste a compreensão da mesma palavra em outra frase, sem mostrar a tradução. Registre separadamente o interesse em assinar após experimentar. Nenhuma telemetria foi adicionada.

A segunda etapa proposta é versionar os textos, áudios e cartões juntos no domínio Python. Use uma chave de edição, livro, capítulo, versículo, revisão e posição da palavra. Separe as evidências de maestria por versículo do XP atual. Ouvir requer reprodução do trecho, compreender exige uma resposta contextual, pronunciar requer prática oral avaliada e memorizar exige recuperação posterior sem pistas. Abrir um cartão não comprova compreensão. Adie a migração da pontuação até validar esses critérios com alunos.
