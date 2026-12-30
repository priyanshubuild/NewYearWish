import { useRef, useState, useCallback } from 'react';
import { m, AnimatePresence, useMotionValue, useTransform, type PanInfo } from 'motion/react';

export function TearCalendar() {
  const [torn, setTorn] = useState(false);
  const [dragHint, setDragHint] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragY = useMotionValue(0);
  const dragRotate = useTransform(dragY, [0, 140], [0, -8]);
  const dragScale = useTransform(dragY, [0, 140], [1, 0.985]);
  const peelShadow = useTransform(
    dragY,
    [0, 120],
    ['0 24px 60px rgba(0,0,0,0.65)', '0 44px 80px rgba(0,0,0,0.85)']
  );

  const fireMonochromeConfetti = useCallback(async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const { default: confetti } = await import('canvas-confetti');
      const rect = containerRef.current?.getBoundingClientRect();
      const originX = rect ? (rect.left + rect.width / 2) / window.innerWidth : 0.5;
      const originY = rect ? (rect.top + rect.height * 0.25) / window.innerHeight : 0.35;

      confetti({
        particleCount: 52,
        spread: 74,
        startVelocity: 28,
        gravity: 0.9,
        ticks: 180,
        origin: { x: originX, y: originY },
        colors: ['#FFFFFF', '#E5E5E5', '#BDBDBD', '#737373', '#262626'],
        shapes: ['square', 'circle'],
        scalar: 0.85,
        disableForReducedMotion: true,
      });

      window.setTimeout(() => {
        confetti({
          particleCount: 28,
          spread: 110,
          startVelocity: 20,
          gravity: 0.8,
          ticks: 150,
          origin: { x: originX, y: originY + 0.05 },
          colors: ['#FFFFFF', '#D4D4D4', '#8A8A8A'],
          scalar: 0.65,
          disableForReducedMotion: true,
        });
      }, 140);
    } catch {
      // Decorative burst only — fail silently if chunk cannot load.
    }
  }, []);

  const triggerTear = useCallback(() => {
    if (torn) return;
    setTorn(true);
    setDragHint(false);
    void fireMonochromeConfetti();
  }, [torn, fireMonochromeConfetti]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 58 || info.velocity.y > 320) {
      triggerTear();
    }
  };

  const handleReset = () => {
    dragY.set(0);
    setTorn(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      triggerTear();
    }
  };

  return (
    <div className="calendar-stage" ref={containerRef}>
      <div className="calendar-frame" aria-live="polite">
        {/* Matte black top binding bar with silver rivets */}
        <div className="calendar-binder" aria-hidden="true">
          <span className="calendar-rivet" />
          <span className="calendar-binder__label">DESK EDITION · NO. 2027</span>
          <span className="calendar-rivet" />
        </div>

        <div className="calendar-body">
          {/* Underneath revealed 2027 sheet */}
          <div className={`calendar-sheet calendar-sheet--reveal ${torn ? 'is-revealed' : ''}`}>
            <svg
              className="calendar-reveal__rays"
              viewBox="0 0 320 400"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="160" cy="200" r="118" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 6" />
              <circle cx="160" cy="200" r="152" stroke="rgba(255,255,255,0.05)" />
              {Array.from({ length: 24 }).map((_, i) => {
                const angle = (i * 15 * Math.PI) / 180;
                const inner = i % 3 === 0 ? 104 : 112;
                const outer = i % 3 === 0 ? 128 : 122;
                return (
                  <line
                    key={i}
                    x1={160 + Math.cos(angle) * inner}
                    y1={200 + Math.sin(angle) * inner}
                    x2={160 + Math.cos(angle) * outer}
                    y2={200 + Math.sin(angle) * outer}
                    stroke={i % 3 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.16)'}
                    strokeWidth={i % 3 === 0 ? 1.2 : 0.8}
                  />
                );
              })}
            </svg>

            <div className="calendar-sheet__toprow">
              <span className="calendar-mono">JANUARY</span>
              <span className="calendar-mono">01 · FRI</span>
            </div>

            <div className="calendar-reveal__center">
              <span className="calendar-reveal__kicker">WELCOME</span>
              <span className="calendar-reveal__year">2027</span>
              <span className="calendar-reveal__sub">A fresh sheet awaits.</span>
            </div>

            <div className="calendar-sheet__bottomrow calendar-sheet__bottomrow--dark">
              <span className="calendar-mono">DAY 001 / 365</span>
              <span className="calendar-mono">00:00</span>
            </div>
          </div>

          {/* Perforated tear stub left behind after ripping */}
          {torn && <div className="calendar-stub" aria-hidden="true" />}

          {/* Foreground white 31 December tearable sheet */}
          <AnimatePresence>
            {!torn && (
              <m.div
                key="sheet-31"
                className="calendar-sheet calendar-sheet--front"
                role="button"
                tabIndex={0}
                aria-label="31 December 2026 calendar page. Tap or drag down to tear and reveal 2027."
                onClick={triggerTear}
                onKeyDown={handleKeyDown}
                onPointerDown={() => setDragHint(true)}
                onPointerUp={() => setDragHint(false)}
                drag="y"
                dragConstraints={{ top: 0, bottom: 160 }}
                dragElastic={{ top: 0.04, bottom: 0.35 }}
                dragSnapToOrigin
                onDragEnd={handleDragEnd}
                style={{
                  y: dragY,
                  rotate: dragRotate,
                  scale: dragScale,
                  boxShadow: peelShadow,
                }}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  y: 420,
                  x: 34,
                  rotate: -18,
                  opacity: 0,
                  scale: 0.94,
                  transition: {
                    duration: 0.72,
                    ease: [0.32, 0, 0.24, 1],
                  },
                }}
                whileHover={{ y: 5 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Serrated top perforation line */}
                <div className="calendar-perforation" aria-hidden="true" />

                <div className="calendar-sheet__toprow calendar-sheet__toprow--light">
                  <span className="calendar-mono-dark">DECEMBER</span>
                  <span className="calendar-mono-dark">2026</span>
                </div>

                <div className="calendar-front__center">
                  <span className="calendar-front__daynum">31</span>
                  <div className="calendar-front__meta">
                    <span className="calendar-front__weekday">THURSDAY</span>
                    <span className="calendar-front__divider" aria-hidden="true" />
                    <span className="calendar-front__tag">FINAL PAGE</span>
                  </div>
                </div>

                <div className="calendar-sheet__bottomrow calendar-sheet__bottomrow--light">
                  <span className="calendar-mono-dark">DAY 365 / 365</span>
                  <span className="calendar-tear-cue">
                    {dragHint ? 'KEEP PULLING ↓' : 'TEAR HERE ↓'}
                  </span>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls below calendar */}
      <div className="calendar-footer">
        {!torn ? (
          <button
            type="button"
            className="calendar-action"
            onClick={triggerTear}
          >
            Tap or drag to tear off 2026
          </button>
        ) : (
          <m.button
            type="button"
            className="calendar-action calendar-action--reset"
            onClick={handleReset}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.25 }}
          >
            ↺ Restore 31 December
          </m.button>
        )}
      </div>
    </div>
  );
}
