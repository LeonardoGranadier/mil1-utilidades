import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../context/LanguageProvider';
import { DonateButton } from './DonateButton';

describe('DonateButton', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('opens the PIX panel in Portuguese by default', async () => {
    const user = userEvent.setup();
    render(<DonateButton />);

    await user.click(screen.getByRole('button', { name: '☕ Apoie o projeto' }));

    expect(screen.getByText(/Um PIX de qualquer valor/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copiar chave' })).toBeInTheDocument();
  });

  it('shows the panel in English when the language is EN', async () => {
    localStorage.setItem('mil1:language', 'en');
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <DonateButton />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole('button', { name: '☕ Support the project' }));

    expect(screen.getByText(/A PIX \(Brazilian instant payment\)/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy key' })).toBeInTheDocument();
  });
});
