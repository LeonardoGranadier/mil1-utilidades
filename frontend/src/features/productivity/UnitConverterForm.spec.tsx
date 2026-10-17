import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitConverterForm } from './UnitConverterForm';
import { LanguageProvider } from '../../context/LanguageProvider';

describe('UnitConverterForm', () => {
  it('converts length by default (km to m)', async () => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), '2');
    await user.selectOptions(screen.getByLabelText('De'), 'km');
    await user.selectOptions(screen.getByLabelText('Para'), 'm');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText(/2.000 m/)).toBeInTheDocument();
  });

  it('resets the unit selects to the new category defaults when switched', async () => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.selectOptions(screen.getByLabelText('Categoria'), 'temperature');

    expect(screen.getByLabelText('De')).toHaveValue('C');
    expect(screen.getByLabelText('Para')).toHaveValue('F');
  });

  it('converts temperature after switching category', async () => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.selectOptions(screen.getByLabelText('Categoria'), 'temperature');
    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), '0');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText(/32 F/)).toBeInTheDocument();
  });

  it('shows an error for invalid input', async () => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Digite um número válido.')).toBeInTheDocument();
  });
});

describe('UnitConverterForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows labels and unit names in English, with en-US punctuation and unchanged option values', async () => {
    const user = userEvent.setup();
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <UnitConverterForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Unit converter' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Length' })).toHaveValue('length');
    expect(screen.getAllByRole('option', { name: 'Kilometer (km)' })).toHaveLength(2);

    await user.selectOptions(screen.getByLabelText('From'), 'km');
    await user.selectOptions(screen.getByLabelText('To'), 'm');
    await user.clear(screen.getByLabelText('Value'));
    await user.type(screen.getByLabelText('Value'), '1.5');
    await user.click(screen.getByRole('button', { name: 'Convert' }));

    expect(await screen.findByText('1,500 m')).toBeInTheDocument();
  });
});
