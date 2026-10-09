import { Readable } from 'node:stream';
import type { ReadableStream as NodeWebReadableStream } from 'node:stream/web';
import { BadRequestException, Injectable, Logger, NotFoundException, ServiceUnavailableException, StreamableFile } from '@nestjs/common';
import type { EnqueuedJob, JobStatusResponse } from '../../common/queue/job-response.js';
import type { CreateMediaDownloadDto } from './dto/create-media-download.dto.js';

// Inclui o tempo do media-api consultar o vídeo (yt-dlp) antes de enfileirar.
const TIMEOUT_MS = 30_000;

const UNAVAILABLE_MESSAGE = 'Download por link indisponível no momento. Tente novamente em instantes.';

export interface MediaDownloadStatusResponse extends JobStatusResponse {
  progress?: number;
}

export interface MediaInfoResponse {
  title: string | null;
  uploader: string | null;
  duration: number | null;
  thumbnail: string | null;
  availableHeights: number[];
}

interface UpstreamInfo {
  title?: unknown;
  uploader?: unknown;
  duration?: unknown;
  thumbnail?: unknown;
  available_heights?: unknown;
}

interface UpstreamProgress {
  status: string;
  progress?: number | null;
}

interface UpstreamDetail {
  status: string;
  error?: string | null;
}

/**
 * Repassa pedidos ao media-api (serviço Python separado, só na rede
 * privada do Railway — ADR-070). A chave (`MEDIA_API_KEY`) fica só aqui
 * no servidor; o navegador nunca fala com o media-api diretamente.
 */
@Injectable()
export class MediaDownloadService {
  private readonly logger = new Logger(MediaDownloadService.name);

  async listSites(): Promise<{ domains: string[] }> {
    const response = await this.call('/media/sites');
    await this.throwForStatus(response);
    const body = (await response.json()) as { domains?: unknown };
    const domains = Array.isArray(body.domains) ? body.domains.filter((d): d is string => typeof d === 'string') : [];
    return { domains };
  }

  /** Título, duração, miniatura e resoluções reais, antes de baixar. */
  async getInfo(url: string): Promise<MediaInfoResponse> {
    const response = await this.call('/media/info', { method: 'POST', body: JSON.stringify({ url }) });
    await this.throwForStatus(response);
    const info = (await response.json()) as UpstreamInfo;

    const heights = Array.isArray(info.available_heights)
      ? info.available_heights.filter((h): h is number => Number.isInteger(h) && h > 0 && h <= 1080)
      : [];

    return {
      title: typeof info.title === 'string' ? info.title.slice(0, 300) : null,
      uploader: typeof info.uploader === 'string' ? info.uploader.slice(0, 200) : null,
      duration: typeof info.duration === 'number' && Number.isFinite(info.duration) ? info.duration : null,
      // O media-api já filtra (só HTTPS dos sites permitidos); conferido de
      // novo aqui porque o navegador do usuário carrega essa URL.
      thumbnail: typeof info.thumbnail === 'string' && /^https:\/\/([a-z0-9-]+\.)*(archive\.org|wikimedia\.org)\//i.test(info.thumbnail) ? info.thumbnail : null,
      availableHeights: [...new Set(heights)].sort((a, b) => a - b),
    };
  }

  async enqueue(dto: CreateMediaDownloadDto): Promise<EnqueuedJob> {
    const response = await this.call('/media/download', {
      method: 'POST',
      body: JSON.stringify({
        url: dto.url,
        media_type: dto.mediaType,
        // Sem qualidade escolhida: "best" no media-api (a maior até 1080p).
        quality: dto.quality ?? 'best',
      }),
    });
    await this.throwForStatus(response);
    const body = (await response.json()) as { id: string };
    return { jobId: body.id };
  }

  async getStatus(jobId: string): Promise<MediaDownloadStatusResponse> {
    const response = await this.call(`/downloads/${jobId}/progress`);
    await this.throwForStatus(response);
    const progress = (await response.json()) as UpstreamProgress;

    const status = mapStatus(progress.status);

    if (status === 'failed') {
      // Só o endpoint de detalhes traz a mensagem de erro — e ela já é
      // segura para o usuário (MediaError ou texto genérico no media-api).
      const detailResponse = await this.call(`/downloads/${jobId}`);
      await this.throwForStatus(detailResponse);
      const detail = (await detailResponse.json()) as UpstreamDetail;
      return { status, message: sanitizeMessage(detail.error) ?? 'Não foi possível concluir o download.' };
    }

    return { status, progress: typeof progress.progress === 'number' ? progress.progress : undefined };
  }

