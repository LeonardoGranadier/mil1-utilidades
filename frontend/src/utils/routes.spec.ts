import { HOME_PATH, navigate, parseToolPath, toolPath } from './routes';

describe('routes', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/');
  });

  it('builds a tool path from category and tool ids', () => {
    expect(toolPath('pdf', 'comprimir')).toBe('/ferramentas/pdf/comprimir');
  });

  it('parses a tool path back into category and tool ids', () => {
    expect(parseToolPath('/ferramentas/pdf/comprimir')).toEqual({ categoryId: 'pdf', toolId: 'comprimir' });
  });

  it('parses a tool path with a trailing slash', () => {
    expect(parseToolPath('/ferramentas/pdf/comprimir/')).toEqual({ categoryId: 'pdf', toolId: 'comprimir' });
  });

  it('returns null for the home path and for anything outside /ferramentas', () => {
    expect(parseToolPath(HOME_PATH)).toBeNull();
    expect(parseToolPath('/sobre')).toBeNull();
    expect(parseToolPath('/ferramentas')).toBeNull();
  });

  it('navigate updates location.pathname via pushState without a full reload', () => {
    navigate('/ferramentas/pdf/comprimir');
    expect(window.location.pathname).toBe('/ferramentas/pdf/comprimir');
  });

  it('navigate dispatches a popstate event so listeners can react', () => {
    const onPopState = vi.fn();
    window.addEventListener('popstate', onPopState);
    navigate('/ferramentas/pdf/comprimir');
    window.removeEventListener('popstate', onPopState);
    expect(onPopState).toHaveBeenCalledTimes(1);
  });

  it('navigate is a no-op when already at that exact path', () => {
    navigate('/ferramentas/pdf/comprimir');
    const onPopState = vi.fn();
    window.addEventListener('popstate', onPopState);
    navigate('/ferramentas/pdf/comprimir');
    window.removeEventListener('popstate', onPopState);
    expect(onPopState).not.toHaveBeenCalled();
  });
});
