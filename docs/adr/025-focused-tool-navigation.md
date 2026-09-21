# ADR-025 — Navegação por ferramenta em destaque (abas de categoria + ferramenta)

**Status:** aceito

## Contexto

O usuário mostrou o layout do Evernote (`evernote.com/pt-br/ai-transcribe/audio-to-text`) como referência: uma barra de abas escolhe a ferramenta, e só ela aparece em um card grande e focado (ícone, título, subtítulo, ação central), em vez de uma lista longa com tudo visível de uma vez. Pediu pra adaptar esse padrão às 12 ferramentas do Mil1 Utilidades, descrevendo como um "virada de chave" no estilo do projeto.

A página até aqui (desde a categorização em `App.tsx`, sessão anterior) era uma rolagem longa com 4 seções (`Links`, `Imagens`, `PDF`, `Áudio e vídeo`) e os 12 formulários todos empilhados e visíveis ao mesmo tempo, com navegação por âncora (`#pdf`, `#audio-video`, ...) rolando até a seção.

Duas decisões de estrutura foram levantadas com o usuário antes de implementar (`AskUserQuestion`):

1. Como caber 12 ferramentas (PDF sozinho tem 6) numa barra de abas: **duas camadas — categoria em cima, ferramenta da categoria embaixo** (opção escolhida), em vez de uma barra única com as 12 ou do modelo híbrido (categorias por rolagem, abas só dentro de cada uma).
2. Ao trocar de aba, se a URL deveria mudar (linkável, funciona com o botão voltar) ou só trocar visualmente em memória: **a URL muda** (opção escolhida), via hash (`#categoria/ferramenta`).

## Decisão

- **`frontend/src/tools.ts`** (novo): registro central dos 12 componentes de formulário, agrupados em 4 categorias, cada ferramenta com `id`, `label` (texto da aba), `icon` (emoji) e `subtitle` (uma linha, mostrada acima do card). Única fonte de verdade tanto pros metadados quanto pra `Component` renderizado — `App.tsx` não importa mais nenhum formulário diretamente.
- **`frontend/src/App.tsx`**: reescrito. Em vez de renderizar as 4 seções com os 12 formulários empilhados, mantém só:
  - `.category-nav`: 4 abas (Links/Imagens/PDF/Áudio e vídeo), sempre visível.
  - `.tool-subnav`: abas das ferramentas da categoria ativa — **só renderiza se a categoria tiver mais de 1 ferramenta** (Links e Imagens têm só uma cada, então não ganham essa segunda barra).
  - `.tool-spotlight`: card único com a ferramenta ativa — ícone, subtítulo, e o componente do formulário **exatamente como já existia**, sem nenhuma alteração nos 12 arquivos de formulário.
  - Roteamento por hash: `href="#categoria/ferramenta"` em cada aba (âncora real, sem `preventDefault`/JS de navegação) + `window.addEventListener('hashchange', ...)` pra atualizar o estado. `parseHash()` valida o hash contra o registro e cai no primeiro item (`links/encurtar`) se inválido/vazio.
  - `key={activeTool.id}` no `.tool-spotlight`: força o React a remontar o formulário ao trocar de ferramenta, limpando estado de sucesso/erro/arquivo selecionado de uma ferramenta anterior.
- **`frontend/src/App.css`**: `.category-nav`/`.tool-subnav` sticky empilhadas (a segunda logo abaixo da primeira), com estado `.active` (fundo `var(--accent)`) pra indicar a aba selecionada — que não existia na navegação por âncora anterior. `.tool-spotlight > section`/`> section > h3` herdam o estilo de card claro que antes vivia em `.tool-group > section` (mesmas variáveis `--surface`/`--border`/`--text-h`), só que agora o `<h3>` de cada formulário fica maior e centralizado, funcionando como o título "grande" do card em destaque.
- **`frontend/src/index.css`**: sem mudança adicional nesta ADR (o tema fixo claro-nos-cards/escuro-no-fundo já vinha do fundo cósmico, ADR anterior sem número próprio — ver commit "Estende o fundo cósmico pra página inteira").

## Motivo

- **Baixo risco pros 12 formulários**: nenhum dos componentes em `features/*` foi tocado. Cada um já tinha teste isolado (`*.spec.tsx`) que renderiza o componente sozinho, sem depender de `App.tsx` — confirmado antes de implementar que não existe `App.spec.tsx` nem teste que espere vários formulários simultâneos na tela.
- **Duas camadas em vez de uma lista plana de 12**: replica o "uma coisa de cada vez" do Evernote sem esconder a categorização que já fazia sentido pro catálogo de ferramentas (e evita uma barra de 12 abas quebrando em várias linhas o tempo todo).
- **Hash em vez de router**: dá URL linkável e botão voltar funcionando (ex. compartilhar `mil1utilidades.com.br/#pdf/comprimir` direto) sem adicionar `react-router` ou qualquer dependência nova — o app inteiro continua uma SPA de arquivo único.
- **Escopo desta ADR é só a navegação**, não o redesenho do miolo de cada formulário: o Evernote usa uma zona grande de arrastar-e-soltar como ação central, enquanto nossos 12 formulários continuam com o layout compacto (input inline + botão) que já tinham. Ficou combinado com o usuário que esse reskin interno, se quiser, é uma etapa separada, ferramenta por ferramenta.

## Consequências

- **Só uma ferramenta visível por vez** — quem antes rolava a página pra comparar/usar duas ferramentas em sequência agora precisa trocar de aba entre elas (perde o "tudo numa tela só", ganha foco).
- **Two-tier nav** significa mais um nível de clique pra chegar numa ferramenta específica dentro de PDF/Áudio e vídeo (categoria → ferramenta), contra rolar direto até a seção antes.
- **`tools.ts` é a nova fonte única de verdade**: adicionar uma 13ª ferramenta no futuro significa só criar o componente de formulário e registrar uma entrada em `tools.ts` — `App.tsx` não precisa mudar.
- **Título duplo dentro do card**: cada formulário já renderiza seu próprio `<h3>` (ex. "Comprimir PDF") — o `.tool-spotlight` não repete esse texto em outro elemento, só adiciona ícone + subtítulo acima dele. Evita duplicar a mesma string em `tools.ts` (`label`) e num heading próprio do wrapper.
- **Miolo de cada formulário segue com o visual anterior** (compacto, sem a "zona de arrastar-e-soltar" grande do Evernote) — combinado como próxima etapa opcional, não incluída aqui.
