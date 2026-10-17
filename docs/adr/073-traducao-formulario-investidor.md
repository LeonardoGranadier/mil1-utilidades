# ADR-073 — Tradução EN do formulário: categoria Investidor + formato de números por idioma

**Status:** aceito

## Contexto

Terceira rodada da tradução do texto de dentro do formulário (molde do ADR-068, repetido no ADR-069). A categoria **Investidor** tem 4 itens: a visão geral (já traduzida em 2026-10-03, `d10c40e`) e 3 ferramentas: Cotação, Comparador e Ranking do dia. É a menor categoria que faltava, por isso veio primeiro.

Ao contrário de Links e Imagens, estas ferramentas mostram **números formatados** (preço, variação, P/L, LPA). Até agora todos usavam `toLocaleString('pt-BR')` fixo, então uma tela em inglês mostraria `R$ 1.234,50` e `-1,99%`. Nenhuma rodada anterior tinha tratado isso.

## Decisão

1. **Os 3 formulários** seguem o molde: dicionário `TEXT` co-locado, lido via `useLanguage()`. Traduzidos: título (`<h3>`, igual ao nome em EN do ADR-067), label `sr-only` do ticker, placeholders, texto dos botões (normal/carregando), "+ Adicionar ticker", `aria-label` de "Remover ticker N", cabeçalhos da tabela do comparador, rótulos dos detalhes (P/L → P/E, LPA → EPS), opções do `<select>` do ranking, "Ver todos", dica de fonte/aviso de "não é recomendação de investimento" e o fallback "Erro desconhecido".
2. **Números seguem o idioma**: `TEXT` ganha um campo `locale` (`pt-BR` / `en-US`), e as funções `formatMoney`/`formatPercent`/`formatPrice` passam a recebê-lo. Muda **só a pontuação**: a moeda continua a que a brapi devolve (BRL), então em EN aparece `R$1,234.50` e `+4.04%`. Não há conversão de câmbio, que seria outra ferramenta e outra fonte de dados. É a regra para as próximas rodadas com números (Matemática e Finanças, Utilitários).
3. **Os `value` do `<select>` do ranking (`altas`/`baixas`/`volume`) não mudam**, porque são parâmetros da API. Só o texto visível da opção é traduzido. Há um teste que garante isso.

**Fora de escopo**: as mensagens de erro do backend (ex.: "Ticker não encontrado.") continuam em PT, como já registrado no ADR-068. Nomes de empresas vêm da brapi como estão.

## Verificação

- `tsc -b`/`oxlint`: limpos. Suíte completa: 710/710 (174 arquivos), com 3 testes novos em EN, um por formulário: textos, pontuação `en-US`, e o ranking em EN ainda enviando `'baixas'` à API.
- Navegador real (Playwright, idioma EN, backend local consultando a brapi de verdade): Cotação de PETR4 (`R$59.68 +4.04%`, "Day's low/high", "P/E", "EPS"), Comparador PETR4×VALE3 com cabeçalhos em EN, Ranking "Top losers" (7 itens, por isso sem "See all", que é o comportamento esperado) e "Most traded" (10 itens, com "See all"). Voltando para PT, a mesma página aparece em português. Nenhum erro de página.

## Consequências

- Investidor é a 3ª categoria com tradução completa (exceto erros do backend). Faltam 6: Produtividade (8), Matemática e Finanças (9), PDF (11), Áudio e vídeo (12; "Baixar vídeo por link" já traduzido), Utilitários (17), Dev Tools (19).
- Fica definida a regra de números por idioma (só pontuação, sem conversão de moeda) para as rodadas seguintes.
