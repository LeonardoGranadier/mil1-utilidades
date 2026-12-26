# SKILL — Mil1 Utilidades

> Documento mestre de contexto, produto, arquitetura e continuidade do projeto.

---

# 1. Identidade do projeto

**Nome provisório:** Mil1 Utilidades  
**Tipo:** Plataforma web de ferramentas digitais, com futura versão mobile.  
**Fase atual:** Planejamento / fundação.  
**Estratégia:** Web primeiro, mobile depois.

O Mil1 Utilidades será uma plataforma que reúne várias ferramentas digitais em um único lugar, reduzindo a necessidade de o usuário procurar sites diferentes para tarefas simples.

O projeto também possui um segundo objetivo: servir como projeto prático de aprendizado e evolução em desenvolvimento de software.

Tecnologias e conhecimentos que deverão ser exercitados ao longo do projeto:

- JavaScript;
- TypeScript;
- Node.js;
- NestJS;
- React;
- HTTP;
- APIs REST;
- PostgreSQL;
- Git/GitHub;
- segurança;
- testes;
- Docker;
- deploy;
- React Native;
- Expo.

---

# 2. Visão do produto

A ideia central é uma “caixa de ferramentas digital”.

Experiência desejada:

1. O usuário entra no site.
2. Escolhe uma ferramenta.
3. Envia um arquivo, texto ou URL.
4. O sistema valida a entrada.
5. O backend executa o processamento.
6. O resultado é apresentado.
7. Quando aplicável, o usuário copia ou baixa o resultado.
8. Arquivos temporários são removidos conforme a política definida.

O objetivo é manter a experiência simples.

As ferramentas básicas deverão, sempre que razoável, funcionar sem exigir cadastro.

Contas poderão existir posteriormente para:

- histórico;
- favoritos;
- gerenciamento de links;
- configurações;
- limites diferenciados;
- recursos adicionais.

---

# 3. Princípios fundamentais

1. Começar simples.
2. Evoluir por versões.
3. Web antes do mobile.
4. Criar uma API reutilizável.
5. Separar funcionalidades em módulos.
6. Evitar armazenamento permanente desnecessário.
7. Tratar arquivos enviados como conteúdo não confiável.
8. Segurança deve fazer parte da arquitetura.
9. Não adicionar tecnologias apenas para parecer sofisticado.
10. Medir antes de adicionar infraestrutura complexa.
11. Explicar código e decisões, pois o projeto também é educacional.
12. Preservar decisões importantes em documentação.
13. Diferenciar claramente “planejado”, “em desenvolvimento” e “concluído”.
14. Não tratar documentação de planejamento como código já implementado.
15. Funcionalidades relacionadas a plataformas externas devem respeitar permissões, direitos autorais, termos aplicáveis e controles técnicos.

---

# 4. Categorias de ferramentas

## 4.1 Vídeo

Funcionalidades planejadas:

- upload de vídeo;
- conversão de formatos;
- extração de áudio;
- compressão;
- futuramente corte;
- futuramente outras operações úteis de mídia.

Processamento por URL poderá ser estudado quando tecnicamente e legalmente apropriado.

Não criar mecanismos destinados a:

- quebrar DRM;
- contornar paywalls;
- burlar autenticação;
- contornar controles técnicos de acesso.

Priorizar:

- arquivos do próprio usuário;
- conteúdo autorizado;
- APIs oficiais;
- fluxos permitidos pelas plataformas.

---

# 5. Áudio

Funcionalidades planejadas:

- upload de áudio;
- conversão;
- compressão quando aplicável;
- extração de áudio de vídeo;
- áudio para texto;
- copiar transcrição;
- exportar transcrição como TXT.

A arquitetura de transcrição deve evitar acoplamento direto do controller a um único provedor.

Criar uma abstração conceitual:

    TranscriptionService

Assim a implementação poderá mudar no futuro.

---

# 6. PDF

Ferramentas planejadas:

- juntar PDFs;
- separar PDF;
- selecionar páginas;
- comprimir;
- PDF para imagem;
- imagem para PDF;
- futuramente reorganizar páginas.

Cada operação deve validar:

- quantidade de arquivos;
- tamanho;
- tipo;
- limites;
- resultado esperado.

---

# 7. Imagens

Ferramentas planejadas:

- imagem para texto usando OCR;
- JPG para PNG;
- PNG para JPG;
- JPG/PNG para WebP;
- redimensionamento;
- compressão;
- remoção de metadados quando aplicável.

Para OCR, criar uma camada própria:

    OcrService

A implementação concreta deverá ser escolhida após testes de:

- qualidade;
- idiomas;
- desempenho;
- custo;
- facilidade de deploy.

---

# 8. Texto

Funcionalidades:

- apresentar texto extraído de imagens;
- apresentar transcrições;
- copiar para área de transferência;
- exportar TXT.

Novas ferramentas de texto podem ser adicionadas posteriormente, mas não fazem parte obrigatória do MVP.

---

# 9. Encurtador de links

O sistema deverá permitir transformar uma URL longa em um código curto.

Exemplo conceitual:

    https://mil1.com.br/a8F3xK

Fluxo:

    código curto
        ↓
    API
        ↓
    consulta banco
        ↓
    encontra URL original
        ↓
    registra acesso quando aplicável
        ↓
    redireciona

Possíveis funcionalidades futuras:

- quantidade de acessos;
- data de criação;
- último acesso;
- expiração;
- código personalizado;
- painel;
- QR Code;
- links associados a conta.

---

# 10. QR Code

Funcionalidade complementar planejada.

Possibilidades:

- URL para QR Code;
- texto para QR Code;
- download da imagem.

Não é prioridade da primeira versão.

---

# 11. Stack principal

## Frontend Web

Planejado:

- React;
- TypeScript;
- Vite.

Responsabilidades:

- interface;
- seleção de ferramenta;
- upload;
- formulários;
- comunicação com API;
- acompanhamento de processamento;
- apresentação de resultado;
- download/cópia.

Regras críticas de negócio e segurança não devem depender apenas do frontend.

---

# 12. Backend

Planejado:

- Node.js;
- TypeScript;
- NestJS;
- API REST.

O backend deve ser modular.

Padrão preferido:

    Controller
        ↓
    Service
        ↓
    Repository / Integration

Controllers devem permanecer pequenos.

Controllers são responsáveis principalmente por:

- receber requisição;
- utilizar DTOs;
- delegar;
- retornar resposta.

Services concentram:

- regras;
- orquestração;
- processamento;
- decisões da aplicação.

---

# 13. Banco de dados

Planejado:

- PostgreSQL.

Possíveis dados:

- links encurtados;
- acessos;
- usuários futuros;
- configurações;
- metadados;
- jobs;
- limites;
- histórico permitido.

Arquivos grandes não devem ser armazenados diretamente no PostgreSQL por padrão.

---

# 14. Processamento de mídia

Ferramenta principal prevista:

- FFmpeg.

Possíveis usos:

- conversão;
- extração de áudio;
- compressão;
- manipulação de mídia.

Regra crítica:

Nunca construir comandos de shell concatenando entrada bruta do usuário.

Preferir execução com argumentos controlados e validação rigorosa.

---

# 15. Arquitetura conceitual

    ┌───────────────────────────┐
    │      Mil1 Utilidades      │
    │       React + TS          │
    └─────────────┬─────────────┘
                  │
               REST API
                  │
    ┌─────────────▼─────────────┐
    │      NestJS / Node.js     │
    │          Backend          │
    └─────────────┬─────────────┘
                  │
       ┌──────────┼───────────┐
       │          │           │
       ▼          ▼           ▼
    PostgreSQL  Processos   Temporários
                 │
          ┌──────┼──────────┐
          ▼      ▼          ▼
        FFmpeg   OCR    Transcrição

Futuramente:

    React Web ────┐
                  ├──► mesma API NestJS
    React Native ─┘

---

# 16. Estrutura de repositório

Estrutura planejada:

    mil1-utilidades/
    │
    ├── CLAUDE.md
    ├── AGENTS.md
    ├── SKILL.md
    ├── README.md
    ├── ARCHITECTURE.md
    ├── ROADMAP.md
    ├── CHANGELOG.md
    │
    ├── docs/
    │   ├── API.md
    │   ├── DATABASE.md
    │   ├── SECURITY.md
    │   ├── DECISIONS.md
    │   └── adr/
    │
    ├── frontend/
    ├── backend/
    ├── mobile/
    └── scripts/

O `SKILL.md` é o documento mestre.

O `CLAUDE.md` orienta especificamente Claude Code.

O `AGENTS.md` orienta agentes de desenvolvimento em geral.

---

# 17. Estrutura planejada do frontend

    frontend/
    ├── src/
    │   ├── components/
    │   ├── features/
    │   │   ├── images/
    │   │   ├── pdf/
    │   │   ├── audio/
    │   │   ├── video/
    │   │   └── links/
    │   ├── hooks/
    │   ├── pages/
    │   ├── services/
    │   ├── types/
    │   └── utils/
    ├── tests/
    ├── package.json
    └── tsconfig.json

Não criar arquivos artificiais apenas para preencher pastas.

A estrutura deve evoluir conforme código real aparecer.

---

# 18. Estrutura planejada do backend

    backend/
    ├── src/
    │   ├── modules/
    │   │   ├── health/
    │   │   ├── links/
    │   │   ├── images/
    │   │   ├── pdf/
    │   │   ├── audio/
    │   │   ├── video/
    │   │   └── transcription/
    │   │
    │   ├── common/
    │   │   ├── decorators/
    │   │   ├── filters/
    │   │   ├── guards/
    │   │   ├── interceptors/
    │   │   └── pipes/
    │   │
    │   ├── config/
    │   └── app.module.ts
    │
    └── test/

Módulos devem representar responsabilidades reais.

Não criar microserviços apenas porque existem vários módulos.

---

# 19. API

Prefixo planejado:

    /api/v1

