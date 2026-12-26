import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCnpj, type CnpjResult } from '../../services/utilities';
import { companyStatusInEnglish } from '../../utils/publicDataEnglish';
import './CnpjLookupForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: CnpjResult } | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Consulta de CNPJ',
    submit: 'Consultar',
    submitting: 'Consultando…',
    unknownError: 'Erro desconhecido',
    postalCode: 'CEP',
    phone: 'Telefone',
    hint: 'Fonte: BrasilAPI, dados da Receita Federal (dados públicos, sem custo).',
  },
  en: {
    heading: 'CNPJ lookup',
    submit: 'Look up',
    submitting: 'Looking up…',
    unknownError: 'Unknown error',
    postalCode: 'postal code',
    phone: 'Phone',
    hint: 'CNPJ is the Brazilian company registration number. The activity is shown in Portuguese, as published. Source: BrasilAPI, data from the Brazilian tax authority (public data, free).',
  },
};

export function CnpjLookupForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [cnpj, setCnpj] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getCnpj(cnpj);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="cnpj-lookup-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cnpj-lookup-input" className="sr-only">
          CNPJ
        </label>
        <input
          id="cnpj-lookup-input"
          type="text"
          inputMode="numeric"
          required
          placeholder="00.000.000/0000-00"
          value={cnpj}
          onChange={(event) => setCnpj(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p className="razao-social">{state.data.razao_social}</p>
          {state.data.nome_fantasia && <p className="nome-fantasia">{state.data.nome_fantasia}</p>}
          <p>
            {language === 'en' ? companyStatusInEnglish(state.data.descricao_situacao_cadastral) : state.data.descricao_situacao_cadastral}
          </p>
          <p>
            {state.data.logradouro}, {state.data.numero} - {state.data.bairro}
          </p>
          <p>
            {state.data.municipio} - {state.data.uf}, {t.postalCode} {state.data.cep}
          </p>
          {state.data.ddd_telefone_1 && (
            <p>
              {t.phone}: {state.data.ddd_telefone_1}
            </p>
          )}
          <p className="cnae">{state.data.cnae_fiscal_descricao}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
