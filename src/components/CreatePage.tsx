import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'motion/react';
import {
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  THEME_OPTIONS,
  containsLink,
  countChars,
  validateWishInput,
  type ThemeId,
} from '../../shared/validation';
import {
  SUGGESTIONS,
  formatSuggestion,
  shuffleIndices,
} from '../data/suggestions';
import type { SavedWishEntry } from '../lib/myWishes';
import { ThemeCanvas } from './themes/ThemeCanvas';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'dark' | 'light' | 'auto';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface CreatePageProps {
  initialName: string;
  onNavigate: (to: string) => void;
  onWishSaved: (entry: SavedWishEntry) => void;
  myWishesCount: number;
  onOpenMyWishes: () => void;
}

interface CreatedWishResult {
  slug: string;
  url: string;
  fullUrl: string;
  name: string;
  theme: ThemeId;
}

const VISIBLE_SUGGESTION_COUNT = 6;

export function CreatePage({
  initialName,
  onNavigate,
  onWishSaved,
  myWishesCount,
  onOpenMyWishes,
}: CreatePageProps) {
  const [name, setName] = useState(initialName.slice(0, MAX_NAME_LENGTH));
  const [message, setMessage] = useState('');
  const [theme, setTheme] = useState<ThemeId>('fireworks');

  // Plain flat suggestion deck (no categories)
  const [deck, setDeck] = useState<number[]>(() =>
    Array.from({ length: SUGGESTIONS.length }, (_, i) => i)
  );
  const [deckOffset, setDeckOffset] = useState(0);

  // Server config & Turnstile state
  const [siteKey, setSiteKey] = useState('');
  const [localDevMode, setLocalDevMode] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  // Submission guards (no double submit, keep text on failure)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedWishResult | null>(null);
  const [copied, setCopied] = useState(false);

  // Update prefill if user clicked "Wish back" while already on /create
  useEffect(() => {
    if (initialName) {
      setName(initialName.slice(0, MAX_NAME_LENGTH));
    }
  }, [initialName]);

  // Fetch public Turnstile site key / dev mode flag
  useEffect(() => {
    let active = true;
    fetch('/api/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { turnstileSiteKey?: string; localDevMode?: boolean } | null) => {
        if (!active || !data) return;
        setSiteKey(data.turnstileSiteKey || '');
        setLocalDevMode(Boolean(data.localDevMode));
      })
      .catch(() => {
        // Leave gracefully — submit error will explain if API is unreachable.
      });
    return () => {
      active = false;
    };
  }, []);

  // Load Cloudflare Turnstile script when a real site key is configured
  useEffect(() => {
    if (!siteKey || created) return;

    const mountWidget = () => {
      if (!window.turnstile || !turnstileRef.current) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: siteKey,
        theme: 'dark',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-turnstile="true"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', mountWidget);
      return () => existingScript.removeEventListener('load', mountWidget);
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = 'true';
    script.addEventListener('load', mountWidget);
    document.head.appendChild(script);

    return () => {
      script.removeEventListener('load', mountWidget);
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, created]);

  const nameCount = countChars(name);
  const messageCount = countChars(message);
  const hasLinkWarning = useMemo(
    () => containsLink(name) || containsLink(message),
    [name, message]
  );

  const visibleSuggestions = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < VISIBLE_SUGGESTION_COUNT; i++) {
      out.push(SUGGESTIONS[deck[(deckOffset + i) % deck.length]]);
    }
    return out;
  }, [deck, deckOffset]);

  const handleShuffle = useCallback(() => {
    const nextOffset = deckOffset + VISIBLE_SUGGESTION_COUNT;
    if (nextOffset >= deck.length) {
      setDeck(shuffleIndices(SUGGESTIONS.length));
      setDeckOffset(0);
    } else {
      setDeckOffset(nextOffset);
    }
  }, [deck.length, deckOffset]);

  const handlePickSuggestion = useCallback(
    (template: string) => {
      const filled = formatSuggestion(template, name);
      setMessage(filled.slice(0, MAX_MESSAGE_LENGTH));
      setError(null);
    },
    [name]
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validation = validateWishInput({ name, message, theme });
    if (!validation.ok) {
      setError(validation.error || 'Please check your wish and try again.');
      return;
    }

    if (siteKey && !turnstileToken) {
      setError('Please complete the verification check first.');
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          name: validation.name,
          message: validation.message,
          theme: validation.theme,
          turnstileToken,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
        slug?: string;
        url?: string;
        theme?: ThemeId;
        createdAt?: number;
      } | null;

      if (!res.ok || !data?.slug || !data?.url) {
        setError(data?.error || 'Could not save your wish. Your text is still here — please retry.');
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken('');
        }
        return;
      }

      const fullUrl = `${window.location.origin}${data.url}`;
      const savedEntry: SavedWishEntry = {
        slug: data.slug,
        name: validation.name!,
        theme: data.theme || validation.theme!,
        createdAt: data.createdAt || Date.now(),
      };

      // Only save locally and show link AFTER database confirms the save.
      onWishSaved(savedEntry);
      setCreated({
        slug: data.slug,
        url: data.url,
        fullUrl,
        name: validation.name!,
        theme: savedEntry.theme,
      });
    } catch {
      setError('Network error while saving. Your typed text is safe — please try again.');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.fullUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = created.fullUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleResetForm = () => {
    setCreated(null);
    setName('');
    setMessage('');
    setCopied(false);
    setError(null);
    setTurnstileToken('');
  };

  const selectedThemeMeta = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];
  const whatsappUrl = created
    ? `https://wa.me/?text=${encodeURIComponent(
        `I wrote a New Year 2027 wish for you. It unlocks at midnight on 1 Jan 2027: ${created.fullUrl}`
      )}`
    : '#';

  return (
    <div className="page">
      <div className="atmosphere" aria-hidden="true">
        <div className="atmosphere__glow" />
        <div className="atmosphere__grain" />
      </div>

      <header className="header">
        <div className="container header__inner">
          <button
            type="button"
            className="brand"
            onClick={() => onNavigate('/')}
            aria-label="Back to home"
          >
            <span className="brand__mark" aria-hidden="true">←</span>
            <span className="brand__name">
              NY27 <span className="brand__sep">/</span> <span className="brand__domain">create</span>
            </span>
          </button>

          <button type="button" className="header__clock header__btn" onClick={onOpenMyWishes}>
            <span>My wishes</span>
            {myWishesCount > 0 && <span className="count-badge">{myWishesCount}</span>}
          </button>
        </div>
      </header>

      <main className="main container create-shell">
        {created ? (
          <m.section
            className="share-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
          >
            <span className="section-eyebrow">SAVED · READY TO SHARE</span>
            <h1 className="share-card__title">
              Your wish for <em>{created.name}</em> is sealed.
            </h1>
            <p className="share-card__sub">
              It unlocks at 00:00 on 1 January 2027 in their local time zone. Only the countdown shows until then.
            </p>

            <div className="link-box">
              <span className="link-box__text">{created.fullUrl}</span>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => void handleCopyLink()}
              >
                {copied ? 'Copied ✓' : 'Copy link'}
              </button>
            </div>

            <div className="share-card__actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--quiet"
              >
                Share on WhatsApp ↗
              </a>
              <button
                type="button"
                className="btn btn--quiet"
                onClick={() => onNavigate(created.url)}
              >
                Open wish page
              </button>
              <button type="button" className="btn btn--quiet" onClick={handleResetForm}>
                Make another wish
              </button>
            </div>
          </m.section>
        ) : (
          <div className="create-grid">
            {/* Left column: form + plain suggestions */}
            <section aria-labelledby="create-heading">
              <p className="hero__eyebrow">CREATE A PRIVATE WISH</p>
              <h1 id="create-heading" className="create-title">
                Write for <em>midnight.</em>
              </h1>

              <form className="wish-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
                <div className="field">
                  <div className="field__label-row">
                    <label htmlFor="wish-name" className="field__label">
                      Recipient name
                    </label>
                    <span
                      className={`field__counter ${nameCount > MAX_NAME_LENGTH ? 'is-over' : ''}`}
                    >
                      {nameCount} / {MAX_NAME_LENGTH}
                    </span>
                  </div>
                  <input
                    id="wish-name"
                    type="text"
                    className="field__input"
                    placeholder="Aarav, Priya, आरव…"
                    value={name}
                    onChange={(e) => {
                      const next = Array.from(e.target.value).slice(0, MAX_NAME_LENGTH).join('');
                      setName(next);
                      setError(null);
                    }}
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="field">
                  <div className="field__label-row">
                    <label htmlFor="wish-message" className="field__label">
                      Your message
                    </label>
                    <span
                      className={`field__counter ${
                        messageCount > MAX_MESSAGE_LENGTH ? 'is-over' : ''
                      }`}
                    >
                      {messageCount} / {MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="wish-message"
                    className="field__textarea"
                    rows={5}
                    placeholder="Write in English, Hinglish, or Hindi. Links are blocked."
                    value={message}
                    onChange={(e) => {
                      const next = Array.from(e.target.value).slice(0, MAX_MESSAGE_LENGTH).join('');
                      setMessage(next);
                      setError(null);
                    }}
                    required
                  />
                  {hasLinkWarning && (
                    <p className="field__warn" role="alert">
                      Links and web addresses are blocked — please remove them to save.
                    </p>
                  )}
                </div>

                {/* One plain list of suggestions — no categories */}
                <div className="suggestions">
                  <div className="suggestions__head">
                    <span className="field__label">Suggestions</span>
                    <button
                      type="button"
                      className="chip-btn"
                      onClick={handleShuffle}
                    >
                      ↻ Shuffle
                    </button>
                  </div>
                  <ul className="suggestions__list">
                    {visibleSuggestions.map((template, idx) => {
                      const text = formatSuggestion(template, name);
                      return (
                        <li key={`${deckOffset}-${idx}`}>
                          <button
                            type="button"
                            className="suggestion-row"
                            onClick={() => handlePickSuggestion(template)}
                          >
                            {text}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Theme choice */}
                <div className="field">
                  <span className="field__label">Reveal theme</span>
                  <div className="theme-grid" role="radiogroup" aria-label="Reveal theme">
                    {THEME_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={theme === option.id}
                        className={`theme-pill ${theme === option.id ? 'is-selected' : ''}`}
                        onClick={() => setTheme(option.id)}
                      >
                        <span className="theme-pill__label">{option.label}</span>
                        <span className="theme-pill__note">{option.note}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Turnstile widget */}
                {siteKey ? (
                  <div className="turnstile-slot" ref={turnstileRef} />
                ) : localDevMode ? (
                  <p className="dev-note">
                    Local preview mode: human check runs automatically on localhost.
                  </p>
                ) : null}

                {error && (
                  <div className="form-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn--primary btn--full"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Saving wish…' : 'Create private link'}</span>
                  {!isSubmitting && <span className="btn__arrow" aria-hidden="true">→</span>}
                </button>
              </form>
            </section>

            {/* Right column: live monochrome preview */}
            <aside className="preview-col" aria-label="Live wish preview">
              <div className="preview-sticky">
                <div className="preview-head">
                  <span className="countdown__eyebrow">
                    <span className="pulse-dot" aria-hidden="true" />
                    LIVE PREVIEW
                  </span>
                  <span className="saved-item__theme">{selectedThemeMeta.label}</span>
                </div>

                <div className="preview-card preview-card--themed">
                  <ThemeCanvas
                    theme={theme}
                    compact
                    className="preview-card__canvas"
                  />
                  <div className="preview-card__scrim" aria-hidden="true" />

                  <div className="preview-card__top">
                    <span>HAPPY NEW YEAR</span>
                    <span>2027</span>
                  </div>

                  <div className="preview-card__body">
                    <p className="preview-card__for">
                      FOR {name.trim() || 'YOUR PERSON'}
                    </p>
                    <p className={`preview-card__msg ${!message.trim() ? 'is-placeholder' : ''}`}>
                      {message.trim() || 'Your wish appears here in plain text once the clock strikes midnight.'}
                    </p>
                  </div>

                  <div className="preview-card__foot">
                    <span>00:00 · 01 JAN 2027</span>
                    <span>ny.priyanshugupta.com</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
