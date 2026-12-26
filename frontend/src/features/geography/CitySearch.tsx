import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { searchCities, type FoundCity } from './cityLookup';
import './geography.css';

const TEXT = {
  pt: { placeholder: 'Ex.: Campinas ou 3509502', none: 'Nenhuma cidade encontrada.', results: 'Cidades encontradas' },
  en: { placeholder: 'E.g. Campinas or 3509502', none: 'No city found.', results: 'Cities found' },
};

/** Busca de cidade do Brasil por nome ou código do IBGE. */
export function CitySearch({ id, label, onSelect }: { id: string; label: string; onSelect: (city: FoundCity) => void }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const cities = open ? searchCities(query) : [];

  function select(city: FoundCity) {
    setQuery(`${city.name} (${city.uf})`);
    setOpen(false);
    onSelect(city);
  }

  return (
    <div className="city-search">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        autoComplete="off"
        placeholder={t.placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && cities.length > 0) {
            event.preventDefault();
            select(cities[0]);
          }
        }}
      />
      {open && query.trim().length >= 2 && cities.length === 0 && <p role="status">{t.none}</p>}
      {cities.length > 0 && (
        <ul aria-label={t.results}>
          {cities.map((city) => (
            <li key={city.id}>
              <button type="button" onClick={() => select(city)}>
                {city.name} <small>({city.uf})</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
