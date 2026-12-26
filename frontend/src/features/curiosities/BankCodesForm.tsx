import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getBanks } from '../../services/publicData';
import { searchBanks } from '../../utils/banks';
import '../geography/geography.css';
import { useLoad } from '../geography/useLoad';
import './curiosities.css';

const TEXT = {
  pt: {
    heading: 'Códigos de bancos',
    search: 'Nome ou número do banco',
    placeholder: 'Ex.: Nubank ou 260',
    common: 'Mais conhecidos',
    found: (count: number) => (count === 1 ? '1 banco encontrado' : `${count} bancos encontrados`),
    none: 'Nenhum banco encontrado. Tente outra parte do nome.',
    more: (count: number) => `E mais ${count}. Escreva mais do nome para reduzir a lista.`,
    loading: 'Buscando a lista de bancos…',
    unavailable: 'Não foi possível buscar a lista de bancos agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    hint: 'Fonte: Banco Central, pela BrasilAPI. A busca acontece no seu navegador: o que você digita não é enviado.',
  },
  en: {
    heading: 'Brazilian bank codes',
    search: 'Bank name or number',
    placeholder: 'E.g. Nubank or 260',
    common: 'Best known',
    found: (count: number) => (count === 1 ? '1 bank found' : `${count} banks found`),
    none: 'No bank found. Try another part of the name.',
    more: (count: number) => `And ${count} more. Type more of the name to narrow the list.`,
    loading: 'Getting the list of banks…',
    unavailable: 'Could not get the list of banks right now. Check your connection.',
    retry: 'Try again',
    hint: 'Source: Central Bank of Brazil, through BrasilAPI. The search runs in your browser: what you type is not sent.',
  },
};

const SHOWN = 30;
const load = () => getBanks();

export function BankCodesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [query, setQuery] = useState('');
  const { data, failed, retry } = useLoad('banks', load);
  const found = data ? searchBanks(data, query) : [];

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="bank-search">{t.search}</label>
      <input
        id="bank-search"
        type="search"
        autoComplete="off"
        placeholder={t.placeholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {!data && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={retry}>
            {t.retry}
          </button>
        </>
      )}

      {data && (
        <div className="result">
          <h4 role="status">{query.trim() === '' ? t.common : found.length === 0 ? t.none : t.found(found.length)}</h4>
          <ul className="bank-list">
            {found.slice(0, SHOWN).map((bank) => (
              <li key={bank.ispb}>
                <strong>{bank.code}</strong>
                <span>
                  {bank.name}
                  <small>ISPB {bank.ispb}</small>
                </span>
              </li>
            ))}
          </ul>
          {found.length > SHOWN && <p>{t.more(found.length - SHOWN)}</p>}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
