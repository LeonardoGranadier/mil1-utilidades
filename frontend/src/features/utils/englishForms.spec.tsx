import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { BarcodeGeneratorForm } from './BarcodeGeneratorForm';
import { ColorPaletteGeneratorForm } from './ColorPaletteGeneratorForm';
import { CpfCnpjValidatorForm } from './CpfCnpjValidatorForm';
import { EmailValidatorForm } from './EmailValidatorForm';
import { GeneratePersonForm } from './GeneratePersonForm';
import { GradientGeneratorForm } from './GradientGeneratorForm';
import { LoremIpsumForm } from './LoremIpsumForm';
import { NumberToWordsForm } from './NumberToWordsForm';
import { PasswordGeneratorForm } from './PasswordGeneratorForm';
import { QrCodeGeneratorForm } from './QrCodeGeneratorForm';
import { RandomNumberForm } from './RandomNumberForm';

beforeEach(() => localStorage.setItem('mil1:language', 'en'));
afterEach(() => localStorage.clear());

const show = (Form: () => React.JSX.Element) =>
  render(
    <LanguageProvider>
      <Form />
    </LanguageProvider>,
  );

// O título dentro da tela é o mesmo nome em inglês usado no menu.
it.each([
  ['utilitarios/validar-cpf-cnpj', CpfCnpjValidatorForm],
  ['utilitarios/numero-por-extenso', NumberToWordsForm],
  ['utilitarios/validar-email', EmailValidatorForm],
  ['utilitarios/codigo-de-barras', BarcodeGeneratorForm],
  ['utilitarios/qr-code', QrCodeGeneratorForm],
  ['utilitarios/gerador-senha', PasswordGeneratorForm],
  ['utilitarios/lorem-ipsum', LoremIpsumForm],
  ['utilitarios/numeros-aleatorios', RandomNumberForm],
  ['utilitarios/paleta-de-cores-gerador', ColorPaletteGeneratorForm],
  ['utilitarios/gradiente-css', GradientGeneratorForm],
  ['utilitarios/gerador-pessoas', GeneratePersonForm],
] as const)('%s is in English', (id, Form) => {
  const { container } = show(Form);
  expect(screen.getByRole('heading', { name: TOOL_TRANSLATIONS[id].label })).toBeInTheDocument();
  expect(container.textContent).not.toMatch(/[ãçõ]|nada é|navegador|Gerar|Validar/);
});

it('writes an English-formatted number out in Portuguese', async () => {
  show(NumberToWordsForm);
  await userEvent.type(screen.getByLabelText('Number'), '1,234');
  await userEvent.click(screen.getByRole('button', { name: 'Convert' }));
  expect(screen.getByText('mil duzentos e trinta e quatro')).toHaveAttribute('lang', 'pt-BR');
});

it('explains errors in English', async () => {
  show(GradientGeneratorForm);
  await userEvent.clear(screen.getByLabelText('Color 1'));
  await userEvent.type(screen.getByLabelText('Color 1'), 'blue');
  await userEvent.click(screen.getByRole('button', { name: 'Generate' }));
  expect(screen.getByText('"blue" is not a valid HEX color (e.g. #ff0000).')).toBeInTheDocument();
});
