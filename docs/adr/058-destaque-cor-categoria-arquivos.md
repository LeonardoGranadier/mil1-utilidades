# ADR-058 — Destaque na cor da categoria nas caixas de resultado (Imagens, PDF, Áudio/Vídeo)

**Status:** aceito

## Contexto

Continuação do ADR-057: usuário confirmou que o destaque colorido ficou bom em Matemática/Finanças, Produtividade e Dev Tools, e pediu pra estender às categorias "onde anexamos arquivos" — Imagens, PDF e Áudio/Vídeo (as categorias baseadas em upload de arquivo, diferente das de puro texto/número já cobertas).

## Decisão

Mesmo destaque (borda + brilho na cor da categoria, `utils/categoryAccents.ts`) aplicado a `.result` em **31 arquivos CSS**, um por ferramenta — essas 3 categorias **não têm CSS compartilhado** entre suas ferramentas (diferente de Dev Tools/Matemática/Produtividade), então cada uma precisou da própria edição:

- **Imagens** (9 arquivos) — rosa `#f472b6`.
- **PDF** (11 arquivos) — laranja `#fb923c`.
- **Áudio e vídeo** (12 arquivos, pastas `audio/` e `video/` — mesma categoria no site) — azul `#38bdf8`.

Levantado antes o formato real de `.result` nas 31 ferramentas: sempre a mesma forma (`.{tool}-form .result { margin-top: ...px; [text-align]?; }`), a maioria **sem nenhum fundo/borda própria** — o "resultado" hoje é só um `<img>`/`<video>`/`<audio>`/botão de download flutuando com uma margem, sem caixa visual nenhuma ao redor (diferente do Dev Tools, que já tinha uma caixa cinza antes do ADR-056). Como a edição é idêntica e mecânica em todos os 31 arquivos (mesmas 5 linhas, só a cor muda por categoria), feita via um script Node que localiza a primeira regra `.result {` de cada arquivo e insere as declarações antes do fechamento — evita editar 31 arquivos manualmente um por um.

Declarações adicionadas em cada `.result`: `padding: 14px 16px; border-radius: 10px; background: var(--surface); border: 1px solid rgba(<cor>, 0.4); box-shadow: 0 4px 16px rgba(<cor>, 0.18);` — mantendo as propriedades que já existiam (`margin-top`, `text-align`, etc.).

## Motivo

Como a maioria dessas 31 caixas de resultado não tinha nenhum estilo de "caixa" antes (só um elemento solto), este destaque não é só cosmético — dá pela primeira vez um contêiner visual reconhecível ao resultado de ferramentas como "Juntar PDFs" (que hoje só mostra um botão de download sem nenhum agrupamento visual antes desta ADR).

## Verificação

Diff revisado antes de rodar qualquer teste: exatamente 5 linhas adicionadas por arquivo, mesma estrutura em todos os 31 — nenhuma regra pré-existente alterada ou removida. `tsc`/lint limpos (zero `.tsx` tocado). Suíte completa do frontend sem alteração (mudança puramente de CSS). Verificado num navegador real (Playwright): duas ferramentas 100% client-side de Imagens (Redimensionar — canvas com a imagem dentro do card rosa; Paleta de cores — grade de swatches dentro do mesmo card) e, de ponta a ponta contra o backend real, "Juntar PDFs" (2 PDFs de teste mesclados de verdade, botão de download agora dentro do card laranja).

## Consequências

- Todas as ~90 ferramentas do catálogo (Dev Tools, Matemática/Finanças, Produtividade via CSS compartilhado — ADR-056/057; Imagens/PDF/Áudio-Vídeo via edição individual — esta ADR) têm agora o mesmo destaque de cor por categoria nas caixas de resultado. Só falta Utilitários (~19 ferramentas, sem CSS compartilhado, mesmo trabalho arquivo por arquivo desta ADR) e Investidor (já tem tratamento próprio — ADR-054/055).
- Uma ferramenta nova nessas 3 categorias precisa lembrar de adicionar o destaque manualmente ao próprio CSS (copiar as 5 linhas, cor certa da categoria) — não há CSS compartilhado que aplique isso automaticamente, diferente de Dev Tools/Matemática/Produtividade.
