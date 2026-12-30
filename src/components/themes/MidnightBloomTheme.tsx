import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface MidnightBloomThemeProps {
  name?: string;
  sender?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

type Act = 'note' | 'launch' | 'bloom';

interface BloomDot {
  /** Base 3D coordinates of the celestial golden-angle flower sculpture. */
  x: number;
  y: number;
  z: number;
  /** Outward radial direction for the initial firework expansion. */
  dx: number;
  dy: number;
  dz: number;
  /** Color hue/saturation/lightness values. */
  r: number;
  g: number;
  b: number;
  size: number;
  layer: number; // 0 = inner gold core, 1 = magenta/coral petals, 2 = lavender/cyan willow halo
  phase: number;
  delay: number;
  willowDrop: number;
}

interface FloatingWord {
  word: string;
  sx: number;
  sy: number;
  angle: number;
  dist: number;
  color: string;
  size: number;
  phase: number;
}

interface GlintStar {
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
  phase: number;
  color: string;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
  size: number;
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/**
 * Generate a 100% original 3D golden-angle celestial flower-firework sculpture.
 * Combines dahlia Fibonacci petal geometry with golden-willow firework arcs.
 */
function buildCelestialBloom(total: number): BloomDot[] {
  const dots: BloomDot[] = [];
  const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // 137.508°

  let seed = 20270001;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Rich jewel-tone palettes inspired by all three themes on pure #000
  const GOLD: [number, number, number] = [255, 214, 102];
  const AMBER: [number, number, number] = [255, 148, 72];
  const MAGENTA: [number, number, number] = [255, 79, 154];
  const ROSE: [number, number, number] = [255, 138, 178];
  const VIOLET: [number, number, number] = [180, 140, 255];
  const CYAN: [number, number, number] = [125, 211, 252];
  const WHITE: [number, number, number] = [255, 250, 240];

  // Layer 0: Inner champagne-gold & rose spiral core
  const coreCount = Math.round(total * 0.24);
  for (let i = 0; i < coreCount; i++) {
    const k = Math.sqrt((i + 0.4) / coreCount);
    const a = i * GOLDEN;
    const cup = Math.pow(k, 1.7) * 0.26;
    const r = k * 0.36 * (0.85 + 0.15 * Math.sin(a * 8));
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const z = 0.24 - cup;
    const len = Math.hypot(x, y, z) || 1;
    const col = k < 0.35 ? mixRgb(WHITE, GOLD, k / 0.35) : mixRgb(GOLD, AMBER, (k - 0.35) / 0.65);

    dots.push({
      x,
      y,
      z,
      dx: x / len,
      dy: y / len,
      dz: z / len,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 1.5 + k * 1.4,
      layer: 0,
      phase: rand() * Math.PI * 2,
      delay: k * 0.14,
      willowDrop: 0.04 * k,
    });
  }

  // Layer 1: Sculptural cupped dahlia petals (golden angle spiral, 78 petals)
  const petalDots = Math.round(total * 0.5);
  const petals = Math.max(36, Math.round(petalDots / 18));
  const perPetal = Math.max(6, Math.round(petalDots / petals));
  for (let p = 0; p < petals; p++) {
    const tPetal = p / petals;
    const phi = p * GOLDEN;
    const tilt = 0.32 + tPetal * 0.92; // inner upright, outer wide reflexed
    const petalLen = 0.34 + tPetal * 0.54;
    const petalWide = 0.08 + tPetal * 0.095;

    const cp = Math.cos(phi);
    const sp = Math.sin(phi);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    for (let j = 0; j < perPetal; j++) {
      const u = Math.pow(rand(), 0.72); // denser near bright tips
      const v = (rand() - 0.5) * 2;
      const widthEnv = Math.sin(u * Math.PI) * (1 - 0.25 * u) * petalWide;
      const lx = v * widthEnv;
      const ly = u * petalLen;
      const lz = (v * v) * 0.065 - u * u * 0.12 * tPetal; // cupped + curved tip

      // Tilt away from central axis then rotate around Z by golden angle
      const ty = ly * st + lz * ct;
      const tz = ly * ct - lz * st;
      const x = lx * cp - ty * sp;
      const y = lx * sp + ty * cp;
      const z = tz * 0.85;
      const len = Math.hypot(x, y, z) || 1;

      // Vivid transition from magenta core -> coral -> lavender -> cyan rim
      let col: [number, number, number];
      if (tPetal < 0.45) {
        col = mixRgb(MAGENTA, AMBER, u * 0.65);
      } else if (tPetal < 0.78) {
        col = mixRgb(ROSE, VIOLET, u * 0.85);
      } else {
        col = mixRgb(VIOLET, CYAN, u * 0.9);
      }
      if (u > 0.82) col = mixRgb(col, WHITE, (u - 0.82) / 0.22);

      dots.push({
        x,
        y,
        z,
        dx: x / len,
        dy: y / len,
        dz: z / len,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 1.0 + u * 1.65 + (Math.abs(v) > 0.78 ? 0.35 : 0),
        layer: 1,
        phase: rand() * Math.PI * 2,
        delay: 0.08 + tPetal * 0.24 + u * 0.14,
        willowDrop: 0.08 + tPetal * 0.14 * u,
      });
    }
  }

  // Layer 2: Outer golden-willow & cyan firework chrysanthemum halo
  const haloCount = total - dots.length;
  for (let i = 0; i < haloCount; i++) {
    const theta = rand() * Math.PI * 2;
    const u = Math.acos(1 - 2 * rand());
    const rad = 0.86 + rand() * 0.32;
    const x = Math.sin(u) * Math.cos(theta) * rad;
    const y = Math.sin(u) * Math.sin(theta) * rad;
    const z = Math.cos(u) * rad;
    const len = Math.hypot(x, y, z) || 1;
    const pick = rand();
    const col = pick < 0.55 ? GOLD : pick < 0.82 ? CYAN : ROSE;

    dots.push({
      x,
      y,
      z,
      dx: x / len,
      dy: y / len,
      dz: z / len,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 0.9 + rand() * 1.5,
      layer: 2,
      phase: rand() * Math.PI * 2,
      delay: 0.16 + rand() * 0.28,
      willowDrop: 0.22 + rand() * 0.34,
    });
  }

  return dots;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function computeHoldMs(message: string): number {
  const words = (message.trim().match(/\S+/g) || []).length;
  return Math.round(Math.min(9200, Math.max(3600, 2800 + words * 140)));
}

/**
 * Brand-new 100% original theme: Midnight Bloom.
 * Combines an intimate glowing wish note on pure #000 -> dissolves into a rising ember comet
 * -> bursts into a 3D rotating golden-angle celestial flower & willow-firework sculpture.
 */
export function MidnightBloomTheme({
  name = '',
  sender = '',
  message = '',
  compact = false,
  className = '',
}: MidnightBloomThemeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const displayName = name.trim() || 'Friend';
  const displayMessage =
    message.trim() || 'May 2027 glow bright with bold leaps, warm laughter, and calm nights.';

  const [act, setAct] = useState<Act>(() =>
    compact || reducedMotion ? 'bloom' : 'note'
  );
  const actRef = useRef<Act>(act);
  actRef.current = act;
  const actStartRef = useRef<number>(performance.now());
  const timersRef = useRef<number[]>([]);

  const dots = useMemo(() => {
    const lowPower =
      typeof window !== 'undefined' &&
      ((navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 480);
    const total = compact ? 580 : lowPower ? 1050 : 1850;
    return buildCelestialBloom(total);
  }, [compact]);

  const floatingWords = useMemo<FloatingWord[]>(() => {
    const raw = displayMessage.split(/\s+/).filter(Boolean).slice(0, 24);
    const palette = ['#FFD166', '#FF6B9D', '#B48CFF', '#7DD3FC', '#FFF3D6'];
    return raw.map((word, i) => ({
      word,
      sx: ((i % 4) - 1.5) * 0.18,
      sy: (Math.floor(i / 4) - 2) * 0.08,
      angle: (i / Math.max(1, raw.length)) * Math.PI * 2,
      dist: 0.42 + (i % 3) * 0.18,
      color: palette[i % palette.length],
      size: 11 + (i % 3) * 2,
      phase: i * 0.9,
    }));
  }, [displayMessage]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const triggerLaunch = useCallback(() => {
    if (actRef.current !== 'note') return;
    clearTimers();
    actStartRef.current = performance.now();
    setAct('launch');
    timersRef.current.push(
      window.setTimeout(() => {
        actStartRef.current = performance.now();
        setAct('bloom');
      }, 1450)
    );
  }, []);

  const handleReplay = useCallback(() => {
    clearTimers();
    actStartRef.current = performance.now();
    setAct('note');
    timersRef.current.push(
      window.setTimeout(() => {
        if (actRef.current === 'note') triggerLaunch();
      }, computeHoldMs(displayMessage))
    );
  }, [displayMessage, triggerLaunch]);

  // Auto-advance from note -> launch -> bloom with word-count hold time
  useEffect(() => {
    if (compact || reducedMotion) return;
    clearTimers();
    actStartRef.current = performance.now();
    setAct('note');
    timersRef.current.push(
      window.setTimeout(() => {
        if (actRef.current === 'note') triggerLaunch();
      }, computeHoldMs(displayMessage))
    );
    return clearTimers;
  }, [compact, displayMessage, reducedMotion, triggerLaunch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars: GlintStar[] = Array.from({ length: compact ? 18 : 42 }, (_, i) => ({
      x: ((i * 67) % 100) / 100,
      y: ((i * 39) % 100) / 100,
      z: 0.3 + (i % 5) * 0.16,
      size: 1.5 + (i % 4) * 1.4,
      speed: 1.4 + (i % 5) * 0.4,
      phase: i * 1.7,
      color: ['#FFD166', '#FF8AB2', '#B48CFF', '#7DD3FC', '#FFFFFF'][i % 5],
    }));

    let embers: Ember[] = [];
    let w = 0;
    let h = 0;
    let frameId = 0;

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

    const drawDiamondStar = (x: number, y: number, r: number, color: string, alpha: number) => {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.2);
      ctx.lineTo(r * 0.35, -r * 0.35);
      ctx.lineTo(r * 2.2, 0);
      ctx.lineTo(r * 0.35, r * 0.35);
      ctx.lineTo(0, r * 2.2);
      ctx.lineTo(-r * 0.35, r * 0.35);
      ctx.lineTo(-r * 2.2, 0);
      ctx.lineTo(-r * 0.35, -r * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      if (w > 0 && h > 0) {
        const sec = now / 1000;
        const currentAct = actRef.current;
        const elapsed = Math.max(0, (now - actStartRef.current) / 1000);
        const cx = w * 0.5;
        const cy = h * (compact ? 0.48 : 0.46);
        const unit = Math.min(w, h) * (compact ? 0.42 : 0.36);

        // Pure #000000 background (soft trail only during launch/bloom burst!)
        if (currentAct === 'bloom' && !compact && elapsed < 3.6) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
        } else {
          ctx.fillStyle = '#000000';
        }
        ctx.fillRect(0, 0, w, h);

        // Subtle ambient 4-point diamond stars drifting on #000
        for (const s of stars) {
          const twinkle = Math.pow(Math.max(0, Math.sin(sec * s.speed + s.phase)), 6);
          if (twinkle > 0.08) {
            const px = s.x * w + Math.sin(sec * 0.3 + s.phase) * 8;
            const py = s.y * h + Math.cos(sec * 0.25 + s.phase) * 6;
            drawDiamondStar(px, py, s.size, s.color, twinkle * (currentAct === 'note' ? 0.5 : 0.9));
          }
        }

        if (currentAct === 'launch') {
          // Act II: Comet streak rises from bottom center up to burst point
          const p = Math.min(1, elapsed / 1.42);
          const e = easeOutCubic(p);
          const rx = cx + Math.sin(p * Math.PI * 2) * (1 - p) * 26;
          const ry = h * 0.86 + (cy - h * 0.86) * e;

          // Spawn glowing spark tail embers
          for (let k = 0; k < 4; k++) {
            embers.push({
              x: rx + (Math.random() - 0.5) * 6,
              y: ry + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 1.4,
              vy: 0.8 + Math.random() * 2.2,
              life: 1,
              decay: 0.025 + Math.random() * 0.02,
              color: Math.random() < 0.5 ? '#FFD166' : '#FF6B9D',
              size: 1.5 + Math.random() * 2,
            });
          }

          // Floating words from the sender's message spiral upward with the rocket!
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (const fw of floatingWords) {
            const wx = cx + fw.sx * unit * (1 - e) + Math.cos(fw.angle + p * 3) * fw.dist * unit * p * 0.35;
            const wy = ry + fw.sy * unit * (1 - e) + Math.sin(fw.angle + p * 2) * 18 * p;
            ctx.globalAlpha = Math.max(0, 1 - Math.max(0, p - 0.55) / 0.45);
            ctx.fillStyle = fw.color;
            ctx.font = `600 ${fw.size}px "Space Grotesk", sans-serif`;
            ctx.fillText(fw.word, wx, wy);
          }
          ctx.globalAlpha = 1;

          // Bright comet head
          const headGlow = ctx.createRadialGradient(rx, ry, 0, rx, ry, 34);
          headGlow.addColorStop(0, 'rgba(255,250,235,1)');
          headGlow.addColorStop(0.28, 'rgba(255,209,102,0.85)');
          headGlow.addColorStop(1, 'rgba(255,107,157,0)');
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(rx, ry, 34, 0, Math.PI * 2);
          ctx.fill();
        }

        // Update & draw trailing embers
        if (embers.length > 0) {
          embers = embers.filter((em) => em.life > 0.02);
          for (const em of embers) {
            em.x += em.vx;
            em.y += em.vy;
            em.vy += 0.03;
            em.life -= em.decay;
            ctx.globalAlpha = Math.max(0, em.life);
            ctx.fillStyle = em.color;
            ctx.beginPath();
            ctx.arc(em.x, em.y, em.size * em.life, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        if (currentAct === 'bloom') {
          const t = compact || reducedMotion ? 6 : elapsed;

          // Soft luminous firework flash right at burst start
          if (!compact && t < 0.7) {
            const flash = Math.pow(1 - t / 0.7, 2.5) * 0.42;
            const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 1.4);
            fg.addColorStop(0, `rgba(255,244,214,${flash})`);
            fg.addColorStop(0.45, `rgba(255,107,157,${flash * 0.4})`);
            fg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = fg;
            ctx.fillRect(0, 0, w, h);
          }

          // Ambient jewel glow behind the 3D celestial flower
          const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 1.15);
          bg.addColorStop(0, 'rgba(255,79,154,0.16)');
          bg.addColorStop(0.45, 'rgba(180,140,255,0.09)');
          bg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          // 3D rotation + gentle breathing
          const rotY = sec * 0.24;
          const rotX = -0.34 + Math.sin(sec * 0.42) * 0.14;
          const cyR = Math.cos(rotY);
          const syR = Math.sin(rotY);
          const cxR = Math.cos(rotX);
          const sxR = Math.sin(rotX);
          const breathe = 1 + Math.sin(sec * 1.3) * 0.03;

          ctx.globalCompositeOperation = 'lighter';
          for (const d of dots) {
            const localT = Math.max(0, Math.min(1, (t - d.delay) / 1.45));
            if (localT <= 0) continue;

            const expand = easeOutExpo(localT) * breathe;
            const gravity = d.layer === 2 ? Math.max(0, (t - 1.2) * 0.05) * d.willowDrop : 0;
            const drop = Math.min(0.45, gravity);

            const px0 = d.x * expand + d.dx * 0.05 * Math.sin(sec * 1.5 + d.phase);
            const py0 = d.y * expand + drop;
            const pz0 = d.z * expand;

            // Rotate Y then X
            const x1 = px0 * cyR + pz0 * syR;
            const z1 = -px0 * syR + pz0 * cyR;
            const y2 = py0 * cxR - z1 * sxR;
            const z2 = py0 * sxR + z1 * cxR;

            const perspective = 2.9 / (2.9 - z2);
            const sx = cx + x1 * unit * perspective;
            const sy = cy + y2 * unit * perspective;
            const twinkle = d.layer === 2 ? 0.5 + 0.5 * Math.sin(sec * 5 + d.phase) : 0.85 + 0.15 * Math.sin(sec * 2.4 + d.phase);
            const alpha = Math.min(1, (0.28 + 0.72 * localT) * twinkle * Math.max(0.32, Math.min(1, perspective * 0.82)));
            const radius = Math.max(0.7, d.size * perspective * (compact ? 0.85 : 1.05));

            ctx.fillStyle = `rgba(${d.r},${d.g},${d.b},${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, radius, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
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
  }, [compact, dots, floatingWords, reducedMotion]);

  return (
    <div className={`mb-stage ${compact ? 'mb-stage--compact' : ''} ${className}`.trim()}>
      <canvas ref={canvasRef} className="mb-stage__canvas" aria-hidden="true" />

      {/* Act I: Luminous Obsidian & Gold Wish Note */}
      {act === 'note' && !compact && (
        <button
          type="button"
          className="mb-note"
          onClick={triggerLaunch}
          aria-label="Open wish note and launch the Midnight Bloom firework"
        >
          <span className="mb-note__corner mb-note__corner--tl" aria-hidden="true" />
          <span className="mb-note__corner mb-note__corner--tr" aria-hidden="true" />
          <span className="mb-note__corner mb-note__corner--bl" aria-hidden="true" />
          <span className="mb-note__corner mb-note__corner--br" aria-hidden="true" />

          <span className="mb-note__kicker">MIDNIGHT · 2027</span>
          <span className="mb-note__to">For {displayName}</span>
          <span className="mb-note__msg">{displayMessage}</span>
          {sender.trim() && <span className="mb-note__from">— {sender.trim()}</span>}
          <span className="mb-note__cta">Tap to ignite ✦</span>
        </button>
      )}

      {/* Act IV: Celestial Bloom Finale Overlay */}
      {act === 'bloom' && (
        <div className={`mb-finale ${compact ? 'mb-finale--compact' : ''}`}>
          <span className="mb-finale__eyebrow">HAPPY NEW YEAR 2027</span>
          <h2 className="mb-finale__name">{displayName}</h2>
          {!compact && <p className="mb-finale__msg">{displayMessage}</p>}
          {!compact && (
            <button type="button" className="mb-replay" onClick={handleReplay}>
              ↺ Replay
            </button>
          )}
        </div>
      )}
    </div>
  );
}
