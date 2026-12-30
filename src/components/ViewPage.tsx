import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { getThemeMeta } from '../../shared/validation';
import { ThemeStage } from './themes/ThemeStage';

interface ViewPageProps {
  slug: string;
  onHome: () => void;
  onWishBack: (name: string) => void;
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
      sender: string;
      message: string;
      theme: string;
      timezone: string;
    }
  | { status: 'not_found'; error: string };

const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

function formatSeconds(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return {
    days: pad(Math.floor(s / 86400)),
    hours: pad(Math.floor((s % 86400) / 3600)),
    minutes: pad(Math.floor((s % 3600) / 60)),
    seconds: pad(s % 60),
  };
}

export function ViewPage({
  slug,
  onHome,
  onWishBack,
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
        sender?: string;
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
        sender: data.sender || '',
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

  useEffect(() => {
    if (state.status !== 'locked') return;
    if (secondsLeft <= 0) {
      const id = window.setTimeout(() => void fetchWish(), 1000);
      return () => window.clearTimeout(id);
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.status, secondsLeft, fetchWish]);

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
  const meta = state.status === 'unlocked' ? getThemeMeta(state.theme) : null;

  return (
    <div className="site site--view">
      <header className="topbar topbar--overlay">
        <div className="wrap topbar__inner">
          <button type="button" className="logo" onClick={onHome}>
            <span className="logo__grad">NY27</span>
          </button>

          <div className="topbar__right">
            {state.status === 'unlocked' && (
              <button
                type="button"
                className="pill-btn pill-btn--accent"
                onClick={() => onWishBack(state.sender || state.name)}
              >
                Wish back
              </button>
            )}
            <button type="button" className="pill-btn" onClick={onOpenMyWishes}>
              <span>My wishes</span>
              {myWishesCount > 0 && <span className="badge">{myWishesCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {state.status === 'unlocked' && meta ? (
        <main className="view-fullscreen">
          <ThemeStage
            theme={state.theme}
            name={state.name}
            sender={state.sender}
            message={state.message}
          />
          <button
            type="button"
            className="report-float"
            onClick={() => {
              setReportStatus('idle');
              setReportMessage('');
              setReportOpen(true);
            }}
          >
            Report
          </button>
        </main>
      ) : (
        <main className="view-center wrap">
          {state.status === 'loading' && (
            <p className="hero-v2__sub">Checking the midnight clock…</p>
          )}

          {state.status === 'not_found' && (
            <div className="view-box">
              <h1 className="hero-v2__title">Wish not found</h1>
              <p className="hero-v2__sub">{state.error}</p>
              <button type="button" className="cta-primary" onClick={onHome}>
                Back Home
              </button>
            </div>
          )}

          {state.status === 'locked' && (
            <m.div
              className="view-box"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="hero-v2__title">
                Sealed until <span className="grad-text">midnight.</span>
              </h1>
              <p className="hero-v2__sub">
                Opens on January 1, 2027 ({state.timezone.replace(/_/g, ' ')})
              </p>

              <div className="big-countdown" role="timer" aria-live="polite">
                <div className="big-countdown__item">
                  <span className="big-countdown__num" style={{ color: '#FFD166' }}>
                    {parts.days}
                  </span>
                  <span className="big-countdown__label">Days</span>
                </div>
                <div className="big-countdown__item">
                  <span className="big-countdown__num" style={{ color: '#FF6B9D' }}>
                    {parts.hours}
                  </span>
                  <span className="big-countdown__label">Hours</span>
                </div>
                <div className="big-countdown__item">
                  <span className="big-countdown__num" style={{ color: '#B48CFF' }}>
                    {parts.minutes}
                  </span>
                  <span className="big-countdown__label">Minutes</span>
                </div>
                <div className="big-countdown__item">
                  <span className="big-countdown__num" style={{ color: '#7DD3FC' }}>
                    {parts.seconds}
                  </span>
                  <span className="big-countdown__label">Seconds</span>
                </div>
              </div>

              <div className="hero-v2__actions">
                <button type="button" className="cta-primary" onClick={onHome}>
                  Make a Wish
                </button>
                <button
                  type="button"
                  className="cta-secondary"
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
        </main>
      )}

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
                <p>Flag this link if it contains spam, harassment, or abusive content.</p>
                {reportMessage && (
                  <p className={reportStatus === 'error' ? 'field__warn' : 'report-ok'}>
                    {reportMessage}
                  </p>
                )}
              </div>
              <div className="modal-footer modal-footer--gap">
                <button
                  type="button"
                  className="cta-secondary"
                  onClick={() => setReportOpen(false)}
                >
                  Close
                </button>
                {reportStatus !== 'done' && (
                  <button
                    type="button"
                    className="cta-primary cta-primary--sm"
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
