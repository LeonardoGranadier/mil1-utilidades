import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HistoryPanel } from './HistoryPanel';

describe('HistoryPanel', () => {
  it('opens and lists visited tools with relative time', async () => {
    const user = userEvent.setup();
    render(<HistoryPanel history={[{ id: 'pdf/comprimir', visitedAt: Date.now() }]} onClear={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Histórico' }));

    expect(await screen.findByText('Comprimir PDF')).toBeInTheDocument();
    expect(screen.getByText('agora')).toBeInTheDocument();
  });

  it('shows an empty message when there is no history', async () => {
    const user = userEvent.setup();
    render(<HistoryPanel history={[]} onClear={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Histórico' }));

    expect(await screen.findByText(/Nenhuma ferramenta visitada/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpar' })).not.toBeInTheDocument();
  });

  it('calls onClear when "Limpar" is clicked', async () => {
    const onClear = vi.fn();
    const user = userEvent.setup();
    render(<HistoryPanel history={[{ id: 'pdf/comprimir', visitedAt: Date.now() }]} onClear={onClear} />);

    await user.click(screen.getByRole('button', { name: 'Histórico' }));
    await user.click(await screen.findByRole('button', { name: 'Limpar' }));

    expect(onClear).toHaveBeenCalled();
  });

  it('silently skips an entry whose tool no longer exists', async () => {
    const user = userEvent.setup();
    render(<HistoryPanel history={[{ id: 'nope/nope', visitedAt: Date.now() }]} onClear={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Histórico' }));

    // Não quebra a página — só não lista a entrada órfã.
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
