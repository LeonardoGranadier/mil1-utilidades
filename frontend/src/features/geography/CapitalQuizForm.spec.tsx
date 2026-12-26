import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CAPITALS } from './capitals';
import { CapitalQuizForm } from './CapitalQuizForm';

beforeEach(() => localStorage.clear());

const asked = () => screen.getByText(/Qual é a capital/).querySelector('strong')!.textContent;

describe('CapitalQuizForm', () => {
  it('asks for a capital and scores the right answer', async () => {
    render(<CapitalQuizForm />);
    const { capital, place } = CAPITALS.find((item) => item.place.pt === asked())!;
    await userEvent.click(within(screen.getByRole('group', { name: 'Opções' })).getByRole('button', { name: capital.pt }));
    expect(screen.getByRole('status')).toHaveTextContent(`Acertou!${place.pt}: a capital é ${capital.pt}.`);
    expect(screen.getByText('1 acerto')).toBeInTheDocument();
  });

  it('plays only with Brazilian states when asked', async () => {
    render(<CapitalQuizForm />);
    await userEvent.selectOptions(screen.getByLabelText('Capitais de'), 'Estados do Brasil');
    const brazil = CAPITALS.filter(({ group }) => group === 'brazil');
    expect(brazil.map(({ place }) => place.pt)).toContain(asked());
    for (const button of within(screen.getByRole('group', { name: 'Opções' })).getAllByRole('button')) {
      expect(brazil.map(({ capital }) => capital.pt)).toContain(button.textContent);
    }
  });
});
