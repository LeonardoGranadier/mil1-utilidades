# ADR-057 — Destaque na cor da categoria nas caixas de resultado

**Status:** aceito

## Contexto

Depois do ADR-056 (janela de terminal no Dev Tools), o usuário pediu mais um ajuste: "dá um estilo pra elas que fique com um destaque igual você fez com os favoritos" — perguntado o que "os favoritos" queria dizer (`AskUserQuestion`, já que o site não tem nada chamado assim), confirmou que era o visual das "Ferramentas populares" (home, ADR-053): cards com brilho/borda na cor de cada categoria.

## Decisão

**Destaque de cor por categoria** nas caixas `.result`, reaproveitando a paleta de `utils/categoryAccents.ts` — mas como **borda + brilho** (`box-shadow`), não fundo translúcido: essas caixas vivem em card claro, e um fundo colorido translúcido repetiria o erro de contraste do ADR-042/053 (2ª rodada). Aplicado nas duas categorias que já tinham CSS compartilhado (mesmo padrão do ADR-056 — 1 arquivo cobre todas as ferramentas da categoria):

- **Matemática e Finanças** (`mathfinance-shared.css`) — verde `#34d399`, `.result` ganha fundo claro (era cinza neutro) + borda/brilho verde + texto de destaque (`strong`) na cor verde escura.
- **Produtividade** (`productivity-shared.css`) — vermelho-coral `#f87171`, mesmo tratamento.
- **Dev Tools** (`devtools-shared.css`, retrofit) — a janela de terminal do ADR-056 tinha borda/sombra neutras (branco translúcido); trocada pela cor violeta `#a78bfa` da categoria, pro mesmo destaque colorido também aparecer ali.

Como cada arquivo CSS já é exclusivo de uma categoria, a cor é um valor fixo (não precisa de JS/estilo inline dinâmico) — zero mudança de JSX em qualquer ferramenta.

## Motivo

Nenhuma categoria nova precisou de decisão de cor: reaproveita a mesma paleta já usada nos menus/home/Investidor (ADR-053/055), então uma categoria tem sempre a mesma cor em qualquer lugar do site que ela apareça.

**Utilitários, Imagens, PDF e Áudio/Vídeo não têm CSS compartilhado entre suas ferramentas** (cada uma tem seu próprio arquivo `.css`) — diferente de Dev Tools/Matemática/Produtividade. Estender o mesmo destaque a essas categorias exige editar cada ferramenta individualmente (dezenas de arquivos), não uma mudança de arquivo único — registrado como próximo passo, não incluído nesta ADR.

## Verificação

Nenhum teste quebrou — mudança puramente de CSS (nenhum `.tsx` tocado), `tsc`/lint limpos. Verificado num navegador real (Playwright): calculadora de porcentagem (verde), calculadora de idade (vermelho-coral), formatador de JSON (violeta, terminal do ADR-056 com o novo brilho) — bordas e sombras sutis, mas perceptíveis, na cor certa de cada categoria.

## Consequências

- Pendente: mesmo destaque nas categorias sem CSS compartilhado (Utilitários ~19 ferramentas, Imagens ~10, PDF ~11, Áudio/Vídeo ~13) — trabalho arquivo por arquivo, registrado como continuação, não feito aqui.
- Qualquer ferramenta nova em Matemática/Finanças, Produtividade ou Dev Tools herda o destaque automaticamente, sem precisar de CSS próprio pra isso.
