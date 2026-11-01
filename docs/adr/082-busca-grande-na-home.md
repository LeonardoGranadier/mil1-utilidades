# ADR-082 — Busca grande na home ("O que você quer fazer hoje?") e ajustes na pontuação da busca

**Status:** aceito

## Contexto

Segundo passo do plano de descoberta de ferramentas (ADR-081). A busca do cabeçalho é pequena e, no celular, fica escondida dentro do menu lateral. Na home, a primeira coisa que o visitante vê depois do título é o baixador de vídeo, e em seguida 90 cards. Quem chega querendo outra coisa precisa rolar ou adivinhar a categoria.

Ao testar frases novas no campo grande, apareceram falhas na pontuação do ADR-081:

- "quanto custa um carro usado" punha a Tabela FIPE em último lugar: "quanto" contava como pista e puxava Porcentagem ("quanto é") e Contagem regressiva ("quanto falta");
- "quantos anos eu tenho": a palavra solta "ano" (do "ano novo" de outra ferramenta) passava na frente da Calculadora de idade, porque a camada palavra por palavra podia chegar a 55, acima dos degraus de frase de 50/45;
- "diminuir tamanho do pdf" dava o compressor de **imagem** em primeiro;
- "como deixar uma foto menor" devolvia 12 empates.

## Decisão

- **`SearchBar` ganha `variant="hero"`**: rótulo visível ("O que você quer fazer hoje?" / "What do you want to do today?"), placeholder com exemplos, campo mais alto com o brilho verde da identidade. É o mesmo componente, com a mesma busca, o mesmo teclado e a mesma acessibilidade (combobox/listbox). Só muda a apresentação. As strings novas ficam em `search.heroLabel` / `search.heroPlaceholder` (`utils/i18n.ts`).
- **Posição**: na home (`AllToolsDirectory`), logo abaixo do título e do subtítulo, antes do baixador de vídeo. O baixador continua em destaque, logo em seguida. A busca do cabeçalho continua existindo, porque serve as outras páginas. No celular, a busca grande é a única à vista.
- Fonte de 16px no campo: abaixo disso o iOS dá zoom ao focar.
- **Ajustes na pontuação** (`utils/toolSearch.ts`, revisam o ADR-081):
  - Palavras de pergunta viram stopwords (quanto/quantos, qual, onde, quando…, e "tenho", "saber"). Frases como "quantos anos" continuam funcionando pela regra seguinte.
  - Degrau novo de **45**: a frase digitada **contém** uma palavra-chave composta inteira ("quantos anos eu tenho" contém "quantos anos"; "quanto custa um carro usado" contém "carro usado"). Só palavras-chave com mais de uma palavra e com borda de palavra, para que "ano novo" não bata dentro de "plano novo".
  - Teto da camada palavra por palavra de 55 para **44**: qualquer correspondência forte de frase (45 ou mais) sempre vence palavras soltas.
  - **Desempate**: em notas iguais, ganha a ferramenta que bate com mais palavras da frase. "diminuir tamanho do pdf" empata em 45 entre imagem e PDF, e o "pdf" no nome desempata a favor do Comprimir PDF.
- **Palavras-chave corrigidas**: a Contagem regressiva é um timer de minutos, não contagem até uma data. "Natal" e "ano novo" não entram nela, e "quantos dias faltam pro natal" vai para Diferença entre datas. FIPE ganhou "carro usado", "quanto vale" e "valor do carro". Compressor e redimensionador de imagem e Comprimir PDF ganharam "menor", "mais leve" e "pesada/pesado".

## Verificação

- Testes novos: variante hero (rótulo visível, placeholder, frase + Enter abre a ferramenta), busca grande presente na home, degrau de 45 com borda de palavra, teto de 44, e consultas reais: "quanto custa um carro usado" → FIPE, "quantos anos eu tenho" → Idade, "quantos dias faltam pro natal" → Diferença entre datas, "diminuir tamanho do pdf" → Comprimir PDF, "como deixar uma foto menor" → exatamente redimensionar e comprimir imagem, "qual meu ip" → Localizador de IP. Suíte do frontend: 846/846. `tsc -b` e `oxlint` limpos.
- Navegador real (Vite local, Playwright), a 1280 px e a 360 px: campo visível abaixo do título; "pdf" lista as 11 de PDF; o menu de resultados fica por cima do card do baixador (ponto testado com `elementFromPoint`); sem rolagem horizontal.

## Consequências

- Na home, em telas largas, há duas buscas (cabeçalho e home). Aceito: a do cabeçalho é a das outras páginas, e esconder só na home mudaria o layout do cabeçalho de uma página para outra.
- Mudança de peso na busca deve vir com consulta real no teste do catálogo, porque nos dois ADRs os erros só apareceram com frases reais.
- O site não tem conversor de Word para PDF. "transformar word em pdf" mostra ferramentas de PDF genéricas. Fica como candidata a ferramenta nova, junto com o leitor de QR Code (ADR-081).
- Próximo passo do plano: favoritas e recentes no alto da home.
