import {useEffect, useRef} from 'react';

interface ConfettiCanvasProps {
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  shape: 'rect' | 'circle';
}

const COLORS = ['#f7d694', '#eab95c', '#fda4af', '#fff1f2', '#e11d48'];

export function ConfettiCanvas({triggerKey}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey <= 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: Particle[] = Array.from({length: 68}, (_, i) => {
      const fromRight = i % 2 === 0;
      const spreadX = fromRight ? width * (0.62 + Math.random() * 0.25) : width * (0.13 + Math.random() * 0.25);
      return {
        x: spreadX,
        y: height * (0.18 + Math.random() * 0.14),
        vx: (Math.random() - 0.5) * 7 + (fromRight ? -2.2 : 2.2),
        vy: -5 - Math.random() * 6,
        size: 4 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        color: COLORS[i % COLORS.length],
        alpha: 0.95,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      };
    });

    let rafId = 0;
    const started = performance.now();

    const frame = (now: number) => {
      const elapsed = now - started;
      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      for (const p of particles) {
        p.vy += 0.14;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        if (elapsed > 1800) {
          p.alpha = Math.max(0, p.alpha - 0.018);
        }
        if (p.alpha <= 0.01 || p.y > height + 24) continue;
        alive++;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.3, p.size * 1.3, p.size * 0.6);
        }
        ctx.restore();
      }

      if (alive > 0 && elapsed < 4200) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-40 pointer-events-none w-full h-full"
      aria-hidden="true"
    />
  );
}
