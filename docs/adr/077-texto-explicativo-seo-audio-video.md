# ADR-077 — Texto explicativo por ferramenta (SEO): categoria Áudio e vídeo

**Status:** aceito

## Contexto

Terceira rodada do ADR-075, depois de PDF (ADR-075) e Imagens (ADR-076). Escolhi Áudio e vídeo (13 ferramentas) porque inclui "Baixar vídeo por link", o destaque da home, e porque as buscas da categoria são fortes.

## Decisão

- Mesmo molde: só entradas novas em `seoContent.ts` e a categoria `audio-video` acrescentada ao teste de cobertura.
- **Limites citados de acordo com o que funciona de verdade em produção, não só com o que o upload aceita:**
  - vídeo: 200 MB (`video-upload.config.ts`);
  - áudio: 50 MB (`audio-upload.config.ts`);
  - **transcrição e legenda: 25 MB.** Em produção elas usam a API `whisper-1` da OpenAI (ADR-021), que recusa arquivos acima de 25 MB, mesmo que o nosso upload aceite 50 MB (ver Consequências).
- **Nova `TRANSCRIPTION_PRIVACY_FAQ`**: diz que o áudio é enviado à OpenAI, igual à política de privacidade (`public/privacy.html`). A `PRIVACY_FAQ` genérica ("nada é associado a você") seria incompleta nessas duas páginas.
- **"Baixar vídeo por link" não cita nenhuma plataforma pelo nome.** O YouTube bloqueia os IPs do Railway (ADR-070), e várias redes proíbem download nos termos de uso (ADR-071). O texto diz "funciona com muitos sites, mas não com todos; a ferramenta não contorna bloqueios", reforça que a responsabilidade é de quem baixa e informa a disponibilidade de 60 minutos (diferente dos 10 min das outras ferramentas).
- **Limitações reais documentadas no texto em vez de escondidas**, testadas com o FFmpeg usando os mesmos argumentos do backend:
  - juntar vídeos de resoluções diferentes falha (`concat`: "parameters do not match");
  - juntar com um vídeo sem som falha (`[1:a] matches no streams`);
  - mudar a velocidade de vídeo sem som falha pelo mesmo motivo.
- Outros fatos conferidos no código:
  - cortar, velocidade e juntar sempre devolvem MP4 (vídeo) ou MP3 (áudio);
  - GIF a 10 fps, com largura máxima de 480 px, do vídeo inteiro;
  - frame em PNG, aceitando segundos ou HH:MM:SS (o `-ss` do FFmpeg entende os dois, inclusive decimais);
  - normalização `loudnorm` (EBU R128) com saída em MP3;
  - qualidades de vídeo via CRF;
  - idioma da transcrição automático ou informado;
  - baixador: 30 min, 500 MB, 1080p, sem playlist nem ao vivo.

## Verificação

- `tsc -b` e `oxlint` limpos. Suíte completa: 757/757.
- `npm run build`: "91 ferramentas (33 com texto explicativo)". JSON-LD `FAQPage` das 13 páginas conferido.
- nginx real + Playwright: card nas 13 páginas, link relacionado navega no cliente, sem rolagem horizontal em 390px (transcrever e baixar), texto presente sem JavaScript (inclusive o aviso da OpenAI).
- Na revisão, antes de testar, corrigi dois erros do primeiro rascunho: "direto no navegador" no conversor de áudio (ele roda no servidor) e uma dica sobre áudio do WhatsApp que não tinha sido conferida.

## Consequências

- 33 de 91 ferramentas com texto. Faltam 6 categorias: Dev Tools, Matemática e Finanças, Produtividade, Utilitários, Investidor, Links.
- **Pendências encontradas, fora do escopo desta rodada:**
  1. Transcrição e legenda aceitam upload de até 50 MB, mas a OpenAI recusa acima de 25 MB: o usuário recebe um erro genérico depois de esperar o envio.
  2. Juntar vídeos de resoluções diferentes ou sem som, e mudar a velocidade de vídeo sem som, falham. Corrigir (redimensionar/preencher no `concat`, gerar uma faixa de áudio silenciosa ou pular o `atempo`) exige atualizar as FAQs correspondentes.
