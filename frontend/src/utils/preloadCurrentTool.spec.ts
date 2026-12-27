import { loadedSeoContent } from '../seo/load';
import { CATEGORIES } from '../tools';
import { preloadCurrentTool } from './preloadCurrentTool';

const tool = CATEGORIES.find(({ id }) => id === 'dev-tools')!.tools.find(({ id }) => id === 'base64')!;

afterEach(() => vi.restoreAllMocks());

it('loads the tool of the address and its help text', async () => {
  await preloadCurrentTool('/ferramentas/dev-tools/base64');
  expect(tool.Component.isLoaded()).toBe(true);
  expect(loadedSeoContent('dev-tools', 'base64')?.intro.length).toBeGreaterThan(0);
});

it('ignores an unknown address', async () => {
  await expect(preloadCurrentTool('/ferramentas/dev-tools/nao-existe')).resolves.toBeUndefined();
  await expect(preloadCurrentTool('/')).resolves.toBeUndefined();
});

it('never holds the site: a failure or a slow download still lets it start', async () => {
  vi.spyOn(tool.Component, 'preload').mockRejectedValueOnce(new Error('offline'));
  await expect(preloadCurrentTool('/ferramentas/dev-tools/base64')).resolves.toBeUndefined();

  vi.useFakeTimers();
  vi.spyOn(tool.Component, 'preload').mockReturnValueOnce(new Promise(() => {}));
  const waiting = preloadCurrentTool('/ferramentas/dev-tools/base64');
  await vi.advanceTimersByTimeAsync(1500);
  await expect(waiting).resolves.toBeUndefined();
  vi.useRealTimers();
});
