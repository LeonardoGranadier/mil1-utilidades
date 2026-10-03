# ADR-069 — Tradução EN do formulário: categoria Imagens + componentes compartilhados

**Status:** aceito

## Contexto

O ADR-068 estabeleceu o padrão de tradução do texto de dentro do formulário, usando Links (1 ferramenta) como piloto. Esta é a segunda rodada: a categoria **Imagens** (9 ferramentas), de tamanho médio, escolhida pra ganhar ritmo antes das maiores (Dev Tools 19, Utilitários 17).

Ao abrir os 9 formulários, apareceu algo que o piloto não mostrava: parte do texto visível não está no formulário, e sim em **componentes compartilhados** — `FileDropZone` ("Escolher um arquivo / ou arraste e solte aqui", usado por ~33 formulários de todas as categorias) e `ShareButton` ("Compartilhar/Copiar/Copiado!", ~21 ferramentas, inclusive o próprio encurtador de Links, que ficou com esse botão em PT no ADR-068).

## Decisão

1. **Os 9 formulários de Imagens** seguem exatamente o molde do ADR-068: dicionário `TEXT` co-locado, lido via `useLanguage()`. Traduzidos: título, labels (inclusive os `sr-only` e o `srLabel` do `FileDropZone`), placeholders, opções de `<select>`, checkboxes, texto de botão (normal/carregando), `alt` das imagens de resultado, dicas, mensagem de progresso do Remover fundo, fallback "Erro desconhecido" e **nome do arquivo baixado** (`resized.png` em vez de `redimensionada.png` com o site em EN).
2. **`FileDropZone` e `ShareButton` são traduzidos no próprio componente**, também com `TEXT` co-locado + `useLanguage()`. Traduzir na fonte vale de uma vez pra todas as categorias. A consequência é um estado misto temporário: num formulário de PDF ainda não traduzido, com o site em EN, o botão do dropzone já aparece "Choose files" enquanto o resto segue em PT. É aceitável, porque o título/subtítulo da ferramenta já estavam em EN desde o ADR-067, e cada próxima rodada diminui a mistura.

**Fora de escopo, por limitação real**: as mensagens de erro lançadas pelos utils de imagem no próprio navegador (`loadImageFile`, `cropImage`, `canvasToBlob` etc., ex.: "Não foi possível processar essa imagem.", "A área de corte precisa estar dentro dos limites da imagem original.") continuam em PT. Esses utils são funções puras, sem acesso ao Context, e compartilhadas entre categorias; traduzi-las direito exige que lancem códigos de erro em vez de texto pronto (o formulário traduziria o código), uma refatoração transversal, melhor feita de uma vez do que pedaço a pedaço. Mesma situação das mensagens do backend (ADR-068). O texto genérico de falha do `useJobStatusPolling` também fica em PT pelo mesmo motivo.

## Verificação

- `tsc -b`/`oxlint`: limpos. Suíte completa: 694/694 (172 arquivos).
- Testes novos: um teste em EN por formulário de Imagens (9), um fluxo completo em EN no Redimensionar (escolher arquivo → resultado → botão de download), `FileDropZone.spec.tsx` (novo; PT singular/plural, EN, nome do arquivo escolhido), dois testes em EN no `ShareButton.spec.tsx`.
- Navegador real (Playwright, idioma EN): os 9 formulários renderizam inteiros em inglês; Redimensionar com um PNG real de 800×600 → arquivo baixado `resized.png`, conferido como PNG 400×300; Paleta de cores extraiu a cor real; dropzone do Juntar PDF já mostra "Choose files" (componente compartilhado).

## Consequências

- Imagens é a 2ª categoria com tradução completa (exceto erros de utils/backend). Restam 7 categorias (Investidor, Produtividade, Matemática e Finanças, PDF, Áudio e vídeo, Utilitários, Dev Tools).
- `FileDropZone`/`ShareButton` traduzidos adiantam um pedaço de cada rodada futura.
- Pendência registrada: erros de utils do frontend em PT (pede códigos de erro), além dos erros do backend (ADR-068).
