# ADR-102 — Categoria Geografia

**Status:** aceito

## Contexto

O dono do projeto gosta de geografia e aprovou um conjunto de ferramentas sobre o tema. As primeiras são o mapa do Brasil interativo e o quiz dos estados.

## Decisão

- **Categoria nova, "Geografia"**, em vez de mais itens em Utilitários, que já é a maior.
- **O contorno dos estados fica no site**, gerado uma vez da malha do IBGE por `scripts/build-brazil-map.mjs`. Ele quase nunca muda, e assim o quiz não depende de rede. São cerca de 22 KB comprimidos, carregados só ao abrir a categoria.
- **População, área, PIB e cidades vêm do IBGE na hora**, direto do navegador, como no ADR-101. Pede-se sempre o último período, e a tela mostra o ano.
- **Sem biblioteca de mapas:** são 27 desenhos SVG, sem zoom nem ruas.
- **O mapa é escondido dos leitores de tela**, porque a lista ao lado faz a mesma escolha em texto. Ela também resolve os estados pequenos demais para o dedo, como o DF.
- **Ilhas oceânicas fora do desenho:** encolheriam o resto do mapa.

## Consequência

Se o IBGE revisar a malha, é preciso rodar o script de novo. O IBGE vê o IP de quem abre o mapa, o que está na política de privacidade.
