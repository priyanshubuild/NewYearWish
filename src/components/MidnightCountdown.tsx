import { m } from 'motion/react';
import type { CountdownState } from '../hooks/useMidnightCountdown';

interface MidnightCountdownProps {
  countdown: CountdownState;
}

export function MidnightCountdown({ countdown }: MidnightCountdownProps) {
  const units = countdown.isNewYearReached
    ? [
        { value: countdown.hours, label: 'HRS' },
        { value: countdown.minutes, label: 'MIN' },
        { value: countdown.seconds, label: 'SEC' },
      ]
    : [
        { value: countdown.days, label: 'DAYS' },
        { value: countdown.hours, label: 'HRS' },
        { value: countdown.minutes, label: 'MIN' },
        { value: countdown.seconds, label: 'SEC' },
      ];

  return (
    <m.div
      className="countdown"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="countdown__header">
        <span className="countdown__eyebrow">
          <span className="pulse-dot" aria-hidden="true" />
          {countdown.isNewYearReached ? 'HAPPY NEW YEAR 2027' : 'COUNTDOWN TO MIDNIGHT'}
        </span>
        <span className="countdown__tz" title={countdown.timezone}>
          {countdown.timezone.replace(/_/g, ' ')}
        </span>
      </div>

      <div
        className={`countdown__grid ${units.length === 3 ? 'countdown__grid--three' : ''}`}
        role="timer"
        aria-label={`${countdown.targetLabel}: ${units.map((u) => `${u.value} ${u.label}`).join(', ')}`}
      >
        {units.map((unit) => (
          <div className="countdown__cell" key={unit.label}>
            <span className="countdown__value">{unit.value}</span>
            <span className="countdown__label">{unit.label}</span>
          </div>
        ))}
      </div>

      <p className="countdown__caption">{countdown.targetLabel}</p>
    </m.div>
  );
}
