# ADR-040 — Login opcional com Google, só para sincronizar favoritos/histórico

**Status:** aceito

## Contexto

Item do `SKILL.md` §106.2 (triagem do prompt externo, 2026-09-23) que exigia conversa real antes de implementar — "contas de usuário" é decisão de produto, não só técnica, e o princípio §36/§37 do projeto sempre foi "nenhuma ferramenta exige conta". Discutido em conversa com o usuário antes de codar:

- **Motivação escolhida**: sincronizar favoritos/histórico (ADR-039, hoje só em `localStorage`, por navegador) entre aparelhos. Não é uma jogada de negócio (sem "área de assinante", sem gate de features atrás de login).
- **Método de login escolhido**: Google (OAuth) — evita a responsabilidade de armazenar senha, e-mail de verificação, recuperação de senha etc. ("não reinventar criptografia", `SKILL.md` §37).
- **Dado pré-existente no `localStorage` no primeiro login**: migrar automaticamente pra conta, sem perguntar.
- **Exclusão de conta**: incluída já nesta primeira versão (não deixada para depois), por ser esperada em qualquer app com dado pessoal (LGPD).

## Decisão

- **Login 100% opcional** — todas as ferramentas continuam funcionando sem conta, exatamente como antes. Login só aparece como um link "Entrar com Google" no menu da conta (`AccountMenu`); nada no fluxo de nenhuma ferramenta pede login.
- **OAuth via `@nestjs/passport` + `passport-google-oauth20`** (não implementação própria do protocolo). Sessão via **JWT assinado (`@nestjs/jwt`) num cookie httpOnly** (`mil1_session`), não `Authorization` header — evita expor o token a JavaScript da página (mitiga XSS) e dispensa o frontend gerenciar token manualmente (o navegador manda o cookie sozinho em toda requisição, com `credentials: 'include'`).
- **Sem tabela de sessões/revogação server-side** — o JWT em si (30 dias de validade) é a única prova de sessão. Trade-off deliberado: dado sincronizado (favoritos/histórico) é de baixo risco — não vale a complexidade de uma blocklist de tokens revogados para este caso. Logout simplesmente apaga o cookie do navegador; o JWT tecnicamente continua "válido" até expirar, mas não há como reobtê-lo sem o cookie apagado.
- **Migração automática e silenciosa**: ao completar o login pela primeira vez, o backend redireciona para um hash especial (`#__mil1_just_logged_in`); o frontend detecta esse hash, lê o `localStorage` atual (favoritos/histórico daquele navegador) e manda pro backend via `POST /sync/migrate`, sem perguntar nada ao usuário — depois disso, dados do navegador ficam "congelados" (não apagados) e a fonte de verdade passa a ser a conta.
- **Exclusão de conta** (`DELETE /auth/me`): apaga o usuário; `favorites`/`history_entries` somem junto via `ON DELETE CASCADE` do Postgres — não precisa de lógica de aplicação separada para limpar as duas tabelas.
- **Novas tabelas** (`users`, `favorites`, `history_entries`) — ver `docs/DATABASE.md`. Endpoints novos (`/auth/*`, `/sync/*`) — ver `docs/API.md`.

## Motivo

### Cookie httpOnly + JWT, não sessão em banco

Duas alternativas descartadas: (1) sessão tradicional em banco (tabela `sessions`, cookie só com um ID opaco) — mais simples de revogar, mas exige uma tabela e uma consulta extra em toda requisição autenticada; (2) token no `localStorage` + header `Authorization` — comum em SPA, mas exposto a qualquer script que rode na página (XSS lê `localStorage` livremente; não lê cookies `httpOnly`). Como o dado protegido aqui é de baixo risco (favoritos/histórico, não pagamento nem dado sensível), o JWT em cookie `httpOnly` foi o meio-termo certo: mais simples que uma tabela de sessões, mais seguro que `localStorage`.

### `SameSite=Lax`, sem `Domain` explícito no cookie

Frontend e backend vivem em subdomínios irmãos em produção (`www.mil1utilidades.com.br` / `api.mil1utilidades.com.br`), não no mesmo domínio — isso é tecnicamente "cross-site" para fins de cookie na maioria das definições rígidas, mas navegadores tratam subdomínios do mesmo domínio-pai de forma mais permissiva que domínios totalmente diferentes para propósitos de CORS+cookie quando `credentials: include` está presente dos dois lados. Optou-se por **não** setar `Domain` no cookie (deixando o navegador usar o host exato que respondeu) em vez de tentar `Domain=.mil1utilidades.com.br` explicitamente — mais simples, e evita o cookie vazar sem querer para outros subdomínios futuros. **Isso ainda não foi testado contra o domínio real de produção** (só localmente, onde frontend/backend rodam em portas diferentes de `localhost`, o que já testa o caso cross-origin básico) — ver pendência em `docs/DEPLOY.md`.

### Migração automática, sem perguntar

A alternativa (perguntar "quer trazer seus favoritos locais para a conta?") foi descartada por decisão explícita do usuário: um segundo diálogo logo após o login é atrito desnecessário para o caso comum (a pessoa loga justamente *porque* quer levar o que já tinha). O hash especial (`#__mil1_just_logged_in`) evita duas armadilhas: migrar de novo a cada carregamento de página (só dispara nesse hash específico, uma vez, controlado por um `ref`) e depender de heurística genérica tipo "mudou de deslogado pra logado" (que dispararia também em casos que não deveriam remigrar, como reabrir uma aba antiga já logada).

