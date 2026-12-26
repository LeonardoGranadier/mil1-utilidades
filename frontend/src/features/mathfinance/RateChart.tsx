import { useState } from 'react';
import { axisTicks, type RatePoint } from '../../utils/rateHistory';
import './RateHistoryForm.css';

interface RateChartProps {
  points: RatePoint[];
  label: string;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
  formatDate: (date: string) => string;
  /** Data do ponto escolhido, se precisar de mais palavras que o eixo. */
  describeDate?: (date: string) => string;
}

/** Linha de uma série no tempo, com leitura por mouse, toque e teclado. O SVG
 * estica com a tela; os textos ficam em HTML para não encolherem no celular. */
export function RateChart({ points, label, formatValue, formatTick, formatDate, describeDate = formatDate }: RateChartProps) {
  const [selected, setSelected] = useState<number | null>(null);

  const values = points.map(({ value }) => value);
  const ticks = axisTicks(Math.min(...values), Math.max(...values));
  const bottom = ticks[0];
  const top = ticks[ticks.length - 1];
  const times = points.map(({ date }) => Date.parse(date));
  const start = times[0];
  const span = times[times.length - 1] - start;
  const x = (index: number) => ((times[index] - start) / span) * 100;
  const y = (value: number) => ((top - value) / (top - bottom)) * 100;
  const path = points.map(({ value }, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)} ${y(value).toFixed(2)}`).join('');

  const current = selected ?? points.length - 1;
  const point = points[current];

  function selectAt(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const target = start + Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1) * span;
    let nearest = 0;
    times.forEach((time, index) => {
      if (Math.abs(time - target) < Math.abs(times[nearest] - target)) nearest = index;
    });
    setSelected(nearest);
  }

  function handleKey(event: React.KeyboardEvent) {
    const last = points.length - 1;
    const page = Math.max(1, Math.round(points.length / 10));
    const moves: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      PageDown: current - page,
      PageUp: current + page,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setSelected(Math.min(Math.max(moves[event.key], 0), last));
  }

  return (
    <div className="rate-chart">
      <p className="rate-reading">
        <strong>{formatValue(point.value)}</strong> {describeDate(point.date)}
      </p>
      <div className="rate-frame">
        <div className="rate-ticks" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ top: `${y(tick)}%` }}>
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div
          className="rate-plot"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={points.length - 1}
          aria-valuenow={current}
          aria-valuetext={`${describeDate(point.date)}: ${formatValue(point.value)}`}
          onPointerMove={selectAt}
          onPointerDown={selectAt}
          onPointerLeave={(event) => {
            // No toque, o último ponto escolhido continua à vista.
            if (event.pointerType === 'mouse') setSelected(null);
          }}
          onKeyDown={handleKey}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {ticks.map((tick) => (
              <line key={tick} x1="0" x2="100" y1={y(tick)} y2={y(tick)} />
            ))}
            <path d={path} />
          </svg>
          {selected !== null && <span className="rate-crosshair" style={{ left: `${x(current)}%` }} />}
          <span className="rate-dot" style={{ left: `${x(current)}%`, top: `${y(point.value)}%` }} />
        </div>
      </div>
      <p className="rate-dates" aria-hidden="true">
        <span>{formatDate(points[0].date)}</span>
        <span>{formatDate(points[points.length - 1].date)}</span>
      </p>
    </div>
  );
}
