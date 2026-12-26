# ADR-129 — Conversores que rodam só no navegador

**Status:** aceito

## Decisão

- XML ↔ JSON, JSON → Java, sub-rede IPv4, bases numéricas e armazenamento, **sem biblioteca nova e sem enviar nada**.
- **XML → JSON** usa o `DOMParser` do navegador. Atributo vira chave com `@`, texto junto de elementos vira `#text`, e elemento repetido vira lista. Os valores continuam texto, para não perder zeros à esquerda. XML com `<!ENTITY` é recusado, porque entidades próprias podem se multiplicar até travar a página.
- **JSON → XML** recusa chave que não serve como nome de elemento, em vez de trocá-la em silêncio.
- **JSON → Java** escolhe o tipo pelo valor (`int`, `long`, `BigInteger`, `double`) e usa `Integer` e semelhantes quando o campo pode faltar. `@JsonProperty` (Jackson) só aparece quando o nome precisa mudar. O código gerado foi compilado com `javac` nos dois formatos.
- **Bases** usam `BigInt`; `parseInt` arredonda acima de 2^53.
- A leitura de JSON que guarda os dígitos (ADR-127) foi para `utils/jsonNumbers.ts`, usada também pelo CSV.

## Consequência

XML com texto entre elementos ou nomes intercalados não volta idêntico depois de ida e volta.
