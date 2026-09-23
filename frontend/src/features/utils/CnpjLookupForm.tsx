import { useState } from 'react';
import { getCnpj, type CnpjResult } from '../../services/utilities';
import './CnpjLookupForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: CnpjResult } | { phase: 'error'; message: string };

export function CnpjLookupForm() {
  const [cnpj, setCnpj] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getCnpj(cnpj);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="cnpj-lookup-form">
      <h3>Consulta de CNPJ</h3>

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
          {isBusy ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p className="razao-social">{state.data.razao_social}</p>
          {state.data.nome_fantasia && <p className="nome-fantasia">{state.data.nome_fantasia}</p>}
          <p>{state.data.descricao_situacao_cadastral}</p>
          <p>
            {state.data.logradouro}, {state.data.numero} - {state.data.bairro}
          </p>
          <p>
            {state.data.municipio} - {state.data.uf}, CEP {state.data.cep}
          </p>
          {state.data.ddd_telefone_1 && <p>Telefone: {state.data.ddd_telefone_1}</p>}
          <p className="cnae">{state.data.cnae_fiscal_descricao}</p>
        </div>
      )}

      <p className="hint">Fonte: BrasilAPI, dados da Receita Federal (dados públicos, sem custo).</p>
    </section>
  );
}