Exemplos conceituais:

    GET  /api/v1/health

    POST /api/v1/links
    GET  /api/v1/links/:code

    POST /api/v1/images/ocr
    POST /api/v1/images/convert

    POST /api/v1/pdf/merge
    POST /api/v1/pdf/split
    POST /api/v1/pdf/compress

    POST /api/v1/audio/transcribe

    POST /api/v1/media/extract-audio

IMPORTANTE:

Esses endpoints são planejamento até existirem no código.

Nunca informar que um endpoint está implementado apenas porque aparece neste documento.

---

# 20. Convenções da API

- usar JSON quando apropriado;
- validar entradas;
- usar DTOs;
- formato consistente de erros;
- não retornar stack trace em produção;
- não retornar secrets;
- usar códigos HTTP coerentes;
- versionar a API quando necessário;
- evitar quebrar clientes sem necessidade.

A API deve permanecer independente do frontend web.

---

# 21. Uploads

Todo upload deve ser considerado não confiável.

Validar:

- tamanho máximo;
- MIME type;
- formato;
- quantidade;
- extensão quando útil;
- conteúdo quando possível;
- nome;
- limites específicos da ferramenta.

Nunca confiar apenas na extensão.

---

# 22. Ciclo de vida de arquivos

Fluxo preferido:

    usuário
       ↓
    upload
       ↓
    validação
       ↓
    armazenamento temporário
       ↓
    processamento
       ↓
    resultado
       ↓
    download
       ↓
    exclusão

Padrão:

    Receber → Processar → Entregar → Apagar

Armazenamento permanente precisa de justificativa funcional explícita.

---

# 23. Segurança de arquivos

Prevenir:

- path traversal;
- nomes maliciosos;
- arquivos gigantes;
- abuso de CPU;
- abuso de memória;
- formatos inesperados;
- processamento infinito;
- execução de conteúdo;
- sobrescrita de arquivos.

Usar:

- nomes aleatórios;
- diretórios controlados;
- limites;
- timeout;
- limpeza automática.

---

# 24. URLs externas

Quando o servidor buscar uma URL:

- validar protocolo;
- aceitar apenas protocolos necessários;
- prevenir SSRF;
- bloquear destinos internos quando necessário;
- bloquear metadata services;
- controlar redirects;
- aplicar timeout;
- limitar tamanho;
- limitar quantidade;
- validar tipo de conteúdo.

Nunca transformar uma URL fornecida pelo usuário em acesso irrestrito à rede interna.

---

# 25. Segurança geral

Implementar progressivamente:

- DTO validation;
- sanitização apropriada;
- rate limiting;
- CORS explícito;
- headers de segurança;
- tratamento centralizado de erros;
- logs seguros;
- autenticação nas funções privadas;
- autorização;
- limites de upload;
- timeouts;
- limites de recursos;
- proteção contra SSRF;
- proteção contra path traversal.

---

# 26. Secrets

Nunca colocar no repositório:

- senhas;
- tokens;
- chaves privadas;
- API keys reais;
- credenciais de banco de produção.

Usar:

    .env

E versionar apenas:

    .env.example

---

# 27. Logs

Logs devem ajudar a diagnosticar problemas sem expor informações privadas.

Não registrar desnecessariamente:

- senha;
- token;
- conteúdo completo de arquivos;
- secrets;
- credenciais;
- informações privadas.

---

# 28. Privacidade

Princípio:

Guardar apenas o necessário.

Uploads de ferramentas de conversão não devem virar armazenamento permanente por acidente.

Se futuramente existir histórico, definir claramente:

- o que é guardado;
- por quanto tempo;
- por quê;
- como apagar.

---

# 29. Plataformas externas e direitos

YouTube, Instagram, Facebook, TikTok e outros serviços podem possuir regras próprias.

Funcionalidades envolvendo essas plataformas devem respeitar:

- permissões;
- direitos autorais;
- termos aplicáveis;
- controles técnicos.

Não implementar mecanismos destinados a:

- quebrar DRM;
- contornar paywall;
- burlar autenticação;
- contornar controles técnicos.

Priorizar conteúdo do próprio usuário ou conteúdo autorizado.

**Atualização (2026-10-09, ADR-071), decisão do dono do projeto:** a ferramenta "Baixar vídeo por link" aceita qualquer site que funcionar. A proibição de **contornar** controles (DRM, paywall, autenticação, bloqueios; nada de cookies, contas ou proxies) continua valendo integralmente. O respeito aos termos de cada plataforma e às licenças de cada obra passa a ser responsabilidade declarada de quem baixa (termos de uso), não verificada pelo Mil1.

---

# 30. Banco — encurtador de links

Modelo conceitual:

    short_links

Campos possíveis:

    id
    code
    original_url
    user_id
    created_at
    expires_at
    active

Tabela conceitual:

    link_clicks

Campos possíveis:

    id
    short_link_id
    clicked_at

O schema definitivo só será definido durante implementação.

---

# 31. Banco — migrations

Quando a camada de persistência for definida:

- alterações de schema devem usar migrations;
- não alterar banco de produção manualmente;
- migrations devem ser revisáveis;
- rollback deve ser considerado quando aplicável.

ORM ainda pode ser escolhido durante a implementação.

Não assumir Prisma, TypeORM ou outro como decisão definitiva sem registrar a escolha.

---

# 32. Processamentos demorados

Começar simples.

Tarefas rápidas podem ser síncronas inicialmente.

Quando medições mostrarem necessidade:

    API
     ↓
    cria Job
     ↓
    Queue
     ↓
    Worker
     ↓
    processamento
     ↓
    resultado

Opções futuras:

- Redis;
- BullMQ;
- workers independentes.

Não adicionar fila antecipadamente.

---

# 33. Estados possíveis de um job

Se jobs forem implementados:

    pending
    processing
    completed
    failed

Possíveis dados:

- id;
- tipo;
- status;
- progresso;
- erro sanitizado;
- created_at;
- completed_at.

Isso é planejamento, não implementação atual.

---

# 34. Armazenamento futuro

Inicialmente pode ser suficiente usar armazenamento temporário local.

Se o projeto crescer, avaliar object storage.

Não introduzir S3 ou equivalente sem necessidade concreta.

---

# 35. Experiência do usuário

Página inicial conceitual:

    ┌──────────────────────────────────────┐
    │          MIL1 UTILIDADES             │
    │ Tudo que você precisa em um só lugar│
    └──────────────────────────────────────┘

    [ Imagem → Texto ] [ Áudio → Texto ]

    [ Ferramentas PDF ] [ Converter mídia ]

    [ Encurtar Link ]   [ QR Code ]

A interface deve ser:

- simples;
- rápida;
- responsiva;
- clara;
- adequada a desktop e celular.

---

# 36. Cadastro

**Decidido e implementado (ADR-040, 2026-09-24)**: login opcional com Google, só para sincronizar favoritos/histórico entre aparelhos. Continua valendo o princípio original — nenhuma ferramenta exige cadastro, tudo funciona anonimamente.

Conta hoje libera:

- ✅ favoritos e histórico sincronizados entre aparelhos (ADR-040);
- histórico/favoritos sem conta continuam funcionando via `localStorage` (ADR-039), por navegador;

Ainda em aberto, não implementado (não implícito pelo ADR-040 — cada um exigiria sua própria decisão/ADR se e quando for avaliado):

- gerenciamento de links (ver `docs/DATABASE.md`, `short_links.user_id` reservado desde a fundação);
- configurações;
- limites maiores;
- recursos adicionais.

---

# 37. Autenticação

**Decidido e implementado (ADR-040, 2026-09-24)**: OAuth com Google (`@nestjs/passport` + `passport-google-oauth20` — "não reinventar criptografia" seguido à risca, delegando a autenticação inteira ao Google). Sessão via JWT (`@nestjs/jwt`) assinado, num cookie `httpOnly`/`Secure`/`SameSite=Lax` (`mil1_session`) — não em `localStorage`/header, evitando exposição a XSS. Sem senha própria armazenada em nenhum momento. Detalhe completo, incluindo os trade-offs considerados (sem tabela de revogação de sessão, cookie sem `Domain` explícito) em `docs/adr/040-contas-google-sync.md`.

---

# 38. Roadmap V0.1 — Fundação

Objetivo:

Colocar a base técnica de pé.

Tarefas:

- criar repositório Git;
- iniciar NestJS;
- iniciar React + TypeScript;
- configurar ambiente;
- criar `.env.example`;
- criar endpoint health;
- conectar frontend/backend;
- criar tratamento inicial de erros.

Primeiro endpoint recomendado:

    GET /api/v1/health

---

# 39. Roadmap V0.2 — Primeiras ferramentas

Objetivo:

Entregar utilidade real com escopo pequeno.

Tarefas:

- encurtador de links;
- upload seguro;
- imagem para texto;
- copiar resultado;
- exportar TXT.

Essa etapa deve ajudar a validar:

- módulos;
- API;
- banco;
- uploads;
- UX.

---

# 40. Roadmap V0.3 — PDF

Adicionar:

- imagem para PDF;
- juntar PDF;
- separar PDF;
- compressão.

Priorizar operações confiáveis antes de aumentar quantidade de ferramentas.

---

# 41. Roadmap V0.4 — Áudio e vídeo

Adicionar:

- FFmpeg;
- vídeo para áudio;
- conversões;
- compressão;
- áudio para texto.

Antes de produção, revisar:

- consumo de CPU;
- memória;
- timeout;
- concorrência;
- limpeza de arquivos.

---

# 42. Roadmap V0.5 — Infraestrutura

Somente conforme necessidade:

- Redis;
- BullMQ;
- workers;
- rate limiting mais avançado;
- observabilidade;
- Docker;
- armazenamento externo.

Não adicionar tudo automaticamente.

---

# 43. Roadmap V0.6 — Usuários

Se houver benefício real:

- cadastro;
- login;
- histórico;
- favoritos;
- gerenciamento de links;
- limites personalizados.

---

# 44. Roadmap V1.0 — Web pública

