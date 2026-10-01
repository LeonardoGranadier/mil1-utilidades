import { render, screen } from '@testing-library/react';
import { NotFoundView } from './NotFoundView';

describe('NotFoundView', () => {
  it('shows the not-found message, a search bar and popular tool suggestions', () => {
    render(<NotFoundView />);

    expect(screen.getByText('Não encontramos essa ferramenta.')).toBeInTheDocument();
    expect(screen.getByLabelText('Buscar ferramenta')).toBeInTheDocument();
    expect(screen.getByText('⭐ Ferramentas populares')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Encurtar link/ })).toHaveAttribute('href', '/ferramentas/links/encurtar');
  });
});
