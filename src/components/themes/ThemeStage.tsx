import { useEffect, useRef, useState } from 'react';
import { getThemeMeta, type RevealStyle, type ThemeId } from '../../../shared/validation';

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
 * - Wish Bouquet (local animations/wish-bouquet/ via postMessage)
 * - Fireworks in Code (extracted MIT Canvas 2D hanabi shell over bridge)
 * - Dahlia Bouquet (extracted MIT WebGL 440k-dot bouquet)
 * - Doom in Dots (extracted MIT + CC BY 4.0 WebGL dot sculpture)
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
  const isPythonArt = meta.embedSrc.includes('/animations/python-art/');
  const frameSrc =
    compact && isPythonArt ? `${meta.embedSrc}&preview=1` : meta.embedSrc;

  // On shared full view, preload the single chosen Python artwork at highest priority first.
  useEffect(() => {
    if (compact || !isPythonArt) return;
    const match = meta.embedSrc.match(/[?&]art=([a-z0-9-]+)/);
    if (!match) return;
    const href = `/animations/python-art/${match[1]}.webp`;
    if (document.querySelector(`link[rel="preload"][href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = href;
    link.setAttribute('fetchpriority', 'high');
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [compact, isPythonArt, meta.embedSrc]);

  return (
    <div className={`stage ${compact ? 'stage--compact' : 'stage--full'} ${className}`.trim()}>
      <iframe
        key={frameSrc}
        src={frameSrc}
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
