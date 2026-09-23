import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FavoritesPanel } from './FavoritesPanel';

describe('FavoritesPanel', () => {
  it('shows a badge with the favorite count', () => {
    render(<FavoritesPanel favorites={['pdf/comprimir', 'pdf/juntar']} onToggle={vi.fn()} />);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('shows no badge when there are no favorites', () => {
    render(<FavoritesPanel favorites={[]} onToggle={vi.fn()} />);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('opens and lists the favorited tools', async () => {
    const user = userEvent.setup();
    render(<FavoritesPanel favorites={['pdf/comprimir']} onToggle={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Favoritos' }));

    expect(await screen.findByText('Comprimir PDF')).toBeInTheDocument();
  });

  it('shows an empty message when there are no favorites', async () => {
    const user = userEvent.setup();
    render(<FavoritesPanel favorites={[]} onToggle={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Favoritos' }));

    expect(await screen.findByText(/Nenhum favorito ainda/)).toBeInTheDocument();
  });

  it('calls onToggle to remove a favorite', async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(<FavoritesPanel favorites={['pdf/comprimir']} onToggle={onToggle} />);

    await user.click(screen.getByRole('button', { name: 'Favoritos' }));
    await user.click(await screen.findByRole('button', { name: 'Remover Comprimir PDF dos favoritos' }));

    expect(onToggle).toHaveBeenCalledWith('pdf/comprimir');
  });

  it('closes when clicking outside', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <FavoritesPanel favorites={['pdf/comprimir']} onToggle={vi.fn()} />
        <button type="button">Fora</button>
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Favoritos' }));
    expect(await screen.findByText('Comprimir PDF')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fora' }));
    expect(screen.queryByText('Comprimir PDF')).not.toBeInTheDocument();
  });
});
