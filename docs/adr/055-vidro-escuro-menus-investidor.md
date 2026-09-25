# ADR-055 — Visual "vidro escuro" nos menus de categoria e Visão geral do Investidor

**Status:** aceito

## Contexto

Usuário pediu pra estender o visual "tecnológico" da home (ADR-053, cards de vidro escuro com brilho neon) pra "todas essas caixas", "igual você fez no menu". Dado o tamanho em aberto do pedido ("simplesmente tudo, o site inteiro"), perguntado (`AskUserQuestion`, múltipla escolha) quais caixas exatamente — usuário marcou todas as opções oferecidas: Visão geral do Investidor, menus dropdown de categoria, caixas de resultado dentro de cada ferramenta, e "tudo".

Esta ADR cobre a primeira fatia (as duas zonas escuras, que já usam o mesmo desenho da home sem adaptação): menus dropdown de categoria (desktop e mobile) e os cards da Visão geral do Investidor. As "caixas de resultado dentro de cada ferramenta" vivem em card **claro**, exigem um desenho "tech" próprio (não dá pra copiar vidro escuro sem quebrar contraste, mesma lição do ADR-042/053) — tratadas à parte, ver `SKILL.md`.

## Decisão

- **Cor por categoria compartilhada**: extraído `CATEGORY_ACCENTS`/`hexToRgba` de dentro do `PopularToolsSection.tsx` pra `utils/categoryAccents.ts` (com teste próprio) — agora usado em 3 lugares (`PopularToolsSection`, `InvestorOverview`, menu de categorias em `App.tsx`) sem duplicar o mapa de cores 3 vezes. Garante que uma categoria tem sempre a mesma cor em todo o site.
- **Menu dropdown de categoria (desktop)**: fundo sólido `#17102a` vira vidro (`rgba(23,16,42,0.75)` + `backdrop-filter: blur(16px)`); borda e brilho externo (`box-shadow`) na cor da categoria aberta; rótulos de grupo ("Editar", "Formatadores" etc.) e o item ativo ganham a cor da categoria (antes: roxo genérico `var(--accent)` pra qualquer categoria).
- **Menu lateral mobile**: mesmo tratamento de vidro (`rgba(23,16,42,0.85)` + blur) no painel inteiro; categoria/ferramenta ativa ganham a cor da própria categoria em vez do roxo genérico.
- **Cards da "Visão geral" do Investidor**: mesmo componente visual da `PopularToolsSection` (vidro + borda/brilho + selo do ícone), com uma cor por ferramenta (não por categoria, já que as 3 são "investidor") pra dar variedade dentro do grupo.

## Motivo

Nenhuma mudança de zona incorreta aqui — os 3 elementos já viviam na zona cósmica escura (o dropdown e o menu mobile já eram escuros sólidos; a Visão geral do Investidor já era um card claro *dentro* dessa zona escura, mesmo padrão que a `PopularToolsSection` tinha antes do ADR-053). Trocar de sólido pra vidro (translúcido + blur) é seguro nessas 3 zonas porque sempre há algo escuro por trás (o próprio fundo cósmico da página) — diferente do erro do ADR-053 (2ª rodada), onde o translúcido tentava compor sobre uma zona clara.

## Verificação

Novo arquivo `utils/categoryAccents.spec.ts` (2 testes). Testes existentes de `PopularToolsSection`/`InvestorOverview`/`App` continuam passando sem alteração — nenhuma mudança de estrutura semântica, só CSS e estilo inline. `tsc`/lint limpos. Verificado num navegador real (Playwright): dropdown "Dev Tools" (desktop) com o painel translúcido mostrando o conteúdo atrás borrado e os rótulos de grupo na cor violeta da categoria; dropdown "PDF" com o item ativo ("Comprimir PDF") destacado na cor laranja da categoria; menu lateral mobile com "Dev Tools" ativo na cor violeta e o painel em vidro sobre o conteúdo; tela "Visão geral" do Investidor com os 3 cards no visual vidro escuro.

## Consequências

- `utils/categoryAccents.ts` passa a ser a fonte única de cor por categoria — qualquer novo uso desse padrão (ex.: as caixas de resultado claras, numa ADR futura) deve reaproveitar esse módulo, não criar um mapa de cores novo.
- Item pendente, fora do escopo desta ADR: aplicar um visual "tecnológico" às caixas de resultado das ferramentas (zona clara) — precisa de um desenho próprio, não do vidro escuro.
