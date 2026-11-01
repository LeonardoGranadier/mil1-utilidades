# ADR-083 — Favoritas e recentes no alto da home, e fim da visita fantasma ao "Encurtar link"

**Status:** aceito

## Contexto

Terceiro passo do plano de descoberta (ADR-081/082). Favoritos e histórico existem desde o ADR-039 (localStorage) e o ADR-040 (conta), mas só aparecem nos painéis do cabeçalho. Quem volta ao site precisa abrir um painel para achar a ferramenta que já usa.

Ao testar no navegador, apareceu um bug antigo, em produção desde o ADR-063: **toda visita à home gravava "Encurtar link" no histórico**. A home virou o catálogo e não mostra ferramenta nenhuma, mas o `App` continua calculando uma ferramenta "ativa" e cai na padrão (a primeira da primeira categoria). O efeito que registra visitas ignorava o 404 (ADR-045), mas não ignorava a home. Com os atalhos, o bug ficaria visível: todo visitante novo veria "Usadas recentemente: Encurtar link" sem nunca ter aberto essa ferramenta.

## Decisão

- **Componente `HomeShortcuts`** (`components/HomeShortcuts.tsx`/`.css`) na home, logo abaixo da busca grande e antes do baixador de vídeo:
  - "⭐ Suas favoritas" (até 8) e "🕒 Usadas recentemente" (até 6), como chips compactos com altura mínima de 40px, para tocar com folga no celular. A borda usa a cor da categoria.
  - **Não renderiza nada** para quem não tem favoritos nem histórico. A home do visitante novo não muda.
  - Recentes que já estão nos favoritos não se repetem. Ids de ferramentas que não existem mais são ignorados (`resolveToolRef`).
- **Os dados vêm do `App`**, como props de `AllToolsDirectory` (`favorites`, `recent`), já resolvidos entre localStorage e conta (ADR-040). Ler o localStorage direto na home ignoraria os favoritos de quem está logado.
- **Correção do bug**: o efeito de `recordVisit` em `App.tsx` passa a ignorar a home (`if (active.notFound || isHomeView) return`).
- Strings novas em `homeShortcuts` (`utils/i18n.ts`). Placeholder da busca grande encurtado ("Ex.: juntar PDF, tirar fundo de foto…"), porque cortava no meio da palavra a 360px.

## Verificação

- Testes novos: `HomeShortcuts.spec.tsx` (vazio para visitante novo, links certos, sem repetição entre favoritas e recentes, ids inexistentes ignorados, limites 8/6); home mostra os atalhos só com dados. Teste do bug em `App.spec.tsx`: abrir a home não grava nada no histórico.
- Dois testes antigos dependiam do bug e foram reescritos com a intenção original:
  - "records the initial tool in the history on load" testava "/" e passou a testar um link direto para uma ferramenta;
  - o teste de migração no login esperava o "Encurtar link" fantasma no histórico local e passou a usar uma visita real gravada antes do login.
- Suíte do frontend: 854/854. `tsc -b` e `oxlint` limpos.
- Navegador real (Vite local, Playwright), a 1280 px e a 360 px, com visitas reais a OCR, QR Code e Comprimir PDF e favorito marcado pela estrela da página:
  - visitante novo: seção ausente;
  - usuário recorrente: favoritas = Comprimir PDF, recentes = QR Code e OCR (sem Encurtar link fantasma, sem repetir o favorito);
  - chip com 40px de altura, sem rolagem horizontal, e o clique no chip abre a ferramenta.

## Consequências

- Históricos já gravados (no navegador e nas contas) ainda podem ter o "Encurtar link" fantasma. Não há como separá-lo de uma visita real à mesma ferramenta, então ele não é apagado. Some sozinho conforme o histórico (15 entradas) avança, ou com o botão "Limpar".
- Qualquer efeito novo que dependa da "ferramenta ativa" precisa considerar `isHomeView`, porque na home a ferramenta ativa é só um valor padrão.
- Fecha o plano de descoberta trazido da avaliação externa. Pendentes que dependem de decisão do usuário: "Mais populares" (reverteria o ADR-063, e não há dados de uso) e ferramentas novas sugeridas pela busca (leitor de QR Code, Word para PDF).
