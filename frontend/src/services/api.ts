const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('VITE_API_URL não está definida (verifique o .env na raiz do projeto)');
}

interface ApiErrorBody {
  message?: string;
}

async function throwForErrorResponse(response: Response, path: string): Promise<never> {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  throw new Error(body?.message ?? `Erro ${response.status} ao chamar ${path}`);
}

async function handleResponse<T>(response: Response, path: string): Promise<T> {
  if (!response.ok) {
    await throwForErrorResponse(response, path);
  }

  return response.json() as Promise<T>;
}

// credentials: 'include' em toda chamada (ADR-040) — necessário pro cookie
// de sessão (login com Google) ir/voltar em requisições cross-origin
// (frontend/backend em domínios diferentes); inofensivo pras chamadas que
// não têm sessão nenhuma, o navegador só não envia cookie que não existe.
export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { credentials: 'include' });
  return handleResponse<T>(response, path);
}

// Usado pelos endpoints .../:jobId/result das filas assíncronas (ADR-020) —
// o resultado é um arquivo, não JSON.
export async function apiGetForBlob(path: string): Promise<Blob> {
  const response = await fetch(`${API_URL}${path}`);

  if (!response.ok) {
    await throwForErrorResponse(response, path);
  }

  return response.blob();
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  return handleResponse<T>(response, path);
}

// Pra rotas POST sem corpo e sem resposta (204) — login/conta (ADR-040): sair.
export async function apiPostNoBody(path: string): Promise<void> {
  const response = await fetch(`${API_URL}${path}`, { method: 'POST', credentials: 'include' });
  if (!response.ok) await throwForErrorResponse(response, path);
}

// Pra rotas POST **com** corpo mas sem resposta (204) — favoritos/histórico
// sincronizados (ADR-040): `apiPost` (acima) sempre chama `response.json()`,
// que quebra ("Unexpected end of JSON input") contra um corpo vazio.
export async function apiPostVoid(path: string, body: unknown): Promise<void> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) await throwForErrorResponse(response, path);
}

export async function apiDelete(path: string): Promise<void> {
  const response = await fetch(`${API_URL}${path}`, { method: 'DELETE', credentials: 'include' });
  if (!response.ok) await throwForErrorResponse(response, path);
}

export async function apiPostFilesForBlob(path: string, fieldName: string, files: File[]): Promise<Blob> {
  const formData = new FormData();
  for (const file of files) {
    formData.append(fieldName, file);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    await throwForErrorResponse(response, path);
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

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    await throwForErrorResponse(response, path);
  }

  return response.blob();
}

export async function apiPostFile<T>(path: string, file: File): Promise<T> {
  const formData = new FormData();
  formData.append('file', file);

  // Sem Content-Type manual: o navegador define multipart/form-data com o
  // boundary correto sozinho. Definir na mão aqui quebraria o parse no backend.
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<T>(response, path);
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

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<T>(response, path);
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

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<T>(response, path);
}
