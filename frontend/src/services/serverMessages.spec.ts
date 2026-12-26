import { apiGet } from './api';

const reply = (message: string) => vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message }), { status: 404 })));

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it('translates known server messages only when the site is in English', async () => {
  reply('CEP não encontrado.');
  await expect(apiGet('/x')).rejects.toThrow('CEP não encontrado.');
  localStorage.setItem('mil1:language', 'en');
  reply('CEP não encontrado.');
  await expect(apiGet('/x')).rejects.toThrow('CEP not found.');
  reply('Outra mensagem.');
  await expect(apiGet('/x')).rejects.toThrow('Outra mensagem.');
});
