import { useEffect, useState } from 'react';
import {
  getFipeAnos,
  getFipeDetalhes,
  getFipeMarcas,
  getFipeModelos,
  type FipeAno,
  type FipeDetalhes,
  type FipeMarca,
  type FipeModelo,
  type FipeVehicleType,
} from '../../services/utilities';
import './FipeLookupForm.css';

type LoadState<T> =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'loaded'; data: T }
  | { phase: 'error'; message: string };

type PriceState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: FipeDetalhes } | { phase: 'error'; message: string };

/**
 * Consulta em 4 passos em cascata (marca → modelo → ano → preço), cada
 * lista carregada só depois que a anterior é escolhida — mesmo fluxo da
 * própria tabela FIPE oficial. `codigoFipe`/`anoModelo`/`combustivel` da
 * combinação escolhida vêm prontos da BrasilAPI; nunca construídos aqui.
 */
export function FipeLookupForm() {
  const [tipo, setTipo] = useState<FipeVehicleType>('carros');
  const [marcas, setMarcas] = useState<LoadState<FipeMarca[]>>({ phase: 'loading' });
  const [marcaId, setMarcaId] = useState('');
  const [modelos, setModelos] = useState<LoadState<FipeModelo[]>>({ phase: 'idle' });
  const [modeloId, setModeloId] = useState('');
  const [anos, setAnos] = useState<LoadState<FipeAno[]>>({ phase: 'idle' });
  const [anoId, setAnoId] = useState('');
  const [price, setPrice] = useState<PriceState>({ phase: 'idle' });

  // Só na montagem, pra carregar as marcas do tipo inicial ('carros') — a
  // troca de tipo em si é tratada em handleTipoChange, junto do reset da
  // cadeia (não faz sentido reagir a `tipo` num efeito separado quando o
  // evento que já dispara a mudança consegue fazer os dois de uma vez).
  useEffect(() => {
    getFipeMarcas('carros')
      .then((data) => setMarcas({ phase: 'loaded', data }))
      .catch((error) => setMarcas({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' }));
  }, []);

  function handleTipoChange(newTipo: FipeVehicleType) {
    setTipo(newTipo);
    setMarcaId('');
    setModeloId('');
    setAnoId('');
    setModelos({ phase: 'idle' });
    setAnos({ phase: 'idle' });
    setPrice({ phase: 'idle' });

    setMarcas({ phase: 'loading' });
    getFipeMarcas(newTipo)
      .then((data) => setMarcas({ phase: 'loaded', data }))
      .catch((error) => setMarcas({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' }));
  }

  function handleMarcaChange(newMarcaId: string) {
    setMarcaId(newMarcaId);
    setModeloId('');
    setAnoId('');
    setAnos({ phase: 'idle' });
    setPrice({ phase: 'idle' });

    if (!newMarcaId) {
      setModelos({ phase: 'idle' });
      return;
    }

    setModelos({ phase: 'loading' });
    getFipeModelos(tipo, newMarcaId)
      .then((data) => setModelos({ phase: 'loaded', data }))
      .catch((error) => setModelos({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' }));
  }

  function handleModeloChange(newModeloId: string) {
    setModeloId(newModeloId);
    setAnoId('');
    setPrice({ phase: 'idle' });

    if (!newModeloId) {
      setAnos({ phase: 'idle' });
      return;
    }

    setAnos({ phase: 'loading' });
    getFipeAnos(tipo, marcaId, newModeloId)
      .then((data) => setAnos({ phase: 'loaded', data }))
      .catch((error) => setAnos({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!marcaId || !modeloId || !anoId) return;

    setPrice({ phase: 'loading' });
    try {
      const data = await getFipeDetalhes(tipo, marcaId, modeloId, anoId);
      setPrice({ phase: 'result', data });
    } catch (error) {
      setPrice({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const canSubmit = Boolean(marcaId && modeloId && anoId) && price.phase !== 'loading';

  return (
    <section className="fipe-lookup-form">
      <h3>Tabela FIPE</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="fipe-tipo" className="sr-only">
          Tipo de veículo
        </label>
        <select id="fipe-tipo" value={tipo} onChange={(event) => handleTipoChange(event.target.value as FipeVehicleType)}>
          <option value="carros">Carro</option>
          <option value="motos">Moto</option>
          <option value="caminhoes">Caminhão</option>
        </select>

        <label htmlFor="fipe-marca" className="sr-only">
          Marca
        </label>
        <select
          id="fipe-marca"
          value={marcaId}
          onChange={(event) => handleMarcaChange(event.target.value)}
          disabled={marcas.phase !== 'loaded'}
        >
          <option value="">{marcas.phase === 'loading' ? 'Carregando marcas…' : 'Selecione a marca'}</option>
          {marcas.phase === 'loaded' &&
            marcas.data.map((marca) => (
              <option key={marca.valor} value={marca.valor}>
                {marca.nome}
              </option>
            ))}
        </select>
        {marcas.phase === 'error' && <p className="error">{marcas.message}</p>}

        <label htmlFor="fipe-modelo" className="sr-only">
          Modelo
        </label>
        <select
          id="fipe-modelo"
          value={modeloId}
          onChange={(event) => handleModeloChange(event.target.value)}
          disabled={modelos.phase !== 'loaded'}
        >
          <option value="">{modelos.phase === 'loading' ? 'Carregando modelos…' : 'Selecione o modelo'}</option>
          {modelos.phase === 'loaded' &&
            modelos.data.map((modelo) => (
              <option key={modelo.valor} value={modelo.valor}>
                {modelo.modelo}
              </option>
            ))}
        </select>
        {modelos.phase === 'error' && <p className="error">{modelos.message}</p>}

        <label htmlFor="fipe-ano" className="sr-only">
          Ano
        </label>
        <select id="fipe-ano" value={anoId} onChange={(event) => setAnoId(event.target.value)} disabled={anos.phase !== 'loaded'}>
          <option value="">{anos.phase === 'loading' ? 'Carregando anos…' : 'Selecione o ano'}</option>
          {anos.phase === 'loaded' &&
            anos.data.map((ano) => (
              <option key={ano.valor} value={ano.valor}>
                {ano.nome}
              </option>
            ))}
        </select>
        {anos.phase === 'error' && <p className="error">{anos.message}</p>}

        <button type="submit" disabled={!canSubmit}>
          {price.phase === 'loading' ? 'Consultando…' : 'Consultar preço'}
        </button>
      </form>

      {price.phase === 'error' && <p className="error">{price.message}</p>}

      {price.phase === 'result' && (
        <div className="result">
          <p className="valor">{price.data.valor}</p>
          <p>
            {price.data.marca} {price.data.modelo}
          </p>
          <p>
            {price.data.anoModelo} · {price.data.combustivel}
          </p>
          <p className="referencia">Referência: {price.data.mesReferencia}</p>
        </div>
      )}

      <p className="hint">Fonte: Tabela FIPE oficial, via BrasilAPI (dados públicos, sem custo).</p>
    </section>
  );
}
