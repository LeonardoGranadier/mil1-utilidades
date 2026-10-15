import { useEffect, useRef } from 'react';
import './MatrixRain.css';

// Katakana de meia largura + dígitos + algumas letras, como no filme.
const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEFZ:.=*+-<>';
const FONT_SIZE = 16;
// ~20 quadros por segundo bastam pro efeito e gastam bem menos CPU/bateria
// do que redesenhar a 60fps.
const FRAME_INTERVAL_MS = 50;

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

/** Fundo "chuva digital" (ADR-072), fixo atrás da página inteira — substitui
 * o fundo cósmico de estrelas. Canvas 2D desenhado a cada ~50ms: cada coluna
 * tem uma "gota" que desce; o rastro some porque cada quadro pinta um preto
 * semi-transparente por cima do anterior. Puramente decorativo (aria-hidden).
 *
 * - `prefers-reduced-motion: reduce`: desenha um quadro parado e não anima.
 * - Aba em segundo plano: o navegador já para o requestAnimationFrame, então
 *   não gasta nada enquanto ninguém está olhando. */
export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    // jsdom (testes) não implementa canvas: sem contexto, só não desenha.
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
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
          context.fillStyle = Math.random() < 0.08 ? '#d8ffe0' : '#00c832';
          context.fillText(randomGlyph(), i * FONT_SIZE, y);
        }
        drops[i] = drops[i] > rows && Math.random() > 0.975 ? 0 : drops[i] + 1;
      }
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
  }, []);

  return <canvas ref={canvasRef} className="matrix-rain" aria-hidden="true" />;
}
