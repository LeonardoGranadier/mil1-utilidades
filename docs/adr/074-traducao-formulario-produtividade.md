# ADR-074 — Tradução EN do formulário: categoria Produtividade

**Status:** aceito

## Contexto

Quarta rodada da tradução do texto de dentro do formulário (molde do ADR-068, repetido nos ADR-069 e 073). Produtividade era a menor das 6 categorias que faltavam: 8 ferramentas (Pomodoro, Cronômetro, Contagem regressiva, Diferença entre datas, Calculadora de idade, Dias úteis, Calendário, Conversor de unidades). Todas rodam só no navegador, então não há erro de backend envolvido.

Três pontos eram novos em relação às rodadas anteriores:

- **Calendário**: o nome do mês vinha de `monthLabel`, que usava `toLocaleDateString('pt-BR')` fixo, e os dias da semana estavam fixos em PT.
- **Conversor de unidades**: os nomes das unidades ficam em `utils/unitConverter.ts` (`UNIT_LABELS`, em PT) e o resultado era formatado com `pt-BR` fixo.
- **Erros vindos de utils do frontend**: o ADR-069 deixou isso de fora porque pedia um refactor para códigos de erro. Aqui o único erro que a interface consegue disparar é "data de nascimento no futuro", na Calculadora de idade.

## Decisão

1. **Os 8 formulários** seguem o molde: dicionário `TEXT` co-locado, lido via `useLanguage()`. Textos com número interpolado (`ano(s)`, `ciclo(s)`, "Faltam N dia(s)…") viram funções dentro do `TEXT`, mantendo o estilo `(s)` do PT também em EN (`year(s)`). O `<h3>` em EN é igual ao nome do ADR-067 (por isso "Business days", embora o `<h3>` em PT continue "Dias úteis entre datas").
2. **Datas e números seguem o idioma** (regra do ADR-073): `monthLabel(year, month, locale = 'pt-BR')` ganhou o parâmetro, e o padrão mantém o comportamento antigo. `formatNumber` do conversor recebe o `locale` do `TEXT`. A semana continua começando no domingo nos dois idiomas, como nos EUA e no Brasil.
3. **Nomes de unidade em EN ficam no formulário** (`UNIT_LABELS_EN`), com as mesmas chaves de `UNIT_LABELS`. Os `value` dos `<select>` (`km`, `length`…) não mudam, e há um teste que garante isso.
4. **`calculateAge` passa a devolver um `reason` estável** (`invalid-birth`, `invalid-as-of`, `future-birth`) junto do `error` em PT, que continua existindo. O formulário escolhe a mensagem pelo `reason`. É o primeiro passo da pendência "códigos de erro nos utils" e foi feito só onde a interface alcança o erro.
5. **Utils com um único erro** (`dateDifference`, `countBusinessDays`: datas inválidas; `convertUnit`: unidade fora da categoria) não ganharam código: o formulário mostra a própria mensagem traduzida no lugar de `calc.error`. Pela interface esses erros não acontecem, porque os campos são `type="date"`, o botão fica desabilitado quando estão vazios e o `<select>` só oferece unidades válidas.

**Fora de escopo**: o formato visual dos `<input type="date">` (dd/mm/aaaa ou mm/dd/yyyy) é decidido pelo navegador conforme o idioma do sistema, não pelo site.

## Verificação

- `tsc -b`/`oxlint`: limpos. Testes de Produtividade: 33/33, sendo 8 novos em EN, um por formulário. Os testes em PT que já existiam passaram sem alteração.
- Navegador real (Playwright, sem backend porque é tudo local), nos dois idiomas: as 8 ferramentas exercitadas (cronômetros rodando, contagem de 3s chegando a "Time's up!", cálculos de datas, erro de nascimento no futuro, calendário "October 2026" / "Outubro de 2026", conversão `1,234.5 km = 1,234,500 m`). Os `value` das opções conferidos (`length=Length`). O botão de idioma troca a página de EN para PT na hora. Não houve erros de página além dos `fetch` para o backend local, que não estava rodando.

## Consequências

- Produtividade é a 4ª categoria com tradução completa. Faltam 5: Matemática e Finanças (9), PDF (11), Áudio e vídeo (11), Utilitários (17), Dev Tools (19).
- Fica um precedente leve para os erros dos utils: `reason` estável quando o util tem vários erros alcançáveis pela interface, e mensagem própria do formulário quando há um único erro.
