import { useEffect, useRef } from 'react';
import type { ThemeId } from '../../../shared/validation';

interface PythonMosaicThemeProps {
  theme: ThemeId;
  compact?: boolean;
  className?: string;
}

interface PaletteConfig {
  word: string;
  secondaryWord: string;
  colors: string[];
  discColor?: string;
  stemColor: string;
  ribbonColor: string;
  ambientColor: string;
  ambientKind: 'snow' | 'spark' | 'butterfly' | 'rain';
  flowers: Array<{ x: number; y: number; r: number; petals: number; tilt: number }>;
  haloColor: string;
}

// Exact RGB palettes and words analyzed directly from animations/*.py
const CONFIGS: Record<string, PaletteConfig> = {
  kokina: {
    word: 'happynewyear',
    secondaryWord: 'kokina',
    colors: ['rgb(226,6,20)', 'rgb(255,48,34)', 'rgb(255,128,132)', 'rgb(255,166,64)'],
    stemColor: 'rgb(18,82,50)',
    ribbonColor: 'rgb(176,12,34)',
    ambientColor: 'rgb(240,246,255)',
    ambientKind: 'snow',
    haloColor: 'rgba(255,48,34,0.18)',
    flowers: [
      { x: 0.5, y: 0.48, r: 0.19, petals: 10, tilt: 0 },
      { x: 0.36, y: 0.56, r: 0.13, petals: 9, tilt: 0.8 },
      { x: 0.64, y: 0.55, r: 0.13, petals: 9, tilt: 1.6 },
      { x: 0.44, y: 0.38, r: 0.11, petals: 8, tilt: 2.3 },
      { x: 0.58, y: 0.39, r: 0.11, petals: 8, tilt: 3.1 },
    ],
  },
  'lantern-tulips': {
    word: 'tulip',
    secondaryWord: 'glow',
    colors: ['rgb(255,150,84)', 'rgb(255,196,128)', 'rgb(206,214,122)', 'rgb(255,120,76)'],
    stemColor: 'rgb(70,98,42)',
    ribbonColor: 'rgb(206,172,156)',
    ambientColor: 'rgb(255,190,120)',
    ambientKind: 'spark',
    haloColor: 'rgba(255,150,84,0.2)',
    flowers: [
      { x: 0.5, y: 0.49, r: 0.18, petals: 6, tilt: -0.1 },
      { x: 0.31, y: 0.57, r: 0.15, petals: 6, tilt: -0.45 },
      { x: 0.69, y: 0.56, r: 0.15, petals: 6, tilt: 0.45 },
    ],
  },
  butterfly: {
    word: 'blossom',
    secondaryWord: 'butterfly',
    colors: ['rgb(255,196,124)', 'rgb(255,214,168)', 'rgb(206,214,236)', 'rgb(255,206,96)'],
    stemColor: 'rgb(84,104,54)',
    ribbonColor: 'rgb(246,224,204)',
    ambientColor: 'rgb(255,214,168)',
    ambientKind: 'butterfly',
    haloColor: 'rgba(255,196,124,0.18)',
    flowers: [
      { x: 0.5, y: 0.36, r: 0.18, petals: 5, tilt: 0.2 },
      { x: 0.3, y: 0.48, r: 0.14, petals: 5, tilt: 0.9 },
      { x: 0.7, y: 0.47, r: 0.14, petals: 5, tilt: 1.7 },
    ],
  },
  peonies: {
    word: 'peony',
    secondaryWord: 'silk',
    colors: ['rgb(196,48,104)', 'rgb(250,108,150)', 'rgb(255,158,128)', 'rgb(255,212,226)'],
    stemColor: 'rgb(72,102,72)',
    ribbonColor: 'rgb(222,196,218)',
    ambientColor: 'rgb(255,240,248)',
    ambientKind: 'spark',
    haloColor: 'rgba(250,108,150,0.2)',
    flowers: [
      { x: 0.5, y: 0.52, r: 0.21, petals: 8, tilt: 0.4 },
      { x: 0.3, y: 0.62, r: 0.15, petals: 7, tilt: 1.3 },
      { x: 0.71, y: 0.61, r: 0.15, petals: 7, tilt: 2.2 },
    ],
  },
  sunflower: {
    word: 'sunflower',
    secondaryWord: 'shine',
    colors: ['rgb(226,118,10)', 'rgb(255,184,22)', 'rgb(255,210,74)', 'rgb(255,236,205)'],
    discColor: 'rgb(96,52,14)',
    stemColor: 'rgb(70,104,48)',
    ribbonColor: 'rgb(228,214,186)',
    ambientColor: 'rgb(255,214,120)',
    ambientKind: 'spark',
    haloColor: 'rgba(255,184,22,0.2)',
    flowers: [
      { x: 0.5, y: 0.5, r: 0.22, petals: 18, tilt: 0 },
      { x: 0.28, y: 0.62, r: 0.14, petals: 14, tilt: 0.5 },
      { x: 0.72, y: 0.61, r: 0.14, petals: 14, tilt: 1.2 },
    ],
  },
  lavender: {
    word: 'lavender',
    secondaryWord: 'grace',
    colors: ['rgb(118,116,255)', 'rgb(150,130,255)', 'rgb(196,146,255)', 'rgb(222,222,255)'],
    stemColor: 'rgb(82,106,104)',
    ribbonColor: 'rgb(118,120,236)',
    ambientColor: 'rgb(206,176,255)',
    ambientKind: 'spark',
    haloColor: 'rgba(150,130,255,0.22)',
    flowers: [
      { x: 0.36, y: 0.32, r: 0.13, petals: 7, tilt: -0.25 },
      { x: 0.5, y: 0.26, r: 0.15, petals: 8, tilt: 0 },
      { x: 0.64, y: 0.33, r: 0.13, petals: 7, tilt: 0.25 },
      { x: 0.43, y: 0.45, r: 0.11, petals: 6, tilt: -0.15 },
      { x: 0.57, y: 0.44, r: 0.11, petals: 6, tilt: 0.15 },
    ],
  },
  watercolor: {
    word: 'bloom',
    secondaryWord: 'amber',
    colors: ['rgb(255,132,40)', 'rgb(240,182,104)', 'rgb(255,153,176)', 'rgb(255,240,226)'],
    stemColor: 'rgb(112,78,38)',
    ribbonColor: 'rgb(240,182,104)',
    ambientColor: 'rgb(255,224,168)',
    ambientKind: 'rain',
    haloColor: 'rgba(255,132,40,0.2)',
    flowers: [
      { x: 0.5, y: 0.5, r: 0.19, petals: 7, tilt: 0.3 },
      { x: 0.29, y: 0.6, r: 0.16, petals: 7, tilt: 1.4 },
      { x: 0.71, y: 0.62, r: 0.16, petals: 7, tilt: 2.5 },
    ],
  },
  daisy: {
    word: 'daisy',
    secondaryWord: 'sun',
    colors: ['rgb(250,247,240)', 'rgb(255,236,184)', 'rgb(244,132,12)', 'rgb(255,196,24)'],
    discColor: 'rgb(244,132,12)',
    stemColor: 'rgb(64,108,58)',
    ribbonColor: 'rgb(240,220,180)',
    ambientColor: 'rgb(255,222,186)',
    ambientKind: 'spark',
    haloColor: 'rgba(255,196,24,0.18)',
    flowers: [
      { x: 0.5, y: 0.38, r: 0.19, petals: 16, tilt: 0.2 },
      { x: 0.29, y: 0.48, r: 0.14, petals: 14, tilt: 0.9 },
      { x: 0.71, y: 0.46, r: 0.14, petals: 14, tilt: 1.7 },
    ],
  },
  poppies: {
    word: 'poppy',
    secondaryWord: 'dream',
    colors: ['rgb(224,90,71)', 'rgb(255,158,128)', 'rgb(255,204,168)', 'rgb(255,240,226)'],
    discColor: 'rgb(120,40,6)',
    stemColor: 'rgb(74,92,58)',
    ribbonColor: 'rgb(255,190,148)',
    ambientColor: 'rgb(255,224,186)',
    ambientKind: 'spark',
    haloColor: 'rgba(224,90,71,0.2)',
    flowers: [
      { x: 0.5, y: 0.48, r: 0.2, petals: 6, tilt: 0.1 },
      { x: 0.3, y: 0.59, r: 0.15, petals: 6, tilt: -0.7 },
      { x: 0.7, y: 0.6, r: 0.15, petals: 6, tilt: 0.9 },
    ],
  },
  'crystal-rose': {
    word: 'crystal',
    secondaryWord: 'rose',
    colors: ['rgb(206,218,246)', 'rgb(232,78,118)', 'rgb(255,158,182)', 'rgb(255,232,238)'],
    stemColor: 'rgb(140,156,196)',
    ribbonColor: 'rgb(206,218,246)',
    ambientColor: 'rgb(244,246,255)',
    ambientKind: 'spark',
    haloColor: 'rgba(232,78,118,0.2)',
    flowers: [
      { x: 0.5, y: 0.36, r: 0.2, petals: 9, tilt: 0.3 },
      { x: 0.32, y: 0.48, r: 0.12, petals: 7, tilt: 1.2 },
      { x: 0.68, y: 0.47, r: 0.12, petals: 7, tilt: 2.1 },
    ],
  },
};

