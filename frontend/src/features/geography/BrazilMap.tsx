import { BRAZIL_STATES, MAP_HEIGHT, MAP_WIDTH } from './brazilStates';
import './geography.css';

interface BrazilMapProps {
  selected: string | null;
  /** Sem isto, o mapa é só ilustração. */
  onSelect?: (uf: string) => void;
}

/** Escondido dos leitores de tela de propósito: quem usa o mapa oferece a
 * mesma escolha (ou a mesma informação) em texto ao lado. */
export function BrazilMap({ selected, onSelect }: BrazilMapProps) {
  const current = BRAZIL_STATES.find(({ uf }) => uf === selected);
  // O selecionado vai por último para a borda não ficar embaixo dos vizinhos.
  const ordered = current ? [...BRAZIL_STATES.filter((state) => state !== current), current] : BRAZIL_STATES;

  return (
    <svg
      className={onSelect ? 'brazil-map clickable' : 'brazil-map'}
      viewBox={`-6 -6 ${MAP_WIDTH + 12} ${MAP_HEIGHT + 12}`}
      aria-hidden="true"
      focusable="false"
    >
      {ordered.map(({ uf, name, path }) => (
        <path
          key={uf}
          d={path}
          data-uf={uf}
          fillRule="evenodd"
          className={uf === selected ? 'selected' : undefined}
          onClick={onSelect && (() => onSelect(uf))}
        >
          {onSelect && <title>{name}</title>}
        </path>
      ))}
    </svg>
  );
}
