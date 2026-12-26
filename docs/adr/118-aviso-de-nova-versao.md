# ADR-118 — Aviso de nova versão

**Status:** aceito

## Contexto

O service worker (ADR-046) entrega a cópia guardada do site. Depois de um deploy, a primeira visita ainda abre a versão antiga, enquanto a nova é baixada, assume e apaga os arquivos anteriores. Nessa página velha, abrir uma ferramenta que mudou pedia um arquivo inexistente e a tela ficava vazia (reproduzido no Chrome em 2026-12-26).

## Decisão

- **Aviso com botão "Atualizar"**, quando uma versão nova assume uma página que já tinha uma anterior. Não recarregamos sozinhos: a pessoa pode estar preenchendo algo.
- **Arquivo que falta recarrega a página**, no máximo uma vez por minuto. Aqui a pessoa já escolheu sair para outra ferramenta, e a alternativa é a tela vazia.
- **`registerType: 'autoUpdate'` continua.** Com `prompt`, quem ignorasse o aviso ficaria na versão antiga até fechar todas as abas. Assim, qualquer recarga já traz a nova.

## Consequência

O aviso só existe a partir desta versão: no deploy que a publica, quem já visitou o site ainda não o vê.
