import { currentSeason, getSeason } from './season';

const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute);

describe('getSeason', () => {
  it('troca do Natal para o ano novo na virada do dia 25', () => {
    expect(getSeason(at(2026, 12, 25, 23, 59))).toEqual({ id: 'natal', year: 2026 });
    expect(getSeason(at(2026, 12, 26, 0, 0))).toEqual({ id: 'ano-novo', year: 2027 });
  });

  it('celebra o mesmo ano antes e depois da meia-noite do dia 31', () => {
    expect(getSeason(at(2026, 12, 31, 23, 59))).toEqual({ id: 'ano-novo', year: 2027 });
    expect(getSeason(at(2027, 1, 1, 0, 0))).toEqual({ id: 'ano-novo', year: 2027 });
  });

  it('volta ao tema normal fora do período', () => {
    expect(getSeason(at(2026, 11, 30))).toBeNull();
    expect(getSeason(at(2027, 1, 2, 0, 0))).toBeNull();
    expect(getSeason(at(2027, 6, 25))).toBeNull();
  });
});

describe('currentSeason', () => {
  it('mostra o tema pedido em ?tema= fora da data', () => {
    expect(currentSeason('?tema=ano-novo', at(2026, 12, 25))).toEqual({ id: 'ano-novo', year: 2027 });
    expect(currentSeason('?tema=ano-novo', at(2027, 1, 1))).toEqual({ id: 'ano-novo', year: 2027 });
    expect(currentSeason('?tema=natal', at(2026, 7, 1))).toEqual({ id: 'natal', year: 2026 });
  });

  it('ignora valores desconhecidos e segue a data', () => {
    expect(currentSeason('?tema=outro', at(2026, 7, 1))).toBeNull();
    expect(currentSeason('', at(2026, 12, 25))).toEqual({ id: 'natal', year: 2026 });
  });
});
