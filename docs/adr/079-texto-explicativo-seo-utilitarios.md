# ADR-079 — Texto explicativo por ferramenta (SEO): categoria Utilitários, e três correções encontradas

**Status:** aceito

## Contexto

Quarta rodada do ADR-075 (depois de PDF, Imagens e Áudio e vídeo): Utilitários, 17 ferramentas. Escolhida por atingir o público mais amplo (QR Code, gerador de senha, número por extenso, CEP, CNPJ, FIPE, câmbio). Como nas rodadas anteriores, cada fato foi conferido no código, e as consultas externas foram chamadas de verdade em produção. Isso revelou três bugs no frontend, corrigidos nesta mesma rodada por serem pequenos e contradizerem o que o texto precisava afirmar.

## Decisão

### Texto

- 17 entradas novas em `seoContent.ts` e a categoria `utilitarios` no teste de cobertura. Nova `LOCAL_UTILITY_FAQ` para os 10 validadores e geradores que não chamam `services/`.
- As 6 consultas (CEP, CNPJ, feriados, FIPE, câmbio, IP) dizem de onde vêm os dados, sem prometer privacidade que não verifiquei: o backend registra o caminho da requisição em log.
- Fatos conferidos nas respostas reais da produção:
  - a lista de feriados da BrasilAPI inclui Carnaval e Corpus Christi, que pela lei federal são pontos facultativos (virou FAQ);
  - o câmbio tem 30 moedas do BCE via Frankfurter, sem peso argentino, e a tela mostra o valor e a taxa unitária (não a data);
  - o FIPE mostra valor, marca e modelo, ano/combustível e mês de referência (não o código FIPE).
- Exemplos do número por extenso gerados pela própria lib `extenso`, não escritos de cabeça.
- Na revisão, antes de testar, corrigi três frases do rascunho que não batiam com o código: "código FIPE", "data da cotação" e "caracteres proibidos" (a validação de e-mail é a regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`).

### Correções

1. **Números aleatórios: o mínimo e o máximo tinham metade da chance.** O código usava `Math.random()` contínuo mais `toFixed()`. Medido de 1 a 5 em 1 milhão de sorteios: 12,5% para 1 e 5, 25% para os outros. Agora o sorteio é feito sobre a grade de valores possíveis (inteiros, ou múltiplos de 10^-casas): `low + floor(random × (high − low + 1))`, com chances iguais e extremos inclusos. O ruído de ponto flutuante é removido antes do `ceil`/`floor` (0,29 × 100). O "sem repetir" passou a conferir o tamanho exato do intervalo também com casas decimais, e um intervalo sem nenhum valor na precisão pedida (1,2 a 1,3 sem casas decimais) agora dá erro claro.
2. **Número por extenso: "1.000" virava "um".** `normalizeNumberInput` tratava qualquer ponto sem vírgula como decimal, então "1.500" saía "um inteiro e quinhentos milésimos" e "2.000.000" dava erro. Agora, sem vírgula, só pontos agrupando exatamente 3 dígitos (`^-?\d{1,3}(\.\d{3})+$`) contam como milhar; "1.5" e "1234.56" continuam decimais. Só esta ferramenta usa a função.
3. **Gerador de pessoas: a cidade do endereço e o campo `cidade` vinham de sorteios diferentes.** O bug era latente: o campo `cidade` não aparece na tela nem no Copiar hoje. Corrigido para um único sorteio, evitando o problema se o campo passar a ser exibido.

## Verificação

- Testes novos:
  - distribuição uniforme de 1 a 5 com 200 mil sorteios (faixa de 19 a 21%);
  - 1000 de 1000 sem repetir;
  - grade decimal com os extremos;
  - intervalo vazio;
  - "1.000", "2.500.000" e "-1.500" como milhar, e "1.5", "12.34" e "1234.567" como decimal;
  - endereço e cidade/estado consistentes.
- Rodados contra o código antigo, os testes de distribuição, de intervalo vazio e de cidade falham.
- Suíte do frontend: 784/784. `tsc -b` e `oxlint` limpos.
- `npm run build`: "91 ferramentas (50 com texto explicativo)".
- nginx real + Playwright:
  - card nas 17 páginas, sem rolagem horizontal em 390px;
  - na interface de verdade, "1.000" vira "mil", "2.500.000" vira "dois milhões e quinhentos mil", R$ 1.234,56 sai certo, e 20 mil sorteios de 1 a 5 deram entre 19,7% e 20,2% para cada número.

## Consequências

- 50 de 91 ferramentas com texto. Faltam Dev Tools, Matemática e Finanças, Produtividade, Investidor e Links.
- **Visto durante a rodada, fora do nosso controle:** em 20/10/2026 a Tabela FIPE devolvia 502 em produção. O log mostra a BrasilAPI respondendo 500 porque a fonte de dados dela teve 429, e a própria BrasilAPI diz "Fonte de dados FIPE temporariamente indisponível". Em 19/10 funcionava. Nada mudou do nosso lado; acompanhar.
