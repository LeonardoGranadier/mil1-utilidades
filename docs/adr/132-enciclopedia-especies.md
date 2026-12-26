# ADR-132 — Enciclopédia de animais e plantas

**Status:** aceito

## Decisão

- **iNaturalist** dá a busca, os nomes populares, as fotos, o resumo da Wikipédia e a classificação. **GBIF** dá o mapa, os países, os estados do Brasil e a categoria da IUCN. As duas são consultadas direto do navegador, sem chave.
- **Licença foto a foto.** Só aparecem fotos CC0, CC BY, CC BY-SA, CC BY-NC e CC BY-NC-SA, com autor, licença e link embaixo. Ficam de fora as de direitos reservados, as "ND" e as sem autor conhecido. A foto aparece inteira, sem corte.
- **As licenças "NC" dependem de o site não ter anúncio nem assinatura**, como o Open-Meteo. Se isso mudar, é preciso tirar `cc-by-nc` e `cc-by-nc-sa` de `utils/species.ts`; muitas espécies ficariam sem foto.
- **A lista de resultados usa ícones, não fotos**, porque cada miniatura também pediria crédito.
- **Nomes do Brasil**: a busca em português informa o lugar "Brasil". Sem isso, a onça vinha como "Jaguar". Os resultados são reordenados: nome igual primeiro e, no empate, a espécie mais observada.
- **O mapa mostra registros, não a distribuição natural**, e a tela diz isso. Os estados seguem a numeração do GADM.
- A busca só acontece ao clicar, nunca enquanto se digita.

## Consequências

- O resumo é o começo do artigo da Wikipédia (CC BY-SA), com crédito e link.
- A página avisa que não serve para decidir se algo é comestível nem para tratar picada.
