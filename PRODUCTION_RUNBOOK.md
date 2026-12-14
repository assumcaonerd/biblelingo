# BibleLingo em produção

## Jornada e Santuário no Railway

A entrada de visitantes leva a [/jogar](https://biblelingo-production.up.railway.app/jogar). O aplicativo serve o mapa, os áudios e as ilustrações no mesmo domínio. O GET e o POST autenticados de `/api/v1/journey` leem e combinam o progresso pessoal. A inicialização cria a tabela adicional `game_journey` quando necessário. Nenhuma migração dos dados de estudo é necessária.

Para conferir a publicação, jogue uma fase como visitante, abra o baú e recarregue a página. Confira se o mapa libera a fase seguinte. Em **Corrida**, teste uma tradução e a pausa. Em **Coleção**, abra uma carta e siga para o respectivo versículo no Santuário.


A aplicação pública fica em [biblelingo-production.up.railway.app/santuario](https://biblelingo-production.up.railway.app/santuario). O serviço BibleLingo acompanha `production/santuario` no GitHub. A branch `prototype/santuario` preserva a primeira versão da leitura. Mudanças em `main` são independentes.

O [Dockerfile da raiz](Dockerfile) compila o React com Node 22 e executa o FastAPI com Python 3.12. O processo `api.web:app` serve a interface, os áudios e a API em `/api/v1`. O [railway.toml](railway.toml) exige que `/health/ready` responda dentro de 120 segundos.

| Variável do serviço BibleLingo | Valor |
| --- | --- |
| `DATABASE_URL` | Referência privada `${{Postgres.DATABASE_URL}}` |
| `BIBLELINGO_REQUIRE_POSTGRES` | `1` |
| `BIBLELINGO_ENV` | `production` |
| `BIBLELINGO_SECRET_KEY` | Segredo aleatório de pelo menos 32 caracteres, exclusivo do ambiente |
| `BIBLELINGO_CORS_ORIGINS` | `https://biblelingo-production.up.railway.app` |
| `PORT` | `8080`, mesma porta do domínio |

O PostgreSQL usa um volume persistente e a rede privada. O processo inicializa as tabelas na abertura e falha se o banco não estiver disponível. Para testar alterações no esquema, aponte `BIBLELINGO_TEST_POSTGRES_URL` para um banco descartável antes de rodar os testes do Python. Os testes criam e removem seus próprios esquemas.

### Deploy automático a partir do GitHub

Para receber os envios de `production/santuario`, o Railway App precisa de acesso ao repositório `assumcaonerd/biblelingo`. Em **GitHub → Settings → Applications → Installed GitHub Apps → Railway App → Configure**, verifique se o BibleLingo aparece na lista de repositórios selecionados. Preserve as outras seleções da conta.

Em **Railway → BibleLingo → Settings → Source**, confira o repositório, a branch e o deploy automático. Para testar a integração, envie uma alteração pequena e compare o commit no GitHub com o que aparecer em **Deployments** antes de iniciar qualquer publicação manual. O GitHub Actions executa os testes e as auditorias separadamente.

### Verificação e recuperação

1. Compare o SHA de `git rev-parse origin/production/santuario` após o fetch com o último deploy bem-sucedido no Railway. Verifique a branch configurada em **Settings → Source** se o push não aparecer.
2. Consulte [a prontidão da API](https://biblelingo-production.up.railway.app/health/ready) e confirme `ready` e `postgresql`. A [lista de exercícios](https://biblelingo-production.up.railway.app/api/v1/mastery/lessons) tem 32 itens. Abra o Santuário como visitante e verifique **Prática → Ouvir versículo**.
3. Antes de mudanças destrutivas, gere um backup do volume do PostgreSQL e valide a restauração em um ambiente isolado. Os scripts SQLite abaixo são exclusivos da instalação local.
4. Em caso de regressão, use o deploy anterior compatível com o esquema ou reverta o commit no GitHub. Restaurar código mantém os dados do volume. Verifique a prontidão e o fluxo de estudo após a recuperação.

## Instalação independente com SQLite

Defina as variáveis antes de iniciar a API:

```bash
export BIBLELINGO_ENV=production
export BIBLELINGO_SECRET_KEY="gere-um-segredo-aleatorio-com-pelo-menos-32-caracteres"
export BIBLELINGO_TOKEN_HOURS=72
export BIBLELINGO_CORS_ORIGINS="https://app.exemplo.com"
export BIBLELINGO_DB_PATH="/var/lib/biblelingo/biblelingo.db"
```

`BIBLELINGO_SECRET_KEY` deve ser aleatória, privada e ter pelo menos 32 caracteres. Nunca use o segredo de desenvolvimento em produção. `BIBLELINGO_CORS_ORIGINS` deve listar somente origens confiáveis e não pode conter `*` quando credenciais estão habilitadas.

A API falha rapidamente no startup se o segredo, o prazo do token ou o CORS forem inválidos. O endpoint `/health` verifica apenas liveness. O endpoint `/health/ready` verifica a configuração e uma conexão funcional com o SQLite.

### Inicialização

```bash
uvicorn api.main:app --host 127.0.0.1 --port 8000
curl --fail http://127.0.0.1:8000/health
curl --fail http://127.0.0.1:8000/health/ready
```

Use HTTPS no proxy reverso. Não exponha o banco SQLite, arquivos de backup, tokens ou variáveis de ambiente por meio do servidor web.

### Backup

O mecanismo usa o backup online do SQLite e é compatível com WAL. Grave os snapshots fora do repositório e proteja-os com permissões de proprietário:

```bash
mkdir -p /var/backups/biblelingo
python scripts/backup_db.py \
  --database /var/lib/biblelingo/biblelingo.db \
  --output /var/backups/biblelingo/biblelingo-$(date -u +%Y%m%dT%H%M%SZ).sqlite
chmod 600 /var/backups/biblelingo/*.sqlite
```

Mantenha cópias rotacionadas, pelo menos uma cópia fora do host e uma política de retenção documentada. Não armazene backups no Git.

### Restauração

Pare a API antes de restaurar para impedir gravações concorrentes. O comando verifica `PRAGMA integrity_check` e troca o destino atomicamente:

```bash
systemctl stop biblelingo
python scripts/restore_db.py \
  /var/backups/biblelingo/snapshot.sqlite \
  --database /var/lib/biblelingo/biblelingo.db
systemctl start biblelingo
curl --fail http://127.0.0.1:8000/health/ready
```

Faça periodicamente uma restauração em ambiente separado. Os testes `tests/test_production.py` cobrem integridade, permissões e preservação de dados no round-trip.

## Verificações antes do deploy

```bash
python -m compileall app api tests main.py
python -m unittest discover -s tests -v
cd frontend && npm ci && npm run build
```

Nunca registre `BIBLELINGO_SECRET_KEY`, senhas ou tokens nos logs, tickets, artefatos de CI ou no repositório.
