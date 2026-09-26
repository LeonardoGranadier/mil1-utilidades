# ADR-059 — Destaque na cor da categoria em Utilitários (fecha a cobertura do catálogo)

**Status:** aceito

## Contexto

Última fatia do pedido do usuário (ADR-057/058): estender o destaque de cor por categoria (borda + brilho, `utils/categoryAccents.ts`) pra Utilitários — a categoria que faltava, também sem CSS compartilhado entre suas 17-19 ferramentas.

## Decisão

Cor âmbar `#fbbf24` (rgb `251, 191, 36`) aplicada em `.result` nos 17 arquivos CSS de Utilitários que têm caixa de resultado. Diferente de Imagens/PDF/Áudio-Vídeo (ADR-058, onde a maioria não tinha nenhum estilo de caixa), Utilitários já tinha um mix: algumas ferramentas já usavam um fundo roxo genérico translúcido (`rgba(109, 40, 217, 0.06)`, leftover de antes de existir cor por categoria) que foi trocado por `var(--surface)`; outras não tinham fundo/padding/border-radius nenhum (mesma situação do ADR-058) e ganharam os três; duas (validador de CPF/CNPJ, validador de e-mail) têm estados semânticos verde/vermelho (`.result.valid`/`.result.invalid`) que **não foram tocados** — só a borda/brilho âmbar foi adicionada à regra base, então o anel âmbar continua visível ao redor do verde/vermelho de validação sem competir com o significado da cor.

Mesmo mecanismo do ADR-058 (script Node que localiza a primeira regra `.result {` de cada arquivo), com uma checagem a mais: se já existe `padding`/`border-radius` na regra, não duplica: só adiciona o que falta + a borda/brilho, sempre.

## Motivo

### Achado real: checagem de "já tem padding" não olha o valor, só a presença da propriedade

O script verifica só se a palavra `padding:` aparece no bloco, não se o valor é utilizável. Em `feriados-form.css`, a lista de feriados (`<ul>`) já tinha `padding: 0` (intencional, pro item de baixo controlar o próprio respiro) — o script viu "já tem padding" e não adicionou nada, deixando os itens da lista colados na nova borda âmbar. Achado só numa captura de tela real (contra a API de feriados de verdade, 2026), não no diff do script. Corrigido manualmente pra `padding: 8px` nesse arquivo específico — os outros 16 não tinham esse problema (conferido um a um no diff antes de aceitar).

## Verificação

Diff de todos os 17 arquivos revisado antes de qualquer teste — 16 seguiram o script sem ajuste, 1 (`FeriadosForm.css`) corrigido manualmente pelo motivo acima. `tsc`/lint limpos (zero `.tsx` tocado). Suíte completa do frontend sem alteração. Verificado num navegador real: gerador de senha, validador de CPF/CNPJ (confirmando que o verde de "válido" continua intacto com o anel âmbar ao redor), número por extenso, gerador de números aleatórios (todos client-side) e, contra o backend real, feriados nacionais de 2026 (confirmando o ajuste de padding).

## Consequências

- **Fecha a cobertura do destaque de cor por categoria em 100% do catálogo** (~90 ferramentas): Dev Tools/Matemática/Produtividade via CSS compartilhado (ADR-056/057), Imagens/PDF/Áudio-Vídeo/Utilitários via edição individual (ADR-058/059), Investidor/menus/home via vidro escuro (ADR-053/055).
- Pattern a lembrar pra qualquer script de edição em massa futuro: checar a *presença* de uma propriedade CSS não é o mesmo que checar se o *valor* já serve ao novo propósito — vale a pena revisar o diff completo, não só confiar no relatório do script, antes de aceitar.
