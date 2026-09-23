import { act, renderHook } from '@testing-library/react';
import { useHistory } from './useHistory';

describe('useHistory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with whatever is already in localStorage', () => {
    localStorage.setItem('mil1:history', JSON.stringify([{ id: 'pdf/comprimir', visitedAt: 1000 }]));
    const { result } = renderHook(() => useHistory());
    expect(result.current.history).toEqual([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
  });

  it('re-renders with the updated list after recording a visit', () => {
    const { result } = renderHook(() => useHistory());

    act(() => result.current.record('pdf/comprimir'));

    expect(result.current.history).toHaveLength(1);
    expect(result.current.history[0].id).toBe('pdf/comprimir');
  });

  it('clears the history', () => {
    const { result } = renderHook(() => useHistory());

    act(() => result.current.record('pdf/comprimir'));
    act(() => result.current.clear());

    expect(result.current.history).toEqual([]);
  });
});
