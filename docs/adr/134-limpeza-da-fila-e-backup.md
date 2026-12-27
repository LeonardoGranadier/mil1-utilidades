# ADR-134 — Limpeza da fila e backup do banco

- **Status:** aceito
- **Data:** 2026-12-27

## Contexto

Os registros de tarefas terminadas nunca saíam do Redis; havia alguns de três meses. Não tinham arquivos nem textos extraídos, só o endereço do arquivo temporário e as opções escolhidas. Mesmo assim cresciam sem limite, e a política de privacidade dizia que eram transitórios. Também não havia nenhum procedimento escrito de backup do PostgreSQL.

## Decisão

- **Remover o registro assim que a tarefa termina**, com sucesso ou falha (`removeOnComplete` e `removeOnFail`). O status, a mensagem e o resultado ficam no servidor (ADR-019/020), então quem espera ou baixa não percebe diferença. Os erros continuam no log e no Sentry.
- **Apagar os registros antigos quando o servidor inicia.** Uma falha nessa limpeza só vai para o log.
- **Backup automático pelo Railway**, com guia de cópia manual e de restauração em `docs/DEPLOY.md`. Nada de cópia pelo GitHub Actions: o repositório é público e o arquivo tem dados pessoais.

## Consequências

- Para investigar uma falha, usar o log ou o Sentry, não o Redis.
- A política de privacidade descreve o que passa pelo Redis.
- O backup automático é ligado no painel e não aparece no código. É preciso conferir de vez em quando.