### `findUserById` relê o banco a cada requisição, não confia só no payload do JWT

O `JwtAuthGuard` verifica a assinatura do JWT e **também** busca o usuário no banco por `sub` antes de liberar a requisição — mais lento que confiar cegamente no payload assinado, mas cobre o caso de conta excluída com um JWT de 30 dias ainda "válido" circulando (ex.: cookie salvo, exclusão pedida de outro aparelho): sem essa checagem, o guard aceitaria o token e a exclusão de conta não impediria uso da API com o cookie antigo até expirar.

## Verificação

- **Backend**: migration aplicada contra Postgres local real (não só `schema.prisma`). `backend/test/auth.e2e-spec.ts` (8 testes, `AppModule` real, usuários de teste criados direto via `PrismaService`, tokens assinados via `JwtService` injetado — sem depender de login real do Google). Fluxo completo verificado manualmente contra o banco real com um JWT forjado à mão (`jsonwebtoken` via `node -e`): `/auth/me`, favoritar/listar/remover (incluindo `/` codificado na URL do `toolId`), registrar/listar/limpar histórico, `/sync/migrate` (incluindo a regra "só sobrescreve `visited_at` se for mais recente"), e exclusão de conta com confirmação por SQL direto (`SELECT COUNT(*)` nas 3 tabelas → 0 depois de excluir).
- **Login real com o Google não foi testado nesta sessão** — feito deliberadamente: entrar com uma conta Google de verdade não é uma ação seguramente automatizável por mim (ver regras de credenciais); só o usuário pode criar o OAuth Client ID/Secret e testar o clique real em "Entrar com Google". O fallback (`GOOGLE_CLIENT_ID`/`SECRET` ausentes → valor `'not-configured'`) garante que a ausência dessas variáveis não derruba o backend inteiro — só o login em si fica inoperante até serem configuradas.
- **Achado real: processo zumbi de `nest start --watch` roubando jobs do BullMQ**: rodando a suíte completa do backend depois de implementar o auth, 5 arquivos de teste com filas reais (`merge-media`, `pdf-compress`, `pdf-to-image`) começaram a falhar por timeout de 30s, mesmo sem relação óbvia com o código novo. Isolar um arquivo por vez continuava falhando — afastando a hipótese inicial de disputa de CPU entre testes paralelos. `redis-cli MONITOR` revelou que o job era concluído em ~140ms, só que por um **worker diferente** do processo de teste; `ps aux` achou um `nest start --watch` de um dia anterior ainda rodando (só o `dist/main` filho tinha sido morto antes, não o processo `--watch`, que respawnou outro filho), competindo pela mesma fila Redis. Corrigido matando os processos zumbis e rodando `FLUSHALL` no Redis. Documentado em detalhe na memória do projeto (não repetir a investigação do zero numa próxima sessão).
- **Achado real: `apiPost` quebra em respostas `204`**: os testes de `services/sync.spec.ts` (`addServerFavorite`/`recordServerVisit`/`migrateLocalData`) falhavam com `SyntaxError: Unexpected end of JSON input`, porque `apiPost` sempre chama `response.json()`, mas esses endpoints corretamente respondem `204 No Content`. Corrigido com um novo helper `apiPostVoid` (`api.ts`) que faz `POST` com corpo JSON mas não tenta ler a resposta.
- **Frontend**: suíte completa (unitário + integração, incluindo migração disparada pelo hash especial) e `tsc`/lint/build de produção limpos.
- **Sem acesso à extensão do Chrome nesta sessão** — mesma limitação já registrada nas ADRs anteriores desta série: não foi possível clicar de verdade em "Entrar com Google" nem inspecionar visualmente o dropdown do `AccountMenu` num navegador real.

## Consequências

- `docs/DATABASE.md`, `docs/API.md`, `docs/PRIVACY.md` (e o espelho público `frontend/public/privacy.html`) atualizados com as tabelas, endpoints e nova seção de coleta de dados/cookies.
- `docs/DEPLOY.md` ganha as variáveis de ambiente novas e os passos de configuração do OAuth Client no Google Cloud Console para produção.
- `SKILL.md` §36/§37: decisão "contas de usuário" deixa de estar em aberto — registrada como decidida e implementada (só para sync, não para gate de features).
- **Login com Google verificado em produção de verdade (2026-09-25)**, um dia depois desta ADR: OAuth Client ID/Secret criados, variáveis configuradas no Railway, migration aplicada em produção (ver achado real abaixo), login completo testado pelo usuário com uma conta Google real. Cookie `SameSite=Lax` sem `Domain` explícito **confirmado funcionando** entre `www.`/`api.mil1utilidades.com.br` (subdomínios irmãos) — a dúvida registrada acima na seção "Motivo" está resolvida.
- **Achado real no primeiro deploy**: depois de variáveis configuradas certinho (confirmado via `curl` em `/api/v1/auth/google`, conferindo `client_id`/`redirect_uri` a cada mudança), o login completava o fluxo inteiro com o Google e só então o backend respondia `500` no callback — causa: a migration deste ADR (`add_user_favorites_history`) nunca tinha sido aplicada no banco de produção (passo manual, ADR-015, fácil de esquecer por não estar na lista mental de "configuração de OAuth"). Resolvido rodando `npx prisma migrate deploy` via `railway ssh --service backend`. Detalhe completo em `docs/DEPLOY.md`, seção "Login com Google (ADR-040)".
- Dado de favoritos/histórico sem conta continua exatamente como no ADR-039 (por navegador, `localStorage`) — esta ADR não muda nada pra quem não loga.
