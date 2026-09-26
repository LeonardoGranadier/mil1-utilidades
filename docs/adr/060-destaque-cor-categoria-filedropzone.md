# ADR-060 — Destaque na cor da categoria na área de upload de arquivo

**Status:** aceito

## Contexto

Usuário mandou um print da "Marca d'água" (PDF) mostrando a área de escolher arquivo e disse "agora precisamos mexer em todas essas caixas" — a área de upload (borda tracejada, botão "Escolher um arquivo"), não a caixa de resultado (já coberta pelo ADR-058/059).

## Decisão

A área de upload é o componente compartilhado `FileDropZone` (`src/components/FileDropZone.tsx`/`.css`), reaproveitado por **32 ferramentas** de Imagens, PDF e Áudio/Vídeo — bem mais leverage que qualquer categoria anterior (nem Dev Tools tinha um componente único cobrindo tantas ferramentas de categorias diferentes). Como um componente só serve categorias diferentes, a cor não pode ser fixa no CSS dele: usa duas variáveis CSS (`--file-drop-accent`, `--file-drop-tint`) com fallback pro roxo genérico de sempre (`var(--border)`/`var(--accent)`), definidas pela ferramenta que usa o componente, não pelo componente em si.

Cada uma das 32 ferramentas ganhou duas linhas na própria regra raiz (`.{tool}-form { ... }`, a mesma classe que já existia, sem criar seletor novo) — mesma cor por categoria de sempre (`utils/categoryAccents.ts`): Imagens rosa, PDF laranja, Áudio/Vídeo azul. `FileDropZone.css` mudou uma vez só: a borda tracejada e o fundo do estado "arrastando arquivo" passam a usar essas variáveis.

## Motivo

Diferente do ADR-058/059 (onde cada ferramenta tinha seu próprio arquivo E sua própria caixa de resultado, sem componente compartilhado), aqui existe **um componente React só** por trás de 32 usos — mas a cor ainda precisa variar por categoria, então não dá pra simplesmente hardcodar uma cor dentro do componente como se fez com a janela de terminal do Dev Tools (ADR-056, onde só uma categoria usa aquele CSS). A solução (variável CSS definida pelo consumidor, lida pelo componente com fallback) resolve isso sem: (a) precisar de uma prop nova em `FileDropZone` (zero mudança de `.tsx`, só CSS, mesmo espírito das ADRs anteriores), nem (b) duplicar o CSS do componente por categoria.

## Verificação

Diff revisado antes de qualquer teste: exatamente 2 linhas novas por arquivo (32 arquivos) + a troca de 2 valores fixos por `var(...)` no componente compartilhado. `tsc`/lint limpos (zero `.tsx` tocado). Suíte completa do frontend sem alteração. Verificado num navegador real: a mesma ferramenta do print do usuário (Marca d'água, PDF) com a borda tracejada agora laranja; Redimensionar imagem (rosa) e Converter vídeo (azul) confirmando a cor certa por categoria; e o estado "arrastando um arquivo por cima" (disparado via evento `dragenter`) mostrando o fundo translúcido na mesma cor da categoria, não mais o roxo genérico fixo de antes.

## Consequências

- Todas as 32 ferramentas com upload de arquivo (Imagens/PDF/Áudio-Vídeo) têm agora a área de escolher arquivo *e* a caixa de resultado (ADR-058) na mesma cor de categoria — visual consistente do início ao fim da ferramenta.
- Uma ferramenta nova que use `<FileDropZone>` precisa lembrar de definir `--file-drop-accent`/`--file-drop-tint` na própria regra raiz pra herdar o destaque — sem isso, cai no roxo genérico (fallback seguro, não quebra, só fica sem a cor da categoria).
- Nenhuma ferramenta de Utilitários usa `FileDropZone` hoje (todas as suas ferramentas são baseadas em texto/número), então essa categoria não precisou de mudança aqui.
