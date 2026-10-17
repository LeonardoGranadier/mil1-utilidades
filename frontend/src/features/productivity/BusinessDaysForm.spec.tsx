import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BusinessDaysForm } from './BusinessDaysForm';
import { LanguageProvider } from '../../context/LanguageProvider';

describe('BusinessDaysForm', () => {
  it('counts business days and weekend days for a full week', async () => {
    const user = userEvent.setup();
    render(<BusinessDaysForm />);

    fireEvent.change(screen.getByLabelText('Data inicial'), { target: { value: '2024-01-01' } });
    fireEvent.change(screen.getByLabelText('Data final'), { target: { value: '2024-01-07' } });
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('5')).toBeInTheDocument();
    expect(screen.getByText('Fins de semana: 2')).toBeInTheDocument();
  });

  it('disables the button until both dates are filled', () => {
    render(<BusinessDaysForm />);
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeDisabled();
  });
});

describe('BusinessDaysForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows labels, the result and the holidays hint in English', async () => {
    const user = userEvent.setup();
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <BusinessDaysForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Business days' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2024-01-01' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2024-01-07' } });
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(await screen.findByText('Weekend days: 2')).toBeInTheDocument();
    expect(screen.getByText('holidays are not considered')).toBeInTheDocument();
  });
});
