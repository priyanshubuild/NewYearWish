import { useEffect, useState } from 'react';

export interface CountdownState {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  localClock: string;
  localDateShort: string;
  timezone: string;
  targetLabel: string;
  isNewYearReached: boolean;
}

const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

function getTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

function computeCountdown(now: Date): CountdownState {
  const newYear2027 = new Date(2027, 0, 1, 0, 0, 0, 0);
  const isNewYearReached = now.getTime() >= newYear2027.getTime();

  const diffMs = isNewYearReached ? 0 : Math.max(0, newYear2027.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const localClock = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const localDateShort = `${pad(now.getDate())} ${months[now.getMonth()]}`;

  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    localClock,
    localDateShort,
    timezone: getTimezone(),
    targetLabel: isNewYearReached
      ? 'New Year 2027 arrived · 00:00:00'
      : '1 Jan 2027 · 00:00 local time',
    isNewYearReached,
  };
}

export function useMidnightCountdown(): CountdownState {
  const [state, setState] = useState<CountdownState>(() => computeCountdown(new Date()));

  useEffect(() => {
    let timeoutId: number | undefined;

    const tick = () => {
      const now = new Date();
      const next = computeCountdown(now);
      setState(next);
      if (next.isNewYearReached) return;
      const msUntilNextSecond = 1000 - now.getMilliseconds();
      timeoutId = window.setTimeout(tick, Math.max(100, msUntilNextSecond));
    };

    tick();
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return state;
}
