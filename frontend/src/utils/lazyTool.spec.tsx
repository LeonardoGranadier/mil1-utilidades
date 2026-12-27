import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { lazyTool } from './lazyTool';

const Field = () => <input aria-label="campo" />;
const show = (Tool: ReturnType<typeof lazyTool>) => (
  <Suspense fallback="carregando">
    <Tool />
  </Suspense>
);

it('loads on demand, once, and keeps what was typed when shown again', async () => {
  const load = vi.fn(async () => Field);
  const Tool = lazyTool(load);
  expect(load).not.toHaveBeenCalled();
  const { rerender } = render(show(Tool));
  expect(screen.getByText('carregando')).toBeInTheDocument();
  await userEvent.type(await screen.findByLabelText('campo'), 'oi');
  rerender(show(Tool));
  expect(screen.getByLabelText('campo')).toHaveValue('oi');
  expect(load).toHaveBeenCalledTimes(1);
});

it('shows a preloaded tool right away', async () => {
  const Tool = lazyTool(async () => Field);
  expect(Tool.isLoaded()).toBe(false);
  await Tool.preload();
  expect(Tool.isLoaded()).toBe(true);
  render(show(Tool));
  expect(screen.getByLabelText('campo')).toBeInTheDocument();
});
