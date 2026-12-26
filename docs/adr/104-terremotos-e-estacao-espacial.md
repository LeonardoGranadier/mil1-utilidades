# ADR-104 — Terremotos e Estação Espacial

**Status:** aceito

## Contexto

Terceiro pacote da categoria Geografia (ADR-102, ADR-103). As duas ferramentas mostram pontos em um mapa-múndi com dados que mudam o tempo todo.

## Decisão

- **Mapa-múndi próprio**, um traçado SVG gerado do Natural Earth (domínio público) por `frontend/scripts/build-world-map.mjs`. Sem biblioteca de mapas nem servidor de imagens de terceiros.
- **Terremotos do USGS**, direto do navegador. São dois recortes prontos: 24 horas com magnitude 2,5 ou mais, e 7 dias com 4,5 ou mais. A tela avisa que não é sistema de alerta.
- **Estação Espacial pelo wheretheiss.at**, direto do navegador. São dois pedidos a cada 5 segundos (posição e país embaixo), cerca de 120 a cada 5 minutos, para um limite de 350. Aba em segundo plano não consulta.
- **O toque no mapa escolhe o terremoto mais próximo**, porque no celular os círculos são menores que um dedo. A lista em texto traz a mesma informação para teclado e leitor de tela.

## Consequência

O wheretheiss.at é um serviço pequeno, sem garantia. Se cair, a tela avisa, guarda a última posição e continua tentando. A alternativa seria calcular a órbita no navegador com os elementos do CelesTrak.
