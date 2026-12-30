import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface LetterBloomsThemeProps {
  name?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

type Stage = 'letter' | 'folding' | 'drifting' | 'bouquet';

interface WordParticle {
  text: string;
  /** Starting position on the letter (normalized -1..1). */
  sx: number;
  sy: number;
  /** Drift scatter position in space (normalized -1..1). */
  mx: number;
  my: number;
  /** Final bouquet position (normalized -1..1). */
  tx: number;
  ty: number;
  /** Final rotation in radians along the petal/stem. */
  rot: number;
  /** Font size factor. */
  scale: number;
  /** Monochrome/ivory shade. */
  shade: string;
  /** Slight stagger. */
  delay: number;
  /** Gentle breathing phase. */
  phase: number;
}

function splitIntoWords(text: string): string[] {
  const clean = text.trim();
  if (!clean) return ['Happy', 'New', 'Year', '2027'];

  // Preserve Hindi Devanagari syllables/words cleanly without slicing matras.
  const raw = clean.split(/\s+/).filter(Boolean);
  if (raw.length >= 10) return raw.slice(0, 64);

  // If the message is very short, gently repeat words to fill a lush bouquet silhouette.
  const out: string[] = [];
  let idx = 0;
  while (out.length < 30) {
    out.push(raw[idx % raw.length]);
    idx += 1;
  }
  return out;
}

function buildBouquetWords(message: string): WordParticle[] {
  const words = splitIntoWords(message);
  const GOLDEN = 2.399963229728653;

  let seed = 20270404;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Three flower clusters arranged as a balanced bouquet on #000.
  const clusters = [
    { cx: 0, cy: -0.24, r: 0.34, share: 0.5 },
    { cx: -0.34, cy: -0.02, r: 0.22, share: 0.25 },
    { cx: 0.34, cy: -0.04, r: 0.22, share: 0.25 },
  ];

  // Expand to a rich target count (~54 floating word placements) while keeping mobile crisp.
  const targetCount = Math.min(60, Math.max(42, words.length));
  const result: WordParticle[] = [];

  for (let i = 0; i < targetCount; i++) {
    const word = words[i % words.length];
    const progress = i / targetCount;

    let cluster = clusters[0];
    let localIdx = i;
    let localTotal = Math.round(targetCount * clusters[0].share);

    if (progress >= clusters[0].share && progress < clusters[0].share + clusters[1].share) {
      cluster = clusters[1];
      localIdx = i - Math.round(targetCount * clusters[0].share);
      localTotal = Math.round(targetCount * clusters[1].share);
    } else if (progress >= clusters[0].share + clusters[1].share) {
      cluster = clusters[2];
      localIdx = i - Math.round(targetCount * (clusters[0].share + clusters[1].share));
      localTotal = Math.max(1, targetCount - Math.round(targetCount * (clusters[0].share + clusters[1].share)));
    }

    const k = Math.sqrt((localIdx + 0.5) / localTotal);
    const angle = localIdx * GOLDEN;
    const petalWave = 0.78 + 0.22 * Math.sin(angle * 5);
    const rr = k * cluster.r * petalWave;

    const tx = cluster.cx + Math.cos(angle) * rr;
    const ty = cluster.cy + Math.sin(angle) * rr * 0.85;

    // Starting letter grid placement (cleanly distributed across center card)
    const row = Math.floor(i / 6);
    const col = i % 6;
    const sx = -0.32 + col * 0.128 + (rand() - 0.5) * 0.03;
    const sy = -0.18 + row * 0.065;

    // Mid-drift starburst
    const scatterAngle = rand() * Math.PI * 2;
    const scatterDist = 0.35 + rand() * 0.55;
    const mx = Math.cos(scatterAngle) * scatterDist;
    const my = Math.sin(scatterAngle) * scatterDist * 0.78;

    const lum = Math.round(62 + (1 - k) * 38);
    const alpha = (0.58 + (1 - k) * 0.4).toFixed(2);

    result.push({
      text: word,
      sx,
      sy,
      mx,
      my,
      tx,
      ty,
      rot: Math.atan2(ty - cluster.cy, tx - cluster.cx) * 0.32,
      scale: 0.78 + (1 - k) * 0.38,
      shade: `hsla(40, 12%, ${Math.min(100, lum)}%, ${alpha})`,
      delay: rand() * 0.22,
      phase: rand() * Math.PI * 2,
    });
  }

  return result;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * 100% original Letter Blooms Canvas 2D theme on #000.
 * Zero third-party code: handwritten letter folds on tap, its words drift apart,
 * and re-form as a luminous typographic bouquet. Supports 300 chars & Hindi.
 */
export function LetterBloomsTheme({
  name = '',
  message = '',
  compact = false,
  className = '',
}: LetterBloomsThemeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const [stage, setStage] = useState<Stage>(() =>
    compact || reducedMotion ? 'bouquet' : 'letter'
  );
  const stageStartRef = useRef<number>(performance.now());
  const stageRef = useRef<Stage>(stage);
  stageRef.current = stage;

  const displayName = name.trim() || 'Friend';
  const displayMessage =
    message.trim() ||
    'May 2027 bring calm mornings, brave leaps, warm laughter, and people who stay.';

  const wordParticles = useMemo(
    () => buildBouquetWords(displayMessage),
    [displayMessage]
  );

  const triggerFold = useCallback(() => {
    if (stageRef.current !== 'letter') return;
    stageStartRef.current = performance.now();
    setStage('folding');

    window.setTimeout(() => {
      stageStartRef.current = performance.now();
      setStage('drifting');
    }, 950);

    window.setTimeout(() => {
      stageStartRef.current = performance.now();
      setStage('bouquet');
    }, 2250);
  }, []);

  const handleReplay = useCallback(() => {
    stageStartRef.current = performance.now();
    setStage('letter');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

    const drawStemsAndBow = (cx: number, cy: number, scale: number, alpha: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = compact ? 1 : 1.3;

      const stems: [number, number, number, number][] = [
        [0, -0.05, -0.02, 0.34],
        [-0.3, 0.08, -0.14, 0.38],
        [0.3, 0.06, 0.14, 0.36],
      ];

      for (const [sx, sy, qx, qy] of stems) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * scale, cy + sy * scale);
        ctx.quadraticCurveTo(cx + qx * scale, cy + qy * scale, cx, cy + 0.72 * scale);
        ctx.stroke();
      }

      // Delicate bouquet leaves
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.ellipse(cx - 0.18 * scale, cy + 0.36 * scale, 0.11 * scale, 0.032 * scale, -0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 0.18 * scale, cy + 0.35 * scale, 0.11 * scale, 0.032 * scale, 0.58, 0, Math.PI * 2);
      ctx.stroke();

      // Minimal monochrome ribbon tie at waist
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = compact ? 1.1 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 0.075 * scale, cy + 0.48 * scale);
      ctx.quadraticCurveTo(cx, cy + 0.51 * scale, cx + 0.075 * scale, cy + 0.48 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx - 0.06 * scale, cy + 0.505 * scale, 0.05 * scale, 0.024 * scale, 0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 0.06 * scale, cy + 0.505 * scale, 0.05 * scale, 0.024 * scale, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawLetterSheet = (cx: number, cy: number, foldAmount: number, sec: number) => {
      const cardW = Math.min(w - 40, 390);
      const cardH = Math.min(h - 90, 310);

      // Perspective fold scale
      const scaleY = Math.max(0.08, 1 - foldAmount * 0.88);
      const scaleX = 1 - foldAmount * 0.14;
      const alpha = Math.max(0, 1 - Math.max(0, foldAmount - 0.55) / 0.45);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(scaleX, scaleY);

      // Crisp archival white stationery card
      const grad = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
      grad.addColorStop(0, '#fafaf6');
      grad.addColorStop(1, '#ecece6');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
      ctx.fill();

      // Subtle ruled stationery lines
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 1;
      for (let ly = -cardH / 2 + 54; ly < cardH / 2 - 24; ly += 24) {
        ctx.beginPath();
        ctx.moveTo(-cardW / 2 + 22, ly);
        ctx.lineTo(cardW / 2 - 22, ly);
        ctx.stroke();
      }

      // Header
      ctx.fillStyle = '#525252';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('LETTER · 2027', -cardW / 2 + 24, -cardH / 2 + 28);

      ctx.fillStyle = '#0a0a0a';
      ctx.font = 'italic 22px "Instrument Serif", Georgia, serif';
      ctx.fillText(`Dear ${displayName},`, -cardW / 2 + 24, -cardH / 2 + 60);

      // Plain-text Hindi-safe wrapped message (handles full 300 chars cleanly)
      const bodyFontSize = displayMessage.length > 200 ? 12.5 : displayMessage.length > 120 ? 13.5 : 15;
      ctx.font = `400 ${bodyFontSize}px "Inter", "Noto Sans Devanagari", sans-serif`;
      ctx.fillStyle = '#171717';
      const lines = wrapCanvasText(ctx, displayMessage, cardW - 48);
      const maxLines = Math.floor((cardH - 122) / (bodyFontSize * 1.48));
      const shownLines = lines.slice(0, Math.max(1, maxLines));

      let y = -cardH / 2 + 88;
      for (const line of shownLines) {
        ctx.fillText(line, -cardW / 2 + 24, y);
        y += bodyFontSize * 1.48;
      }

      // Subtle fold prompt at bottom
      const cueAlpha = 0.55 + 0.35 * Math.sin(sec * 2.4);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(-cardW / 2 + 24, cardH / 2 - 40);
      ctx.lineTo(cardW / 2 - 24, cardH / 2 - 40);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = `rgba(10,10,10,${cueAlpha.toFixed(2)})`;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TAP TO FOLD & BLOOM ✦', 0, cardH / 2 - 18);

      // Center crease shadow while folding
      if (foldAmount > 0.02) {
        ctx.fillStyle = `rgba(0,0,0,${(foldAmount * 0.25).toFixed(2)})`;
        ctx.fillRect(-cardW / 2, -6, cardW, 12);
      }

      ctx.restore();
    };

    const render = (now: number) => {
      if (w > 0 && h > 0) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        const sec = now / 1000;
        const cx = w * 0.5;
        const cy = compact ? h * 0.48 : h * 0.44;
        const scale = Math.min(w, h) * (compact ? 0.56 : 0.48);
        const currentStage = stageRef.current;
        const elapsed = Math.max(0, (now - stageStartRef.current) / 1000);

        // Soft monochrome vignette glow
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.55);
        glow.addColorStop(0, 'rgba(255,255,255,0.06)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        if (currentStage === 'letter' && !compact) {
          drawLetterSheet(cx, cy + Math.sin(sec * 1.4) * 3, 0, sec);
        } else if (currentStage === 'folding') {
          const t = Math.min(1, elapsed / 0.92);
          drawLetterSheet(cx, cy, easeInOutCubic(t), sec);
        } else {
          // Drifting words -> re-form as a typographic bouquet!
          const driftT =
            currentStage === 'drifting'
              ? Math.min(1, elapsed / 1.25)
              : 1;
          const reformT =
            currentStage === 'bouquet'
              ? compact || reducedMotion
                ? 1
                : Math.min(1, elapsed / 1.15)
              : 0;

          drawStemsAndBow(cx, cy, scale, easeOutCubic(reformT));

          const baseFont = compact ? 7.5 : w < 440 ? 9.5 : 11.5;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          for (const p of wordParticles) {
            let x = 0;
            let y = 0;
            let rot = 0;

            if (currentStage === 'drifting') {
              const e = easeOutCubic(Math.max(0, Math.min(1, (driftT - p.delay * 0.4) / 0.85)));
              x = p.sx + (p.mx - p.sx) * e;
              y = p.sy + (p.my - p.sy) * e;
              rot = e * Math.sin(p.phase) * 0.45;
            } else {
              const e = easeInOutCubic(Math.max(0, Math.min(1, (reformT - p.delay * 0.35) / 0.88)));
              const sway = Math.sin(sec * 0.9 + p.phase) * 0.008 * e;
              x = p.mx + (p.tx - p.mx) * e + sway;
              y = p.my + (p.ty - p.my) * e;
              rot = p.rot * e + Math.sin(p.phase) * 0.3 * (1 - e);
            }

            ctx.save();
            ctx.translate(cx + x * scale, cy + y * scale);
            ctx.rotate(rot);
            ctx.font = `400 ${(baseFont * p.scale).toFixed(1)}px "Inter", "Noto Sans Devanagari", sans-serif`;
            ctx.fillStyle = p.shade;
            ctx.fillText(p.text, 0, 0);
            ctx.restore();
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
  }, [compact, displayMessage, displayName, reducedMotion, wordParticles]);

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
    <div
      className={`rose-stage ${className}`.trim()}
      onClick={stage === 'letter' ? triggerFold : undefined}
      onKeyDown={(e) => {
        if (stage === 'letter' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          triggerFold();
        }
      }}
      role={stage === 'letter' ? 'button' : undefined}
      tabIndex={stage === 'letter' ? 0 : undefined}
      aria-label={
        stage === 'letter'
          ? 'Handwritten letter. Tap to fold and transform into a bouquet.'
          : undefined
      }
      style={{ cursor: stage === 'letter' ? 'pointer' : 'default' }}
    >
      <canvas ref={canvasRef} className="rose-stage__canvas" aria-hidden="true" />

      {stage === 'bouquet' && (
        <div className="rose-overlay is-visible">
          <p className="section-eyebrow">HAPPY NEW YEAR 2027</p>
          <h2 className="rose-overlay__name">{displayName}</h2>
          <p className="rose-overlay__msg">{displayMessage}</p>
          <button type="button" className="chip-btn" onClick={handleReplay}>
            ↺ Replay
          </button>
        </div>
      )}
    </div>
  );
}
