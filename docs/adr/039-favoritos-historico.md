# ADR-039 — Favoritos e histórico local (localStorage, sem conta)

**Status:** aceito

## Contexto

Sexto item do backlog do `SKILL.md` §106.1 (triagem do prompt externo, 2026-09-23). O próprio prompt já sugeria "preparar arquitetura pra sincronização futura com conta" — o site não tem contas de usuário (§36/§37), então esta ADR implementa a versão viável hoje: tudo em `localStorage`, por navegador, sem servidor.

## Decisão

Duas features novas, com um dado salvo cada, formato `"categoriaId/ferramentaId"` (mesmo formato do hash de navegação, ADR-025):

- **Favoritos** (`utils/favorites.ts`): lista de IDs marcados. Estrela ao lado do título da ferramenta ativa (`FavoriteToggleButton`) marca/desmarca; painel no cabeçalho (ícone ⭐, com contador) lista os favoritos e permite remover.
- **Histórico** (`utils/history.ts`): registra automaticamente toda visita (efeito em `App.tsx`, dispara toda vez que a ferramenta ativa muda — inclusive na carga inicial da página), move a ferramenta pro topo se revisitada (não duplica), limitado a 15 entradas. Painel no cabeçalho (ícone 🕐) lista as visitas com tempo relativo ("agora", "há 5 min", "ontem"...) e botão "Limpar".

Os dois painéis (`FavoritesPanel`/`HistoryPanel`) reaproveitam o padrão de dropdown já estabelecido pelo `SearchBar` (ADR-038): abre/fecha com clique fora ou Esc, aparecem 2x (cabeçalho desktop + menu lateral mobile, mesma quebra de 720px).

## Motivo

### Estado centralizado no `App.tsx`, não um hook por componente

`useFavorites`/`useHistory` são chamados **uma vez** em `App.tsx`, e `favorites`/`history`/`toggle`/`clear` descem como props pros painéis e pro botão de estrela. A alternativa óbvia — cada painel chamando seu próprio `useFavorites()` — criaria duas fontes de estado React desincronizadas: marcar um favorito pela estrela do título não atualizaria o painel até ele reler o `localStorage` sozinho (o `localStorage` não dispara re-render nenhum por conta própria). Um único hook, estado por cima, resolve isso de graça.

### Histórico registra automaticamente; favoritos são manuais

Histórico é "o que você abriu recentemente" — não faz sentido pedir uma ação extra pra isso acontecer, então grava sozinho a cada troca de ferramenta ativa. Favoritos é uma escolha deliberada do usuário ("eu quero voltar aqui fácil depois") — teria o efeito oposto do esperado se qualquer visita virasse favorito automaticamente.

### Sem feriados/API/backend — falha silenciosa se `localStorage` estiver bloqueado

Ambos os módulos leem/escrevem em `try/catch`, degradando pra lista vazia (não pra erro) se o `localStorage` estiver bloqueado (modo privado, configuração do navegador) — favoritos/histórico são conveniência, não uma função crítica da ferramenta em si; a ferramenta continua funcionando normalmente mesmo sem eles.

## Verificação

23 testes de lógica pura (`favorites.ts`/`history.ts`/`formatRelativeTime.ts` — incluindo storage corrompido — mais 4 novos em `resolveToolRef`, já usado pelo `SearchBar` desde o ADR-038) + 5 de hook (`useFavorites`/`useHistory`, via `renderHook`) + 13 de componente (`FavoritesPanel`/`HistoryPanel`/`FavoriteToggleButton`) + 3 de integração (`App.spec.tsx`, ver abaixo). Suíte completa do frontend: 125 arquivos/483 testes, `tsc`/lint/build de produção limpos. Bundle principal cresce ~1,4KB gzip.

**Novidade desta ADR: teste de integração de `App.tsx` (`App.spec.tsx`, novo arquivo — não existia antes)**. Todas as ADRs anteriores desta série testaram cada peça isolada; esta é a primeira que liga estado entre vários componentes independentes (estrela do título ↔ painel de favoritos ↔ `localStorage`), então testar as peças isoladas não bastava pra confiar que o fio entre elas estava certo. 3 testes cobrindo: a ferramenta inicial aparece no histórico já na carga da página; favoritar pela estrela aparece no painel; navegar pela busca global atualiza o hash e o título.

**Dois achados reais escrevendo esse teste de integração** (não a lógica de negócio — o teste em si escondia dois enganos sobre a estrutura real do DOM): (1) `SearchBar`/`FavoritesPanel`/`HistoryPanel` existem 2× no DOM (instância desktop + mobile, uma delas só escondida por CSS) — `getByRole` falha com "elemento múltiplo"; corrigido usando `getAllByRole(...)[0]` pra pegar a instância desktop. (2) cada formulário de ferramenta tem seu próprio `<h3>` interno com o mesmo texto do título (ADR-025, escondido visualmente por CSS pra não duplicar na tela) — `getByRole('heading', { name })` também falha com "elemento múltiplo"; corrigido consultando `.tool-spotlight-title` diretamente em vez do role genérico.

**Mesma limitação das ADRs anteriores desta série**: sem acesso à extensão do Chrome nesta sessão — verificação via testes de componente/integração com render real, não inspeção visual do layout responsivo (em especial o posicionamento do dropdown dentro do menu lateral estreito) num navegador de verdade.

## Consequências

- `docs/API.md` não ganha entrada nova — tudo local, sem backend.
- `SKILL.md` §106.1: favoritos/histórico local considerado implementado. Resta: PWA.
- Dados de favoritos/histórico são por navegador — não sincronizam entre dispositivos nem sobrevivem a limpar dados do site. Isso é esperado e documentado (mesma ressalva já registrada em §106.2 sobre contas de usuário serem uma decisão de produto separada, não implícita nesta ADR).
