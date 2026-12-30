import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface RoseThemeProps {
  name?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

interface RoseDot {
  /** Target position in normalized bouquet coordinates (-1..1). */
  tx: number;
  ty: number;
  /** Random start scatter offset when folding note into bloom. */
  sx: number;
  sy: number;
  /** Dot radius and shade (monochrome silver / ivory / white). */
  size: number;
  shade: string;
  delay: number;
  phase: number;
}

interface Spark {
  x: number;
  y: number;
  r: number;
  speed: number;
  alpha: number;
  phase: number;
}

type Phase = 'note' | 'blooming' | 'bloomed';

function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 4;
  return cores <= 4 || window.innerWidth < 480;
}

/**
 * Generate a 100% original mathematical rose bouquet drawn with luminous
 * monochrome & warm-ivory dots on pure #000.
 */
function buildRosePoints(totalDots: number): RoseDot[] {
  const dots: RoseDot[] = [];
  const GOLDEN = 2.399963229728653;

  // Deterministic pseudo-random generator for clean, repeatable bouquet geometry.
  let seed = 20270101;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const addFlower = (
    cx: number,
    cy: number,
    radius: number,
    count: number,
    petalCount: number,
    tilt: number,
    baseDelay: number
  ) => {
    for (let i = 0; i < count; i++) {
      const k = Math.sqrt(i / count);
      const a = i * GOLDEN + tilt;
      // Layered cupped rose spiral shape
      const wave = 0.72 + 0.28 * Math.sin(a * petalCount + k * 4.2);
      const r = k * radius * wave;
      const tx = cx + Math.cos(a) * r;
      const ty = cy + Math.sin(a) * r * 0.88 - (1 - k) * radius * 0.14;

      // Soft monochrome pearl / silver / crisp white palette
      const lum = Math.round(42 + k * 54 + (rand() - 0.5) * 10);
      const clampedLum = Math.max(28, Math.min(100, lum));
      const alpha = (0.48 + k * 0.46).toFixed(2);
      const shade = `hsla(42, 8%, ${clampedLum}%, ${alpha})`;

      dots.push({
        tx,
        ty,
        sx: (rand() - 0.5) * 0.58,
        sy: (rand() - 0.5) * 0.72 + 0.08,
        size: 0.9 + k * 1.9 + rand() * 0.45,
        shade,
        delay: baseDelay + k * 0.48 + rand() * 0.12,
        phase: rand() * Math.PI * 2,
      });
    }
  };

  const addStem = (
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    count: number,
    baseDelay: number
  ) => {
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const inv = 1 - t;
      const tx = inv * inv * x0 + 2 * inv * t * cx + t * t * x1 + (rand() - 0.5) * 0.008;
      const ty = inv * inv * y0 + 2 * inv * t * cy + t * t * y1 + (rand() - 0.5) * 0.008;
      const lum = Math.round(28 + (1 - t) * 28);
      dots.push({
        tx,
        ty,
        sx: (rand() - 0.5) * 0.4,
        sy: 0.25 + rand() * 0.4,
        size: 0.9 + rand() * 0.9,
        shade: `hsla(0, 0%, ${lum}%, 0.68)`,
        delay: baseDelay + t * 0.25,
        phase: rand() * Math.PI * 2,
      });
    }
  };

  const addLeaf = (
    ox: number,
    oy: number,
    angle: number,
    len: number,
    width: number,
    count: number,
    baseDelay: number
  ) => {
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = (rand() - 0.5) * 2;
      const env = Math.sin(u * Math.PI) * width;
      const lx = u * len;
      const ly = v * env;
      const tx = ox + lx * ca - ly * sa;
      const ty = oy + lx * sa + ly * ca;
      const isEdge = Math.abs(v) > 0.72 || Math.abs(v) < 0.08;
      const lum = isEdge ? 58 : 30 + Math.round(rand() * 14);
      dots.push({
        tx,
        ty,
        sx: (rand() - 0.5) * 0.55,
        sy: 0.1 + rand() * 0.35,
        size: isEdge ? 1.05 : 0.85,
        shade: `hsla(0, 0%, ${lum}%, ${isEdge ? 0.62 : 0.38})`,
        delay: baseDelay + u * 0.28,
        phase: rand() * Math.PI * 2,
      });
    }
  };

  const mainCount = Math.round(totalDots * 0.44);
  const sideCount = Math.round(totalDots * 0.19);
  const stemCount = Math.round(totalDots * 0.04);
  const leafCount = Math.round(totalDots * 0.03);

  // Stems converging into a slender tied bouquet knot
  addStem(0, 0.74, -0.02, 0.26, 0, -0.18, stemCount * 1.4, 0.0);
  addStem(0, 0.74, -0.16, 0.3, -0.34, 0.02, stemCount, 0.08);
  addStem(0, 0.74, 0.16, 0.28, 0.35, -0.01, stemCount, 0.12);

  // Subtle ribbon wrap ring at the bouquet waist
  for (let i = 0; i < Math.round(totalDots * 0.035); i++) {
    const a = rand() * Math.PI;
    const tx = (rand() - 0.5) * 0.16;
    const ty = 0.46 + Math.sin(a) * 0.035 + (rand() - 0.5) * 0.018;
    dots.push({
      tx,
      ty,
      sx: (rand() - 0.5) * 0.3,
      sy: 0.22,
      size: 1.1,
      shade: 'rgba(255,255,255,0.82)',
      delay: 0.18 + rand() * 0.15,
      phase: rand() * Math.PI * 2,
    });
  }

  // Leaves flanking the roses
  addLeaf(-0.08, 0.32, -2.42, 0.32, 0.085, leafCount, 0.16);
  addLeaf(0.08, 0.3, -0.72, 0.32, 0.085, leafCount, 0.18);
  addLeaf(-0.18, 0.16, -2.68, 0.24, 0.068, leafCount, 0.22);
  addLeaf(0.18, 0.16, -0.45, 0.24, 0.068, leafCount, 0.24);

  // Hero central rose + two companion roses
  addFlower(0, -0.2, 0.31, mainCount, 5, 0.3, 0.15);
  addFlower(-0.34, 0.0, 0.20, sideCount, 4, 1.1, 0.26);
  addFlower(0.35, -0.02, 0.20, sideCount, 4, 2.2, 0.3);

  return dots;
}

