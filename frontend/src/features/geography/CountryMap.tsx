import { type MouseEvent, useMemo } from 'react';
import { type MapRegion, nearestDot, REGION_BOXES } from '../../utils/mapRegions';
import { COUNTRY_SHAPES } from './countryShapes';
import './geography.css';

interface Props {
  region: MapRegion;
  selected: string;
  /** Nome do país, ou `undefined` se o território não está na lista. */
  nameOf: (code: string) => string | undefined;
  onPick: (code: string) => void;
}

/** Mapa-múndi com um contorno por país. Escondido dos leitores de tela e do
 * teclado: a lista de países ao lado faz a mesma escolha. */
export function CountryMap({ region, selected, nameOf, onPick }: Props) {
  const [left, top, width, height] = REGION_BOXES[region];
  const radius = width * (region === 'world' ? 0.005 : 0.012);
  const dots = useMemo(
    () =>
      COUNTRY_SHAPES.flatMap(({ code, dot }) =>
        dot ? [{ code, x: region === 'oceania' && dot[0] < 500 ? dot[0] + 1000 : dot[0], y: dot[1] }] : [],
      ),
    [region],
  );

  function pick(event: MouseEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const land = (event.target as Element).getAttribute('data-code') ?? undefined;
    const x = left + ((event.clientX - box.left) / box.width) * width;
    const y = top + ((event.clientY - box.top) / box.height) * height;
    // No mar dá para errar o ponto por mais: não há outro país embaixo.
    const dot = nearestDot(dots, x, y, land === undefined ? width * 0.03 : radius);
    const code = dot?.code ?? land;
    if (code !== undefined) onPick(code);
  }

  return (
    <svg
      className="world-map country-map"
      viewBox={`${left} ${top} ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      onClick={pick}
    >
      <g transform="scale(0.1)">
        {COUNTRY_SHAPES.map(({ code, path }, index) => (
          <path
            key={index}
            data-code={code}
            className={code !== '' && code === selected ? 'selected' : undefined}
            d={path}
            fillRule="evenodd"
          >
            {nameOf(code) && <title>{nameOf(code)}</title>}
          </path>
        ))}
      </g>
      {dots.map(({ code, x, y }) => (
        <circle key={code} className={code === selected ? 'selected' : undefined} cx={x} cy={y} r={radius} />
      ))}
    </svg>
  );
}
