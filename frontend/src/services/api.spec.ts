import {
  apiDelete,
  apiGet,
  apiPost,
  apiPostFile,
  apiPostFileForBlob,
  apiPostFileForJson,
  apiPostFilesForBlob,
  apiPostNoBody,
  apiPostVoid,
} from './api';

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

function fakeFile(name = 'arquivo.txt'): File {
  return new File(['conteúdo'], name, { type: 'text/plain' });
}

describe('api', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('erro (comportamento compartilhado por handleResponse/throwForErrorResponse)', () => {
    it('lança a mensagem do corpo do erro quando o backend manda uma', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Arquivo inválido.' }, { status: 400 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(apiGet('/qualquer')).rejects.toThrow('Arquivo inválido.');
    });

    it('cai numa mensagem genérica quando o backend não manda "message" (ex.: HTML de erro 502)', async () => {
      const fetchMock = vi.fn().mockResolvedValue(new Response('<html>Bad Gateway</html>', { status: 502 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(apiGet('/qualquer')).rejects.toThrow('O servidor está indisponível no momento. Tente de novo em instantes.');
    });

    it.each([
      [413, 'O arquivo é grande demais para esta ferramenta.'],
      [429, 'Muitas requisições em pouco tempo. Aguarde um pouco e tente de novo.'],
      [404, 'Erro 404. Tente de novo.'],
    ])('sem "message" no corpo, status %i vira mensagem legível', async (status, expected) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>', { status })));

      await expect(apiGet('/qualquer')).rejects.toThrow(expected);
    });

    // ADR-092: "Failed to fetch" (Chrome), "Load failed" (Safari),
    // "NetworkError when attempting to fetch resource." (Firefox).
    it.each(['Failed to fetch', 'Load failed', 'NetworkError when attempting to fetch resource.'])(
      'falha de rede (%s) vira mensagem em PT, em todas as funções',
      async (browserMessage) => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError(browserMessage)));
        const expected = 'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.';

        await expect(apiGet('/x')).rejects.toThrow(expected);
        await expect(apiPost('/x', {})).rejects.toThrow(expected);
        await expect(apiPostFile('/x', fakeFile())).rejects.toThrow(expected);
        await expect(apiPostFileForBlob('/x', 'file', fakeFile())).rejects.toThrow(expected);
        await expect(apiPostFilesForBlob('/x', 'files', [fakeFile()])).rejects.toThrow(expected);
        await expect(apiPostFileForJson('/x', 'file', fakeFile())).rejects.toThrow(expected);
        await expect(apiPostNoBody('/x')).rejects.toThrow(expected);
        await expect(apiPostVoid('/x', {})).rejects.toThrow(expected);
        await expect(apiDelete('/x')).rejects.toThrow(expected);
      },
    );

    it('falha de rede em inglês quando o site está em EN', async () => {
      localStorage.setItem('mil1:language', 'en');
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

      await expect(apiGet('/x')).rejects.toThrow('Could not reach the server. Check your connection and try again.');
      localStorage.clear();
    });

    it('cancelamento (AbortError) passa como está', async () => {
      const abort = new DOMException('The operation was aborted.', 'AbortError');
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abort));

      await expect(apiGet('/x')).rejects.toBe(abort);
    });
  });

  describe('apiGet', () => {
    it('faz GET na URL certa e devolve o JSON', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ status: 'ok' }));
      vi.stubGlobal('fetch', fetchMock);

      const result = await apiGet<{ status: string }>('/health');

      // credentials: 'include' (ADR-040) — necessário pro cookie de sessão
      // ir/voltar em requisição cross-origin; inofensivo pras chamadas sem
      // sessão nenhuma.
      expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/health`, { credentials: 'include' });
      expect(result).toEqual({ status: 'ok' });
    });
  });

  describe('apiPost', () => {
    it('manda o body como JSON com o Content-Type certo', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ code: 'abc1234' }));
      vi.stubGlobal('fetch', fetchMock);

      const result = await apiPost<{ code: string }>('/links', { url: 'https://example.com' });

      expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/links`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'https://example.com' }),
      });
      expect(result).toEqual({ code: 'abc1234' });
    });
  });

  describe('apiPostFile', () => {
    it('manda o arquivo como multipart/form-data no campo "file"', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ text: 'HELLO' }));
      vi.stubGlobal('fetch', fetchMock);

      await apiPostFile<{ text: string }>('/images/ocr', fakeFile());

      const [url, options] = fetchMock.mock.calls[0]!;
      expect(url).toBe(`${import.meta.env.VITE_API_URL}/images/ocr`);
      expect(options.method).toBe('POST');
      expect(options.body).toBeInstanceOf(FormData);
      expect((options.body as FormData).get('file')).toBeInstanceOf(File);
    });
  });

  describe('apiPostFileForJson', () => {
    it('inclui os campos extras no FormData', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ jobId: 'abc' }));
      vi.stubGlobal('fetch', fetchMock);

      const result = await apiPostFileForJson<{ jobId: string }>('/audio/transcribe', 'file', fakeFile(), {
        language: 'pt',
      });

      const formData = fetchMock.mock.calls[0]![1].body as FormData;
      expect(formData.get('language')).toBe('pt');
      expect(result).toEqual({ jobId: 'abc' });
    });
  });

  describe('apiPostFileForBlob', () => {
    it('devolve um Blob em caso de sucesso', async () => {
      // String, não Blob, como corpo da Response mockada: o polyfill de
      // fetch do jsdom não interopera bem com Blob nesse construtor —
      // response.blob() do lado de dentro do código sob teste continua
      // produzindo um Blob de verdade normalmente.
      const fetchMock = vi.fn().mockResolvedValue(new Response('%PDF-1.4', { status: 201 }));
      vi.stubGlobal('fetch', fetchMock);

      const result = await apiPostFileForBlob('/pdf/compress', 'file', fakeFile());

      // Não usar toBeInstanceOf(Blob): o polyfill de fetch do jsdom devolve
      // um Blob de uma realm diferente da global Blob do teste — comparar
      // por comportamento em vez de identidade de classe.
      expect(result.size).toBeGreaterThan(0);
      expect(await result.text()).toBe('%PDF-1.4');
    });

    it('lança erro com a mensagem do backend em caso de falha', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'PDF corrompido.' }, { status: 500 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(apiPostFileForBlob('/pdf/compress', 'file', fakeFile())).rejects.toThrow('PDF corrompido.');
    });
  });

  describe('apiPostVoid', () => {
    it('manda o body como JSON, mas não tenta ler a resposta (204 sem corpo)', async () => {
      const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
      vi.stubGlobal('fetch', fetchMock);

      await apiPostVoid('/sync/favorites', { toolId: 'pdf/comprimir' });

      expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/sync/favorites`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolId: 'pdf/comprimir' }),
      });
    });

    it('lança erro com a mensagem do backend em caso de falha', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Não autenticado.' }, { status: 401 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(apiPostVoid('/sync/favorites', { toolId: 'pdf/comprimir' })).rejects.toThrow('Não autenticado.');
    });
  });

  describe('apiPostNoBody', () => {
    it('faz POST sem corpo, com credentials', async () => {
      const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
      vi.stubGlobal('fetch', fetchMock);

      await apiPostNoBody('/auth/logout');

      expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    });

    it('lança erro com a mensagem do backend em caso de falha', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Não autenticado.' }, { status: 401 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(apiPostNoBody('/auth/logout')).rejects.toThrow('Não autenticado.');
    });
  });

  describe('apiDelete', () => {
    it('faz DELETE na URL certa, com credentials', async () => {
      const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
      vi.stubGlobal('fetch', fetchMock);

      await apiDelete('/sync/history');

      expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/sync/history`, {
        method: 'DELETE',
        credentials: 'include',
      });
    });

    it('lança erro com a mensagem do backend em caso de falha', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Não autenticado.' }, { status: 401 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(apiDelete('/sync/history')).rejects.toThrow('Não autenticado.');
    });
  });

  describe('apiPostFilesForBlob', () => {
    it('anexa todos os arquivos no mesmo campo do FormData', async () => {
      const fetchMock = vi.fn().mockResolvedValue(new Response('%PDF-1.4', { status: 201 }));
      vi.stubGlobal('fetch', fetchMock);

      await apiPostFilesForBlob('/pdf/merge', 'files', [fakeFile('a.pdf'), fakeFile('b.pdf')]);

      const formData = fetchMock.mock.calls[0]![1].body as FormData;
      expect(formData.getAll('files')).toHaveLength(2);
    });
  });
});
