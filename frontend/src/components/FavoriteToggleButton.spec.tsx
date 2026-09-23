import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FavoriteToggleButton } from './FavoriteToggleButton';

describe('FavoriteToggleButton', () => {
  it('shows an outline star and "add" label when not favorited', () => {
    render(<FavoriteToggleButton isFavorite={false} onToggle={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Adicionar aos favoritos' });
    expect(button).toHaveTextContent('☆');
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows a filled star and "remove" label when favorited', () => {
    render(<FavoriteToggleButton isFavorite={true} onToggle={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Remover dos favoritos' });
    expect(button).toHaveTextContent('★');
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('calls onToggle when clicked', async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(<FavoriteToggleButton isFavorite={false} onToggle={onToggle} />);

    await user.click(screen.getByRole('button'));

    expect(onToggle).toHaveBeenCalled();
  });
});
