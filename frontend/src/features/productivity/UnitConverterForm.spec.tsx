import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitConverterForm } from './UnitConverterForm';
import { LanguageProvider } from '../../context/LanguageProvider';

// O resultado fica dividido entre <p> e <strong>; compara o parágrafo inteiro.
const resultLine = (pattern: RegExp) => (_: string, element: Element | null) =>
  element?.tagName === 'P' && pattern.test(element.textContent ?? '');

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

  // ADR-088: com `Number()`, "1,5" era recusado e "1.000" virava 1.
  it.each([
    ['1,5', 'km', 'm', /1,5 km = 1.500 m/],
    ['1.000', 'm', 'km', /1.000 m = 1 km/],
    ['2,54', 'cm', 'in', /2,54 cm = 1 in/],
  ])('reads "%s" in the Brazilian format', async (value, from, to, expected) => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), value);
    await user.selectOptions(screen.getByLabelText('De'), from);
    await user.selectOptions(screen.getByLabelText('Para'), to);
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText(resultLine(expected))).toBeInTheDocument();
  });

  it('keeps showing the value that was converted after the field is edited', async () => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.selectOptions(screen.getByLabelText('De'), 'km');
    await user.selectOptions(screen.getByLabelText('Para'), 'm');
    await user.click(screen.getByRole('button', { name: 'Converter' }));
    await user.type(screen.getByLabelText('Valor'), '0');

    expect(screen.getByText(resultLine(/^1 km = 1\.000 m$/))).toBeInTheDocument();
  });

  it.each([
    ['-300', 'C'],
    ['-1', 'K'],
    ['-500', 'F'],
  ])('refuses %s %s, below absolute zero', async (value, from) => {
    const user = userEvent.setup();
    render(<UnitConverterForm />);

    await user.selectOptions(screen.getByLabelText('Categoria'), 'temperature');
    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), value);
    await user.selectOptions(screen.getByLabelText('De'), from);
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Temperatura abaixo do zero absoluto (-273,15 °C), que não existe.')).toBeInTheDocument();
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
