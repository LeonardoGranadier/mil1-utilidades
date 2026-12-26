# ADR-131 — Falhas em bibliotecas, comparação e pacote Python

**Status:** aceito

## Decisão

- **OSV.dev** (falhas), **deps.dev** (versões, licença, GitHub), **PyPI** e **npm** são consultados direto do navegador. Todos liberam CORS e não pedem chave.
- **O arquivo colado é lido no navegador.** Saem dele só nomes e versões. A tela avisa que nomes de bibliotecas internas também seriam enviados.
- **O OSV responde "sem falhas" para uma biblioteca que não existe.** Por isso, cada uma sem falhas é confirmada no deps.dev; a que não existe aparece à parte, e nunca como segura.
- **Falha repetida conta uma vez**: no Python, a mesma vem do GitHub (GHSA) e do PyPI (PYSEC). O Django 3.2 tinha 72 registros e 44 falhas.
- **Versão atual** é a final mais nova, porque o deps.dev aponta uma beta como padrão em alguns casos do Maven.
- **Sem versão no texto, não há busca.** No Maven com Spring Boot, a tela sugere colar o resultado de `mvn dependency:list`.
- **Dependências diretas** vêm do npm e do PyPI: o deps.dev demora a calcular as das versões novas.
- Limite de 300 bibliotecas por vez, com 6 pedidos simultâneos.

## Consequências

- Os downloads do PyPI ficam de fora: o pypistats não libera CORS.
- A comparação de versões usa os números e trata versões de teste como anteriores à final. Não cobre todas as regras de cada linguagem.
- Não substitui `mvn dependency-check`, `npm audit` ou `pip-audit` no projeto.
