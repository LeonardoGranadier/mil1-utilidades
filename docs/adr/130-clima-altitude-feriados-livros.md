# ADR-130 — Clima do passado, altitude, feriados do mundo e livros

**Status:** aceito

## Decisão

- As cinco ferramentas consultam **direto do navegador**: Open-Meteo (clima e altitude), Nager.Date (feriados), Open Library e BrasilAPI (livros). Todas liberam CORS e não pedem chave.
- **Clima de uma cidade** é a média dos últimos 10 anos completos, calculada no navegador a partir dos dias. Uma consulta de 10 anos conta como 78 no limite do Open-Meteo (600 por minuto e por visitante), então 30 anos sairiam caros. A tela diz o período e que a média oficial é outra.
- **Clima do passado** é reconstrução (ERA5), não medição de estação, e a tela diz isso.
- **Altitude** é a média de um quadrado de 90 m; picos saem mais baixos. Pressão e fervura são calculadas pela atmosfera padrão.
- **Feriados**: o serviço aceita 50 anos para trás e para a frente. Regionais, facultativos e datas sem folga aparecem com aviso e ficam fora da contagem nacional. Os nomes mais comuns têm tradução; os outros ficam em inglês, com o nome local.
- **ISBN** é conferido pelo dígito verificador e procurado nas duas bases ao mesmo tempo. A brasileira conhece melhor editora, ano e páginas; a Open Library, a obra e a capa. Só se diz "não encontrado" quando as duas responderam. A capa só aparece se for daquela edição.

## Consequências

- A Open Library não aceita uso pesado: há uma consulta por clique, sem busca enquanto se digita.
- Autores podem aparecer em outro alfabeto; os nomes alternativos da base têm erros e não foram usados.
