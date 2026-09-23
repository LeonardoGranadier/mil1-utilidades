import { clearHistory, getHistory, recordVisit } from './history';

describe('history', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts empty', () => {
    expect(getHistory()).toEqual([]);
  });

  it('records a visit', () => {
    const result = recordVisit('pdf/comprimir', 1000);
    expect(result).toEqual([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
    expect(getHistory()).toEqual([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
  });

  it('puts the most recent visit first', () => {
    recordVisit('pdf/comprimir', 1000);
    recordVisit('dev-tools/json-formatter', 2000);
    expect(getHistory().map((e) => e.id)).toEqual(['dev-tools/json-formatter', 'pdf/comprimir']);
  });

  it('moves a re-visited tool to the top instead of duplicating it', () => {
    recordVisit('pdf/comprimir', 1000);
    recordVisit('dev-tools/json-formatter', 2000);
    recordVisit('pdf/comprimir', 3000);

    const history = getHistory();
    expect(history).toHaveLength(2);
    expect(history[0]).toEqual({ id: 'pdf/comprimir', visitedAt: 3000 });
  });

  it('caps the list at 15 entries, dropping the oldest', () => {
    for (let i = 0; i < 20; i++) {
      recordVisit(`tool-${i}`, i);
    }
    const history = getHistory();
    expect(history).toHaveLength(15);
    expect(history[0].id).toBe('tool-19');
    expect(history.map((e) => e.id)).not.toContain('tool-0');
  });

  it('clears the history', () => {
    recordVisit('pdf/comprimir', 1000);
    clearHistory();
    expect(getHistory()).toEqual([]);
  });

  it('degrades to an empty list when localStorage holds corrupted JSON', () => {
    localStorage.setItem('mil1:history', 'not json');
    expect(getHistory()).toEqual([]);
  });
});
