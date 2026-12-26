import type { ReactNode } from 'react';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../utils/worldProjection';
import { WORLD_LAND } from './worldLand';
import './geography.css';

/** Mapa-múndi de fundo. Escondido dos leitores de tela: quem usa mostra a
 * mesma informação em texto. */
export function WorldMap({ children, onPick }: { children?: ReactNode; onPick?: (x: number, y: number) => void }) {
  return (
    <svg
      className="world-map"
      viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        onPick?.(
          ((event.clientX - box.left) / box.width) * WORLD_WIDTH,
          ((event.clientY - box.top) / box.height) * WORLD_HEIGHT,
        );
      }}
    >
      <path className="world-land" d={WORLD_LAND} fillRule="evenodd" />
      {children}
    </svg>
  );
}
