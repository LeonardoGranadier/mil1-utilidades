# ADR-133 — Mapa-múndi clicável e comparador com até 4 lugares

- **Status:** aceito
- **Data:** 2026-12-26

## Contexto

O Raio-x dos países só tinha uma lista de 193 nomes, e o Comparador de lugares parava em dois.

## Decisão

- **Contornos próprios**, gerados do Natural Earth 1:10m (domínio público, versão fixa) por `frontend/scripts/build-country-shapes.mjs`. Sem biblioteca de mapas nem consulta a terceiros, como no ADR-104.
- **Fronteiras do ponto de vista do Brasil**, variante que o próprio Natural Earth publica. A versão padrão mostra quem controla o território, e coloca a Crimeia na Rússia e o Saara Ocidental no Marrocos.
- **Fronteira comum simplificada uma vez só**, para não abrir frestas entre vizinhos. O arquivo tem cerca de 60 KB comprimido e só é baixado por quem abre a ferramenta.
- **Países pequenos demais viram pontos.** O toque escolhe o ponto mais próximo, com folga maior no mar.
- **Zoom por continente em uma lista**, em vez de arrastar e pinçar: não briga com a rolagem da página no celular.
- **Só os 193 países da lista abrem dados.** Os outros territórios são desenhados, e o toque explica por que não abrem.
- **O mapa é escondido de leitores de tela e do teclado**, porque a lista faz a mesma escolha.
- **Comparador de 2 a 4 lugares.** Com 3 ou mais, "quantas vezes" compara o maior com o menor. No celular, cada dado vira um bloco de duas colunas, sem rolagem lateral.

## Consequências

- Para atualizar as fronteiras, trocar a versão no gerador e rodar de novo. O teste `mapRegions.spec.ts` confere se todos os países têm contorno e se os pontos cabem no continente deles.
- A tela informa a fonte e o ponto de vista das fronteiras.
