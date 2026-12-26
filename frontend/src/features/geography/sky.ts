import type { Sky } from '../../utils/weather';

export const SKY_ICONS: Record<Sky, string> = {
  clear: '☀️',
  partly: '⛅',
  cloudy: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  rain: '🌧️',
  snow: '❄️',
  storm: '⛈️',
};

export const SKY_NAMES: Record<'pt' | 'en', Record<Sky, string>> = {
  pt: {
    clear: 'Céu limpo',
    partly: 'Parcialmente nublado',
    cloudy: 'Nublado',
    fog: 'Neblina',
    drizzle: 'Garoa',
    rain: 'Chuva',
    snow: 'Neve',
    storm: 'Tempestade',
  },
  en: {
    clear: 'Clear sky',
    partly: 'Partly cloudy',
    cloudy: 'Cloudy',
    fog: 'Fog',
    drizzle: 'Drizzle',
    rain: 'Rain',
    snow: 'Snow',
    storm: 'Thunderstorm',
  },
};
