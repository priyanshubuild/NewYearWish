import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface LetterBouquetThemeProps {
  name?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

type Stage = 'letter' | 'folding' | 'blooming' | 'done';

interface WordPetal {
  word: string;
  /** Origin inside the folded cone opening. */
  sx: number;
  sy: number;
  /** Final position relative to bouquet center (normalized -1..1). */
  tx: number;
  ty: number;
  /** Control curve arc height. */
  arcX: number;
  arcY: number;
  rot: number;
  fontSize: number;
  color: string;
  glow: string;
  delay: number;
  phase: number;
}

interface DustSpark {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  color: string;
}

function getHandwrittenFontPx(charCount: number, isCompact: boolean): number {
  if (isCompact) {
    if (charCount > 220) return 13.5;
    if (charCount > 140) return 15;
    return 17;
  }
  if (charCount > 240) return 19;
  if (charCount > 180) return 21;
  if (charCount > 120) return 24;
  if (charCount > 60) return 27;
  return 31;
}

function extractWords(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['Happy', 'New', 'Year', '2027', 'Warmth', 'Joy', 'Peace'];
  return words;
}

/**
 * Generate a lush multi-flower bouquet crafted directly out of the sender's own words.
 * 100% original Canvas 2D geometry on pure #000 — zero third-party code copied.
 */
function buildBouquetWordPetals(message: string, compact: boolean): WordPetal[] {
  const words = extractWords(message);
  const GOLDEN = 2.399963229728653;

  let seed = 20270101;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  interface Cluster {
    cx: number;
    cy: number;
    r: number;
    count: number;
    palette: string[];
    glow: string;
    petalWaves: number;
    delayBase: number;
  }

  const density = compact ? 0.52 : 1;
  const clusters: Cluster[] = [
    // Deep emerald foliage crown underneath the blooms
    {
      cx: -0.24,
      cy: 0.08,
      r: 0.24,
      count: Math.round(18 * density),
      palette: ['#2E6F4E', '#4F9A6A', '#7CC090'],
      glow: 'rgba(79,154,106,0.32)',
      petalWaves: 3,
      delayBase: 0.0,
    },
    {
      cx: 0.24,
      cy: 0.08,
      r: 0.24,
      count: Math.round(18 * density),
      palette: ['#2E6F4E', '#4F9A6A', '#7CC090'],
      glow: 'rgba(79,154,106,0.32)',
      petalWaves: 3,
      delayBase: 0.05,
    },
    // Soft lavender accent cluster top-left
    {
      cx: -0.24,
      cy: -0.22,
      r: 0.16,
      count: Math.round(16 * density),
      palette: ['#8C6FD9', '#B99BFF', '#E3D6FF'],
      glow: 'rgba(185,155,255,0.45)',
      petalWaves: 5,
      delayBase: 0.15,
    },
    // Soft ivory daisy cluster top-right
    {
      cx: 0.24,
      cy: -0.21,
      r: 0.16,
      count: Math.round(16 * density),
      palette: ['#F4E8D4', '#FFF9EE', '#FFD06A'],
      glow: 'rgba(255,232,190,0.45)',
      petalWaves: 6,
      delayBase: 0.2,
    },
    // Warm coral-peach companion rose (left)
    {
      cx: -0.26,
      cy: -0.04,
      r: 0.21,
      count: Math.round(28 * density),
      palette: ['#C84654', '#EE7A6A', '#F7A98B', '#FFE2CE'],
      glow: 'rgba(238,122,106,0.52)',
      petalWaves: 5,
      delayBase: 0.28,
    },
    // Sunset amber-gold rose (right)
    {
      cx: 0.26,
      cy: -0.03,
      r: 0.21,
      count: Math.round(28 * density),
      palette: ['#D96C2C', '#F5A860', '#FFD27A', '#FFF2D6'],
      glow: 'rgba(245,168,96,0.52)',
      petalWaves: 5,
      delayBase: 0.34,
    },
    // Grand crimson-magenta centerpiece rose
    {
      cx: 0,
      cy: -0.1,
      r: 0.29,
      count: Math.round(46 * density),
      palette: ['#6E0D2A', '#A8183E', '#DF426A', '#FF8BA4', '#FFE4EC'],
      glow: 'rgba(223,66,106,0.6)',
      petalWaves: 5,
      delayBase: 0.42,
    },
  ];

  const petals: WordPetal[] = [];
  let wordIdx = 0;

  for (const cl of clusters) {
    for (let i = 0; i < cl.count; i++) {
      const k = Math.sqrt((i + 0.3) / cl.count);
      const a = i * GOLDEN;
      const wave = 0.72 + 0.28 * Math.sin(a * cl.petalWaves + k * 2.5);
      const r = k * cl.r * wave;
      const tx = cl.cx + Math.cos(a) * r;
      const ty = cl.cy + Math.sin(a) * r * 0.86;

      // Color graduates richly from deep velvet center to glowing light tips
      const cIdx = Math.min(
        cl.palette.length - 1,
        Math.floor(k * cl.palette.length)
      );

      const word = words[wordIdx % words.length];
      wordIdx += 1;

      petals.push({
        word,
        sx: (rand() - 0.5) * 0.14,
        sy: 0.28 + (rand() - 0.5) * 0.06,
        tx,
        ty,
        arcX: tx * 0.55 + (rand() - 0.5) * 0.26,
        arcY: Math.min(ty, 0) - 0.18 - rand() * 0.2,
        rot: Math.atan2(ty - cl.cy, tx - cl.cx) * 0.38,
        fontSize: (compact ? 6.5 : 9.2) + (1 - k) * (compact ? 2.5 : 4.2),
        color: cl.palette[cIdx],
        glow: cl.glow,
        delay: cl.delayBase + k * 0.55 + rand() * 0.12,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  return petals;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Original Letter Bouquet theme built from scratch:
 * 1) Opens as an ivory handwritten letter showing the sender's custom message.
 * 2) On tap ("Fold into a Bouquet"), the letter smoothly folds into a cream wrap cone.
 * 3) The sender's own words lift upward and bloom into a radiant multi-flower bouquet on #000.
 * 4) Reveals "Happy New Year 2027", recipient name, and Replay.
 */
export function LetterBouquetTheme({
  name = '',
  message = '',
  compact = false,
  className = '',
}: LetterBouquetThemeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const [stage, setStage] = useState<Stage>(() =>
    compact || reducedMotion ? 'done' : 'letter'
  );
  const stageRef = useRef<Stage>(stage);
  stageRef.current = stage;
  const stageTimeRef = useRef<number>(performance.now());
  const timersRef = useRef<number[]>([]);

  const displayName = name.trim() || 'Friend';
  const displayMessage =
    message.trim() ||
    'Happy New Year 2027! May every day ahead bloom with warmth, courage, and quiet joy.';

  const fontSizePx = useMemo(
    () => getHandwrittenFontPx(displayMessage.length, compact),
    [displayMessage.length, compact]
  );

  const petals = useMemo(
    () => buildBouquetWordPetals(displayMessage, compact),
    [displayMessage, compact]
  );

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const startConversion = useCallback(() => {
    if (stageRef.current !== 'letter') return;
    clearTimers();
    stageTimeRef.current = performance.now();
    setStage('folding');

    timersRef.current.push(
      window.setTimeout(() => {
        stageTimeRef.current = performance.now();
        setStage('blooming');
      }, 1200)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        stageTimeRef.current = performance.now();
        setStage('done');
      }, 3300)
    );
  }, []);

  const handleReplay = useCallback(() => {
    clearTimers();
    stageTimeRef.current = performance.now();
    setStage('letter');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparks: DustSpark[] = Array.from({ length: compact ? 14 : 32 }, (_, i) => ({
      x: ((i * 53) % 100) / 100,
      y: ((i * 37) % 100) / 100,
      r: 0.8 + (i % 3) * 0.65,
      speed: 0.015 + (i % 5) * 0.008,
      phase: i * 1.4,
      color: ['#F6E2C4', '#EE7A6A', '#F5A860', '#B99BFF', '#FF8BA4'][i % 5],
    }));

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

    const drawPaperWrapCone = (
      cx: number,
      cy: number,
      unit: number,
      progress: number
    ) => {
      if (progress <= 0.01) return;
      const e = easeOutCubic(Math.min(1, progress));
      ctx.save();
      ctx.globalAlpha = e;

      const coneTopY = cy + unit * 0.1;
      const coneBotY = cy + unit * 0.62;
      const topHalfW = unit * 0.34 * (0.65 + 0.35 * e);

      // Back inner kraft paper sheet rising behind blooms
      const backGrad = ctx.createLinearGradient(cx, coneTopY - unit * 0.16, cx, coneBotY);
      backGrad.addColorStop(0, '#D9C3A3');
      backGrad.addColorStop(1, '#8A7355');
      ctx.fillStyle = backGrad;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW * 0.96, coneTopY + unit * 0.02);
      ctx.lineTo(cx - topHalfW * 0.65, coneTopY - unit * 0.16);
      ctx.lineTo(cx + topHalfW * 0.65, coneTopY - unit * 0.16);
      ctx.lineTo(cx + topHalfW * 0.96, coneTopY + unit * 0.02);
      ctx.closePath();
      ctx.fill();

      // Left folded ivory flap
      const leftGrad = ctx.createLinearGradient(cx - topHalfW, coneTopY, cx, coneBotY);
      leftGrad.addColorStop(0, '#FBF3E4');
      leftGrad.addColorStop(1, '#C9B190');
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, coneTopY);
      ctx.lineTo(cx + unit * 0.04, coneTopY + unit * 0.14);
      ctx.lineTo(cx, coneBotY);
      ctx.closePath();
      ctx.fill();

      // Right folded ivory flap
      const rightGrad = ctx.createLinearGradient(cx + topHalfW, coneTopY, cx, coneBotY);
      rightGrad.addColorStop(0, '#F2E2C7');
      rightGrad.addColorStop(1, '#B39977');
      ctx.fillStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(cx + topHalfW, coneTopY);
      ctx.lineTo(cx - unit * 0.04, coneTopY + unit * 0.14);
      ctx.lineTo(cx, coneBotY);
      ctx.closePath();
      ctx.fill();

      // Soft satin crimson-gold ribbon & bow at waist
      const bowY = coneTopY + (coneBotY - coneTopY) * 0.56;
      const bowHalfW = unit * 0.11;
      ctx.strokeStyle = '#C92A4F';
      ctx.lineWidth = compact ? 3.5 : 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - bowHalfW, bowY);
      ctx.quadraticCurveTo(cx, bowY + unit * 0.025, cx + bowHalfW, bowY);
      ctx.stroke();

      // Bow loops
      ctx.fillStyle = '#E0486A';
      ctx.beginPath();
      ctx.ellipse(cx - unit * 0.055, bowY + unit * 0.005, unit * 0.052, unit * 0.026, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + unit * 0.055, bowY + unit * 0.005, unit * 0.052, unit * 0.026, 0.35, 0, Math.PI * 2);
      ctx.fill();

      // Hanging tails
      ctx.strokeStyle = '#DF426A';
      ctx.lineWidth = compact ? 2.5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - unit * 0.015, bowY + unit * 0.015);
      ctx.quadraticCurveTo(cx - unit * 0.06, bowY + unit * 0.11, cx - unit * 0.085, bowY + unit * 0.19);
      ctx.moveTo(cx + unit * 0.015, bowY + unit * 0.015);
      ctx.quadraticCurveTo(cx + unit * 0.055, bowY + unit * 0.1, cx + unit * 0.09, bowY + unit * 0.18);
      ctx.stroke();

      // Knot center highlight
      ctx.fillStyle = '#FF9AB0';
      ctx.beginPath();
      ctx.arc(cx, bowY + unit * 0.006, compact ? 4.5 : 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (now: number) => {
      if (w > 0 && h > 0) {
        const sec = now / 1000;
        const current = stageRef.current;
        const elapsed = Math.max(0, (now - stageTimeRef.current) / 1000);
        const unit = Math.min(w, h) * (compact ? 0.8 : 0.72);
        const cx = w * 0.5;
        const cy = h * (compact ? 0.58 : 0.56);

        // Plain pure #000 black background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        // Soft glowing halo behind the bouquet blooms
        const haloAlpha =
          current === 'letter' ? 0.08 : current === 'folding' ? 0.12 : 0.22;
        const halo = ctx.createRadialGradient(cx, cy - unit * 0.08, 0, cx, cy - unit * 0.08, unit * 0.65);
        halo.addColorStop(0, `rgba(223,66,106,${haloAlpha})`);
        halo.addColorStop(0.55, `rgba(245,168,96,${haloAlpha * 0.45})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Floating luminous dust sparks on #000
        for (const s of sparks) {
          let py = (s.y - sec * s.speed) % 1;
          if (py < 0) py += 1;
          const px = s.x * w + Math.sin(sec * 1.1 + s.phase) * 14;
          const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(sec * 2.2 + s.phase));
          ctx.globalAlpha = twinkle * (current === 'letter' ? 0.35 : 0.75);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(px, py * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (current === 'blooming' || current === 'done') {
          const coneP = current === 'done' || compact || reducedMotion ? 1 : Math.min(1, elapsed / 0.85);
          drawPaperWrapCone(cx, cy, unit, coneP);

          // Draw every word petal curving smoothly out of the cone into lush blooms!
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (const p of petals) {
            const rawT =
              current === 'done' || compact || reducedMotion
                ? 1
                : Math.max(0, Math.min(1, (elapsed - p.delay) / 1.15));
            if (rawT <= 0) continue;

            const e = easeInOutCubic(rawT);
            const inv = 1 - e;
            const sway = Math.sin(sec * 1.2 + p.phase) * (compact ? 0.008 : 0.012) * e;
            const nx = inv * inv * p.sx + 2 * inv * e * p.arcX + e * e * p.tx + sway;
            const ny = inv * inv * p.sy + 2 * inv * e * p.arcY + e * e * p.ty;

            ctx.save();
            ctx.translate(cx + nx * unit, cy + ny * unit);
            ctx.rotate(p.rot * e);
            ctx.globalAlpha = Math.min(1, 0.25 + e * 0.75);
            ctx.shadowColor = p.glow;
            ctx.shadowBlur = compact ? 6 : 12;
            ctx.fillStyle = p.color;
            ctx.font = `600 ${p.fontSize.toFixed(1)}px "Caveat", "Instrument Serif", Georgia, serif`;
            ctx.fillText(p.word, 0, 0);
            ctx.restore();
          }
          ctx.globalAlpha = 1;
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
  }, [compact, petals, reducedMotion]);

  return (
    <div
      className={`lb-stage ${compact ? 'lb-stage--compact' : ''} ${className}`.trim()}
    >
      <canvas ref={canvasRef} className="lb-stage__canvas" aria-hidden="true" />

      {/* Interactive Handwritten Letter (folds on click!) */}
      {(stage === 'letter' || stage === 'folding') && !compact && (
        <div className="lb-letter-wrap">
          <div
            className={`lb-letter ${stage === 'folding' ? 'is-folding' : ''}`}
            role="button"
            tabIndex={0}
            onClick={startConversion}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                startConversion();
              }
            }}
            aria-label="Handwritten New Year letter. Tap to fold it into a bouquet."
          >
            <div className="lb-letter__seal" aria-hidden="true">
              2027
            </div>
            <p className="lb-letter__to">Dear {displayName},</p>
            <p
              className="lb-letter__body"
              style={{ fontSize: `${fontSizePx}px` }}
            >
              {displayMessage}
            </p>
            <div className="lb-letter__foot">
              <span className="lb-letter__cta">Tap to fold into a bouquet ✦</span>
            </div>
          </div>
        </div>
      )}

      {/* Compact preview overlay OR grand finale overlay after bouquet blooms */}
      {(stage === 'done' || compact) && (
        <div className={`lb-finale ${compact ? 'lb-finale--compact' : ''}`}>
          <span className="lb-finale__eyebrow">HAPPY NEW YEAR 2027</span>
          <h2 className="lb-finale__name">{displayName}</h2>
          {!compact && <p className="lb-finale__msg">{displayMessage}</p>}
          {!compact && (
            <button type="button" className="lb-replay" onClick={handleReplay}>
              ↺ Play Letter Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
