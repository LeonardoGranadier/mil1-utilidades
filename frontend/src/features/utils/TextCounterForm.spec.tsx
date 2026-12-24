import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextCounterForm } from './TextCounterForm';

const valueOf = (label: string) => screen.getByText(label).nextElementSibling;

describe('TextCounterForm', () => {
  it('updates the numbers while typing and clears them', async () => {
    const user = userEvent.setup();
    render(<TextCounterForm />);
    await user.type(screen.getByLabelText('Seu texto'), 'Olá mundo');
    expect(valueOf('Caracteres')).toHaveTextContent('9');
    expect(valueOf('Sem espaços')).toHaveTextContent('8');
    expect(valueOf('Palavras')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(valueOf('Caracteres')).toHaveTextContent('0');
  });
});
