import { useEffect, useRef } from 'react';

export type ReadyThemeName = 'fireworks' | 'bloom' | 'lanterns';

interface ReadyThemeProps {
  name: ReadyThemeName;
  className?: string;
}

interface FireworkBit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  l: number;
  hue: number;
}

interface LanternBit {
  x: number;
  y: number;
  s: number;
  p: number;
}

/**
 * Faithful TypeScript port of the original themes.js (fireworks, bloom, lanterns)
 * without changing their visual look.
 */
export function ReadyTheme({ name, className = '' }: ReadyThemeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const R = Math.random;
    const TAU = Math.PI * 2;
    let w = 0;
    let h = 0;
    let frameId = 0;
    let fireworkBits: FireworkBit[] = [];
    let lanternBits: LanternBit[] = [];
    const start = performance.now();

    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const dot = (a: number, b: number, r: number, col: string | CanvasGradient) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(a, b, r, 0, TAU);
      ctx.fill();
    };

    size();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(size) : null;
    ro?.observe(canvas);
    window.addEventListener('resize', size);

    const drawFireworks = () => {
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.fillRect(0, 0, w, h);
      if (R() < 0.03) {
        const px = w * (0.15 + R() * 0.7);
        const py = h * (0.12 + R() * 0.4);
        const hue = R() * 360;
        for (let i = 0; i < 70; i++) {
          const a = R() * TAU;
          const s = 1 + R() * 3;
          fireworkBits.push({
            x: px,
            y: py,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            l: 1,
            hue,
          });
        }
      }
      fireworkBits = fireworkBits.filter((p) => p.l > 0);
      for (const p of fireworkBits) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.vx *= 0.98;
        p.l -= 0.014;
        dot(p.x, p.y, 1.8, `hsla(${p.hue},95%,65%,${Math.max(p.l, 0)})`);
      }
    };

    const drawBloom = (t: number) => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      const grow = Math.min(t / 5, 1);
      const R0 = Math.min(w, h) * 0.4;
      const limit = 520 * grow;
      for (let i = 0; i < limit; i++) {
        const a = i * 2.39996 + t * 0.08;
        const k = Math.sqrt(i / 520);
        const r = k * R0 * (0.75 + 0.25 * Math.abs(Math.sin(a * 2.5))) * grow;
        dot(
          w / 2 + Math.cos(a) * r,
          h / 2 + Math.sin(a) * r,
          1.2 + k * 3,
          `hsl(${8 + k * 34},95%,${48 + k * 20}%)`
        );
      }
    };

    const drawLanterns = () => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      if (!lanternBits.length) {
        for (let i = 0; i < 26; i++) {
          lanternBits.push({ x: R() * w, y: R() * h, s: 0.4 + R(), p: R() * TAU });
        }
      }
      for (const p of lanternBits) {
        p.y -= p.s * 0.6;
        p.p += 0.02;
        if (p.y < -40) {
          p.y = h + 40;
          p.x = R() * w;
        }
        const px = p.x + Math.sin(p.p) * 12;
        const r = 8 + p.s * 8;
        const g = ctx.createRadialGradient(px, p.y, 0, px, p.y, r * 2.5);
        g.addColorStop(0, 'rgba(255,181,62,.45)');
        g.addColorStop(1, 'rgba(255,84,54,0)');
        dot(px, p.y, r * 2.5, g);
        ctx.fillStyle = '#FFB53E';
        ctx.beginPath();
        ctx.roundRect(px - r / 2, p.y - r * 0.7, r, r * 1.4, r / 3);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      if (w > 0 && h > 0) {
        const t = (now - start) / 1000;
        if (name === 'fireworks') drawFireworks();
        else if (name === 'bloom') drawBloom(t);
        else drawLanterns();
      }
      frameId = window.requestAnimationFrame(loop);
    };

    frameId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frameId);
      ro?.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [name]);

  return (
    <canvas
      ref={canvasRef}
      className={`theme-canvas ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
