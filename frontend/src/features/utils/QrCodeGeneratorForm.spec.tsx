import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QrCodeGeneratorForm } from './QrCodeGeneratorForm';

describe('QrCodeGeneratorForm', () => {
  it('generates a real QR Code image and offers a download button', async () => {
    const user = userEvent.setup();
    render(<QrCodeGeneratorForm />);

    await user.type(screen.getByLabelText('Texto ou link'), 'https://www.mil1utilidades.com.br');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const img = await screen.findByRole('img');
    expect(img).toHaveAttribute('src', expect.stringMatching(/^data:image\/png;base64,/));
    expect(screen.getByRole('button', { name: 'Baixar PNG' })).toBeInTheDocument();
  });

  it('shows an error for text that cannot fit in a QR code', async () => {
    const user = userEvent.setup();
    render(<QrCodeGeneratorForm />);

    // fireEvent em vez de user.type: 5000 caracteres digitados um a um
    // deixaria o teste bem mais lento à toa.
    fireEvent.change(screen.getByLabelText('Texto ou link'), { target: { value: 'a'.repeat(5000) } });
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(
      await screen.findByText('Não foi possível gerar o QR Code — o texto pode ser longo demais.'),
    ).toBeInTheDocument();
  });
});
