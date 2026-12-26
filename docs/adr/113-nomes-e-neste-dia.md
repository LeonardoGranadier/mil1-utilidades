# ADR-113 — Popularidade de nomes e Neste dia na história

**Status:** aceito

## Decisão

- **Censo 2022 em vez do de 2010.** A API documentada do IBGE (`v2/censos/nomes`) para em 2010. A `v3/nomes/2022` tem os dados novos, mas não achamos documentação oficial dela, só projetos que a usam. A leitura é validada, e a tela trata a falha.
- **HTTP 404 quer dizer "nome não divulgado"**, não erro.
- **Só o primeiro nome**, sem acento, como o IBGE conta.
- **A Wikipédia responde no idioma do site**, um tipo de lista por vez, para baixar menos.
- **Só imagens do Wikimedia Commons** (`/wikipedia/commons/`). A Wikipédia em inglês também hospeda imagens não livres.
- **Links montados por nós** a partir do título, para nunca saírem da Wikipédia.
- **Grupo "Curiosidades" em Utilitários**, em vez de uma categoria nova com duas ferramentas.

## Consequência

Se o IBGE mudar a `v3`, a alternativa é a `v2`, com dados de 2010.
