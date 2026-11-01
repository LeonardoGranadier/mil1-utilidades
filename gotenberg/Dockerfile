# Conversor de documentos (Word/ODF → PDF) — ADR-085.
#
# Serviço separado, SÓ na rede privada do Railway (sem domínio público), mesmo
# modelo do media-api (ADR-070): se um documento malicioso explorar o
# LibreOffice, o contêiner não tem banco, chaves nem acesso de saída.
#
# Imagem "-libreoffice": só o LibreOffice, sem Chromium (menos superfície).
# Versão FIXA — atualizar de propósito, testando, nunca por "latest".
# Roda como usuário sem privilégios ("gotenberg"), já definido pela imagem.
FROM gotenberg/gotenberg:8.39.0-libreoffice

# Cada opção, por quê:
#  --api-enable-basic-auth          só o backend usa (GOTENBERG_API_BASIC_AUTH_USERNAME/PASSWORD)
#  --api-disable-download-from      sem "baixe este arquivo da URL X" (SSRF)
#  --webhook-disable                sem "mande o resultado para a URL X" (SSRF)
#  --pdfengines-disable-routes      rotas de juntar/separar PDF não são usadas
#  --libreoffice-deny-private-ips   documento não alcança a rede interna...
#  --libreoffice-deny-public-ips    ...nem a internet (imagens/links vinculados)
#  --api-body-limit 25MB            backend já limita a 20 MB; margem do multipart
#  --api-timeout 60s                documento que trava o LibreOffice é cortado
#  --libreoffice-max-queue-size 5   fila curta: além disso, recusa em vez de acumular
#  --libreoffice-idle-shutdown-timeout 5m  desliga o LibreOffice ocioso (memória)
#  --prometheus-disable-collect     sem métricas (ninguém coleta)
#  --api-port-from-env PORT         porta definida pelo Railway
CMD ["gotenberg", \
     "--api-enable-basic-auth", \
     "--api-disable-download-from", \
     "--webhook-disable", \
     "--pdfengines-disable-routes", \
     "--libreoffice-deny-private-ips", \
     "--libreoffice-deny-public-ips", \
     "--api-body-limit=25MB", \
     "--api-timeout=60s", \
     "--libreoffice-max-queue-size=5", \
     "--libreoffice-idle-shutdown-timeout=5m", \
     "--prometheus-disable-collect", \
     "--api-port-from-env=PORT"]
