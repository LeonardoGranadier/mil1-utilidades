# ADR-101 — Dados públicos consultados direto do navegador

**Status:** aceito

## Contexto

O dono do projeto pediu ferramentas novas com APIs gratuitas. As consultas que já existiam (CEP, CNPJ, câmbio) passam pelo backend. A API de loterias da Caixa, porém, responde `403` ao servidor do Railway (testado do container de produção em 2026-12-26), e responde normalmente a um computador comum.

## Decisão

- **Loterias, correção pela inflação e senha vazada consultam a fonte direto do navegador.** Caixa, Banco Central e Pwned Passwords liberam CORS para qualquer origem. O bloqueio da Caixa ao servidor não é contornado com proxy nem com cabeçalho falso.
- **Senha vazada:** só os 5 primeiros caracteres do SHA-1 saem do aparelho, com `Add-Padding` para o tamanho da resposta não dar pista. Passar pelo backend seria pior: o nosso servidor também veria o trecho.
- **Inflação:** conta a variação do mês inicial e a do último mês divulgado, a mesma regra da Calculadora do Cidadão. Só a partir de julho de 1994, para não misturar moedas.
- **Banco Central sempre com datas na URL:** sem `dataInicial`, a API respondia `304` sem corpo até no primeiro pedido.
- **Super Sete e Federal ficam de fora:** a primeira respondia erro 500, e a segunda sorteia bilhetes, não dezenas.

## Consequência

A fonte vê o IP de quem usa a ferramenta, o que a política de privacidade passou a dizer. Sem backend, não há cache nosso nem controle se a fonte mudar o formato: a resposta é conferida antes de usar, e a tela mostra um erro em vez de um resultado errado. Se o site ganhar uma CSP, `connect-src` precisa incluir as três origens.
