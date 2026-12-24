import { useRef } from 'react';
import { inkBounds } from '../../utils/signPdf';

export interface Signature {
  url: string;
  /** Largura dividida pela altura. */
  ratio: number;
}

interface SignaturePadProps {
  label: string;
  clearLabel: string;
  onChange: (signature: Signature | null) => void;
}

export function SignaturePad({ label, clearLabel, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  function pointAt(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * canvas.width,
      y: ((event.clientY - box.top) / box.height) * canvas.height,
    };
  }

  function start(event: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = event.currentTarget.getContext('2d');
    if (!ctx) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y } = pointAt(event);
    ctx.lineWidth = 7;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#10246b';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y); // um toque só já deixa um ponto
    ctx.stroke();
  }

  function move(event: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = event.currentTarget.getContext('2d');
    if (!drawing.current || !ctx) return;
    const { x, y } = pointAt(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function finish() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!drawing.current || !canvas || !ctx) return;
    drawing.current = false;
    const bounds = inkBounds(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    if (!bounds) return;
    const trimmed = document.createElement('canvas');
    trimmed.width = bounds.width;
    trimmed.height = bounds.height;
    trimmed.getContext('2d')?.drawImage(canvas, -bounds.x, -bounds.y);
    onChange({ url: trimmed.toDataURL('image/png'), ratio: bounds.width / bounds.height });
  }

  function clear() {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        className="signature-pad"
        width={1000}
        height={400}
        role="img"
        aria-label={label}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      <div className="local-tool-actions">
        <button type="button" onClick={clear}>{clearLabel}</button>
      </div>
    </>
  );
}
