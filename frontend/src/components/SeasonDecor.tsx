import { useLanguage } from '../context/useLanguage';
import type { Season } from '../utils/season';
import './SeasonDecor.css';

/** Pisca-pisca pendurado na borda de baixo do cabeçalho (ADR-100). */
export function SeasonLights({ season }: { season: Season }) {
  return <div className={`season-lights season-lights--${season.id}`} aria-hidden="true" />;
}

/** Saudação no topo da home (ADR-100). */
export function SeasonGreeting({ season }: { season: Season }) {
  const { t } = useLanguage();
  const isChristmas = season.id === 'natal';
  return (
    <p className={`season-greeting season-greeting--${season.id}`}>
      <span aria-hidden="true">{isChristmas ? '🎄' : '🎆'}</span>{' '}
      {isChristmas ? t.season.christmas : t.season.newYear(season.year)}{' '}
      <span aria-hidden="true">{isChristmas ? '🎅' : '🥂'}</span>
    </p>
  );
}
