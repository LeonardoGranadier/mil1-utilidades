import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageContext } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../utils/i18n';
import { PixGeneratorForm } from './PixGeneratorForm';

async function fillAndGenerate(key: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Chave Pix'), key);
  await user.type(screen.getByLabelText('Nome de quem recebe'), 'José');
  await user.type(screen.getByLabelText('Cidade de quem recebe'), 'Ibirarema');
  await user.type(screen.getByLabelText('Valor em R$ (opcional)'), '25,90');
  await user.click(screen.getByRole('button', { name: 'Gerar Pix' }));
  return user;
}

describe('PixGeneratorForm', () => {
  it('shows the QR code and the copy-paste code', async () => {
    render(<PixGeneratorForm />);
    await fillAndGenerate('529.982.247-25');

    expect(await screen.findByRole('img', { name: 'QR Code do Pix' })).toHaveAttribute('src', expect.stringMatching(/^data:image\/png/));
    expect(screen.getByText(/^000201.*52998224725.*540525\.90.*Jose.*6304[0-9A-F]{4}$/)).toBeInTheDocument();
  });

  it('hides the old code as soon as a field changes', async () => {
    render(<PixGeneratorForm />);
    const user = await fillAndGenerate('529.982.247-25');
    await screen.findByRole('img');

    await user.type(screen.getByLabelText('Valor em R$ (opcional)'), '1');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('explains an invalid key', async () => {
    render(<PixGeneratorForm />);
    await fillAndGenerate('111');
    expect(screen.getByRole('alert')).toHaveTextContent('Chave inválida');
  });

  it('is available in English', () => {
    render(
      <LanguageContext.Provider value={{ language: 'en', setLanguage: () => {}, t: TRANSLATIONS.en }}>
        <PixGeneratorForm />
      </LanguageContext.Provider>,
    );
    expect(screen.getByRole('button', { name: 'Generate Pix' })).toBeInTheDocument();
  });
});
