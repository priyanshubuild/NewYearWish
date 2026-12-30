import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { THEME_OPTIONS } from '../../shared/validation';
import { ThemeCanvas } from './themes/ThemeCanvas';

interface ViewPageProps {
  slug: string;
  onNavigate: (to: string) => void;
  myWishesCount: number;
  onOpenMyWishes: () => void;
}

type ViewState =
  | { status: 'loading' }
  | { status: 'locked'; secondsRemaining: number; timezone: string }
  | {
      status: 'unlocked';
      slug: string;
      name: string;
      message: string;
      theme: string;
      timezone: string;
    }
  | { status: 'not_found'; error: string };

const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

function formatSeconds(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  return { days: pad(days), hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds) };
}

export function ViewPage({
  slug,
  onNavigate,
  myWishesCount,
  onOpenMyWishes,
}: ViewPageProps) {
  const [state, setState] = useState<ViewState>({ status: 'loading' });
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [reportMessage, setReportMessage] = useState('');

  const fetchWish = useCallback(async () => {
    try {
      const res = await fetch(`/api/wishes/${encodeURIComponent(slug)}`, {
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => null)) as {
        locked?: boolean;
        secondsRemaining?: number;
        timezone?: string;
        slug?: string;
        name?: string;
        message?: string;
        theme?: string;
        error?: string;
      } | null;

      if (!res.ok || !data) {
        setState({
          status: 'not_found',
          error: data?.error || 'This wish could not be found.',
        });
        return;
      }

      if (data.locked) {
        const secs = Math.max(0, Math.floor(data.secondsRemaining || 0));
        setSecondsLeft(secs);
        setState({
          status: 'locked',
          secondsRemaining: secs,
          timezone: data.timezone || 'Asia/Kolkata',
        });
        return;
      }

      setState({
        status: 'unlocked',
        slug: data.slug || slug,
        name: data.name || '',
        message: data.message || '',
        theme: data.theme || 'fireworks',
        timezone: data.timezone || 'Asia/Kolkata',
      });
    } catch {
      setState({
        status: 'not_found',
        error: 'Could not reach the server. Please check your connection and retry.',
      });
    }
  }, [slug]);

  useEffect(() => {
    setState({ status: 'loading' });
    void fetchWish();
  }, [fetchWish]);

  // Countdown strictly driven by server-returned secondsRemaining.
  useEffect(() => {
    if (state.status !== 'locked') return;
    if (secondsLeft <= 0) {
      const retryId = window.setTimeout(() => void fetchWish(), 1000);
      return () => window.clearTimeout(retryId);
    }

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.status, secondsLeft, fetchWish]);

  // Subtle monochrome confetti burst when unlocked
  useEffect(() => {
    if (state.status !== 'unlocked') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    import('canvas-confetti')
      .then(({ default: confetti }) => {
        if (cancelled) return;
        confetti({
          particleCount: 44,
          spread: 70,
          startVelocity: 26,
          origin: { y: 0.36 },
          colors: ['#FFFFFF', '#E5E5E5', '#A3A3A3', '#525252'],
          disableForReducedMotion: true,
        });
      })
      .catch(() => {
        // Decorative only
      });
    return () => {
      cancelled = true;
    };
  }, [state.status]);

  const handleSubmitReport = async () => {
    setReportStatus('sending');
    setReportMessage('');
    try {
      const res = await fetch(`/api/wishes/${encodeURIComponent(slug)}/report`, {
        method: 'POST',
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setReportStatus('error');
        setReportMessage(data?.error || 'Could not submit report.');
        return;
      }
      setReportStatus('done');
      setReportMessage('Thanks — this wish has been flagged for review.');
    } catch {
      setReportStatus('error');
      setReportMessage('Network error. Please try again.');
    }
  };

  const parts = formatSeconds(secondsLeft);
  const themeLabel =
    state.status === 'unlocked'
      ? THEME_OPTIONS.find((t) => t.id === state.theme)?.label || state.theme
      : '';

  return (
    <div className="page page--black">
      <header className="header header--bare">
        <div className="container header__inner">
          <button
            type="button"
            className="brand"
            onClick={() => onNavigate('/')}
            aria-label="Go to home page"
          >
            <span className="brand__name">
              NY27 <span className="brand__sep">/</span> <span className="brand__domain">ny.priyanshugupta.com</span>
            </span>
          </button>

          <button type="button" className="header__clock header__btn" onClick={onOpenMyWishes}>
            <span>My wishes</span>
            {myWishesCount > 0 && <span className="count-badge">{myWishesCount}</span>}
          </button>
        </div>
      </header>

      <main className="main view-stage container">
        {state.status === 'loading' && (
          <div className="view-card" role="status" aria-live="polite">
            <span className="pulse-dot" aria-hidden="true" />
            <p className="view-muted">Checking the midnight clock…</p>
          </div>
        )}

        {state.status === 'not_found' && (
          <div className="view-card">
            <p className="section-eyebrow">UNAVAILABLE</p>
            <h1 className="view-title">Wish not found.</h1>
            <p className="view-muted">{state.error}</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onNavigate('/create')}
            >
              Make a wish <span className="btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        )}

        {state.status === 'locked' && (
          <m.div
            className="view-card view-card--locked"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="seal-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.4" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
            <p className="section-eyebrow">SEALED UNTIL 00:00 · 1 JAN 2027</p>
            <h1 className="view-title">
              A wish is waiting for <em>midnight.</em>
            </h1>

            <div className="countdown view-countdown" role="timer" aria-live="polite">
              <div className="countdown__grid">
                <div className="countdown__cell">
                  <span className="countdown__value">{parts.days}</span>
                  <span className="countdown__label">DAYS</span>
                </div>
                <div className="countdown__cell">
                  <span className="countdown__value">{parts.hours}</span>
                  <span className="countdown__label">HRS</span>
                </div>
                <div className="countdown__cell">
                  <span className="countdown__value">{parts.minutes}</span>
                  <span className="countdown__label">MIN</span>
                </div>
                <div className="countdown__cell">
                  <span className="countdown__value">{parts.seconds}</span>
                  <span className="countdown__label">SEC</span>
                </div>
              </div>
              <p className="countdown__caption">
                Time zone: {state.timezone.replace(/_/g, ' ')}
              </p>
            </div>

            <div className="view-actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onNavigate('/create')}
              >
                Make a wish <span className="btn__arrow" aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="btn btn--quiet"
                onClick={() => {
                  setReportStatus('idle');
                  setReportMessage('');
                  setReportOpen(true);
                }}
              >
                Report
              </button>
            </div>
          </m.div>
        )}

        {state.status === 'unlocked' &&
          (state.theme === 'rose' || state.theme === 'letter-blooms') && (
            <div className="view-rose-wrap">
              <ThemeCanvas
                theme={state.theme}
                name={state.name}
                message={state.message}
              />
              <div className="view-actions view-actions--floating">
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() =>
                    onNavigate(`/create?to=${encodeURIComponent(state.name)}`)
                  }
                >
                  Wish back <span className="btn__arrow" aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="btn btn--quiet btn--sm"
                  onClick={() => {
                    setReportStatus('idle');
                    setReportMessage('');
                    setReportOpen(true);
                  }}
                >
                  Report
                </button>
              </div>
            </div>
          )}

        {state.status === 'unlocked' &&
          state.theme !== 'rose' &&
          state.theme !== 'letter-blooms' && (
          <>
            <ThemeCanvas theme={state.theme} className="view-theme-bg" />
            <div className="view-theme-scrim" aria-hidden="true" />
            <m.article
              className="view-card view-card--unlocked view-card--over-canvas"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="view-unlocked__top">
                <span className="section-eyebrow">HAPPY NEW YEAR 2027</span>
                <span className="saved-item__theme">{themeLabel}</span>
              </div>

              <h1 className="view-recipient">{state.name}</h1>
              <p className="view-message">{state.message}</p>

              <div className="view-actions view-actions--unlocked">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() =>
                    onNavigate(`/create?to=${encodeURIComponent(state.name)}`)
                  }
                >
                  Wish back <span className="btn__arrow" aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="btn btn--quiet"
                  onClick={() => {
                    setReportStatus('idle');
                    setReportMessage('');
                    setReportOpen(true);
                  }}
                >
                  Report
                </button>
              </div>
            </m.article>
          </>
        )}
      </main>

      <AnimatePresence>
        {reportOpen && (
          <m.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReportOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
          >
            <m.div
              className="modal-panel"
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2 id="report-title" className="modal-title">
                  Report wish
                </h2>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setReportOpen(false)}
                  aria-label="Close report dialog"
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <p>
                  Flag this link if it contains spam, harassment, or abusive content.
                </p>
                {reportMessage && (
                  <p className={reportStatus === 'error' ? 'field__warn' : 'report-ok'}>
                    {reportMessage}
                  </p>
                )}
              </div>
              <div className="modal-footer modal-footer--gap">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setReportOpen(false)}
                >
                  Close
                </button>
                {reportStatus !== 'done' && (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    disabled={reportStatus === 'sending'}
                    onClick={() => void handleSubmitReport()}
                  >
                    {reportStatus === 'sending' ? 'Sending…' : 'Flag wish'}
                  </button>
                )}
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
