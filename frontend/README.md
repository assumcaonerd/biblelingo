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

## Jornada · Vale da Aurora

O [catálogo](../CATALOGO.md) distribui 25 fases por seis mundos. Para conferir Gênesis 1:17–19, abra `/jogar?modo=aurora`. Arraste o balão até uma nuvem, separe dia e noite e repita a sequência de palavras. Experimente também responder por toque, com o som desligado.

Em um navegador sem progresso, o treino permite revisar erros sem alterar estrelas, XP ou sequência de dias. Com 22 fases concluídas, o jogador entra na fase 23 da Jornada. Confira o desbloqueio de Lumi da Aurora com 67 estrelas e o limite de 75 estrelas. Recarregue a página e confira as conquistas anteriores.

Com a API local em execução, instale o navegador de teste com `npx playwright install chromium` e execute `npm run test:e2e`. Os testes de migração em `src/game/progress.test.ts` comparam os tamanhos dos registros antigos com o manifesto da API.

## Santuário · protótipo de leitura imersiva

Abra `/santuario` com a API em execução. Funciona sem login. A entrada também está na navegação do aplicativo. O leitor anterior continua em `/read`. Para usar outra porta de API durante o desenvolvimento, defina `API_PROXY_TARGET` ao iniciar o Vite. Use uma versão recente do Node 22 LTS para os testes e o build.

1. Em Salmos 23, toque em **shepherd**. Ouça a palavra, alterne a velocidade e abra o diário depois de salvar.
2. Toque em **KJV** e em **Notas de leitura** para explorar a mudança de “lack nothing” para “not want”.
3. Inicie o áudio. Teste a repetição do versículo, a busca na onda e os sons opcionais. A narração sintética avança até o fim do capítulo ou da amostra.
4. Abra **Biblioteca** e escolha Gênesis 1:1–19. A arte e a paleta mudam. **Aa** ajusta o tamanho da fonte e a tradução de apoio em português.
5. Abra `/santuario?livro=genesis&verso=17`, toque em **them** e confira a referência às luzes. Avance até o versículo 19 e compare os ensaios de voz de *a fourth day* na WEB e *the fourth day* na KJV.

A rota é carregada sob demanda. Ela usa Tailwind CSS 4 sem Preflight global, variáveis por livro, Framer Motion, Lucide, DM Sans e Source Serif 4. As fontes são locais. As imagens de ambientação são ilustrações geradas para o protótipo. A tela cheia depende da Fullscreen API. Os sons de vento, chuva e harpa são sintetizados no dispositivo e começam desligados.

### Dados e limites

- A WEB é obtida de `GET /v1/chapters`. A amostra KJV e os cartões editoriais ficam em `src/sanctuary/content/`. As notas em português são de estudo. O hebraico mostra um lema, uma forma ou uma expressão do texto de origem. Nem toda palavra gramatical inglesa possui equivalente isolado.
- O áudio e suas marcações são locais. Consulte o [contrato das faixas](public/sanctuary/audio/README.md). Ao editar uma edição, confira a ordem das palavras, revise os cartões e gere o áudio e os tempos novamente. O teste `content.test.ts` confere a estrutura com as amostras de `../data`.
- O diário guarda referências à edição, ao versículo e à posição da palavra no navegador. Há listas separadas para o visitante e para cada conta. A remoção afeta só o diário local. Uma palavra WEB salva com login também entra no vocabulário via `/v1/vocabulary/seed`. A API preserva o primeiro contexto existente e só cria perguntas para palavras com tradução no dicionário. A KJV fica no dispositivo.
- Antes da oferta comercial, validar hebraico, IPA, narração e sincronização com revisores humanos e conferir os direitos territoriais de distribuição da KJV, especialmente no Reino Unido.

### Decisão de produto

O primeiro teste é verificar se ouvir, entender e reencontrar a palavra em contexto melhora a leitura de uma segunda passagem. Compare o leitor atual e o Santuário com o mesmo trecho e tempo de exposição. Alterne a ordem e os trechos entre participantes. Observe se conseguem consultar uma palavra sem ajuda e voltar à narração. No dia seguinte, teste a compreensão da mesma palavra em outra frase, sem mostrar a tradução. Registre separadamente o interesse em assinar após experimentar. Nenhuma telemetria foi adicionada.

A segunda etapa proposta é versionar os textos, áudios e cartões juntos no domínio Python. Use uma chave de edição, livro, capítulo, versículo, revisão e posição da palavra. Separe as evidências de maestria por versículo do XP atual. Ouvir requer reprodução do trecho, compreender exige uma resposta contextual, pronunciar requer prática oral avaliada e memorizar exige recuperação posterior sem pistas. Abrir um cartão não comprova compreensão. Adie a migração da pontuação até validar esses critérios com alunos.
