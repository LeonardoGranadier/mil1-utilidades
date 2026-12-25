import { useEffect, useRef } from 'react';
import type { Season } from '../utils/season';
import './MatrixRain.css';

// Katakana de meia largura + dígitos + algumas letras, como no filme.
const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEFZ:.=*+-<>';
const FONT_SIZE = 16;
// ~20 quadros por segundo bastam pro efeito e gastam bem menos CPU/bateria
// do que redesenhar a 60fps.
const FRAME_INTERVAL_MS = 50;

interface RainStyle {
  glyphs: string[];
  /** Uma cor por coluna, em rodízio. */
  trails: string[];
  head: string;
}

const DEFAULT_STYLE: RainStyle = { glyphs: [...GLYPHS], trails: ['#00c832'], head: '#d8ffe0' };
const FIREWORK_COLORS = ['#ffd54a', '#ffffff', '#ff8a65', '#7fd4ff', '#00ff41'];

/** Mesma chuva, vestida para o fim de ano (ADR-100). Só símbolos que o
 * navegador desenha como texto: um emoji ignoraria a cor da coluna. */
function rainStyle(season: Season | null): RainStyle {
  if (season?.id === 'natal') {
    return { glyphs: [...'❅❆✶✻*•❅❆01'], trails: ['#ff4545', '#00c832', '#ffd54a', '#f5f5f5'], head: '#ffffff' };
  }
  if (season?.id === 'ano-novo') {
    return { glyphs: [...`${season.year}✦✧*•${season.year}`], trails: ['#ffc42e', '#cfd8dc', '#ffc42e', '#8d6e1f'], head: '#ffffff' };
  }
  return DEFAULT_STYLE;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Um fogo de artifício: faíscas saindo em círculo de um ponto do alto da tela. */
function burst(): Spark[] {
  const x = Math.random() * window.innerWidth;
  const y = (0.1 + Math.random() * 0.45) * window.innerHeight;
  const color = pick(FIREWORK_COLORS);
  return Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    const speed = 3 + Math.random() * 5;
    return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 26, color };
  });
}

/** Fundo "chuva digital" (ADR-072), fixo atrás da página inteira — substitui
 * o fundo cósmico de estrelas. No fim do ano muda de cores e símbolos (ADR-100). Canvas 2D desenhado a cada ~50ms: cada coluna
 * tem uma "gota" que desce; o rastro some porque cada quadro pinta um preto
 * semi-transparente por cima do anterior. Puramente decorativo (aria-hidden).
 *
 * - `prefers-reduced-motion: reduce`: desenha um quadro parado e não anima.
 * - Aba em segundo plano: o navegador já para o requestAnimationFrame, então
 *   não gasta nada enquanto ninguém está olhando. */
export function MatrixRain({ season = null }: { season?: Season | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    // jsdom (testes) não implementa canvas: sem contexto, só não desenha.
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const style = rainStyle(season);
    const hasFireworks = season?.id === 'ano-novo';
    let sparks: Spark[] = [];
    let drops: number[] = [];
    let frameId = 0;
    let lastFrame = 0;
    let lastWidth = 0;
    let lastHeight = 0;

    function resize() {
      if (!canvas || !context) return;
      // No celular, a barra de endereço aparece/some ao rolar e dispara
      // `resize` mudando só um pouco a altura: redimensionar o canvas apaga
      // tudo, então essas mudanças pequenas são ignoradas.
      const sameWidth = window.innerWidth === lastWidth;
      if (sameWidth && Math.abs(window.innerHeight - lastHeight) < 160) return;
      lastWidth = window.innerWidth;
      lastHeight = window.innerHeight;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * ratio);
      canvas.height = Math.floor(window.innerHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = '#000';
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);
      const columns = Math.ceil(window.innerWidth / FONT_SIZE);
      // Cada coluna começa numa altura aleatória (já dentro da tela, pra
      // chuva aparecer na hora), senão todas desceriam juntas como uma cortina.
      const rows = Math.ceil(window.innerHeight / FONT_SIZE);
      drops = Array.from({ length: columns }, () => Math.floor(Math.random() * rows * 1.2) - Math.floor(rows * 0.2));
    }

    function draw() {
      if (!context) return;
      context.fillStyle = 'rgba(0, 0, 0, 0.08)';
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);
      context.font = `${FONT_SIZE}px ui-monospace, monospace`;
      const rows = window.innerHeight / FONT_SIZE;
      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * FONT_SIZE;
        if (y >= 0) {
          // A "cabeça" da gota é mais clara que o rastro.
          context.fillStyle = Math.random() < 0.08 ? style.head : style.trails[i % style.trails.length];
          context.fillText(pick(style.glyphs), i * FONT_SIZE, y);
        }
        drops[i] = drops[i] > rows && Math.random() > 0.975 ? 0 : drops[i] + 1;
      }
      if (hasFireworks) drawFireworks();
    }

    function drawFireworks() {
      if (!context) return;
      // Um a cada ~2 s: festivo sem virar clarão piscando.
      if (Math.random() < 0.025) sparks.push(...burst());
      for (const spark of sparks) {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.95;
        spark.vy = spark.vy * 0.95 + 0.12; // gravidade
        spark.life -= 1;
        context.fillStyle = spark.color;
        context.fillRect(spark.x, spark.y, 3, 3);
      }
      sparks = sparks.filter((spark) => spark.life > 0);
    }

    function loop(time: number) {
      if (time - lastFrame >= FRAME_INTERVAL_MS) {
        lastFrame = time;
        draw();
      }
      frameId = requestAnimationFrame(loop);
    }

    resize();
    if (reducedMotion) {
      // Um quadro "congelado" (as gotas já começam espalhadas pela tela).
      for (let i = 0; i < 25; i++) draw();
      const onResize = () => {
        resize();
        for (let i = 0; i < 25; i++) draw();
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    frameId = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [season]);

  return <canvas ref={canvasRef} className="matrix-rain" aria-hidden="true" />;
}
