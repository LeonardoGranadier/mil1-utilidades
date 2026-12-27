import { act, render, screen } from '@testing-library/react';
import type { Tool } from '../tools';
import { lazyTool } from '../utils/lazyTool';
import { ToolErrorBoundary } from './ToolErrorBoundary';
import { ToolHelp } from './ToolHelp';

const tool = (load: () => Promise<() => null>): Tool => ({
  id: 'comprimir',
  label: 'Comprimir PDF',
  icon: '',
  subtitle: '',
  Component: lazyTool(load),
});

it('waits for the tool before showing the text', async () => {
  let arrive: (value: () => null) => void = () => {};
  render(<ToolHelp categoryId="pdf" tool={tool(() => new Promise((resolve) => (arrive = resolve)))} />);
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(screen.queryByText('Sobre: Comprimir PDF')).not.toBeInTheDocument();
  arrive(() => null);
  expect(await screen.findByText('Sobre: Comprimir PDF')).toBeInTheDocument();
});

it('still helps when the tool fails to load', async () => {
  render(<ToolHelp categoryId="pdf" tool={tool(() => Promise.reject(new Error('offline')))} />);
  expect(await screen.findByText('Sobre: Comprimir PDF')).toBeInTheDocument();
});

it('shows a way out instead of an empty site when a tool breaks', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const Broken = () => {
    throw new Error('x');
  };
  render(
    <ToolErrorBoundary language="pt">
      <Broken />
    </ToolErrorBoundary>,
  );
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível abrir esta ferramenta');
  expect(screen.getByRole('button', { name: 'Recarregar' })).toBeInTheDocument();
  vi.restoreAllMocks();
});
