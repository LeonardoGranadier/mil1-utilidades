# AGENTS — Regras para agentes

Leia o `SKILL.md` completo antes de mudanças importantes.

## Regras
- Inspecione o código antes de assumir estado.
- Prefira mudanças pequenas e verificáveis.
- Controllers NestJS devem permanecer finos.
- Use DTOs/validação.
- Não exponha secrets.
- Trate uploads e URLs como não confiáveis.
- Previna path traversal e SSRF.
- Não concatene entrada bruta em comandos/FFmpeg.
- Não faça refatorações amplas fora do escopo.
- Não adicione filas/microserviços/Redis sem necessidade real.
- Preserve API reutilizável por web/mobile.
- Teste e documente mudanças relevantes.

Fluxo: entender → inspecionar → planejar → implementar → testar → revisar segurança → documentar.
