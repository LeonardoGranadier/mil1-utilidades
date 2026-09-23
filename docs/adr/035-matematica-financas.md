# ADR-035 — Categoria "Matemática e Finanças", 8 ferramentas, 100% client-side

**Status:** aceito

## Contexto

Segundo item extraído da triagem de um prompt externo (GPT) que o usuário trouxe para avaliação (`SKILL.md` §106.1) — mesma origem do ADR-034 (Dev Tools). A lista original do prompt tinha: porcentagem, regra de três, média, desconto, juros simples/compostos, financiamento, empréstimo, margem de lucro, markup, preço de venda, parcelas.

## Decisão

Categoria nova, "Matemática e Finanças" (`matematica-financas`), 8 ferramentas — consolidando a lista original onde fazia sentido (ver Motivo), 100% client-side, sem dependência nova:

- **Calculadora de porcentagem** (`porcentagem`): 3 modos — "quanto é X% de Y", "X é que % de Y", "aumentar/diminuir um valor em X%".
- **Regra de três** (`regra-de-tres`): proporção direta ou inversa.
- **Calculadora de média** (`media`): simples ou ponderada (par "valor,peso" por linha).
- **Calculadora de desconto** (`desconto`): a partir do % de desconto, ou a partir do preço final (descobre o % aplicado).
- **Margem de lucro e markup** (`margem-markup`): a partir de custo+preço (mostra os dois indicadores), ou preço de venda a partir do custo e uma margem/markup-alvo.
- **Juros simples** (`juros-simples`) e **juros compostos** (`juros-compostos`): valor inicial, taxa por período, número de períodos.
- **Financiamento/empréstimo** (`financiamento`): Tabela Price (parcela fixa) — cobre também "empréstimo" e "parcelas" da lista original, mesmo cálculo.

Categoria ganha `groups` — "Matemática", "Preços", "Juros e financiamento".

## Motivo

### Consolidação: financiamento + empréstimo + parcelas viram 1 ferramenta

A lista original do prompt tratava "financiamento", "empréstimo" e "calculadora de parcelas" como itens separados, mas os três resolvem o mesmo problema com a mesma matemática — parcela fixa via Tabela Price (sistema de amortização francês), o padrão usado na esmagadora maioria dos financiamentos/empréstimos no Brasil. Manter como 3 ferramentas duplicaria formulário e lógica sem nenhum ganho real para o usuário.

### Consolidação: margem de lucro + markup + "preço de venda" viram 1 ferramenta

Margem (lucro sobre o **preço** de venda) e markup (lucro sobre o **custo**) são conceitos frequentemente confundidos — e o pedido original de "preço de venda" é só a mesma conta invertida (dado o custo e uma meta de margem OU markup, qual o preço?). Uma ferramenta só com 3 modos evita triplicar o mesmo assunto em telas separadas e ainda reforça a diferença entre os dois indicadores (a UI mostra os dois lado a lado quando calculados a partir de custo+preço).

### Fórmulas explícitas, parâmetros editáveis

Seguindo uma recomendação correta do próprio prompt original (§16 da versão dele): cada ferramenta mostra o resultado com os rótulos das variáveis visíveis (não só um número solto), e todo campo é editável para o usuário testar cenários diferentes — nenhuma calculadora "caixa-preta".

## Verificação

**Bug real de arredondamento pego no teste, não na lógica**: `applyPercentChange(100, 10, 'increase')` resulta em `110.00000000000001` (imprecisão de ponto flutuante de `100 * 1.1` em JS) — o teste unitário original comparava com `toBe(110)` (igualdade exata) e falhava; corrigido para `toBeCloseTo`. Na UI isso nunca aparece: os componentes formatam número com `toLocaleString('pt-BR', { maximumFractionDigits: 4 })`, que arredonda para exibição — mas o teste pegou a imprecisão real do float antes que virasse um "quase-bug" silencioso em algum cálculo futuro que dependesse de igualdade exata.

32 testes de lógica pura (`utils/*.spec.ts`) + 25 de componente, todos sem mock (matemática pura, sem I/O). Suíte completa do frontend: 91 arquivos/315 testes, `tsc`/lint/build de produção limpos. Bundle principal cresce ~5,3KB gzip pras 8 ferramentas juntas.

**Mesma limitação do ADR-034**: sem acesso à extensão do Chrome nesta sessão, a verificação ficou nos testes de componente (render real via React Testing Library) e build limpo — não em inspeção visual num navegador de verdade.

## Consequências

- `docs/API.md` não ganha entrada nova — categoria inteira sem backend.
- `SKILL.md` §106.1: Matemática/Finanças considerado implementado. Restam: geradores adicionais, produtividade, busca global, favoritos/histórico local, PWA.
