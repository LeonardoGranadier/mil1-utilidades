import { getLanguage } from '../utils/i18n';
import { SERVER_MESSAGES_EN } from './serverMessages';

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('VITE_API_URL não está definida (verifique o .env na raiz do projeto)');
}

interface ApiErrorBody {
  message?: string;
}

// Mensagens do próprio front, no idioma escolhido (ADR-092). As do
// backend vêm em PT; as já traduzidas estão em serverMessages.ts (ADR-119).
const CLIENT_MESSAGES = {
  pt: {
    network: 'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.',
    tooLarge: 'O arquivo é grande demais para esta ferramenta.',
    tooManyRequests: 'Muitas requisições em pouco tempo. Aguarde um pouco e tente de novo.',
    unavailable: 'O servidor está indisponível no momento. Tente de novo em instantes.',
    other: (status: number) => `Erro ${status}. Tente de novo.`,
  },
  en: {
    network: 'Could not reach the server. Check your connection and try again.',
    tooLarge: 'The file is too large for this tool.',
    tooManyRequests: 'Too many requests in a short time. Wait a moment and try again.',
    unavailable: 'The server is unavailable right now. Try again in a moment.',
    other: (status: number) => `Error ${status}. Try again.`,
  },
};

/** `fetch` que, sem conexão (ou CORS/servidor fora do ar), lança uma
 * mensagem legível em vez do "Failed to fetch" / "Load failed" /
 * "NetworkError when attempting to fetch resource." de cada navegador. */
export async function request(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new Error(CLIENT_MESSAGES[getLanguage()].network, { cause: error });
  }
}

// Sem "message" no corpo (ex.: HTML de erro 502 do proxy quando o backend
// está fora do ar) — antes: "Erro 502 ao chamar /utilities/…".
function fallbackMessage(status: number): string {
  const text = CLIENT_MESSAGES[getLanguage()];
  if (status === 413) return text.tooLarge;
  if (status === 429) return text.tooManyRequests;
  if (status >= 500) return text.unavailable;
  return text.other(status);
}

async function throwForErrorResponse(response: Response): Promise<never> {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  const message = typeof body?.message === 'string' ? body.message : '';
  const shown = getLanguage() === 'en' ? (SERVER_MESSAGES_EN[message] ?? message) : message;
  throw new Error(shown || fallbackMessage(response.status));
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    await throwForErrorResponse(response);
  }

  return response.json() as Promise<T>;
}

// credentials: 'include' em toda chamada (ADR-040) — necessário pro cookie
// de sessão (login com Google) ir/voltar em requisições cross-origin
// (frontend/backend em domínios diferentes); inofensivo pras chamadas que
// não têm sessão nenhuma, o navegador só não envia cookie que não existe.
export async function apiGet<T>(path: string): Promise<T> {
  const response = await request(`${API_URL}${path}`, { credentials: 'include' });
  return handleResponse<T>(response);
}

// Usado pelos endpoints .../:jobId/result das filas assíncronas (ADR-020) —
// o resultado é um arquivo, não JSON.
export async function apiGetForBlob(path: string): Promise<Blob> {
  const response = await request(`${API_URL}${path}`);

  if (!response.ok) {
    await throwForErrorResponse(response);
  }

  return response.blob();
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  return handleResponse<T>(response);
}

// Pra rotas POST sem corpo e sem resposta (204) — login/conta (ADR-040): sair.
export async function apiPostNoBody(path: string): Promise<void> {
  const response = await request(`${API_URL}${path}`, { method: 'POST', credentials: 'include' });
  if (!response.ok) await throwForErrorResponse(response);
}

// Pra rotas POST **com** corpo mas sem resposta (204) — favoritos/histórico
// sincronizados (ADR-040): `apiPost` (acima) sempre chama `response.json()`,
// que quebra ("Unexpected end of JSON input") contra um corpo vazio.
export async function apiPostVoid(path: string, body: unknown): Promise<void> {
  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) await throwForErrorResponse(response);
}

export async function apiDelete(path: string): Promise<void> {
  const response = await request(`${API_URL}${path}`, { method: 'DELETE', credentials: 'include' });
  if (!response.ok) await throwForErrorResponse(response);
}

export async function apiPostFilesForBlob(path: string, fieldName: string, files: File[]): Promise<Blob> {
  const formData = new FormData();
  for (const file of files) {
    formData.append(fieldName, file);
  }

  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    await throwForErrorResponse(response);
  }

  return response.blob();
}

export async function apiPostFileForBlob(
  path: string,
  fieldName: string,
  file: File,
  extraFields: Record<string, string> = {},
): Promise<Blob> {
  const formData = new FormData();
  formData.append(fieldName, file);
  for (const [key, value] of Object.entries(extraFields)) {
    formData.append(key, value);
  }

  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    await throwForErrorResponse(response);
  }

  return response.blob();
}

export async function apiPostFile<T>(path: string, file: File): Promise<T> {
  const formData = new FormData();
  formData.append('file', file);

  // Sem Content-Type manual: o navegador define multipart/form-data com o
  // boundary correto sozinho. Definir na mão aqui quebraria o parse no backend.
  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<T>(response);
}

export async function apiPostFileForJson<T>(
  path: string,
  fieldName: string,
  file: File,
  extraFields: Record<string, string> = {},
): Promise<T> {
  const formData = new FormData();
  formData.append(fieldName, file);
  for (const [key, value] of Object.entries(extraFields)) {
    formData.append(key, value);
  }

  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<T>(response);
}

// Para o endpoint que recebe arquivos em campos diferentes (figurinha com som, ADR-099).
export async function apiPostFormForJson<T>(path: string, formData: FormData): Promise<T> {
  return handleResponse<T>(await request(`${API_URL}${path}`, { method: 'POST', body: formData }));
}

// Igual apiPostFileForJson, mas para os poucos endpoints (ex.: juntar
// áudios/vídeos) que recebem múltiplos arquivos no mesmo campo E são
// assíncronos (respondem { jobId }, não o resultado direto) — diferente
// de apiPostFilesForBlob, que é só para os síncronos (ex.: juntar PDFs).
export async function apiPostFilesForJson<T>(path: string, fieldName: string, files: File[]): Promise<T> {
  const formData = new FormData();
  for (const file of files) {
    formData.append(fieldName, file);
  }

  const response = await request(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<T>(response);
}
