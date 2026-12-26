# ADR-128 — Energia solar, asteroides e dicionário de inglês

**Status:** aceito

## Decisão

- **Energia solar** usa a média mensal de sol da NASA POWER (2001 a 2025), direto do navegador, com as coordenadas da cidade. Hipóteses fixas e escritas na tela: placas de 550 W com 2,6 m² e 25% de perda. O sol é medido no plano horizontal; inclinação e direção do telhado ficam de fora.
- **Não calcula economia nem retorno do investimento.** A cobrança mínima e a do uso da rede variam por distribuidora e data de instalação; um número único enganaria. A tela mostra o valor da energia gerada e diz que a economia é menor.
- **Asteroides** passam pelo backend (`GET /astronomy/asteroids`), porque a NASA/JPL não libera CORS. Um pedido a cada 6 horas serve todos os visitantes.
- **Incerteza aparece**: tamanho como faixa quando é estimado pelo brilho, distância como faixa quando a órbita é mal conhecida e margem do horário a partir de 1 hora. A tela diz que passar perto não é risco e aponta para a lista de riscos da NASA.
- **Dicionário** pelo dictionaryapi.dev (Wikcionário, CC BY-SA). Os arquivos de áudio dele respondem 403, então a pronúncia usa a voz do aparelho (`speechSynthesis`).

## Consequências

- O dictionaryapi.dev é mantido por voluntários, sem garantia. Se sair do ar, a tela mostra erro com nova tentativa.
- A qualidade da pronúncia depende do aparelho; sem voz em inglês, a tela avisa.
