import { m } from 'motion/react';

interface StepItem {
  number: string;
  title: string;
  description: string;
  visual: React.ReactNode;
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Write',
    description:
      'Add a name and up to 300 characters in English or Hindi. No sign-up, no clutter — just your words on a black canvas.',
    visual: (
      <div className="step-visual step-visual--write" aria-hidden="true">
        <div className="mini-paper">
          <div className="mini-paper__head">
            <span>TO: AARAV</span>
            <span>EN · हिं</span>
          </div>
          <div className="mini-paper__lines">
            <span className="mini-line mini-line--full" />
            <span className="mini-line mini-line--mid">
              <span className="mini-caret" />
            </span>
          </div>
          <div className="mini-paper__foot">42 / 300</div>
        </div>
      </div>
    ),
  },
  {
    number: '02',
    title: 'Share',
    description:
      'Get one private link for your wish and send it over WhatsApp or text. It stays unlisted and unindexed from search.',
    visual: (
      <div className="step-visual step-visual--share" aria-hidden="true">
        <div className="mini-link-pill">
          <span className="mini-link-pill__lock">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="mini-link-pill__url">ny.priyanshugupta.com/w/aarav-8k2m</span>
          <span className="mini-link-pill__badge">COPIED</span>
        </div>
      </div>
    ),
  },
  {
    number: '03',
    title: 'Watch it open',
    description:
      'The wish remains sealed until 00:00 on 1 January 2027 in their own time zone — then reveals itself in monochrome motion.',
    visual: (
      <div className="step-visual step-visual--open" aria-hidden="true">
        <svg className="mini-burst" viewBox="0 0 120 64" fill="none">
          <line x1="60" y1="6" x2="60" y2="58" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="34" y1="32" x2="86" y2="32" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="42" y1="14" x2="78" y2="50" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <line x1="78" y1="14" x2="42" y2="50" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <circle cx="60" cy="32" r="21" stroke="rgba(255,255,255,0.12)" strokeDasharray="2 4" />
          <circle cx="60" cy="32" r="5" fill="#FFFFFF" />
          <text
            x="60"
            y="32"
            dy="29"
            textAnchor="middle"
            fill="rgba(255,255,255,0.65)"
            fontSize="7"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.8"
          >
            00:00 · 2027
          </text>
        </svg>
      </div>
    ),
  },
];

export function StepsSection() {
  return (
    <section id="how-it-works" className="steps" aria-labelledby="steps-heading">
      <div className="section-head">
        <span className="section-eyebrow">HOW IT WORKS</span>
        <h2 id="steps-heading" className="section-title">
          Three quiet steps<span className="section-title__dot">.</span>
        </h2>
      </div>

      <div className="steps__grid">
        {STEPS.map((step, index) => (
          <m.article
            key={step.number}
            className="step-card"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.55,
              delay: index * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="step-card__meta">
              <span className="step-card__num">{step.number}</span>
              <span className="step-card__rule" aria-hidden="true" />
            </div>

            {step.visual}

            <h3 className="step-card__title">{step.title}</h3>
            <p className="step-card__desc">{step.description}</p>
          </m.article>
        ))}
      </div>
    </section>
  );
}
