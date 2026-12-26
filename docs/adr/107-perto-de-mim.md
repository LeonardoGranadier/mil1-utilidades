# ADR-107 — O que tem perto de mim

**Status:** aceito

## Contexto

Sexto pacote da categoria Geografia e a primeira ferramenta do site que pode usar a localização da pessoa. A Wikipédia tem busca por proximidade, gratuita e com CORS liberado.

## Decisão

- **A localização só é lida depois de um clique**, e o navegador ainda pede permissão. O aviso do que será feito aparece antes do botão.
- **O ponto vai arredondado para três casas decimais** (cerca de 100 m), direto do navegador para a Wikipédia. Nosso servidor não recebe nada, e nada é guardado. A distância é calculada no navegador, com o ponto exato.
- **Sempre há a alternativa de escolher uma cidade**, com as coordenadas que já estão no site (ADR-106).
- **Links montados pelo id do artigo** e miniaturas só de `wikimedia.org`, para a resposta da API não levar a outro endereço.
- **Versão da Wikipédia conforme o idioma do site.**

## Consequência

A Wikipédia vê o IP e o ponto aproximado, o que está na política de privacidade. Cidades pequenas têm poucos artigos. Os cabeçalhos propostos para o frontend no ADR-094 precisam de `geolocation=(self)`.
