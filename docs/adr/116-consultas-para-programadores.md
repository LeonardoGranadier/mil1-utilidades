# ADR-116 — Consultas para programadores

**Status:** aceito

## Decisão

- **Direto do navegador**, sem chave e sem passar pelo backend. No GitHub isso também importa pelo limite: 60 consultas por hora por rede, que seria dividido entre todos os visitantes se saísse do nosso servidor.
- **DNS pela Cloudflare** (DNS sobre HTTPS). SPF e DMARC só aparecem se o domínio recebe e-mail.
- **Domínios por RDAP**, o sucessor do whois. Os `.br` vão direto ao Registro.br; para os outros, a lista da IANA diz qual é o servidor oficial. Finais fora da lista (`.io`, `.co`, `.me`) têm um aviso próprio.
- **O dono do domínio não é mostrado.** O Registro.br devolve o nome, que pode ser de uma pessoa. O código descarta esse dado ao ler a resposta.
- **Subdomínio sobe um nível** se não for achado: `www.exemplo.com` mostra `exemplo.com`.
- **npm com três fontes independentes**: se os downloads ou o OSV falharem, o resto aparece. Falha no OSV nunca vira "nenhuma falha conhecida".
- **Uma base comum** (`LookupForm`) para campo, carregamento, erro e nova tentativa.

## Consequência

As dependências de um pacote não são verificadas, e a tela diz isso.
