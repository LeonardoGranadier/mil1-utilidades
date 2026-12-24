import { drawNames, parseNames, uniqueNames } from './nameDraw';

describe('parseNames', () => {
  it('reads one name per line, keeping commas inside a name', () => {
    expect(parseNames('Silva, Ana\n\n  Bia  \r\nCaio')).toEqual(['Silva, Ana', 'Bia', 'Caio']);
  });

  it('splits a single line by commas or semicolons', () => {
    expect(parseNames('Ana, Bia; Caio,')).toEqual(['Ana', 'Bia', 'Caio']);
  });
});

describe('uniqueNames', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(uniqueNames(['José Silva', 'jose  silva', 'Ana'])).toEqual(['José Silva', 'Ana']);
  });
});

describe('drawNames', () => {
  it('draws distinct entries from the list', () => {
    const result = drawNames('Ana\nBia\nCaio\nDani', 4, true);
    expect(result.ok && [...result.winners].sort()).toEqual(['Ana', 'Bia', 'Caio', 'Dani']);
  });

  it('gives everyone about the same chance', () => {
    const wins: Record<string, number> = { Ana: 0, Bia: 0, Caio: 0 };
    for (let i = 0; i < 6000; i++) {
      const result = drawNames('Ana\nBia\nCaio', 1, true);
      if (result.ok) wins[result.winners[0]]++;
    }
    // Esperado 2000 cada, desvio-padrão ~36,5: a folga é de ~8 desvios.
    for (const count of Object.values(wins)) expect(Math.abs(count - 2000)).toBeLessThan(300);
  });

  it('counts a repeated name twice only when asked to keep duplicates', () => {
    expect(drawNames('Ana\nAna', 2, false)).toEqual({ ok: true, winners: ['Ana', 'Ana'], total: 2 });
    expect(drawNames('Ana\nAna', 2, true)).toEqual({ ok: false, error: 'too-many' });
  });

  it('explains what is wrong', () => {
    expect(drawNames(' \n ', 1, true)).toEqual({ ok: false, error: 'empty' });
    expect(drawNames('Ana', 0, true)).toEqual({ ok: false, error: 'quantity' });
    expect(drawNames('Ana', NaN, true)).toEqual({ ok: false, error: 'quantity' });
  });
});
