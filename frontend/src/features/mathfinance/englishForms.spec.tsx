import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { AverageForm } from './AverageForm';
import { DiscountForm } from './DiscountForm';
import { LoanAmortizationForm } from './LoanAmortizationForm';
import { PercentageForm } from './PercentageForm';
import { ProfitMarginForm } from './ProfitMarginForm';
import { RuleOfThreeForm } from './RuleOfThreeForm';
import { ScientificCalculatorForm } from './ScientificCalculatorForm';
import { SimpleInterestForm } from './SimpleInterestForm';

beforeEach(() => localStorage.setItem('mil1:language', 'en'));
afterEach(() => localStorage.clear());

const show = (Form: () => React.JSX.Element) =>
  render(
    <LanguageProvider>
      <Form />
    </LanguageProvider>,
  );

const fill = async (values: Record<string, string>) => {
  for (const [label, value] of Object.entries(values)) {
    await userEvent.clear(screen.getByLabelText(label));
    await userEvent.type(screen.getByLabelText(label), value);
  }
  await userEvent.click(screen.getByRole('button', { name: 'Calculate' }));
};

// O título dentro da tela é o mesmo nome em inglês usado no menu.
it.each([
  ['matematica-financas/porcentagem', PercentageForm],
  ['matematica-financas/regra-de-tres', RuleOfThreeForm],
  ['matematica-financas/media', AverageForm],
  ['matematica-financas/calculadora-cientifica', ScientificCalculatorForm],
  ['matematica-financas/desconto', DiscountForm],
  ['matematica-financas/margem-markup', ProfitMarginForm],
  ['matematica-financas/juros-simples', SimpleInterestForm],
  ['matematica-financas/financiamento', LoanAmortizationForm],
] as const)('%s is in English', (id, Form) => {
  const { container } = show(Form);
  expect(screen.getByRole('heading', { name: TOOL_TRANSLATIONS[id].label })).toBeInTheDocument();
  expect(container.textContent).not.toMatch(/[ãçõ]|navegador|Calcular|Valor/);
});

it('reads and shows a loan in English number format', async () => {
  show(LoanAmortizationForm);
  await fill({ 'Amount financed (R$)': '10,000', 'Interest rate per installment (%)': '1.99', 'Number of installments': '12' });
  expect(screen.getByText('R$945.02')).toBeInTheDocument();
  await fill({ 'Number of installments': '1.5' });
  expect(screen.getByText('The number of installments must be a positive whole number.')).toBeInTheDocument();
});

it('averages decimals separated by commas', async () => {
  show(AverageForm);
  await fill({ 'Numbers (separated by commas, spaces or semicolons)': '7.5, 8.5, 9' });
  expect(screen.getByText('8.3333')).toBeInTheDocument();
});
