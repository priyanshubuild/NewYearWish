import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { useMidnightCountdown } from '../hooks/useMidnightCountdown';
import { TearCalendar } from './TearCalendar';
import { MidnightCountdown } from './MidnightCountdown';
import { StepsSection } from './StepsSection';
import { InfoModal, type ModalKind } from './InfoModal';

interface HomePageProps {
  onMakeWish?: () => void;
  myWishesCount?: number;
  onOpenMyWishes?: () => void;
}

export function HomePage({ onMakeWish, myWishesCount = 0, onOpenMyWishes }: HomePageProps = {}) {
  const countdown = useMidnightCountdown();
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [noticeVisible, setNoticeVisible] = useState(false);

  useEffect(() => {
    if (!noticeVisible) return;
    const id = window.setTimeout(() => setNoticeVisible(false), 4200);
    return () => window.clearTimeout(id);
  }, [noticeVisible]);

  const handleMakeWish = () => {
    if (onMakeWish) {
      onMakeWish();
      return;
    }
    setNoticeVisible(true);
  };

  return (
    <div className="page">
      {/* Subtle monochrome film atmosphere & architectural frame lines */}
      <div className="atmosphere" aria-hidden="true">
        <div className="atmosphere__glow" />
        <div className="atmosphere__grain" />
      </div>

      {/* Minimal sticky header */}
      <header className="header">
        <div className="container header__inner">
          <a href="#top" className="brand" aria-label="ny.priyanshugupta.com New Year 2027 home">
            <span className="brand__mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="0.75" y="0.75" width="16.5" height="16.5" stroke="currentColor" strokeWidth="1.2" />
                <line x1="9" y1="3.5" x2="9" y2="14.5" stroke="currentColor" strokeWidth="1" />
                <line x1="3.5" y1="9" x2="14.5" y2="9" stroke="currentColor" strokeWidth="1" />
                <circle cx="9" cy="9" r="1.8" fill="currentColor" />
              </svg>
            </span>
            <span className="brand__name">
              NY27 <span className="brand__sep">/</span> <span className="brand__domain">ny.priyanshugupta.com</span>
            </span>
          </a>

          <div className="header__right">
            {onOpenMyWishes && (
              <button type="button" className="header__clock header__btn" onClick={onOpenMyWishes}>
                <span>My wishes</span>
                {myWishesCount > 0 && <span className="count-badge">{myWishesCount}</span>}
              </button>
            )}
            <div className="header__clock header__clock--time" aria-label={`Local time ${countdown.localClock}`}>
              <span className="header__date">{countdown.localDateShort}</span>
              <span className="header__dot" aria-hidden="true" />
              <span className="header__time">{countdown.localClock}</span>
            </div>
          </div>
        </div>
      </header>

      <main id="top" className="main">
        {/* Hero */}
        <section className="hero container" aria-labelledby="hero-heading">
          <div className="hero__content">
            <m.p
              className="hero__eyebrow"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              NEW YEAR EDITION · 31 DEC → 01 JAN 2027
            </m.p>

            <m.h1
              id="hero-heading"
              className="hero__title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              Send a wish across <em>midnight.</em>
            </m.h1>

            <m.p
              className="hero__subtitle"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              Write a quiet note in English or Hindi. Share one private link. It stays sealed until 2027 begins in their time zone.
            </m.p>

            <m.div
              className="hero__actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleMakeWish}
              >
                <span>Make a wish</span>
                <span className="btn__arrow" aria-hidden="true">→</span>
              </button>
              <a href="#how-it-works" className="btn btn--quiet">
                How it works
              </a>
            </m.div>

            <MidnightCountdown countdown={countdown} />
          </div>

          <m.div
            className="hero__calendar"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <TearCalendar />
          </m.div>
        </section>

        {/* Subtle editorial divider */}
        <div className="container">
          <div className="rule" aria-hidden="true">
            <span className="rule__mark">+</span>
            <span className="rule__line" />
            <span className="rule__label">00:00:00 · MMXXVII</span>
            <span className="rule__line" />
            <span className="rule__mark">+</span>
          </div>
        </div>

        {/* Three steps */}
        <div className="container">
          <StepsSection />
        </div>

        {/* Minimal closing invitation */}
        <section className="closing container" aria-labelledby="closing-heading">
          <div className="closing__card">
            <span className="section-eyebrow">BEFORE THE CLOCK TURNS</span>
            <h2 id="closing-heading" className="closing__title">
              Leave something worth opening at <em>twelve.</em>
            </h2>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleMakeWish}
            >
              <span>Make a wish</span>
              <span className="btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer__inner">
          <p className="footer__copy">© 2026–2027 ny.priyanshugupta.com · Built in black &amp; white</p>
          <nav className="footer__links" aria-label="Footer navigation">
            <button
              type="button"
              className="footer__link"
              onClick={() => setModalKind('privacy')}
            >
              Privacy
            </button>
            <span className="footer__sep" aria-hidden="true">·</span>
            <button
              type="button"
              className="footer__link"
              onClick={() => setModalKind('credits')}
            >
              Credits
            </button>
          </nav>
        </div>
      </footer>

      {/* Polite status toast when clicking Make a wish (Step 1 scope) */}
      <AnimatePresence>
        {noticeVisible && (
          <m.div
            className="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="toast__dot" aria-hidden="true" />
            <span>The wish creator opens in Step 2. Try tearing the 31 Dec page above.</span>
          </m.div>
        )}
      </AnimatePresence>

      <InfoModal kind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
