import { onNewVersion, reloadOnMissingFile } from './newVersion';

function fakeWorker(controller: object | null) {
  const worker = Object.assign(new EventTarget(), { controller });
  vi.stubGlobal('navigator', { serviceWorker: worker });
  return worker;
}

afterEach(() => vi.unstubAllGlobals());

it('warns when a new version replaces the current one', () => {
  const worker = fakeWorker({});
  const notify = vi.fn();
  const stop = onNewVersion(notify);
  worker.dispatchEvent(new Event('controllerchange'));
  expect(notify).toHaveBeenCalledTimes(1);
  stop();
  worker.dispatchEvent(new Event('controllerchange'));
  expect(notify).toHaveBeenCalledTimes(1);
});

it('says nothing on the first visit or without support', () => {
  const worker = fakeWorker(null);
  const notify = vi.fn();
  onNewVersion(notify);
  worker.dispatchEvent(new Event('controllerchange'));
  vi.stubGlobal('navigator', {});
  onNewVersion(notify);
  expect(notify).not.toHaveBeenCalled();
});

it('reloads once when a file is missing, without looping', () => {
  sessionStorage.clear();
  const reload = vi.fn();
  reloadOnMissingFile(reload);
  window.dispatchEvent(new Event('vite:preloadError'));
  window.dispatchEvent(new Event('vite:preloadError'));
  expect(reload).toHaveBeenCalledTimes(1);
});
