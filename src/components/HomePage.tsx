import { useState } from 'react';
import { m } from 'motion/react';
import { useMidnightCountdown } from '../hooks/useMidnightCountdown';
import { InfoModal, type ModalKind } from './InfoModal';

interface HomePageProps {
  onMakeWish: () => void;
  myWishesCount: number;
  onOpenMyWishes: () => void;
}

const STEPS = [
  {
    num: '1',
    title: 'Write',
    desc: 'Add a name, write your message, and pick a glowing animation.',
    gradient: 'linear-gradient(135deg, #FFD166, #FF6B9D)',
  },
  {
    num: '2',
    title: 'Share',
    desc: 'Copy your private link or send it directly on WhatsApp.',
    gradient: 'linear-gradient(135deg, #FF6B9D, #B48CFF)',
  },
  {
    num: '3',
    title: 'Open at midnight',
    desc: 'It stays sealed until 12:00 AM on January 1, then blooms in color.',
    gradient: 'linear-gradient(135deg, #7DD3FC, #C492FF)',
  },
];

export function HomePage({ onMakeWish, myWishesCount, onOpenMyWishes }: HomePageProps) {
  const countdown = useMidnightCountdown();
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  const units = countdown.isNewYearReached
    ? [
        { value: countdown.hours, label: 'Hours', color: '#FFD166' },
        { value: countdown.minutes, label: 'Minutes', color: '#FF6B9D' },
        { value: countdown.seconds, label: 'Seconds', color: '#7DD3FC' },
      ]
    : [
        { value: countdown.days, label: 'Days', color: '#FFD166' },
        { value: countdown.hours, label: 'Hours', color: '#FF6B9D' },
        { value: countdown.minutes, label: 'Minutes', color: '#B48CFF' },
        { value: countdown.seconds, label: 'Seconds', color: '#7DD3FC' },
      ];

  return (
    <div className="site">
      {/* Clean minimal header */}
      <header className="topbar">
        <div className="wrap topbar__inner">
          <a href="#top" className="logo">
            <span className="logo__grad">NY27</span>
          </a>

          <button type="button" className="pill-btn" onClick={onOpenMyWishes}>
            <span>My wishes</span>
            {myWishesCount > 0 && <span className="badge">{myWishesCount}</span>}
          </button>
        </div>
      </header>

      <main id="top">
        {/* Bold, simple hero on pure #000 */}
        <section className="hero-v2 wrap">
          <m.h1
            className="hero-v2__title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            Send a{' '}
            <span className="grad-text">New Year 2027</span>{' '}
            Wish
          </m.h1>

          <m.p
            className="hero-v2__sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            Write a note. Pick a glowing animation. It opens at midnight.
          </m.p>

          {/* Bold colorful display countdown */}
          <m.div
            className={`big-countdown ${units.length === 3 ? 'big-countdown--three' : ''}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="timer"
            aria-live="polite"
            aria-label={countdown.targetLabel}
          >
            {units.map((u) => (
              <div className="big-countdown__item" key={u.label}>
                <span
                  className="big-countdown__num"
                  style={{ color: u.color, textShadow: `0 0 36px ${u.color}44` }}
                >
                  {u.value}
                </span>
                <span className="big-countdown__label">{u.label}</span>
              </div>
            ))}
          </m.div>

          <m.div
            className="hero-v2__actions"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <button type="button" className="cta-primary" onClick={onMakeWish}>
              Make a Wish
            </button>
            <a href="#steps" className="cta-secondary">
              How it Works
            </a>
          </m.div>
        </section>

        {/* Three clean steps — no eyebrow label, no useless clutter */}
        <section id="steps" className="steps-v2 wrap" aria-label="Three steps">
          <div className="steps-v2__grid">
            {STEPS.map((step, i) => (
              <m.div
                key={step.num}
                className="step-v2"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className="step-v2__num"
                  style={{ backgroundImage: step.gradient }}
                >
                  {step.num}
                </span>
                <h2 className="step-v2__title">{step.title}</h2>
                <p className="step-v2__desc">{step.desc}</p>
              </m.div>
            ))}
          </div>
        </section>

        {/* Bold closing section */}
        <section className="finale wrap">
          <m.div
            className="finale__box"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="finale__title">
              Make <span className="grad-text">midnight</span> unforgettable.
            </h2>
            <p className="finale__sub">
              Free, private, and built to shine on every screen.
            </p>
            <button type="button" className="cta-primary cta-primary--lg" onClick={onMakeWish}>
              Make a Wish
            </button>
          </m.div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot__inner">
          <span className="foot__brand">© 2027 ny.priyanshugupta.com</span>
          <div className="foot__links">
            <button type="button" className="foot__link" onClick={() => setModalKind('privacy')}>
              Privacy
            </button>
            <button type="button" className="foot__link" onClick={() => setModalKind('credits')}>
              Credits
            </button>
          </div>
        </div>
      </footer>

      <InfoModal kind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
