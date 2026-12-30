import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { getThemeMeta, type RevealStyle, type ThemeId } from '../../../shared/validation';

const MidnightBloomTheme = lazy(() =>
  import('./MidnightBloomTheme').then((mod) => ({ default: mod.MidnightBloomTheme }))
);

interface ThemeStageProps {
  theme: ThemeId | string;
  revealStyle?: RevealStyle['id'];
  name?: string;
  sender?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Unified stage rendering full-quality live animations:
 * - Midnight Bloom (100% original note -> comet -> 3D golden-angle flower-firework)
 * - Wish Bouquet (local animations/wish-bouquet/ via postMessage)
 * - Fireworks in Code (extracted MIT Canvas 2D hanabi shell over bridge)
 * - Dahlia Bouquet (extracted MIT WebGL 440k-dot bouquet)
 */
export function ThemeStage({
  theme,
  revealStyle,
  name = '',
  sender = '',
  message = '',
  compact = false,
  className = '',
}: ThemeStageProps) {
  const meta = getThemeMeta(theme);
  const activeReveal = revealStyle || meta.defaultReveal;
  const [revealed, setRevealed] = useState(compact);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const frameReadyRef = useRef(false);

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

  useEffect(() => {
    if (meta.kind !== 'postmessage-embed') {
      frameReadyRef.current = false;
      return;
    }

    const sendGift = (keep: boolean) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        {
          type: 'codesmash:gift',
          canSave: !compact,
          keep,
          fields: {
            name: name.trim(),
            message: message.trim() || 'Happy New Year 2027!',
            from: sender.trim(),
          },
        },
        window.location.origin
      );
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === 'codesmash:ready') {
        frameReadyRef.current = true;
        sendGift(false);
      }
    };

    window.addEventListener('message', onMessage);

    let debounceId: number | undefined;
    if (frameReadyRef.current) {
      debounceId = window.setTimeout(() => sendGift(true), 420);
    }

    return () => {
      window.removeEventListener('message', onMessage);
      if (debounceId !== undefined) window.clearTimeout(debounceId);
    };
  }, [meta.kind, name, sender, message, compact]);

  // Original Midnight Bloom theme
  if (meta.kind === 'original') {
    return (
      <div className={`stage ${compact ? 'stage--compact' : 'stage--full'} ${className}`.trim()}>
        <Suspense fallback={<div className="stage__fallback" aria-hidden="true" />}>
          <MidnightBloomTheme
            name={name}
            sender={sender}
            message={message}
            compact={compact}
          />
        </Suspense>
        {sender.trim() && (
          <div className={`from-badge ${compact ? 'from-badge--compact' : ''}`}>
            <span className="from-badge__line" style={{ background: meta.accent }} aria-hidden="true" />
            <span className="from-badge__label">From</span>
            <span className="from-badge__name" style={{ backgroundImage: meta.gradient }}>
              {sender.trim()}
            </span>
          </div>
        )}
      </div>
    );
  }

  // Wish Bouquet renders To, Message, and From directly on its paper letter & bouquet!
  if (meta.kind === 'postmessage-embed') {
    return (
      <div className={`stage ${compact ? 'stage--compact' : 'stage--full'} ${className}`.trim()}>
        <iframe
          ref={iframeRef}
          key={meta.embedSrc}
          src={meta.embedSrc}
          title={`${meta.label} animation`}
          className="stage__iframe"
          sandbox="allow-scripts allow-same-origin allow-downloads"
          loading="eager"
        />
      </div>
    );
  }

  const hasText = Boolean(name.trim() || message.trim());

  return (
    <div className={`stage ${compact ? 'stage--compact' : 'stage--full'} ${className}`.trim()}>
      <iframe
        key={meta.embedSrc}
        src={meta.embedSrc}
        title={`${meta.label} animation`}
        className="stage__iframe"
        sandbox="allow-scripts allow-same-origin"
        loading="eager"
      />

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

      {sender.trim() && (
        <div
          className={`from-badge ${compact ? 'from-badge--compact' : ''} ${
            revealed ? 'is-revealed' : ''
          }`}
        >
          <span className="from-badge__line" style={{ background: meta.accent }} aria-hidden="true" />
          <span className="from-badge__label">From</span>
          <span
            className="from-badge__name"
            style={{ backgroundImage: meta.gradient }}
          >
            {sender.trim()}
          </span>
        </div>
      )}
    </div>
  );
}
