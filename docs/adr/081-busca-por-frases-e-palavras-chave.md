# ADR-081 — Busca entende frases e sinônimos (palavras-chave por ferramenta)

**Status:** aceito (pesos revistos no ADR-082: teto da camada palavra por palavra 44, degrau 45 para palavra-chave composta contida na frase, desempate, palavras de pergunta como stopwords)

## Contexto

Uma avaliação externa do site (sugestões do ChatGPT trazidas pelo usuário) apontou a descoberta de ferramentas como o ponto mais fraco: com 90 ferramentas, o usuário precisa saber o nome certo para achar a que quer. A busca global do ADR-038 só procurava o texto digitado, inteiro, dentro do nome, da categoria e do subtítulo. Por isso:

- frases naturais não achavam nada: "preciso tirar o fundo de uma foto", "quero transformar um áudio em texto";
- sinônimos comuns não achavam nada, ou achavam a ferramenta errada: "foto", "mp3", "tirar senha", "dólar", "sorteio";
- "pdf" parava em 8 resultados, mas a categoria PDF tem 11 ferramentas.

A ideia de um "assistente" com IA foi descartada para este passo: palavras-chave resolvem a maior parte dos casos sem custo por consulta e sem enviar o que o usuário digita a terceiros.

## Decisão

- **Palavras-chave num arquivo separado**: `frontend/src/utils/toolKeywords.ts`, um mapa `"categoriaId/ferramentaId" → string[]`, mesmo formato de favoritos, histórico e `toolTranslations.ts`. `tools.ts` não muda. As palavras-chave valem nos dois idiomas, PT e EN, porque são só sinônimos extras: um brasileiro com o site em EN que digita "comprimir" ainda acha a ferramenta. A lista inclui alguns termos em inglês.
- **Sem nomes de plataformas de vídeo** (YouTube, Instagram, TikTok): o YouTube bloqueia o servidor (testado no ADR-070), e a busca não deve prometer o que o baixador recusa. Um teste garante isso.
- **Busca em duas camadas** (`utils/toolSearch.ts`):
  1. Frase inteira, como no ADR-038 (nome exato 100, nome começa com o texto 80, nome contém 60, categoria contém 40, subtítulo contém 20), com um degrau novo: palavra-chave contém o texto, 50.
  2. Palavra por palavra, só quando a frase inteira não bateu. Tira as stopwords em PT e EN ("preciso", "quero", "o", "de", "uma"…), reduz o plural simples ("fotos" vira "foto") e soma o peso do melhor campo de cada palavra (nome 30, palavra-chave 25, categoria 15, subtítulo 10). O total é escalado até no máximo 55, abaixo de "nome contém" (60). Assim, uma correspondência da frase inteira sempre vence. Não exige todas as palavras, porque frases naturais quase sempre têm alguma que não está em lugar nenhum.
- **Prefixo só a partir de 4 letras** na camada palavra por palavra ("compri" acha "comprimir"; "cor" não acha "cortar"). Na camada da frase, "cor" continua achando "Cortar imagem" pelo "nome começa com", que é o autocompletar de quem ainda está digitando.
- **Corte de ruído**: um resultado que veio só da camada palavra por palavra precisa de pelo menos 60% da maior nota da busca. Sem isso, "tirar o fundo de uma foto" trazia o remover fundo (49) seguido de 11 ferramentas que só bateram em "foto" (15).
- **Limite de resultados de 8 para 12**: cabem as 11 ferramentas de PDF. A lista do `SearchBar` já tinha rolagem (`max-height: 320px`).

## Verificação

- Testes unitários com dados de exemplo para cada regra (frase com stopwords, plural, prefixo curto, corte de ruído, frase só de stopwords) e testes contra o catálogo real com os exemplos da avaliação: "Preciso tirar o fundo de uma foto" → Remover fundo (e só ele), "Quero transformar um áudio em texto" → Transcrever áudio, "qr" → QR Code, "tirar senha do pdf" → Desbloquear PDF, "cotação do dólar" → Conversor de moedas, "remove background" → Remover fundo; "pdf" devolve as 11 de PDF.
- `toolKeywords.spec.ts`: toda chave aponta para uma ferramenta que existe, todas as 90 ferramentas têm palavras-chave, e nenhuma cita plataformas de vídeo.
- Suíte completa do frontend: 835/835. `tsc -b` e `oxlint` limpos.
- Navegador real (Playwright, Vite local), a 1280 px no cabeçalho e a 390 px no menu lateral do celular: frase de fundo → só "Remover fundo de imagem"; "qr" → "Gerador de QR Code"; "youtube" → "Nenhuma ferramenta encontrada."; Enter em "Quero transformar um áudio em texto" abre `/ferramentas/audio-video/transcrever`.

## Consequências

- Ferramenta nova precisa de uma entrada em `toolKeywords.ts`. O teste de cobertura falha se faltar.
- A ordenação ficou mais difícil de prever de cabeça. Ajuste de pesos deve vir acompanhado de um teste com o catálogo real.
- Próximos passos da mesma avaliação, ainda não feitos: campo de busca grande na home ("O que você quer fazer hoje?") e favoritas/recentes no alto da home. "Mais populares" não volta sem decisão do usuário (reverteria o ADR-063), e o site não tem dados de uso para escolher quais seriam.
- Não existe leitor de QR Code (a avaliação citou um). Fica como candidata a ferramenta nova, não como palavra-chave.
