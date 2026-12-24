import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WhatsappLinkForm } from './WhatsappLinkForm';

describe('WhatsappLinkForm', () => {
  it('builds a link with the message and opens it safely', async () => {
    const user = userEvent.setup();
    render(<WhatsappLinkForm />);
    await user.type(screen.getByLabelText('Número do WhatsApp com DDD'), '(14) 99999-1234');
    await user.type(screen.getByLabelText('Mensagem pronta (opcional)'), 'Olá & tchau');
    await user.click(screen.getByRole('button', { name: 'Gerar link' }));

    const link = screen.getByRole('link', { name: 'Testar no WhatsApp' });
    expect(link).toHaveAttribute('href', 'https://wa.me/5514999991234?text=Ol%C3%A1%20%26%20tchau');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    await user.type(screen.getByLabelText('Mensagem pronta (opcional)'), '!');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('explains an invalid number', async () => {
    const user = userEvent.setup();
    render(<WhatsappLinkForm />);
    await user.type(screen.getByLabelText('Número do WhatsApp com DDD'), '123');
    await user.click(screen.getByRole('button', { name: 'Gerar link' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Número inválido');
  });
});
