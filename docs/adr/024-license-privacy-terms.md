# ADR-024 — Licença MIT, política de privacidade e termos de uso

**Status:** aceito

## Contexto

Último item aberto do checklist de V1.0 (SKILL.md §44): "Políticas/termos — nada existe (sem LICENSE, privacidade ou termos de uso)". Decisão tomada com o usuário: repositório público, licença MIT, contato de privacidade `leogranadier@gmail.com`.

## Decisão

- **`LICENSE`** (raiz do repo): MIT, em nome de Leonardo Granadier Caetano de Almeida.
- **`docs/PRIVACY.md`**: política de privacidade em português, orientada à LGPD (Lei nº 13.709/2018) — escrita com base no funcionamento **real** do código (verificado no schema do Prisma, no `RequestLoggerMiddleware` e na arquitetura de arquivos temporários já documentada em outros ADRs), não um modelo genérico copiado.
- **`docs/TERMS.md`**: termos de uso em português — limites de tamanho por ferramenta (retirados diretamente das constantes `MAX_*_UPLOAD_BYTES` do código, não reescritos de memória), uso aceitável, ausência de garantia, limitação de responsabilidade.
- **Só nos arquivos do repositório por agora** — sem páginas/rotas no frontend (que hoje é uma página única, sem roteamento instalado) linkando pra eles. Decisão explícita do usuário: adicionar isso exigiria instalar `react-router` e criar páginas novas, escopo maior que o necessário para fechar o item do checklist.

## Motivo

- **Precisão sobre o que o sistema de fato coleta, não um texto genérico**: antes de escrever, os fluxos reais de dado foram conferidos no código — `ShortLink`/`LinkClick` (schema do Prisma: só timestamp de clique, nenhum IP/user-agent gravado), `RequestLoggerMiddleware` (só método/rota/status/duração, sem IP), o comportamento de arquivo temporário já estabelecido nos ADRs 004/019/020 (arquivo de entrada apagado logo após processar; resultado de job assíncrono expira em 10 min), e o fato de que só a ferramenta de transcrição (em produção) envia conteúdo a um terceiro (OpenAI, ADR-021). Um documento de privacidade que descrevesse algo diferente disso estaria simplesmente errado.
- **Aviso explícito de "não é aconselhamento jurídico"** em ambos os documentos: são textos escritos com cuidado e grounded no código real, mas não substituem revisão de um advogado antes do projeto virar algo comercial/definitivamente público.
- **MIT**: padrão de mercado para projeto pessoal/portfólio público — permissiva o bastante para não criar atrito, com atribuição preservada.

## Consequências

- Documentos existem e são precisos hoje — mas precisam ser **revisados** se o projeto mudar de forma relevante (ex.: contas de usuário implementadas, armazenamento de arquivo deixar de ser transitório, novos provedores terceiros adicionados). Não há verificação automática de que os documentos continuam batendo com o código.
- Sem link visível no site — alguém só encontra estes documentos olhando o repositório GitHub (linkado do README) ou sendo informado diretamente. Se o projeto for divulgado publicamente como produto (não só código-aberto), vale reconsiderar expor isso no frontend.