interface Particle {
  x: number;
  y: number;
  speed: number;
  size: number;
  phase: number;
  colorIdx: number;
}

/**
 * Colorful character-mosaic / glowing bouquet Canvas 2D renderer faithfully matched
 * to the exact RGB palettes, words, ambient motion, and black #000 framing of the
 * Python animation scripts in animations/*.py.
 */
export function PythonMosaicTheme({
  theme,
  compact = false,
  className = '',
}: PythonMosaicThemeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cfg = CONFIGS[theme] || CONFIGS.kokina;
    const GOLDEN = 2.399963229728653;

    // Seeded pseudo-random for crisp repeatable bouquet geometry
    let seed = 20271231;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const ambCount = compact ? 16 : 38;
    const ambient: Particle[] = Array.from({ length: ambCount }, () => ({
      x: rand(),
      y: rand(),
      speed: 0.02 + rand() * 0.055,
      size: 1 + rand() * 2.4,
      phase: rand() * Math.PI * 2,
      colorIdx: Math.floor(rand() * cfg.colors.length),
    }));

    // Precompute ASCII/word mosaic nodes across each bloom head
    interface Node {
      fx: number;
      fy: number;
      dx: number;
      dy: number;
      ch: string;
      color: string;
      size: number;
      delay: number;
      phase: number;
    }

    const nodes: Node[] = [];
    const word = cfg.word;
    const dotsPerFlower = compact ? 42 : 98;

    for (let fi = 0; fi < cfg.flowers.length; fi++) {
      const fl = cfg.flowers[fi];
      for (let i = 0; i < dotsPerFlower; i++) {
        const k = Math.sqrt((i + 0.5) / dotsPerFlower);
        const a = i * GOLDEN + fl.tilt;
        const wave = 0.72 + 0.28 * Math.abs(Math.sin(a * (fl.petals / 2)));
        const r = k * fl.r * wave;
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r * 0.92;
        const color =
          cfg.discColor && k < 0.26
            ? cfg.discColor
            : cfg.colors[Math.min(cfg.colors.length - 1, Math.floor(k * cfg.colors.length))];

        nodes.push({
          fx: fl.x,
          fy: fl.y,
          dx,
          dy,
          ch: word[i % word.length],
          color,
          size: compact ? 6.5 + k * 2.5 : 8.5 + k * 4.5,
          delay: fi * 0.14 + k * 0.58,
          phase: rand() * Math.PI * 2,
        });
      }
    }

    let w = 0;
    let h = 0;
    let frameId = 0;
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

    size();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(size) : null;
    ro?.observe(canvas);
    window.addEventListener('resize', size);

    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

    const render = (now: number) => {
      if (w > 0 && h > 0) {
        const t = (now - start) / 1000;
        const unit = Math.min(w, h);

        // Plain pure #000 black background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        // Soft colorful glow halo behind the bouquet
        const gx = w * 0.5;
        const gy = h * (cfg.flowers[0].y + 0.04);
        const halo = ctx.createRadialGradient(gx, gy, 0, gx, gy, unit * 0.55);
        halo.addColorStop(0, cfg.haloColor);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Stems converging smoothly to the bouquet waist
        const baseY = h * 0.92;
        const knotX = w * 0.5;
        const knotY = h * 0.78;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = cfg.stemColor;
        ctx.lineWidth = compact ? 1.5 : 2.6;
        for (const fl of cfg.flowers) {
          const grow = easeOut(Math.max(0, Math.min(1, t / 0.85)));
          const sx = w * fl.x;
          const sy = h * fl.y;
          ctx.beginPath();
          ctx.moveTo(knotX, baseY);
          ctx.quadraticCurveTo(
            (knotX + sx) * 0.5,
            (knotY + sy) * 0.52,
            knotX + (sx - knotX) * grow,
            baseY + (sy - baseY) * grow
          );
          ctx.stroke();
        }

        // Ribbon bow at waist
        ctx.strokeStyle = cfg.ribbonColor;
        ctx.lineWidth = compact ? 1.6 : 2.8;
        ctx.beginPath();
        ctx.ellipse(knotX - unit * 0.045, knotY, unit * 0.04, unit * 0.018, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(knotX + unit * 0.045, knotY, unit * 0.04, unit * 0.018, -0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Draw character-mosaic bloom petals (matches the Python scripts' signature aesthetic!)
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const n of nodes) {
          const local = compact ? 1 : Math.max(0, Math.min(1, (t - n.delay) / 0.85));
          if (local <= 0) continue;
          const e = easeOut(local);
          const sway = Math.sin(t * 1.15 + n.phase) * (compact ? 1.2 : 2.6);
          const x = w * n.fx + n.dx * unit * 1.05 * e + sway;
          const y = h * n.fy + n.dy * unit * 1.05 * e + Math.cos(t * 0.9 + n.phase) * 1.4;

          ctx.globalAlpha = 0.25 + 0.72 * e;
          ctx.fillStyle = n.color;
          ctx.font = `700 ${n.size.toFixed(1)}px "JetBrains Mono", Consolas, monospace`;
          ctx.fillText(n.ch, x, y);
        }
        ctx.globalAlpha = 1;

        // Ambient particles (snow, golden sparks, rain streaks, fluttering butterflies)
        for (const p of ambient) {
          let py = (p.y + (cfg.ambientKind === 'spark' ? -t * p.speed : t * p.speed)) % 1;
          if (py < 0) py += 1;
          const px = p.x * w + Math.sin(t * 1.5 + p.phase) * (cfg.ambientKind === 'butterfly' ? 24 : 10);
          const y = py * h;
          const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.1 + p.phase));

          ctx.globalAlpha = twinkle * (compact ? 0.6 : 0.85);
          if (cfg.ambientKind === 'rain') {
            ctx.strokeStyle = cfg.ambientColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, y);
            ctx.lineTo(px + 2, y + 10);
            ctx.stroke();
          } else if (cfg.ambientKind === 'butterfly') {
            const wing = 4 + Math.abs(Math.sin(t * 8 + p.phase)) * 5;
            ctx.fillStyle = cfg.colors[p.colorIdx];
            ctx.beginPath();
            ctx.ellipse(px - wing * 0.55, y, wing * 0.6, wing * 0.35, -0.35, 0, Math.PI * 2);
            ctx.ellipse(px + wing * 0.55, y, wing * 0.6, wing * 0.35, 0.35, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = cfg.ambientKind === 'snow' ? cfg.ambientColor : cfg.colors[p.colorIdx];
            ctx.beginPath();
            ctx.arc(px, y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      ro?.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [compact, theme]);

  return (
    <canvas
      ref={canvasRef}
      className={`theme-canvas ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
