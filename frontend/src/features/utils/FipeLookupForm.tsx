import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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
import { getLanguage } from '../../utils/i18n';
import { fuelInEnglish, monthInEnglish, reaisInEnglish } from '../../utils/publicDataEnglish';
import './FipeLookupForm.css';

type LoadState<T> =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'loaded'; data: T }
  | { phase: 'error'; message: string };

type PriceState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: FipeDetalhes } | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Tabela FIPE',
    type: 'Tipo de veículo',
    car: 'Carro',
    motorcycle: 'Moto',
    truck: 'Caminhão',
    make: 'Marca',
    loadingMakes: 'Carregando marcas…',
    chooseMake: 'Selecione a marca',
    model: 'Modelo',
    loadingModels: 'Carregando modelos…',
    chooseModel: 'Selecione o modelo',
    year: 'Ano',
    loadingYears: 'Carregando anos…',
    chooseYear: 'Selecione o ano',
    brandNew: 'Zero km',
    submit: 'Consultar preço',
    submitting: 'Consultando…',
    reference: 'Referência',
    unknownError: 'Erro desconhecido',
    hint: 'Fonte: Tabela FIPE oficial, via BrasilAPI (dados públicos, sem custo).',
  },
  en: {
    heading: 'FIPE table',
    type: 'Vehicle type',
    car: 'Car',
    motorcycle: 'Motorcycle',
    truck: 'Truck',
    make: 'Make',
    loadingMakes: 'Loading makes…',
    chooseMake: 'Choose the make',
    model: 'Model',
    loadingModels: 'Loading models…',
    chooseModel: 'Choose the model',
    year: 'Year',
    loadingYears: 'Loading years…',
    chooseYear: 'Choose the year',
    brandNew: 'Brand new',
    submit: 'Look up price',
    submitting: 'Looking up…',
    reference: 'Reference month',
    unknownError: 'Unknown error',
    hint: 'FIPE is the reference for average vehicle prices in Brazil. Source: official FIPE table, via BrasilAPI (public data, free).',
  },
};

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : TEXT[getLanguage()].unknownError);

// A FIPE usa o "ano" 32000 para veículo zero km.
const BRAND_NEW = '32000';

/**
 * Consulta em 4 passos em cascata (marca → modelo → ano → preço), cada
 * lista carregada só depois que a anterior é escolhida — mesmo fluxo da
 * própria tabela FIPE oficial. `codigoFipe`/`anoModelo`/`combustivel` da
 * combinação escolhida vêm prontos da BrasilAPI; nunca construídos aqui.
 */
export function FipeLookupForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      .catch((error) => setMarcas({ phase: 'error', message: errorMessage(error) }));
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
      .catch((error) => setMarcas({ phase: 'error', message: errorMessage(error) }));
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
      .catch((error) => setModelos({ phase: 'error', message: errorMessage(error) }));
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
      .catch((error) => setAnos({ phase: 'error', message: errorMessage(error) }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!marcaId || !modeloId || !anoId) return;

    setPrice({ phase: 'loading' });
    try {
      const data = await getFipeDetalhes(tipo, marcaId, modeloId, anoId);
      setPrice({ phase: 'result', data });
    } catch (error) {
      setPrice({ phase: 'error', message: errorMessage(error) });
    }
  }

  const isEnglish = language === 'en';
  const fuel = (name: string) => (isEnglish ? fuelInEnglish(name) : name);
  const modelYear = (year: string) => (year === BRAND_NEW ? t.brandNew : year);
  // "2013 Gasolina"
  const yearName = (name: string) => {
    const [year, ...rest] = name.split(' ');
    return `${modelYear(year)} ${fuel(rest.join(' '))}`.trim();
  };
  const canSubmit = Boolean(marcaId && modeloId && anoId) && price.phase !== 'loading';

  return (
    <section className="fipe-lookup-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="fipe-tipo" className="sr-only">
          {t.type}
        </label>
        <select id="fipe-tipo" value={tipo} onChange={(event) => handleTipoChange(event.target.value as FipeVehicleType)}>
          <option value="carros">{t.car}</option>
          <option value="motos">{t.motorcycle}</option>
          <option value="caminhoes">{t.truck}</option>
        </select>

        <label htmlFor="fipe-marca" className="sr-only">
          {t.make}
        </label>
        <select
          id="fipe-marca"
          value={marcaId}
          onChange={(event) => handleMarcaChange(event.target.value)}
          disabled={marcas.phase !== 'loaded'}
        >
          <option value="">{marcas.phase === 'loading' ? t.loadingMakes : t.chooseMake}</option>
          {marcas.phase === 'loaded' &&
            marcas.data.map((marca) => (
              <option key={marca.valor} value={marca.valor}>
                {marca.nome}
              </option>
            ))}
        </select>
        {marcas.phase === 'error' && <p className="error">{marcas.message}</p>}

        <label htmlFor="fipe-modelo" className="sr-only">
          {t.model}
        </label>
        <select
          id="fipe-modelo"
          value={modeloId}
          onChange={(event) => handleModeloChange(event.target.value)}
          disabled={modelos.phase !== 'loaded'}
        >
          <option value="">{modelos.phase === 'loading' ? t.loadingModels : t.chooseModel}</option>
          {modelos.phase === 'loaded' &&
            modelos.data.map((modelo) => (
              <option key={modelo.valor} value={modelo.valor}>
                {modelo.modelo}
              </option>
            ))}
        </select>
        {modelos.phase === 'error' && <p className="error">{modelos.message}</p>}

        <label htmlFor="fipe-ano" className="sr-only">
          {t.year}
        </label>
        <select id="fipe-ano" value={anoId} onChange={(event) => setAnoId(event.target.value)} disabled={anos.phase !== 'loaded'}>
          <option value="">{anos.phase === 'loading' ? t.loadingYears : t.chooseYear}</option>
          {anos.phase === 'loaded' &&
            anos.data.map((ano) => (
              <option key={ano.valor} value={ano.valor}>
                {yearName(ano.nome)}
              </option>
            ))}
        </select>
        {anos.phase === 'error' && <p className="error">{anos.message}</p>}

        <button type="submit" disabled={!canSubmit}>
          {price.phase === 'loading' ? t.submitting : t.submit}
        </button>
      </form>

      {price.phase === 'error' && <p className="error">{price.message}</p>}

      {price.phase === 'result' && (
        <div className="result">
          <p className="valor">{isEnglish ? reaisInEnglish(price.data.valor) : price.data.valor}</p>
          <p>
            {price.data.marca} {price.data.modelo}
          </p>
          <p>
            {modelYear(String(price.data.anoModelo))} · {fuel(price.data.combustivel)}
          </p>
          <p className="referencia">
            {t.reference}: {isEnglish ? monthInEnglish(price.data.mesReferencia) : price.data.mesReferencia}
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
