import { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  triggerKey?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vr: number;
  gravity: number;
  drag: number;
  alpha: number;
}

const CONFETTI_COLORS = [
  '#E88F74', // soft peach
  '#3E5939', // dark sage
  '#8DA77B', // sage
  '#9ED7E3', // pastel sky
  '#F2C966', // warm gold
  '#F7EFE0', // cream
  '#D16E64', // coral blossom
];

/**
 * Lightweight zero-dependency canvas confetti celebration respecting prefers-reduced-motion.
 */
export function ConfettiBurst({ active, triggerKey = 0 }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const total = 150;
    const originL = { x: canvas.width * 0.22, y: canvas.height * 0.35 };
    const originR = { x: canvas.width * 0.78, y: canvas.height * 0.35 };
    const originC = { x: canvas.width * 0.5, y: canvas.height * 0.28 };

    for (let i = 0; i < total; i++) {
      const origin = i % 3 === 0 ? originC : i % 2 === 0 ? originL : originR;
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const speed = 5 + Math.random() * 11;
      particles.push({
        x: origin.x + (Math.random() - 0.5) * 40,
        y: origin.y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : 0.85),
        vy: Math.sin(angle) * speed - 1.5,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        gravity: 0.16 + Math.random() * 0.08,
        drag: 0.992,
        alpha: 1,
      });
    }

    let raf = 0;
    let frame = 0;
    const maxFrames = 260;

    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        if (frame > maxFrames * 0.65) {
          p.alpha = Math.max(0, p.alpha - 0.018);
        }
        if (p.alpha <= 0.01 || p.y > canvas.height + 30) continue;
        alive++;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (alive > 0 && frame < maxFrames) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active, triggerKey]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[60] pointer-events-none"
    />
  );
}