  async streamResult(jobId: string): Promise<StreamableFile> {
    const response = await this.call(`/downloads/${jobId}/file`, {}, false);
    if (response.status === 404) {
      throw new NotFoundException('Resultado não encontrado (job não existe, ainda não terminou, ou já expirou).');
    }
    await this.throwForStatus(response);

    if (!response.body) {
      throw new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
    }

    const length = Number(response.headers.get('content-length'));

    return new StreamableFile(Readable.fromWeb(response.body as NodeWebReadableStream), {
      type: response.headers.get('content-type') ?? 'application/octet-stream',
      disposition: safeDisposition(response.headers.get('content-disposition')),
      length: Number.isFinite(length) && length > 0 ? length : undefined,
    });
  }

  /**
   * `timeoutWholeRequest = false` (download do arquivo): o timeout vale só
   * até a resposta começar — o corpo pode levar minutos e não pode ser
   * abortado no meio.
   */
  private async call(path: string, init: RequestInit = {}, timeoutWholeRequest = true): Promise<Response> {
    const baseUrl = process.env.MEDIA_API_URL;
    const apiKey = process.env.MEDIA_API_KEY;

    if (!baseUrl || !apiKey) {
      this.logger.error('MEDIA_API_URL/MEDIA_API_KEY não configuradas — download por link indisponível.');
      throw new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(`${baseUrl.replace(/\/+$/, '')}${path}`, {
        ...init,
        signal: controller.signal,
        headers: { 'X-API-Key': apiKey, 'Content-Type': 'application/json' },
      });
      if (timeoutWholeRequest) {
        // fetch resolve ao receber os cabeçalhos; o corpo JSON é pequeno,
        // mas continua coberto pelo timer até ser lido no chamador.
        return await bufferResponse(response).finally(() => clearTimeout(timer));
      }
      clearTimeout(timer);
      return response;
    } catch (error) {
      clearTimeout(timer);
      this.logger.error(`Falha ao conectar ao media-api (${path})`, error instanceof Error ? error.message : String(error));
      throw new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
    }
  }

  private async throwForStatus(response: Response): Promise<void> {
    if (response.ok) {
      return;
    }

    const body = await response.text().catch(() => '');

    if (response.status === 404) {
      throw new NotFoundException('Job não encontrado.');
    }

    if (response.status === 400) {
      // Mensagens 400 do media-api são escritas para o usuário final
      // (site não suportado, vídeo longo demais etc.).
      const message = sanitizeMessage(parseDetail(body));
      throw new BadRequestException(message ?? 'Link inválido.');
    }

    // 401/403 (chave errada), 422, 5xx: problema de configuração ou do
    // serviço, nunca do usuário — detalhe só no log.
    this.logger.error(`media-api respondeu ${response.status}: ${body.slice(0, 500)}`);
    throw new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
  }
}

/** Lê o corpo inteiro antes de devolver, para o timeout cobrir também a leitura. */
async function bufferResponse(response: Response): Promise<Response> {
  const body = await response.arrayBuffer();
  return new Response(body, { status: response.status, headers: response.headers });
}

function mapStatus(upstream: string): MediaDownloadStatusResponse['status'] {
  switch (upstream) {
    case 'queued':
      return 'queued';
    case 'completed':
      return 'completed';
    case 'error':
      return 'failed';
    default:
      // starting, downloading, processing
      return 'processing';
  }
}

function parseDetail(body: string): unknown {
  try {
    return (JSON.parse(body) as { detail?: unknown }).detail;
  } catch {
    return undefined;
  }
}

function sanitizeMessage(message: unknown): string | undefined {
  if (typeof message !== 'string' || !message.trim()) {
    return undefined;
  }
  return message.trim().slice(0, 300);
}

/**
 * O media-api (Starlette) manda `attachment; filename="<nome ASCII>"` ou
 * `attachment; filename*=utf-8''<nome codificado>`. Só esses dois formatos
 * são repassados; qualquer outra coisa vira um nome fixo.
 */
function safeDisposition(header: string | null): string {
  if (
    header &&
    (/^attachment; filename="[\w .()-]{1,200}"$/.test(header) || /^attachment; filename\*=utf-8''[A-Za-z0-9%._~()-]{1,600}$/.test(header))
  ) {
    return header;
  }
  return 'attachment; filename="download"';
}