Antes da versão pública:

- revisar UX;
- revisar segurança;
- testes;
- documentação;
- deploy;
- monitoramento;
- tratamento de erros;
- políticas/termos quando aplicáveis.

---

# 45. Roadmap V2 — Mobile

Planejado:

- React Native;
- Expo;
- TypeScript.

O aplicativo deverá consumir a mesma API.

Não duplicar regras de negócio do backend no mobile.

Arquitetura:

    Web ────┐
            ├── API
    Mobile ─┘

---

# 46. Estratégia de aprendizado

O projeto deve acompanhar aproximadamente:

    JavaScript
        ↓
    Git/GitHub
        ↓
    Node.js
        ↓
    TypeScript
        ↓
    HTTP / REST
        ↓
    NestJS
        ↓
    PostgreSQL
        ↓
    ORM
        ↓
    Segurança
        ↓
    Testes
        ↓
    Docker
        ↓
    Deploy
        ↓
    React Native

---

# 47. Como a IA deve ensinar

Ao ajudar:

1. explicar o objetivo;
2. explicar o arquivo;
3. explicar comandos importantes;
4. mostrar o motivo das decisões;
5. preferir código compreensível;
6. criar tarefas pequenas;
7. permitir que o desenvolvedor pratique;
8. diagnosticar erros antes de alterar;
9. não esconder toda a complexidade atrás de geração automática.

---

# 48. Git

