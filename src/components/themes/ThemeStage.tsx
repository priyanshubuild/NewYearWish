import { Suspense, lazy, useEffect, useState } from 'react';
import { getThemeMeta, type RevealStyle, type ThemeId } from '../../../shared/validation';

const PythonMosaicTheme = lazy(() =>
  import('./PythonMosaicTheme').then((mod) => ({ default: mod.PythonMosaicTheme }))
);
const LetterBouquetTheme = lazy(() =>
  import('./LetterBouquetTheme').then((mod) => ({ default: mod.LetterBouquetTheme }))
);

interface ThemeStageProps {
  theme: ThemeId | string;
  revealStyle?: RevealStyle['id'];
  name?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Unified stage rendering:
 * - Letter Bouquet (original folding handwritten letter -> word-bouquet on #000)
 * - Actual extracted MIT WebGL/Canvas animations (fireworks.html, dahlia.html)
 * - Python-matched colorful character-mosaic bouquets
 */
export function ThemeStage({
  theme,
  revealStyle,
  name = '',
  message = '',
  compact = false,
  className = '',
}: ThemeStageProps) {
  const meta = getThemeMeta(theme);
  const activeReveal = revealStyle || meta.defaultReveal;
  const [revealed, setRevealed] = useState(compact);

  useEffect(() => {
    if (compact) {
      setRevealed(true);
      return;
    }
    setRevealed(false);
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 150
      : meta.revealDelayMs;
    const id = window.setTimeout(() => setRevealed(true), delay);
    return () => window.clearTimeout(id);
  }, [compact, meta.id, meta.revealDelayMs, activeReveal]);

  if (meta.kind === 'letter-bouquet') {
    return (
      <div className={`stage ${compact ? 'stage--compact' : 'stage--full'} ${className}`.trim()}>
        <Suspense fallback={<div className="stage__fallback" aria-hidden="true" />}>
          <LetterBouquetTheme name={name} message={message} compact={compact} />
        </Suspense>
      </div>
    );
  }

  const hasText = Boolean(name.trim() || message.trim());

  return (
    <div className={`stage ${compact ? 'stage--compact' : 'stage--full'} ${className}`.trim()}>
      {meta.kind === 'embed' && meta.embedSrc ? (
        <iframe
          key={meta.embedSrc}
          src={meta.embedSrc}
          title={`${meta.label} animation`}
          className="stage__iframe"
          sandbox="allow-scripts allow-same-origin"
          loading="eager"
        />
      ) : (
        <Suspense fallback={<div className="stage__fallback" aria-hidden="true" />}>
          <PythonMosaicTheme theme={meta.id} compact={compact} className="stage__canvas" />
        </Suspense>
      )}

      <div
        className={`stage__scrim stage__scrim--${meta.placement}`}
        aria-hidden="true"
      />

      {hasText && (
        <div
          className={`stage__message stage__message--${meta.placement} reveal-${activeReveal} ${
            revealed ? 'is-revealed' : ''
          }`}
        >
          <span className="stage__eyebrow" style={{ color: meta.accent }}>
            HAPPY NEW YEAR 2027
          </span>

          {name.trim() && (
            <h2
              className="stage__name"
              style={{
                fontFamily: meta.fontFamily,
                fontStyle: meta.fontStyle,
                backgroundImage: meta.gradient,
              }}
            >
              {name.trim()}
            </h2>
          )}

          {message.trim() && (
            <p className="stage__body" style={{ color: meta.textColor }}>
              {message.trim()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