/**
 * Original 100% from-scratch Rose bouquet theme on #000.
 * Zero third-party licensed code extracted: sender's custom plain-text note folds
 * and blooms into a luminous monochrome rose bouquet.
 */
export function RoseTheme({
  name = '',
  message = '',
  compact = false,
  className = '',
}: RoseThemeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // In compact preview card, go straight into the blooming bouquet!
  const [phase, setPhase] = useState<Phase>(() =>
    compact || reducedMotion ? 'bloomed' : 'note'
  );
  const bloomStartRef = useRef<number>(compact || reducedMotion ? performance.now() - 4000 : 0);

  const dots = useMemo(() => {
    const lowPower = isLowPowerDevice();
    const count = compact ? 520 : lowPower ? 850 : 1650;
    return buildRosePoints(count);
  }, [compact]);

  const handleOpen = useCallback(() => {
    if (phase !== 'note') return;
    bloomStartRef.current = performance.now();
    setPhase('blooming');
    window.setTimeout(() => setPhase('bloomed'), 2100);
  }, [phase]);

  const handleReplay = useCallback(() => {
    setPhase('note');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let frameId = 0;

    const sparks: Spark[] = Array.from({ length: compact ? 14 : isLowPowerDevice() ? 18 : 34 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 0.7 + (i % 3) * 0.45,
      speed: 0.008 + (i % 5) * 0.004,
      alpha: 0.14 + (i % 4) * 0.08,
      phase: i * 1.3,
    }));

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

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

    const render = (now: number) => {
      if (w > 0 && h > 0) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        // Soft monochrome ambient halo behind bouquet
        const halo = ctx.createRadialGradient(
          w * 0.5,
          h * 0.44,
          0,
          w * 0.5,
          h * 0.44,
          Math.min(w, h) * 0.55
        );
        halo.addColorStop(0, 'rgba(255,255,255,0.065)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Ambient drifting dust motes
        const sec = now / 1000;
        for (const s of sparks) {
          const sy = (s.y - sec * s.speed) % 1;
          const py = (sy < 0 ? sy + 1 : sy) * h;
          const px = s.x * w + Math.sin(sec * 0.7 + s.phase) * 10;
          const twinkle = 0.55 + 0.45 * Math.sin(sec * 2 + s.phase);
          ctx.fillStyle = `rgba(255,255,255,${(s.alpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw bouquet particles when blooming or bloomed
        if (phase !== 'note' || compact) {
          const elapsed = reducedMotion
            ? 4
            : Math.max(0, (now - bloomStartRef.current) / 1000);
          const scale = Math.min(w, h) * (compact ? 0.52 : 0.46);
          const ox = w * 0.5;
          const oy = h * (compact ? 0.48 : 0.43);

          for (const d of dots) {
            const localT = Math.max(0, Math.min(1, (elapsed - d.delay) / 1.15));
            if (localT <= 0) continue;
            const e = easeOutCubic(localT);
            const sway = Math.sin(sec * 0.85 + d.phase) * (compact ? 0.004 : 0.007) * e;
            const nx = d.sx + (d.tx - d.sx) * e + sway;
            const ny = d.sy + (d.ty - d.sy) * e;

            ctx.fillStyle = d.shade;
            ctx.beginPath();
            ctx.arc(ox + nx * scale, oy + ny * scale, d.size * (0.65 + 0.35 * e), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(render);
      }
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      ro?.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [compact, dots, phase, reducedMotion]);

  if (compact) {
    return (
      <canvas
        ref={canvasRef}
        className={`theme-canvas ${className}`.trim()}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className={`rose-stage ${className}`.trim()}>
      <canvas ref={canvasRef} className="rose-stage__canvas" aria-hidden="true" />

      {phase === 'note' && (
        <button
          type="button"
          className="rose-note"
          onClick={handleOpen}
          aria-label="Open wish note and bloom the rose bouquet"
        >
          <span className="rose-note__eyebrow">NEW YEAR 2027 · SEALED NOTE</span>
          <span className="rose-note__to">For {name || 'you'}</span>
          <span className="rose-note__msg">{message}</span>
          <span className="rose-note__cta">Tap to fold &amp; bloom ✦</span>
        </button>
      )}

      {phase !== 'note' && (
        <div className={`rose-overlay ${phase === 'bloomed' ? 'is-visible' : ''}`}>
          <p className="section-eyebrow">HAPPY NEW YEAR 2027</p>
          <h2 className="rose-overlay__name">{name}</h2>
          <p className="rose-overlay__msg">{message}</p>
          <button type="button" className="chip-btn" onClick={handleReplay}>
            ↺ Replay
          </button>
        </div>
      )}
    </div>
  );
}