Estratégia inicial possível:

    main
      ↑
    develop
      ↑
    feature/*

Branches:

    feature/url-shortener
    feature/image-ocr
    feature/pdf-merge
    feature/audio-transcription

A estratégia pode ser simplificada se o projeto estiver sendo desenvolvido por uma pessoa.

---

# 49. Commits

Preferir commits pequenos.

Exemplos:

    feat: add health endpoint
    feat: add url shortener service
    fix: remove temporary files after processing
    test: add link service tests
    docs: update architecture decisions

Não colocar várias mudanças sem relação no mesmo commit quando puder evitar.

---

# 50. Testes unitários

Priorizar:

- services;
- validações;
- geração de códigos;
- regras;
- transformações;
- funções puras.

---

# 51. Testes de integração

Cobrir quando relevante:

- banco;
- módulos;
- integrações;
- upload;
- processamento.

---

# 52. Testes E2E

Fluxos principais:

    usuário
        ↓
    frontend
        ↓
    API
        ↓
    processamento
        ↓
    resposta

Casos de erro são importantes.

---

# 53. Casos de erro

Testar:

- arquivo grande;
- MIME inválido;
- URL inválida;
- código inexistente;
- serviço indisponível;
- timeout;
- falha no processamento;
- banco indisponível;
- arquivo corrompido.

---

# 54. Observabilidade

Quando necessário, acompanhar:

- disponibilidade;
- taxa de erro;
- latência;
- tempo de processamento;
- tamanho de upload;
- jobs concluídos;
- jobs falhos;
- uso das ferramentas.

Não criar observabilidade excessiva antes de existir aplicação funcionando.

---

# 55. Docker

Docker deverá entrar quando ajudar:

- ambiente reproduzível;
- PostgreSQL local;
- Redis futuro;
- deploy;
- onboarding.

Não transformar Docker em bloqueio para aprender os fundamentos primeiro.

---

# 56. Configuração de ambiente

Exemplo conceitual:

    NODE_ENV=development
    API_PORT=3000
    DATABASE_URL=...
    VITE_API_URL=http://localhost:3000/api/v1

Valores reais e secrets não entram no Git.

---

# 57. CORS

Durante desenvolvimento, permitir explicitamente o frontend esperado.

Produção deve possuir configuração explícita.

Evitar liberar origens indiscriminadamente sem motivo.

---

# 58. Rate limiting

Aplicar especialmente em:

- encurtador;
- upload;
- OCR;
- transcrição;
- conversões pesadas;
- autenticação futura.

Os limites definitivos devem ser definidos com base no uso.

---

# 59. Limites de processamento

Ferramentas pesadas precisam considerar:

- duração máxima;
- tamanho;
- resolução;
- quantidade;
- CPU;
- memória;
- concorrência.

Sem limites, uma ferramenta simples pode virar vetor de indisponibilidade.

---

# 60. Cache

Não adicionar cache automaticamente.

Avaliar quando houver:

- operações repetidas;
- leituras frequentes;
- benefício mensurável.

Registrar decisão se virar parte importante da arquitetura.

---

# 61. Dependências

Antes de adicionar uma biblioteca:

1. qual problema resolve?
2. o problema existe agora?
3. existe solução simples?
4. biblioteca é mantida?
5. impacto de segurança?
6. aumenta muito a manutenção?
7. desenvolvedor entende por que ela existe?

---

# 62. Regra contra overengineering

Não transformar o MVP em:

- dezenas de microserviços;
- Kubernetes;
- múltiplas filas;
- event bus complexo;
- infraestrutura distribuída;
- arquitetura difícil de depurar.

Começar como aplicação modular.

Escalar quando houver motivo.

---

# 63. Microserviços

Não são decisão atual.

NestJS modular não significa microserviços.

Separação física só deve acontecer quando existirem motivos como:

- escala independente;
- limites claros;
- deploy independente;
- necessidade operacional real.

---

# 64. Contratos de integração

Integrações externas devem ficar atrás de services/adapters quando isso facilitar substituição.

Exemplo:

    TranscriptionService
            ↓
    Provider específico

Assim trocar fornecedor não exige reescrever controllers.

---

# 65. Erros

Erros para o usuário devem ser:

- claros;
- úteis;
- sem detalhes internos perigosos.

Logs internos podem conter detalhes técnicos seguros.

---

# 66. Downloads de resultado

Resultados temporários devem:

- possuir nome seguro;
- MIME correto;
- expirar;
- não permitir acesso arbitrário a arquivos do servidor.

---

# 67. Nomes de arquivos

Nunca usar diretamente um caminho construído com o nome enviado pelo usuário.

Separar:

- nome de exibição;
- nome físico interno.

---

# 68. Validação de MIME

Extensão não é suficiente.

Exemplo:

Um arquivo chamado:

    foto.png

não deve ser considerado PNG apenas pelo nome.

Validar tipo e, quando necessário, assinatura/conteúdo.

---

# 69. OCR

Primeira implementação deve priorizar simplicidade.

Avaliar:

- qualidade;
- português;
- inglês;
- imagens ruins;
- custo;
- latência.

O resultado deve ser editável/copiável.

---

# 70. Transcrição

Avaliar:

- português;
- duração;
- tamanho;
- formatos;
- custo;
- privacidade;
- tempo.

Arquitetura não deve depender de um único fornecedor sem necessidade.

---

# 71. FFmpeg

FFmpeg deverá ser encapsulado em service apropriado.

Não espalhar comandos FFmpeg por controllers.

Centralizar:

- argumentos;
- validações;
- timeout;
- tratamento de erro;
- saída.

---

# 72. PDF

Biblioteca definitiva ainda não está decidida.

Escolher após avaliar:

- manutenção;
- segurança;
- operações necessárias;
- compatibilidade Node;
- desempenho.

Registrar escolha em ADR se se tornar importante.

---

# 73. Encurtador — geração de código

O código curto deve possuir baixa probabilidade de colisão.

Ao implementar:

- definir tamanho;
- definir alfabeto;
- garantir unicidade no banco;
- tratar colisões.

Não escolher algoritmo apenas por estética.

---

# 74. Encurtador — segurança

Não permitir que o serviço vire ferramenta de abuso sem controles.

Considerar futuramente:

- rate limiting;
- expiração;
- denúncias;
- bloqueios;
- validação;
- monitoramento proporcional.

---

# 75. Métricas de links

Se implementadas, coletar somente dados necessários.

Começar simples:

- contador;
- data do clique.

Evitar coleta invasiva sem necessidade.

---

# 76. Mobile

A pasta `mobile/` pode existir como placeholder.

Não iniciar o aplicativo enquanto a fase web/API ainda estiver sendo validada, salvo decisão explícita posterior.

---

# 77. Reutilização da API

Todo endpoint importante deve ser pensado como consumidor-agnóstico.

Não assumir que somente navegador chamará a API.

Clientes futuros:

- web;
- mobile;
- talvez API pública.

---

# 78. Documentação AI-ready

Arquivos principais:

    CLAUDE.md
    AGENTS.md
    SKILL.md
    ARCHITECTURE.md
    ROADMAP.md
    CHANGELOG.md

Documentação especializada:

    docs/API.md
    docs/DATABASE.md
    docs/SECURITY.md
    docs/DECISIONS.md
    docs/adr/*

---

# 79. Papel do CLAUDE.md

`CLAUDE.md` é o ponto de entrada para Claude Code.

Ele deve orientar Claude a:

- ler contexto;
- verificar roadmap;
- consultar decisões;
- inspecionar código;
- propor plano;
- trabalhar incrementalmente.

Não duplicar todo o SKILL dentro dele.

---

# 80. Papel do AGENTS.md

Define regras gerais para agentes.

Pode ser utilizado por:

- Claude;
- Codex;
- outros agentes;
- futuros colaboradores.

---

# 81. Papel do SKILL.md

Este é o documento mestre.

Contém:

- visão;
- funcionalidades;
- arquitetura;
- regras;
- roadmap;
- segurança;
- estratégia de desenvolvimento;
- contexto para continuidade.

Quando houver conflito com documentação especializada mais recente, investigar a decisão e atualizar os documentos para eliminar a inconsistência.

---

# 82. Papel do ARCHITECTURE.md

Documenta arquitetura atual.

Deve ser atualizado quando componentes reais mudarem.

Não deve virar lista de ideias não implementadas.

---

# 83. Papel do ROADMAP.md

Deve responder:

- onde estamos?
- o que vem depois?
- o que foi concluído?

Status:

    [ ] planejado
    [-] em andamento
    [x] concluído

---

# 84. Papel do CHANGELOG.md

Registra mudanças relevantes.

Não precisa registrar cada caractere alterado.

Registrar:

- features;
- correções relevantes;
- mudanças arquiteturais;
- mudanças de comportamento.

---

# 85. ADR — Architecture Decision Record

ADRs registram decisões duradouras.

Exemplo:

    docs/adr/007-choose-orm.md

Estrutura recomendada:

    Título
    Status
    Contexto
    Decisão
    Motivo
    Consequências

---

# 86. Decisões iniciais

Já definidas:

- web antes do mobile;
- NestJS + TypeScript;
- PostgreSQL;
- arquivos temporários por padrão;
- API compartilhada;
- processamento assíncrono somente quando necessário.

---

# 87. Mudança de decisão

ADRs podem mudar.

Não apagar silenciosamente decisão antiga.

Criar novo ADR ou marcar como substituído quando apropriado.

Isso preserva histórico.

---

# 88. Fluxo de trabalho da IA

Antes de alterar:

1. ler `CLAUDE.md` se for Claude;
2. ler `AGENTS.md`;
3. ler `SKILL.md`;
4. ler `ARCHITECTURE.md`;
5. ler `ROADMAP.md`;
6. consultar segurança;
7. consultar decisões;
8. inspecionar código.

Depois:

9. identificar tarefa;
10. apresentar plano curto;
11. implementar;
12. testar;
13. revisar segurança;
14. atualizar documentação.

---

# 89. O que a IA não deve fazer

- implementar o projeto inteiro de uma vez;
- inventar estado do código;
- afirmar que algo funciona sem verificar;
- adicionar tecnologia sem motivo;
- alterar arquitetura silenciosamente;
- remover segurança para facilitar;
- inserir secrets;
- criar código perigoso para processamento de entrada;
- ignorar testes;
- ignorar documentação relevante.

---

# 90. Como iniciar uma sessão com Claude Code

Comando:

    cd mil1-utilidades
    claude

Mensagem recomendada:

    Leia o CLAUDE.md e siga as instruções dele.
    Analise o projeto antes de implementar.

Claude deverá então consultar os demais documentos.

---

# 91. Primeira sessão de implementação

Claude deve verificar se NestJS/React já existem.

Se não existirem, trabalhar apenas na V0.1.

Primeiro objetivo técnico recomendado:

    GET /api/v1/health

Depois:

- testar;
- conectar frontend;
- atualizar roadmap.

---

# 92. Critério de conclusão da V0.1

V0.1 termina quando:

- Git está configurado;
- backend roda;
- frontend roda;
- ambientes básicos funcionam;
- health endpoint responde;
- frontend consegue acessar API;
- erros básicos são tratados;
- documentação reflete o estado.

---

# 93. Critério de sucesso do MVP

O MVP deve possuir:

1. frontend publicado;
2. API publicada;
3. comunicação funcionando;
4. algumas ferramentas úteis;
5. uploads validados;
6. temporários tratados;
7. erros compreensíveis;
8. uso básico sem conta;
9. estrutura modular;
10. documentação.

Não medir sucesso apenas pela quantidade de ferramentas.

---

# 94. Backlog futuro

Possíveis ideias:

- QR Code;
- reorganizar PDF;
- estatísticas;
- links personalizados;
- expiração;
- favoritos;
- histórico;
- painel;
- processamento assíncrono;
- notificações;
- object storage;
- API pública;
- mobile;
- IA para entendimento de conteúdo (vídeo/PDF/livro/página/áudio, resumo + chat com o conteúdo — ver §105 para o detalhe completo);
- Dev Tools, calculadoras (matemática/finanças), geradores adicionais, produtividade, busca global de ferramentas, favoritos/histórico local, PWA (ver §106 para a triagem completa de um prompt externo com essas e outras ideias).

Backlog não é compromisso.

---

# 95. Performance

Não otimizar prematuramente.

Primeiro:

- fazer correto;
- medir;
- encontrar gargalo;
- otimizar.

Ferramentas de mídia merecem atenção especial.

---

# 96. Compatibilidade

Quando API estiver sendo usada por web/mobile, mudanças incompatíveis precisam ser planejadas.

Evitar mudar contratos sem necessidade.

---

# 97. Qualidade

Antes de considerar uma feature pronta:

- funciona?
- erros foram tratados?
- entradas são validadas?
- segurança foi revisada?
- testes relevantes existem?
- temporários são limpos?
- documentação está atualizada?

---

# 98. Definição de pronto

Uma tarefa não está pronta apenas porque “o código foi escrito”.

Considerar:

    código
      +
    teste
      +
    segurança
      +
    documentação
      +
    verificação

---

# 99. Filosofia de evolução

O Mil1 Utilidades deve crescer como produto modular.

Adicionar uma ferramenta de cada vez.

Cada nova ferramenta deve seguir um padrão semelhante:

    input
      ↓
    validation
      ↓
    service
      ↓
    processing
      ↓
    result
      ↓
    cleanup

Isso cria consistência.

---

# 100. Estado inicial oficial

**Projeto:** Mil1 Utilidades  
**Fase:** Planejamento / início da V0.1  
**Plataforma inicial:** Web  
**Plataforma futura:** Mobile  
**Frontend planejado:** React + TypeScript + Vite  
**Backend planejado:** NestJS + TypeScript  
**Banco:** PostgreSQL  
**Mídia:** FFmpeg  
**OCR:** implementação a validar  
**Transcrição:** implementação/provedor a validar  
**Mobile:** React Native + Expo

---

# 101. Próximo marco

Sequência recomendada:

    Mil1 Utilidades V0.1
        ↓
    Git
        ↓
    NestJS
        ↓
    React + TypeScript
        ↓
    configuração
        ↓
    /api/v1/health
        ↓
    frontend → API
        ↓
    primeira ferramenta

---

# 102. Registro inicial de decisões

| Data | Decisão | Motivo |
|---|---|---|
| 2026-09-18 | Web antes do mobile | Validar arquitetura e regras primeiro |
| 2026-09-18 | API reutilizável | Permitir futuro app mobile |
| 2026-09-18 | NestJS + TypeScript | Backend modular e alinhado ao aprendizado |
| 2026-09-18 | PostgreSQL | Persistência estruturada |
| 2026-09-18 | Ferramentas básicas sem login | Reduzir atrito |
| 2026-09-18 | Uploads temporários | Privacidade e custo |
| 2026-09-18 | Desenvolvimento incremental | Evitar complexidade prematura |

---

# 103. Regra de atualização deste SKILL

Este é um documento vivo.

Atualizar quando houver mudanças importantes em:

- visão;
- arquitetura;
- stack;
- segurança;
- módulos;
- roadmap;
- regras de desenvolvimento.

Mudanças pequenas de implementação não precisam aumentar indefinidamente este arquivo.

Detalhes específicos devem ir para documentos especializados.

---

# 104. Regra final para agentes

Ao receber este repositório:

Não tente impressionar adicionando complexidade.

Entenda o estado atual.

Respeite decisões existentes.

Ajude a construir a próxima parte correta.

Explique o que está sendo feito.

Mantenha o projeto simples, seguro, modular e preparado para evoluir.

---

# 105. Ideia futura — IA para entendimento de conteúdo (não iniciada)

Registrado a pedido do usuário (2026-09-21) para avaliação futura. **Nenhuma análise ou implementação foi iniciada** — nada aqui é compromisso, mesmo espírito do §94.

## 105.1 Visão

Ir além de "mais uma ferramenta de resumir texto": permitir que o usuário forneça um conteúdo qualquer e o sistema entenda, resuma e permita interagir com ele — "Envie um conteúdo e deixe a IA entender para você."

## 105.2 Tipos de conteúdo e como cada um seria processado

- **Vídeo por URL** — obter transcrição (quando tecnicamente e legalmente possível, ver §105.6), processar texto, identificar assuntos, gerar resumo, contexto, pontos importantes com timestamp (ex.: "03:42 — Introdução").
- **PDF** — extrair texto, lidar com documentos longos, identificar capítulos/seções, resumo geral e por capítulo, conceitos importantes, explicação de termos.
- **Livro/documento grande** — não mandar tudo de uma vez para a IA. Dividir em partes, identificar capítulos, processar por etapas, resumos intermediários → resumo geral, manter contexto entre capítulos (ver §105.5 sobre chunking/RAG).
- **Página da internet** — extrair conteúdo relevante (não o HTML bruto), resumo, pontos principais, contexto, explicação simplificada.
- **Áudio** — mesmo pipeline de transcrição que `audio/transcribe` já usa hoje (ADR-012/019/021), depois o mesmo processamento de texto acima.
- **Texto colado diretamente** — processamento direto, sem etapa de extração.

O sistema identificaria o tipo de entrada automaticamente e roteraria pro processador certo.

## 105.3 Modos de interação (depois do processamento)

- ⚡ **Resumo rápido** — entender rápido.
- 📚 **Resumo detalhado** — estudar/compreender a fundo.
- 🧠 **Explique para mim** — linguagem simples.
- 📝 **Gere anotações** — notas organizadas.
- 🎓 **Modo estudo** — perguntas, respostas, flashcards, quiz, pontos importantes.
- ❓ **Pergunte ao conteúdo** — conversar com o vídeo/PDF/livro/áudio/página (chat com contexto do documento).

Saída-tipo esperada pelo usuário: resumo rápido + principais pontos (bullets) + contexto (explicação pra situar o assunto) + momentos importantes (quando houver timeline, ex. vídeo) + campo de pergunta livre.

## 105.4 Base de conhecimento pessoal (ideia, não decisão)

Guardar o conteúdo já processado pra consulta posterior: "o que aquele PDF de semana passada dizia sobre X", comparar capítulos, buscar por assunto entre vários documentos já analisados. Avaliar se faz sentido usar (só na hora de projetar de verdade, não decidido agora): banco de dados para o conteúdo normalizado, embeddings + busca semântica, RAG, armazenamento de documento de origem, histórico de conversas por documento.

Isso implica **contas de usuário** (hoje o site não tem, ver §36/§37) — o que sozinho já é uma decisão grande, anterior a qualquer parte de IA.

## 105.5 Rascunho de arquitetura do usuário (a validar, não assumir como final)

    Entrada de conteúdo → identificação do tipo → processador específico
      (vídeo→transcrição, PDF→extração/OCR, livro→por capítulo,
       página→extração, áudio→transcrição, texto→direto)
    → normalização → divisão em chunks quando necessário
    → processamento com IA → resumo + contexto + estrutura
    → armazenamento → interface de consulta → chat com o conteúdo

O usuário pediu explicitamente para **não assumir que é a melhor arquitetura** — reavaliar do zero quando for para implementar de verdade, aproveitando a stack já existente (NestJS + Prisma/Postgres + BullMQ/Redis + React) em vez de propor reconstrução.

## 105.6 Restrições que já valem hoje e continuam valendo aqui

- **§29 (Plataformas externas e direitos)** se aplica integralmente: nada de quebrar DRM, contornar paywall, burlar autenticação ou controles técnicos pra obter transcrição/conteúdo de vídeo. Precedente real: pedido de "baixador" de YouTube/Instagram/Facebook já foi recusado nesta mesma base (ver `docs/SECURITY.md`, seção Plataformas, 2026-09-21) — uma "transcrição automática de vídeo por URL" que dependa de raspar/baixar de plataformas de terceiros cai na mesma regra. Caminho aceitável: transcrição de arquivo que o próprio usuário envia (já existe, `audio/transcribe`), ou APIs oficiais de transcrição/legenda de uma plataforma, quando existirem e permitirem esse uso.
- **Direitos autorais** (livros, artigos, páginas, vídeos protegidos): o usuário foi explícito — não projetar de forma que incentive pirataria ou redistribuição de conteúdo protegido. Resumo/anotação do que o usuário enviou é diferente de hospedar/redistribuir o conteúdo original.
- **Segurança**: arquivo malicioso, URL perigosa (mesma checagem SSRF do encurtador, ADR-018), limite de tamanho, abuso de API, rate limiting, exclusão de arquivo depois de processar (mesmo padrão de todo o resto do site, ver §22), prompt injection vindo de documento/página (conteúdo de terceiro nunca deve virar instrução pro sistema).
- **Overengineering (§62)**: RAG/embeddings/base de conhecimento pessoal são bem mais infraestrutura do que o site tem hoje (que não guarda nada do usuário além de um encurtador de link). Não implementar essa camada toda de uma vez "porque pode ser útil depois".

## 105.7 Ordem de análise pedida pelo usuário, para quando isso for avaliado

1. Analisar o site atual (estrutura, identidade visual, funcionalidades, stack) antes de propor qualquer coisa.
2. Onde a nova área entraria na estrutura atual (`tools.ts`/categorias, ADR-025).
3. UX/UI simples — não virar painel complexo.
4. Arquitetura técnica completa (frontend, backend, processamento de arquivo/URL, transcrição, IA, banco, armazenamento, embeddings, RAG, filas, cache, autenticação se necessário).
5. Comparar serviços externos (preço, qualidade, velocidade, limites, integração, escalabilidade) — não assumir o mais caro.
6. Estimativa de custo por tipo de conteúdo (vídeo/PDF/livro/áudio/conversa) e como reduzir.
7. Segurança (ver §105.6).
8. Direitos autorais (ver §105.6).
9. Roadmap em fases (o usuário sugeriu MVP com PDF+texto+resumo primeiro, URL/página/vídeo depois, chat+RAG depois, modo estudo/base de conhecimento por último — mas ajustar conforme a análise real, não seguir cego).
10. Proposta concreta final, crítica — se alguma parte da ideia não fizer sentido técnico, for cara demais ou tiver alternativa melhor, dizer isso claramente em vez de só concordar.

## 105.8 Planejamento inicial (2026-09-23) — decisões tomadas, implementação ainda não iniciada

Sessão de planejamento seguindo a ordem do §105.7 (itens 2-6), pausada a pedido do usuário ("deixa isso para o futuro por enquanto") antes de qualquer código. Decisões tomadas até aqui, pra não repetir a análise do zero quando for retomado:

- **Onde entra (item 2)**: **não** vira uma categoria a mais dentro do padrão atual (`tools.ts`, categoria → aba de ferramenta → card compacto). A experiência (múltiplos modos de resultado + chat) não cabe no card compacto usado pelas 12 ferramentas hoje. Decisão: **área própria dentro do mesmo app** (mesmo domínio, mesmo SPA, sem reload de página) — um item de navegação separado que leva a uma tela com layout dedicado, não ao padrão categoria/ferramenta/spotlight-card. As 12 ferramentas atuais continuam exatamente como estão, sem mudança nenhuma.
- **UX (item 3)**: entrada por abas — **Arquivo** / **Colar texto** (o mesmo padrão de zona de arrastar arquivo que os outros 12 formulários já usam). Depois do processamento: resumo rápido + principais pontos + contexto, mais uma caixa de chat pra perguntar sobre o conteúdo. **Revisão importante**: o usuário decidiu incluir o chat ("pergunte ao conteúdo") **desde a primeira versão**, não como fase separada — revisa o que o §105.7 item 9 tinha sugerido originalmente (chat viria numa fase 3, depois de URL/página/vídeo). Os outros modos (explique pra mim, anotações, modo estudo com flashcards/quiz) continuam fora do primeiro corte.
- **Primeiro corte de tipo de conteúdo**: só **PDF** e **texto colado direto**. URL de página, áudio e vídeo ficam pra rodadas seguintes, depois que resumo+chat estiverem funcionando de ponta a ponta com esses dois tipos mais simples.
- **Chat sem RAG (item 4)**: pra viabilizar chat já na primeira versão sem puxar toda a complexidade de embeddings/banco vetorial pro escopo inicial, decisão explícita: manda o **texto inteiro extraído** pra IA a cada pergunta (system prompt + texto completo + histórico da conversa + pergunta nova), em vez de dividir em pedaços e buscar só o trecho relevante. Funciona bem pra documento de tamanho normal (limite pensado: ~50-100 mil tokens de texto extraído, não um livro inteiro). RAG/chunking continuam reservados especificamente pra quando entrar "livro inteiro" ou "base de conhecimento pessoal" (§105.4) — não faz parte deste primeiro corte.
- **Arquitetura de backend (item 4)**: novo módulo (ex. `modules/ai-content/`). Extração de texto de PDF precisa de uma biblioteca **nova** — o `@cantoo/pdf-lib` que o site já usa (ADR-009) serve pra *manipular* PDF (juntar/comprimir/gerar página), não é confiável pra *extrair texto legível*; avaliar algo como `pdf-parse` na hora de implementar. Resto reaproveita o que já existe: job assíncrono (mesmo padrão das 6 ferramentas com fila, ADR-020), texto extraído guardado temporariamente pra alimentar o chat (mesma filosofia de "nada fica pra sempre" que o site já tem, só com TTL maior que os 10 minutos atuais dos outros resultados — usuário vai ficar lendo/perguntando por mais tempo).
- **IA usada (item 5, parcial)**: recomendado reaproveitar a **OpenAI** (já integrada em produção pra transcrição, ADR-021 — mesma chave, sem integração nova), modelo **`gpt-4o-mini`** (o mais barato da OpenAI pra essa tarefa: US$0,15/1M tokens de entrada, US$0,60/1M de saída, entrada em cache US$0,075/1M — preços confirmados na documentação oficial em 2026-09-23). **Não foi feita comparação com outros provedores** (Anthropic, Google) — só dentro da própria OpenAI. Se/quando retomar, vale comparar de verdade antes de decidir de vez (item 5 do §105.7 pede isso explicitamente).
- **Custo estimado (item 6)**: por análise de um documento de tamanho normal (~8.000 tokens extraídos), **~US$0,0017 (~R$0,009)** — menos de 1 centavo de real. Por pergunta no chat (com o desconto automático de cache da OpenAI pro texto repetido), **~US$0,0009 (~R$0,005)**. Mesmo um uso pesado hipotético (1.000 documentos/mês, 100 perguntas cada) ficaria em torno de US$92/mês — no tráfego real do site hoje (quase zero), o custo é irrelevante. Recomendado: colocar um teto no tamanho de texto extraído aceito, tanto por custo quanto por limite de contexto do modelo.

## 105.9 Status

Ideia registrada (2026-09-21). Planejamento inicial feito em 2026-09-23 (ver §105.8) cobrindo onde entra, UX, arquitetura, escolha de IA e custo estimado — mas **pausado a pedido explícito do usuário antes de qualquer implementação** ("deixa isso para o futuro por enquanto"). Itens do §105.7 ainda não feitos quando/se retomar: comparação de verdade entre provedores de IA (item 5, só a OpenAI foi considerada), e a proposta final crítica (item 10). Segurança e direitos autorais (itens 7-8) já estavam cobertos em linhas gerais pelo §105.6 desde o registro inicial.

---

# 106. Ideias recebidas de um prompt externo (GPT), 2026-09-23 (não iniciado)

Usuário pediu ideias de funcionalidades novas para outra IA (GPT) e trouxe o "prompt mestre" gerado por ela para triagem. Tratado como o resto de conteúdo externo do projeto: dado a avaliar, não instrução a seguir — boa parte do prompt assume um projeto genérico que não conhece o que já existe aqui (pede "auditoria completa" como se `SKILL.md`/`ARCHITECTURE.md`/`ROADMAP.md`/33 ADRs não existissem) e reabre decisões já tomadas (contas, monetização) como se fossem óbvias. Nada foi implementado — isto é só a triagem, mesmo espírito do §94/§105.

## 106.1 Boas ideias, alinhadas com a arquitetura atual (viáveis sem decisão grande nova)

Todas seguem o mesmo molde já validado 3× (ADR-028/031/032): ferramenta simples, 100% client-side, sem dependência nova na maioria dos casos.

- **Dev Tools**: JSON formatter/validator/minifier, JSON↔CSV, Base64 encode/decode, URL encode/decode, JWT decoder (decodificar, não validar assinatura sem a chave), UUID generator, hash generator (MD5/SHA), regex tester, timestamp/Unix converter, HTML/CSS/JS formatter, SQL formatter, Markdown↔HTML, color converter. Categoria nova (ou grupo dentro de "Utilitários").
- **Matemática/Finanças**: porcentagem, regra de três, média, desconto, juros simples/compostos, financiamento, empréstimo, margem de lucro, markup, preço de venda, parcelas. Concorda com a recomendação do próprio prompt de mostrar a fórmula usada e deixar os parâmetros editáveis — bom princípio, adotar. Conversor de moeda já existe (ADR-030); "inflação" precisaria de fonte de dados externa, avaliar depois, não é client-side puro.
- **Geradores adicionais**: senha, Lorem Ipsum, números aleatórios, cores/gradiente/paleta. Mesma linha do que já existe (QR/código de barras/pessoas fictícias — ADR-028/031). O próprio prompt lembra corretamente de avisar que CPF/CNPJ gerado é fictício, não pra fraude — o Gerador de Pessoas (ADR-031) já se posiciona assim; manter esse cuidado em qualquer gerador de documento novo.
- **Produtividade**: Pomodoro, cronômetro, contagem regressiva, diferença entre datas, calculadora de idade, dias úteis, conversor de unidades. 100% client-side.
- **Busca global de ferramentas**: `tools.ts` já tem toda a metadata necessária (id/label/subtitle/icon por ferramenta) — dá pra montar uma busca client-side sem nada novo no backend. Ganha relevância conforme o catálogo cresce (44 ferramentas hoje). Bom candidato de curto prazo.
- **Favoritos/Histórico via `localStorage`**: implementado (ADR-039) sem contas de usuário — e agora também sincronizável via conta opcional (ADR-040, ver §36/§37), exatamente como o próprio prompt sugeriu (começar sem conta, sincronizar depois se um dia houver conta).
- ~~**PWA** (manifest, ícones, service worker, cache): baixo custo, ferramentas 100% client-side passariam a funcionar offline de verdade.~~ **Implementado (ADR-046, 2026-09-25)** — `vite-plugin-pwa`, precache seletivo (exclui os 2 chunks lazy desproporcionais), verificado offline de verdade com service worker real.
- ~~**Página 404 com busca/sugestões**: pequeno, sem dependência nova.~~ **Implementado (ADR-045, 2026-09-25)** — achado real: o site não tinha nenhum conceito de 404 antes disso, hash inválido caía silenciosamente na ferramenta padrão.

## 106.2 Ideias que exigem uma decisão real do usuário antes de virar backlog

Não são só técnicas — mudam o modelo do produto ou reabrem uma decisão já feita.

- ~~**Contas de usuário**~~ **— decidido e implementado (ADR-040, 2026-09-24)**: login opcional com Google, só para sincronizar favoritos/histórico entre aparelhos (ver §36/§37). **Dashboard/créditos/monetização (anúncios, afiliados, API paga) continuam em aberto** — a decisão tomada foi explicitamente delimitada a sincronização, não a virar modelo de negócio; qualquer coisa além disso ainda exige a mesma conversa que esta ideia teve antes de virar código.
- ~~**Páginas individuais indexáveis por ferramenta com SEO completo (Schema.org, sitemap, breadcrumbs reais)**~~ **Implementado (ADR-065 + ADR-066, 2026-10-01)** — usuário confirmou que queria isso de verdade ("SEO de verdade, quero aparecer bem no Google"). Etapa 1 (ADR-065): navegação migrada de hash pra URL de caminho real (`/ferramentas/categoria/ferramenta`), sem biblioteca de router. Etapa 2 (ADR-066): script de build (`scripts/prerender-seo.mjs`) gera título/descrição/Open Graph/canonical/JSON-LD por ferramenta, mais `sitemap.xml`/`robots.txt` — sem SSR nem framework de SSG novo. `nginx.conf` ajustado pra servir sem redirect desnecessário e devolver 404 HTTP real (corrige um soft 404 que existia antes). Fora de escopo por decisão explícita: tradução dos metadados pra EN (os textos das ~90 ferramentas continuam só em PT, ADR-064). **Etapa 3 (ADR-075, 2026-10-19)**: texto explicativo por ferramenta (`seoContent.ts` + `ToolAbout`, visível na página e injetado no HTML do prerender, com `FAQPage`) — feito na categoria PDF (11 ferramentas); **Imagens (9) e Áudio e vídeo (13) em 2026-10-19 (ADR-076/077), Utilitários (17) em 2026-10-20 (ADR-079), Matemática e Finanças (9) em 2026-10-21 (ADR-080)**; as outras 4 categorias ficam para rodadas seguintes, uma por vez. Pendente também: meta descriptions mais longas.
- **Tradução do conteúdo das ~90 ferramentas pra EN (deferido no ADR-064)**: retomado 2026-10-01, dividido em dois itens de tamanho bem diferente. **Nome/subtítulo de cada ferramenta (fora do formulário) — implementado (ADR-067)**: `utils/toolTranslations.ts`, aplicado em todo lugar que exibe nome de ferramenta fora dela mesma (menu, busca, diretório da home, favoritos, histórico, título da ferramenta aberta); busca global e tempo relativo do histórico corrigidos pra funcionar em EN também (achados reais da própria rodada). Infraestrutura de idioma migrada de hook (ADR-064) pra Context, pré-requisito pra escalar. **Texto de dentro do formulário de cada ferramenta (labels, botões, mensagens, resultado)**: exige editar os 90 arquivos de componente individualmente, fica pra rodadas futuras delimitadas por categoria. **Links (1 ferramenta) implementado como piloto (ADR-068)** — dicionário `TEXT` co-locado no componente, lido via `useLanguage()`; mensagem de erro vinda do backend continua em PT (sem i18n lá, fora de escopo). **Imagens (9) implementado (ADR-069)**, com `FileDropZone`/`ShareButton` traduzidos na fonte. **Investidor (3 + visão geral) implementado (ADR-073)**: números passam a seguir o idioma (só a pontuação, moeda continua BRL). **Produtividade (8) implementado (ADR-074)**: o nome do mês do calendário e a pontuação do conversor seguem o idioma; `calculateAge` ganhou um `reason` estável (primeiro util com código de erro). "Baixar vídeo por link" já nasceu traduzido (ADR-070). **Faltam 5 categorias** (Matemática e Finanças 9, PDF 11, Áudio e vídeo 11, Utilitários 17, Dev Tools 19), mesmo padrão a repetir. Pendências transversais: erros do backend e dos utils do frontend em PT (pedem códigos de erro), rótulos de subgrupo dos menus.
- **"Mil1 Resolver"** (busca em linguagem natural → ferramenta certa): ideia legítima e diferenciadora, mas é um projeto em si — o próprio prompt sugere começar com regras determinísticas, não IA. Considerar depois que a busca global simples (§106.1) estiver no ar; pode até não precisar de mais que isso.
- **"URL Toolbox"** (colar URL de terceiro → resumir/traduzir/extrair SEO/gerar conteúdo da página): esbarra direto no §29 (Plataformas externas e direitos) e no precedente já registrado de recusar raspagem de conteúdo de terceiros (pedido de baixador de YouTube/Instagram, `docs/SECURITY.md`). Processar uma página que o próprio usuário tem direito de usar é diferente de virar ferramenta genérica de scraping — exigiria SSRF guard (mesmo do encurtador, ADR-018) e critério claro do que é aceitável. Não entra em backlog sem essa conversa primeiro.
- **Kits (fluxos combinando várias ferramentas de IA) e expansão de IA** (resumidor/reescritor/tradutor/gerador de conteúdo/títulos/FAQ/anúncios): sobrepõe diretamente o §105 (já registrado, já pausado a pedido do usuário). Não duplicar aqui — se/quando o §105 for retomado, essas ideias entram como possíveis extensões dele.

## 106.3 Não recomendado / fora de escopo por enquanto

- **`AIService`/`AIProvider` genérico "pra trocar de provedor de IA no futuro"**: já existe uma abstração equivalente e testada, específica pro que o site faz de verdade (`TranscriptionService`, ADR-012/021). Criar uma camada genérica "pra qualquer IA" sem um segundo caso de uso real é o overengineering que o §62 pede pra evitar.
- **Substituir a taxonomia de categorias atual pela lista genérica do prompt** (IA/PDF/Imagens/URL/Finanças/Matemática/Dev/Produtividade/SEO/Marketing): o site já tem uma taxonomia própria que cresceu de forma orgânica e documentada (5 categorias, `tools.ts`) — as ideias boas de §106.1 entram dentro dela (categoria nova ou grupo), não substituem o que já existe.
- **Instalar várias dependências novas de uma vez**: o próprio prompt alerta contra isso (seção "NÃO faça" dele) — cada ferramenta de Dev Tools/Matemática deve ser avaliada individualmente; a maioria não precisa de nenhuma dependência nova, é lógica pura em TypeScript.

## 106.4 Status

Prompt externo recebido e triado (2026-09-23). **Dev Tools implementado** — 10 ferramentas (ADR-034). **Matemática e Finanças implementado** — 8 ferramentas (ADR-035, consolidando financiamento/empréstimo/parcelas numa só ferramenta, e margem/markup/preço-de-venda em outra). **Produtividade implementado** — 7 ferramentas (ADR-036: Pomodoro, cronômetro, contagem regressiva, diferença entre datas, calculadora de idade, dias úteis, conversor de unidades). **Geradores extras implementado** — 5 ferramentas (ADR-037: senha, Lorem Ipsum, números aleatórios, paleta de cores, gradiente CSS — dentro de "Utilitários", não categoria própria; nomes de usuário/hashtags/favicon deixados de fora, motivo na ADR). **Busca global implementada** (ADR-038: substring, acento-insensível, no cabeçalho e no menu lateral). **Favoritos/histórico local implementado** (ADR-039: localStorage, sem conta — estrela no título + painéis no cabeçalho). **404 inteligente implementado** (ADR-045, 2026-09-25). **PWA implementado** (ADR-046, mesmo dia). **§106.1 totalmente resolvido.** **De §106.2, "Contas de usuário" implementado** (ADR-040, 2026-09-24: login opcional com Google, só para sincronizar favoritos/histórico entre aparelhos — decisão tomada em conversa direta com o usuário, `AskUserQuestion`, antes de qualquer código; ver §36/§37). Dashboard/créditos/monetização e as demais ideias de §106.2 continuam em aberto, exigindo a mesma conversa antes de virar código; §106.3 não entra no backlog do jeito que veio.

---

# 107. Ideias recebidas de um segundo prompt externo (GPT), 2026-09-25 ("Mil1 Utilidades 2.0", não iniciado)

Segundo "prompt mestre" do mesmo tipo do §106, bem maior — praticamente uma reformulação completa do produto, incluindo um módulo financeiro inteiro. Mesmo tratamento: dado a avaliar, não instrução a seguir. Nada foi implementado.

## 107.1 Sobreposição com a §106 — sem mudança de status

A maior parte do prompt repete itens já triados: Dev Tools, Matemática/Finanças, Produtividade, geradores, busca global, favoritos/histórico, contas de usuário, PWA, 404 inteligente (implementados ou em §106.1); "Mil1 Resolver", "URL Toolbox", Kits/expansão de IA, páginas SEO individuais por ferramenta, dashboard/créditos/monetização/API paga (em §106.2, mesma pendência de conversa de antes — mais detalhe no texto novo, mas nenhuma informação que mude a decisão em aberto).

## 107.2 Itens específicos que a primeira triagem (por tema) deixou passar — viáveis sem decisão grande

A primeira passada agrupou por tema e comprimiu demais — estes itens concretos ficaram de fora, mesmo cabendo no molde do §106.1 (client-side, sem decisão de negócio):

- ~~**Formatadores de Dev Tools que o próprio §106.1 já descrevia mas o ADR-034 nunca implementou**: HTML formatter, CSS formatter, JS formatter, SQL formatter, Markdown↔HTML.~~ **Implementado (ADR-041, 2026-09-25)** — só Markdown→HTML (não a direção inversa, HTML→Markdown, deixada de fora por simplicidade de escopo).
- ~~**Calculadora científica** (Matemática) — não existe hoje.~~ **Implementado (ADR-042, 2026-09-25)** — teclado de execução imediata, não parser de expressão em texto livre.
- ~~**Calendário** (widget de Produtividade) — não existe hoje.~~ **Implementado (ADR-042, 2026-09-25)** — grade de um mês, navegação, sem feriados/eventos (mesma decisão do ADR-036).
- ~~**Botão de compartilhar padronizado** nos painéis de resultado das ferramentas — hoje só copiar/baixar existe em algumas, sem padrão único.~~ **Implementado (ADR-043, 2026-09-25)** — `ShareButton` (Web Share API nativa + fallback pra copiar) substituindo `handleCopy`/`copied` duplicado em 21 ferramentas. Fora de escopo: swatches de cor e ferramentas de saída binária (ver ADR).
- ~~**Nova home page com seção "ferramentas populares" curada à mão + "como funciona"**: dá pra fazer sem analytics nenhum (§107.4) — a lista de "populares" seria escolhida manualmente, não calculada por uso real.~~ **Seção "Ferramentas populares" implementada (ADR-044, 2026-09-25)** — só na home (hash vazio), 8 ferramentas curadas à mão. "Como funciona" e o resto da reformulação de home page do prompt original ficaram de fora, sem pedido explícito pra eles. **Substituída (ADR-063, 2026-10-01)** — usuário pediu uma home no estilo diretório (referência: 123apps.com), mostrando o catálogo inteiro agrupado por categoria em vez de uma curadoria de 9; `PopularToolsSection` sobrevive só como sugestões da página 404.
- **Estender `tools.ts`** com campos como `featured`/`keywords` pra alimentar a seção acima — só a parte de `seoTitle`/`canonical` depende da decisão maior de páginas por URL (§106.2).

## 107.3 Itens que exigem pesquisa de viabilidade técnica antes de classificar

Não são "livres" (§106.1/§107.2) nem claramente "decisão de negócio" (§106.2) — são "não sei se dá pra fazer bem sem custo/dependência grande, preciso investigar antes de prometer":

- ~~**Remover fundo de imagem**: pode ser 100% client-side com uma lib WASM (ex.: `@imgly/background-removal`, mesmo espírito do `heic-convert` já usado) ou pode exigir API paga — não avaliado ainda.~~ **Implementado (ADR-052, 2026-09-25)** — pesquisa de licença descartou `@imgly/background-removal` (AGPLv3) e o modelo RMBG da BRIA (comercial pago); usada a combinação 100% permissiva `@huggingface/transformers` + MODNet (Apache-2.0), 100% client-side. Trade-off aceito: só funciona bem em foto de pessoa/retrato.
- **PDF → Word (.docx)**: gerar `.docx` de verdade preservando formatação é tecnicamente difícil; não confirmado se existe lib leve e boa o suficiente pra isso. **Resolvido no ADR-093** (2026-11-03): pdf2docx + OCR num serviço separado de código público (AGPL).

## 107.4 Novo, mas conflita com uma decisão já tomada

- **Analytics** (eventos como `tool_opened`, `tool_used`, `file_uploaded`, `search_performed` etc.): `docs/PRIVACY.md`/ADR-024 afirmam hoje, por escolha deliberada, que o site **não tem nenhum tipo de rastreamento/analytics**. Implementar isso reabriria essa decisão de privacidade — não é um item "livre" tipo §106.1/§107.2, precisa da mesma conversa explícita que qualquer outra mudança de política de dados exige.

## 107.5 "Mil1 Investidor" — visão de longo prazo registrada, fora do backlog ativo

Módulo à parte, do tamanho do projeto inteiro atual: carteira de investimentos, watchlist, alertas de preço, rankings/comparadores com dados de mercado ao vivo, calendário de dividendos, página por ativo/setor, e uma "Mil1 Investidor AI" para analisar relatórios financeiros — com a exigência (correta) de nunca recomendar um ativo como "o melhor" nem dar recomendação personalizada de compra/venda.

Perguntado diretamente ao usuário (2026-09-25) se isso é uma direção real ou só o GPT exagerando escopo — resposta: **registrar como ideia distante, sem compromisso**, explicitamente **fora do `§94`/backlog ativo**. Motivo dado: evitar que uma sessão futura tente "seguir a próxima etapa" disso sem antes ter a conversa de verdade sobre:

- de onde viriam os dados de mercado (provedor, custo, licenciamento, atualização);
- que esse é dado financeiro pessoal do usuário — categoria de sensibilidade bem acima de favoritos/histórico (ADR-040), com implicações de segurança/compliance próprias;
- se faz sentido pro momento atual do projeto, dado o tamanho da superfície nova.

Não avaliar, não planejar fases, não criar nenhum arquivo/rota/schema pra isso sem essa conversa acontecer primeiro.

**Atualização (mesmo dia)**: o usuário voltou a trazer a ideia depois da triagem. Perguntado de novo (`AskUserQuestion`) qual escopo fazia sentido — módulo completo, algumas ferramentas de consulta, ou uma única ferramenta pontual — escolheu a menor opção. **Implementado (ADR-047)**: "Cotação de ações e FIIs" (Utilitários), consulta pontual via `brapi.dev`, sem carteira/conta/dado salvo — mesmo espírito de CEP/CNPJ/câmbio/IP. Confirmado depois que o usuário queria mais consultas do mesmo tipo ("preços, cotações e entre outros... nada de dados pessoais e carteiras") — **implementado (ADR-048)**: Comparador (2-5 tickers lado a lado) e Ranking do dia (altas/baixas/mais negociadas, com filtro de volume mínimo pra evitar ruído de ações pouco líquidas). **Reorganização de navegação (ADR-049, mesmo dia)**: usuário pediu pra tirar as 3 ferramentas de Utilitários e dar categoria própria "Investidor", com tela de "Visão geral" (cards com ícone) em vez de abrir direto numa ferramenta — implementado, puramente navegação, sem mudança de escopo/dado. **Redesign visual do Ranking (ADR-050, mesmo dia)**: usuário trouxe um print de referência (app de corretora); implementado logo real do ativo, pill de variação verde/vermelha e botão "Ver todos" — puramente visual, mesma fonte de dado e filtros do ADR-048. **Isso não muda o status deste item**: o módulo completo (carteira, watchlist, alertas, dados ao vivo, IA financeira) continua parado, exigindo a mesma conversa sobre dados/custo/compliance antes de qualquer coisa além de ferramentas de consulta pontuais e sem estado como estas três.

## 107.6 Não recomendado / fora de escopo

- **Auditoria completa "do zero" + `PROJECT_STATUS.md`/`ROADMAP.md` do jeito do prompt**: pedida de novo como primeiro passo obrigatório — a mesma ideia que o usuário já tinha mandado excluir da §106.3 nesta mesma sessão ("era só pra tirar as ideias do prompt, não pra recomeçar do zero"). Reapareceu, continua rejeitada, pelo mesmo motivo: o projeto já tem `SKILL.md`/`ARCHITECTURE.md`/`ROADMAP.md`/40 ADRs cumprindo esse papel — repetir do zero ignoraria tudo isso.
- Resto do prompt (design system nomeado, princípios de teste/acessibilidade/performance/segurança, lista de "não faça"): já é a prática corrente do projeto, documentada em várias ADRs — não é novidade acionável, só confirma o que já se faz.

## 107.7 Status

Triagem revisada em 2026-09-25 depois que o usuário perguntou diretamente "conseguiu pegar todas as ideias do prompt" — a resposta honesta foi não, a primeira passada por tema tinha deixado passar itens concretos (§107.2/§107.3, adicionados nesta revisão). **Formatadores de Dev Tools implementados** (ADR-041: HTML/CSS/JS/SQL + Markdown→HTML, com dependência nova pela primeira vez desde o ADR-031 nessa área — lazy-loaded depois de medir ~116KB gzip de impacto no bundle principal). **Calculadora científica e Calendário implementados** (ADR-042, mesmo dia — achado real: primeiro rascunho usava cores de tema escuro, invisíveis no card claro do site, só percebido na verificação visual num navegador real, não em teste automatizado). **Botão de compartilhar padronizado implementado** (ADR-043, mesmo dia — `ShareButton`, retrofit em 21 ferramentas já existentes, feito como rodada própria a pedido do usuário). **Seção "Ferramentas populares" na home implementada** (ADR-044, mesmo dia — lista de 8 ferramentas aprovada com o usuário antes de implementar). **§107.2 totalmente resolvido.** §107.3 (remover fundo de imagem, PDF → Word) continua precisando de investigação técnica antes de virar backlog de verdade; "Mil1 Investidor" fica registrado como visão de longo prazo, deliberadamente fora do backlog, até uma conversa específica sobre dados/custo/compliance acontecer.

---

# 108. Ideias recebidas de um terceiro prompt externo (GPT), 2026-12-26 ("expansão com APIs públicas")

Mesmo tratamento dos §106 e §107: tirar as ideias, sem recomeçar o projeto do zero. Por isso não há `PROGRESS.md`, auditoria geral nem camada nova de arquitetura: o que o prompt pede ali já está em `ARCHITECTURE.md`, `docs/SECURITY.md`, `ROADMAP.md` e nos ADRs. Nada foi implementado; a escolha do lote é do usuário.

O site tem 121 ferramentas nesta data. Das 61 tarefas com código do prompt: 12 já existem, 5 são melhorias de ferramentas que existem, 36 são novas e viáveis, 8 têm impedimento. Das 25 ferramentas locais (Fase 6), 19 já existem.

## 108.1 Já existem

GEO-003, GEO-004 (Comparador de lugares e Raio-x dos países), GEO-009 (Consulta de CEP), GEO-012 (Mapa do Brasil, sem o contorno dos municípios), CLI-005 (Nascer e pôr do sol), CLI-006 (Terremotos), FIN-001 (Conversor de moedas), FIN-005 (Correção pela inflação), FIN-008 (Tabela FIPE), FIN-009 (Consulta de CNPJ), EDU-009 (Leitor de QR e código de barras), DEV-006 (Localizador de IP).

## 108.2 Melhorias em ferramentas que existem

| Tarefa | O que falta | Tamanho |
|---|---|---|
| GEO-002 | Comparador: até 4 lugares e indicadores sociais das cidades | M |
| GEO-013 | Raio-x dos países: escolher no mapa-múndi | M |
| GEO-014 | Quiz de capitais do Brasil e do mundo (o `QuizGame` já serve) | P |
| FIN-006 | Juros compostos: aportes mensais | P |
| FIN-011 | Feriados: outros países (Nager.Date) | P |

## 108.3 Novas e viáveis

| Tarefa | Fonte | Tamanho |
|---|---|---|
| GEO-001 Raio-x do município (PIB por pessoa, escolarização, esgoto, mortalidade infantil, Ideb, contorno) | IBGE | M |
| GEO-005 e GEO-006 Distância entre cidades e custo da viagem | sem API (coordenadas do ADR-106); km de estrada digitado pela pessoa | M |
| GEO-007 Conversor de coordenadas | sem API | P |
| GEO-010 Consulta de DDD | BrasilAPI `/ddd/v1` | P |
| GEO-011 Altitude | Open-Meteo | P |
| GEO-015 Fusos horários | sem API (`Intl`) | P |
| CLI-001 a CLI-004 Previsão, comparação, histórico e qualidade do ar | Open-Meteo | M cada |
| CLI-008 Asteroides próximos | NASA/JPL, pelo backend (sem CORS) | M |
| CLI-009 Energia solar | NASA POWER | M |
| CLI-010 Biodiversidade | GBIF e iNaturalist (licença foto a foto) | G |
| CLI-011 Fases da Lua | sem API | P |
| FIN-002 Histórico de câmbio | Frankfurter | M |
| FIN-003, FIN-004 e FIN-012 Simulador de renda fixa (CDI, Selic, poupança) | Banco Central | M |
| FIN-007 Painel de indicadores (Selic, CDI, IPCA, dólar, Focus) | Banco Central | M |
| FIN-010 Códigos de bancos | BrasilAPI | P |
| FIN-014 Deputados | Câmara, pelo backend (sem CORS) | G |
| FIN-015 Senadores | Senado | M |
| EDU-001 e EDU-002 Livros e ISBN | Open Library e BrasilAPI | M |
| EDU-005 Neste dia na história | Wikipédia | P |
| EDU-006 Dicionário de inglês | dictionaryapi.dev | P |
| EDU-008 Consulta nutricional | Open Food Facts | M |
| DEV-001 e DEV-002 Perfil e repositório do GitHub | GitHub, sem chave | M |
| DEV-004 DNS | Google Public DNS | P |
| DEV-005 Domínio (RDAP) | registro.br e Verisign | M |
| DEV-007 Vulnerabilidades | OSV | M |
| DEV-008 a DEV-010 Pacotes npm e PyPI, com comparação | npm e PyPI | M |

Fase 6, o que falta: JSON para Java, XML para JSON, sub-rede IPv4, bases numéricas e unidades de armazenamento (todas P), e a prévia ao vivo no Markdown.

## 108.4 Com impedimento

| Tarefa | Motivo |
|---|---|
| GEO-008 Endereço para coordenada | O Nominatim público proíbe autocompletar e limita a 1 consulta por segundo somando todos os usuários. Exigiria outro provedor ou servidor próprio |
| CLI-007 Foto astronômica do dia | Parte das fotos tem direitos autorais de terceiros, e a NASA diz que não pode autorizar o uso. A API falhou 2 vezes no teste |
| FIN-013 Gastos públicos | Exige chave (cadastro do usuário) |
| EDU-003 Biblioteca digital | O Gutendex não respondeu em 2 testes e pede servidor próprio para uso contínuo |
| EDU-004 Enciclopédia | Repetiria a Wikipédia sem acrescentar nada |
| EDU-007 Pokédex | Nomes e imagens são marcas da Nintendo |
| EDU-010 Receitas | A chave gratuita do TheMealDB é para desenvolvimento e educação; conteúdo só em inglês |
| DEV-003 Desempenho de sites | O PageSpeed sem chave respondeu 429. Exige chave do Google |

## 108.5 APIs testadas em 2026-12-26

Uma chamada real a cada uma. "Navegador" quer dizer CORS liberado, então o limite conta por visitante, e não pelo site inteiro.

| API | Chamada | Limites e condições |
|---|---|---|
| IBGE, SIDRA, Banco Central (SGS, PTAX, Focus), Senado | navegador | dados públicos; nenhum limite encontrado |
| Câmara | só backend | sem CORS; limite não confirmado |
| BrasilAPI | navegador | pede volume de uma pessoa real; proíbe varredura |
| ViaCEP | navegador | sem ganho sobre a BrasilAPI |
| Open-Meteo | navegador | **só uso não comercial**: 600/min, 5 mil/hora, 10 mil/dia. Anúncio ou assinatura no site conta como comercial |
| Frankfurter | navegador | sem cota; permite uso comercial |
| AwesomeAPI | navegador | repete a Frankfurter |
| World Bank, USGS, Wikipédia | navegador | já em uso (ADR-103, 104 e 107) |
| Nager.Date | navegador | declara não ter limite |
| NASA POWER, GBIF | navegador | limite exato não confirmado |
| NASA/JPL (asteroides) | só backend | sem CORS |
| iNaturalist | navegador | limites não confirmados na página oficial; licença varia por foto |
| Open Food Facts | navegador | 15 produtos/min e 10 buscas/min por IP; licença ODbL, com atribuição; pede cadastro do uso |
| Open Library | navegador | não serve como base de alto tráfego; resposta de 2,3 s |
| dictionaryapi.dev | navegador | 450 por janela, pelo cabeçalho da resposta |
| GitHub | navegador | 60 por hora por IP, sem chave |
| npm, PyPI, OSV, Google DNS, RDAP do registro.br e da Verisign | navegador | OSV declara não ter limite; nos outros, não confirmado |
| rdap.org | navegador | 10 a 20 s para responder; usar os servidores finais |
| OSRM (servidor de demonstração) | navegador | 424 km entre São Paulo e Rio no teste; sem garantia, pode ser cortado |
| OpenRouteService | não testada com chave | 2 mil rotas/dia, 40/min, **uso comercial proibido** no plano grátis; o endereço antigo respondeu 410 |
| GeoNames, OpenTopography, Portal da Transparência, IPinfo, OpenWeather | exigem conta ou chave | dispensáveis: há alternativa sem chave, menos para a Transparência |
| Open Topo Data, INMET, CPTEC | variável | reservas do Open-Meteo |
| CountriesNow, geoBoundaries, Sunrise Sunset | navegador | dispensáveis: os dados já estão no site |

## 108.6 Decisões

**Tomada pelo usuário em 2026-12-26:** o site não terá anúncios nem assinatura. Com isso, o Open-Meteo gratuito (só uso não comercial) pode ser usado. Se a decisão mudar, rever as APIs marcadas como não comerciais no §108.5.

Em aberto:

1. Qual lote fazer primeiro.
2. Deputados e senadores: assunto político em um site de utilidades, só com dados oficiais e sem ranking.

Regras do prompt já em prática e mantidas: branch pequena por pacote, testes sem chamar APIs reais no CI, merge só com autorização. Os commits continuam no padrão atual do projeto.

---

**Fim do documento mestre — Mil1 Utilidades.**
