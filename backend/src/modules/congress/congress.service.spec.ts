import { expenseName, isRollCall, paidValue, sumExpenses } from './chamber.parser.js';
import { CongressService } from './congress.service.js';
import { toSenateVote, type SenateVoting } from './senate.parser.js';

const expense = (valorDocumento: number | null, valorLiquido: number | null, tipoDespesa = 'TELEFONIA') => ({ tipoDespesa, valorDocumento, valorLiquido });

describe('chamber expenses', () => {
  it('takes the size of the net value and the sign of the document', () => {
    expect(paidValue(expense(150, -150))).toBe(150);
    expect(paidValue(expense(150, 120))).toBe(120);
    expect(paidValue(expense(-125.1, -125.1))).toBe(-125.1);
    // Nota repetida: a segunda linha vem com líquido zero.
    expect(paidValue(expense(15784.41, 0))).toBe(0);
    expect(paidValue(expense(null, null))).toBe(0);
  });

  it('tidies up the names and adds up by type', () => {
    expect(expenseName('HOSPEDAGEM ,EXCETO DO PARLAMENTAR NO DISTRITO FEDERAL.')).toBe('Hospedagem, exceto do parlamentar no Distrito Federal');
    expect(sumExpenses([expense(0.1, -0.1), expense(0.2, 0.2), expense(5, 5, 'PASSAGEM AÉREA - RPA'), expense(7, 7, 'PASSAGEM AÉREA - SIGEPA')])).toEqual({
      total: 12.3,
      items: [{ name: 'Passagem aérea', value: 12 }, { name: 'Telefonia', value: 0.3 }],
    });
  });

  it('knows which votings have the vote of each deputy', () => {
    const voting = (descricao: string | null) => ({ id: '1', data: '2026-12-21', descricao });
    expect(isRollCall(voting('Mantido o texto. Sim: 400; Não: 13; Total: 414.'))).toBe(true);
    expect(isRollCall(voting('Mantido o texto.'))).toBe(false);
    expect(isRollCall(voting(null))).toBe(false);
  });
});

describe('senate votes', () => {
  const voting = (sigla: string, descricao: string | null = null): SenateVoting => ({
    codigoSessaoVotacao: 9, dataSessao: '2026-12-16', sequencialVotacao: 1, identificacao: 'PLP 1/2026', ementa: 'x', descricaoVotacao: 'y',
    resultadoVotacao: 'A', votacaoSecreta: 'N', votos: [{ codigoParlamentar: 7, siglaVotoParlamentar: sigla, descricaoVotoParlamentar: descricao }],
  });
  it.each([
    ['Sim', null, 'Sim'],
    ['P-NRV', 'Presente – Não registrou voto', 'Presente – Não registrou voto'],
    ['LS', 'Licença saúde', 'Licença'],
    ['Votou', null, 'Votou, em votação secreta'],
    ['Presidente (art. 51 RISF)', null, 'Presidiu a sessão'],
  ])('reads %s', (sigla, descricao, expected) => {
    expect(toSenateVote(voting(sigla, descricao), 7)).toMatchObject({ vote: expected, result: 'Aprovado', bill: 'PLP 1/2026' });
  });
  it('has no vote for someone who is not there', () => {
    expect(toSenateVote(voting('Sim'), 8).vote).toBeNull();
  });
});

describe('CongressService', () => {
  let answers: Record<string, unknown>;
  let fetchMock: ReturnType<typeof vi.fn>;
  let service: CongressService;
  const page = (dados: unknown, last = 1) => ({ dados, links: [{ rel: 'last', href: `https://x/?ano=2026&pagina=${last}&itens=100` }] });

  beforeEach(() => {
    service = new CongressService();
    answers = { 'deputados?': page([{ id: 7, nome: 'Fulana', siglaPartido: 'ABC', siglaUf: 'PR' }]) };
    fetchMock = vi.fn((url: string) => {
      const key = Object.keys(answers).find((part) => url.includes(part));
      const body = key ? answers[key] : null;
      return Promise.resolve(new Response(JSON.stringify(body ?? {}), { status: body ? 200 : 503 }));
    });
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds up every page, and asks only once', async () => {
    answers['pagina=1'] = page([expense(10, -10)], 2);
    answers['pagina=2'] = page([expense(5, 5)], 2);
    expect(await service.getDeputyExpenses('7', '2026')).toEqual({ year: 2026, quota: { total: 15, items: [{ name: 'Telefonia', value: 15 }] }, others: null });
    await service.getDeputyExpenses('7', '2026');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('gives no total when a page is missing', async () => {
    answers['pagina=1'] = page([expense(10, 10)], 2);
    await expect(service.getDeputyExpenses('7', '2026')).rejects.toThrow('indisponível');
  });

  it('refuses unknown people and years without asking the source', async () => {
    await expect(service.getDeputyExpenses('8', '2026')).rejects.toThrow('não encontrado');
    await expect(service.getDeputyExpenses('../7', '2026')).rejects.toThrow('não encontrado');
    for (const year of ['1999', '3000', 'abc', '2026.0']) await expect(service.getDeputyExpenses('7', year)).rejects.toThrow('Ano inválido');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not keep an empty list', async () => {
    answers = { 'deputados?': page([]) };
    await expect(service.getDeputies()).rejects.toThrow('indisponível');
    answers = { 'deputados?': page([{ id: 7, nome: 'Fulana', siglaPartido: null, siglaUf: 'PR' }]) };
    expect(await service.getDeputies()).toHaveLength(1);
  });

  it('shows how the deputy voted, and when there is no record', async () => {
    answers['/votos'] = { dados: [{ tipoVoto: 'Não', deputado_: { id: 7 } }] };
    answers['/votacoes/1-2'] = {
      dados: { id: '1-2', data: '2026-12-21', descricao: 'Rejeitado. Sim: 1; Não: 2.', descUltimaAberturaVotacao: 'Destaque 1', proposicoesAfetadas: [{ siglaTipo: 'PL', numero: 3, ano: 2026, ementa: 'Trata de x.' }] },
    };
    answers['votacoes?'] = page([{ id: '1-2', data: '2026-12-21', descricao: 'Rejeitado. Sim: 1; Não: 2.' }]);
    const [vote] = await service.getDeputyVotes('7');
    expect(vote).toEqual({ id: '1-2', date: '2026-12-21', bill: 'PL 3/2026', summary: 'Trata de x.', question: 'Destaque 1', result: 'Rejeitado. Sim: 1; Não: 2.', vote: 'Não' });
  });
});
