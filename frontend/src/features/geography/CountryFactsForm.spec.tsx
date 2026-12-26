import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getCountryFigures } from '../../services/publicData';
import type { CountryFigures } from '../../utils/countryFigures';
import { CountryFactsForm } from './CountryFactsForm';

vi.mock('../../services/publicData', () => ({ getCountryFigures: vi.fn() }));
const figuresMock = vi.mocked(getCountryFigures);
const japan: CountryFigures = { population: { value: 123000000, year: '2025' }, gdpPerCapita: { value: 34567.8, year: '2025' } };

beforeEach(() => {
  figuresMock.mockReset().mockResolvedValue(japan);
  localStorage.clear();
});

describe('CountryFactsForm', () => {
  it('shows the flag, the fixed facts and the figures with their year', async () => {
    const user = userEvent.setup();
    render(<CountryFactsForm />);

    await user.selectOptions(screen.getByLabelText('País'), 'Japão');

    expect(await screen.findByText('123.000.000')).toBeInTheDocument();
    expect(figuresMock).toHaveBeenCalledWith('JP');
    expect(screen.getByAltText('Bandeira: Japão')).toHaveAttribute('src', '/flags/jp.webp');
    expect(screen.getByText('Tóquio')).toBeInTheDocument();
    expect(screen.getByText('japonês')).toBeInTheDocument();
    expect(screen.getByText('População (2025)')).toBeInTheDocument();
    expect(screen.getByText('US$ 34.568')).toBeInTheDocument();
    expect(screen.getAllByText('sem dado')).toHaveLength(4);
  });

  it('keeps the fixed facts when the World Bank is down, and retries', async () => {
    figuresMock.mockRejectedValueOnce(new Error('HTTP 502'));
    const user = userEvent.setup();
    render(<CountryFactsForm />);

    await user.selectOptions(screen.getByLabelText('País'), 'Japão');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Tóquio')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('123.000.000')).toBeInTheDocument();
  });

  it('ignores the answer for a country that is no longer selected', async () => {
    let answer: (value: CountryFigures) => void = () => {};
    figuresMock.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<CountryFactsForm />);

    await user.selectOptions(screen.getByLabelText('País'), 'Chile');
    await user.selectOptions(screen.getByLabelText('País'), 'Japão');
    await screen.findByText('123.000.000');
    answer({ population: { value: 19000000, year: '2025' } });

    await expect(screen.findByText('19.000.000', undefined, { timeout: 200 })).rejects.toThrow();
  });

  it('chooses a country on the map, and explains a territory outside the list', async () => {
    const user = userEvent.setup();
    const { container } = render(<CountryFactsForm />);

    await user.click(container.querySelector('path[data-code="JP"]')!);
    expect(await screen.findByText('123.000.000')).toBeInTheDocument();
    expect(screen.getByLabelText('País')).toHaveValue('JP');
    expect(container.querySelector('path.selected')).toHaveAttribute('data-code', 'JP');

    await user.click(container.querySelector('path[data-code="GL"]')!);
    expect(screen.getByText(/não está na lista/)).toBeInTheDocument();
    expect(screen.getByLabelText('País')).toHaveValue('JP');
  });

  it('moves the map to the continent of a country chosen on the list', async () => {
    const user = userEvent.setup();
    const { container } = render(<CountryFactsForm />);
    await user.selectOptions(screen.getByLabelText('País'), 'Japão');
    expect(screen.getByLabelText('Parte do mapa')).toHaveValue('asia');

    await user.selectOptions(screen.getByLabelText('Parte do mapa'), 'Mundo todo');
    expect(container.querySelector('.country-map')).toHaveAttribute('viewBox', '0 0 1000 500');
  });

  it('picks a country on "surprise me", in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <CountryFactsForm />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Surprise me/ }));

    expect(await screen.findByText('123,000,000')).toBeInTheDocument();
    expect(screen.getByLabelText('Country')).not.toHaveValue('');
  });
});
