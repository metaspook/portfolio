import { useEffect, useRef } from 'react';

const CHARACTERS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=~[]{}|;:<>/?'.split('');
const FONT_SIZE = 14;

export function MatrixBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let drops: number[] = [];

    const setupCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const columns = Math.ceil(canvas.width / FONT_SIZE);
      const nextDrops: number[] = [];
      for (let x = 0; x < columns; x++) {
        nextDrops[x] = x < drops.length ? drops[x] : 1;
      }
      drops = nextDrops;
    };

    setupCanvas();

    const drawMatrix = () => {
      ctx.fillStyle = 'rgba(9, 11, 16, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#A8C7FA';
      ctx.font = `${FONT_SIZE}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text =
          CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        ctx.fillText(text, i * FONT_SIZE, drops[i] * FONT_SIZE);

        if (drops[i] * FONT_SIZE > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const intervalId = window.setInterval(drawMatrix, 33);
    window.addEventListener('resize', setupCanvas);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('resize', setupCanvas);
    };
  }, []);

  return (
    <canvas
      id="matrix-bg"
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-0 opacity-[0.18]"
    />
  );
}
