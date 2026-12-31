import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  THEME_OPTIONS,
  containsLink,
  countChars,
  getThemeMeta,
  validateWishInput,
  type ThemeId,
} from '../../shared/validation';
import { SUGGESTIONS, shuffleIndices } from '../data/suggestions';
import type { SavedWishEntry } from '../lib/myWishes';
import { ThemeStage } from './themes/ThemeStage';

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

interface CreateWishModalProps {
  open: boolean;
  initialName?: string;
  onClose: () => void;
  onWishSaved: (entry: SavedWishEntry) => void;
  onOpenWish: (url: string) => void;
}

interface CreatedWishResult {
  slug: string;
  url: string;
  fullUrl: string;
  name: string;
  theme: ThemeId;
  openNow: boolean;
}

const VISIBLE_SUGGESTIONS = 6;

export function CreateWishModal({
  open,
  initialName = '',
  onClose,
  onWishSaved,
  onOpenWish,
}: CreateWishModalProps) {
  const [name, setName] = useState(initialName.slice(0, MAX_NAME_LENGTH));
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [theme, setTheme] = useState<ThemeId>('spiderman-in-dots');
  const [openNow, setOpenNow] = useState(false);

  const [deck, setDeck] = useState<number[]>(() =>
    Array.from({ length: SUGGESTIONS.length }, (_, i) => i)
  );
  const [deckOffset, setDeckOffset] = useState(0);

  const [siteKey, setSiteKey] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedWishResult | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedMeta = useMemo(() => getThemeMeta(theme), [theme]);

  useEffect(() => {
    if (open && initialName) {
      setName(initialName.slice(0, MAX_NAME_LENGTH));
    }
  }, [open, initialName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { turnstileSiteKey?: string } | null) => {
        if (!active || !data) return;
        setSiteKey(data.turnstileSiteKey || '');
      })
      .catch(() => {
        // Handled cleanly on submit if server unreachable.
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !siteKey || created) return;
    const mount = () => {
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
      mount();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile="true"]');
    if (existing) {
      existing.addEventListener('load', mount);
      return () => existing.removeEventListener('load', mount);
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = 'true';
    script.addEventListener('load', mount);
    document.head.appendChild(script);
  }, [open, siteKey, created]);

  const handleSelectTheme = (id: ThemeId) => {
    setTheme(id);
  };

  const visibleSuggestions = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < VISIBLE_SUGGESTIONS; i++) {
      out.push(SUGGESTIONS[deck[(deckOffset + i) % deck.length]]);
    }
    return out;
  }, [deck, deckOffset]);

  const handleShuffle = useCallback(() => {
    const next = deckOffset + VISIBLE_SUGGESTIONS;
    if (next >= deck.length) {
      setDeck(shuffleIndices(SUGGESTIONS.length));
      setDeckOffset(0);
    } else {
      setDeckOffset(next);
    }
  }, [deck.length, deckOffset]);

  const hasLinkWarning = useMemo(
    () => containsLink(name) || containsLink(sender) || containsLink(message),
    [name, sender, message]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validation = validateWishInput({ name, sender, message, theme, openNow });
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
          sender: validation.sender,
          message: validation.message,
          theme: validation.theme,
          openNow: validation.openNow,
          turnstileToken,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
        slug?: string;
        url?: string;
        theme?: ThemeId;
        openNow?: boolean;
        createdAt?: number;
      } | null;

      if (!res.ok || !data?.slug || !data?.url) {
        setError(data?.error || 'Could not save right now. Your text is still here — please retry.');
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
      onWishSaved(savedEntry);
      setCreated({
        slug: data.slug,
        url: data.url,
        fullUrl,
        name: validation.name!,
        theme: savedEntry.theme,
        openNow: data.openNow ?? Boolean(validation.openNow),
      });
    } catch {
      setError('Network error while saving. Your text is safe — please try again.');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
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
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleWriteAnother = () => {
    setCreated(null);
    setName('');
    setSender('');
    setMessage('');
    setError(null);
    setCopied(false);
    setTurnstileToken('');
  };

  const waUrl = created
    ? `https://wa.me/?text=${encodeURIComponent(
      created.openNow
        ? `I made a New Year 2027 wish for you: ${created.fullUrl}`
        : `I made a New Year 2027 wish for you. Open it at midnight: ${created.fullUrl}`
    )}`
    : '#';

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="wish-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wish-modal-title"
        >
          <m.div
            className="wish-modal"
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wish-modal__head">
              <h2 id="wish-modal-title" className="wish-modal__title">
                {created ? (
                  <span className="grad-text">Wish Saved</span>
                ) : (
                  <>
                    Write a <span className="grad-text">Wish</span>
                  </>
                )}
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Close wish popup"
              >
                ✕
              </button>
            </div>

            {created ? (
              <div className="wish-modal__share">
                <p className="wish-modal__share-title">
                  {created.openNow ? 'Ready for ' : 'Sealed for '}
                  <strong>{created.name}</strong>
                </p>
                <p className="wish-modal__share-sub">
                  {created.openNow
                    ? 'This link opens immediately whenever they tap it.'
                    : 'Your link unlocks at 12:00 AM on January 1, 2027 in their local time zone.'}
                </p>

                <div className="link-box">
                  <span className="link-box__text">{created.fullUrl}</span>
                  <button
                    type="button"
                    className="cta-primary cta-primary--sm"
                    onClick={() => void handleCopy()}
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>

                <div className="wish-modal__share-actions">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-secondary"
                  >
                    Share on WhatsApp ↗
                  </a>
                  <button
                    type="button"
                    className="cta-secondary"
                    onClick={() => {
                      onClose();
                      onOpenWish(created.url);
                    }}
                  >
                    Open Wish Page
                  </button>
                  <button
                    type="button"
                    className="cta-secondary"
                    onClick={handleWriteAnother}
                  >
                    Write Another
                  </button>
                </div>
              </div>
            ) : (
              <div className="wish-modal__grid">
                {/* Left: Form */}
                <form
                  className="wish-modal__form"
                  onSubmit={(e) => void handleSubmit(e)}
                  noValidate
                >
                  <div className="wfield-row">
                    <div className="wfield">
                      <div className="wfield__top">
                        <label htmlFor="modal-name" className="wfield__label">
                          To (Recipient)
                        </label>
                        <span className="wfield__count">
                          {countChars(name)}/{MAX_NAME_LENGTH}
                        </span>
                      </div>
                      <input
                        id="modal-name"
                        type="text"
                        className="wfield__input"
                        placeholder="Recipient name"
                        value={name}
                        onChange={(e) => {
                          setName(Array.from(e.target.value).slice(0, MAX_NAME_LENGTH).join(''));
                          setError(null);
                        }}
                        autoComplete="off"
                      />
                    </div>

                    <div className="wfield">
                      <div className="wfield__top">
                        <label htmlFor="modal-sender" className="wfield__label">
                          From (Your Name)
                        </label>
                        <span className="wfield__count">
                          {countChars(sender)}/{MAX_NAME_LENGTH}
                        </span>
                      </div>
                      <input
                        id="modal-sender"
                        type="text"
                        className="wfield__input"
                        placeholder="Your name (optional)"
                        value={sender}
                        onChange={(e) => {
                          setSender(Array.from(e.target.value).slice(0, MAX_NAME_LENGTH).join(''));
                          setError(null);
                        }}
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="wfield">
                    <div className="wfield__top">
                      <label htmlFor="modal-msg" className="wfield__label">
                        Message
                      </label>
                      <span className="wfield__count">
                        {countChars(message)}/{MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="modal-msg"
                      className="wfield__textarea"
                      rows={3}
                      placeholder="Write something warm and bright..."
                      value={message}
                      onChange={(e) => {
                        setMessage(Array.from(e.target.value).slice(0, MAX_MESSAGE_LENGTH).join(''));
                        setError(null);
                      }}
                    />
                    {hasLinkWarning && (
                      <p className="field__warn" role="alert">
                        Links are blocked in wishes. Please remove them to continue.
                      </p>
                    )}
                  </div>

                  {/* Compact horizontal Quick Wishes rail */}
                  <div className="wfield">
                    <div className="wfield__top">
                      <span className="wfield__label">Quick Wishes</span>
                      <button type="button" className="chip-btn" onClick={handleShuffle}>
                        ↻ Shuffle
                      </button>
                    </div>
                    <div className="clean-suggestions-wrap">
                      <div className="clean-suggestions" role="list" aria-label="Quick wish ideas">
                        {visibleSuggestions.map((text, idx) => {
                          const active = message.trim() === text.trim();
                          return (
                            <button
                              key={`${deckOffset}-${idx}`}
                              type="button"
                              role="listitem"
                              title={text}
                              className={`clean-suggestion ${active ? 'is-active' : ''}`}
                              onClick={() => {
                                setMessage(Array.from(text).slice(0, MAX_MESSAGE_LENGTH).join(''));
                                setError(null);
                              }}
                            >
                              {text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Choose Theme */}
                  <div className="wfield">
                    <span className="wfield__label">Choose Theme</span>
                    <div className="theme-swatches" role="radiogroup" aria-label="Choose Theme">
                      {THEME_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={theme === opt.id}
                          className={`swatch ${theme === opt.id ? 'is-active' : ''}`}
                          onClick={() => handleSelectTheme(opt.id)}
                        >
                          <span
                            className="swatch__dot"
                            style={{ backgroundImage: opt.gradient }}
                            aria-hidden="true"
                          />
                          <span className="swatch__name">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* When to open */}
                  <div className="wfield">
                    <span className="wfield__label">When should it open?</span>
                    <div className="unlock-toggle" role="radiogroup" aria-label="When should it open?">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={!openNow}
                        className={`unlock-option ${!openNow ? 'is-active' : ''}`}
                        onClick={() => setOpenNow(false)}
                      >
                        <span className="unlock-option__title">Send until midnight</span>
                        <span className="unlock-option__sub">Jan 1 · 12:00 AM</span>
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={openNow}
                        className={`unlock-option ${openNow ? 'is-active' : ''}`}
                        onClick={() => setOpenNow(true)}
                      >
                        <span className="unlock-option__title">Open right now</span>
                        <span className="unlock-option__sub">Instant reveal</span>
                      </button>
                    </div>
                  </div>

                  {siteKey && <div className="turnstile-slot" ref={turnstileRef} />}

                  {error && (
                    <div className="form-error" role="alert">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="cta-primary btn--full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Saving wish…' : 'Create Wish Link'}
                  </button>
                </form>

                {/* Right: Live animation preview */}
                <div className="wish-modal__preview" aria-label="Live animation preview">
                  <div className="preview-bar">
                    <span
                      className="preview-bar__dot"
                      style={{ background: selectedMeta.accent, boxShadow: `0 0 10px ${selectedMeta.accent}` }}
                      aria-hidden="true"
                    />
                    <span className="preview-bar__label">{selectedMeta.label}</span>
                  </div>
                  <div className="preview-stage-wrap">
                    <ThemeStage
                      theme={theme}
                      name={name.trim() || 'Alex'}
                      sender={sender.trim() || 'Priyanshu'}
                      message={
                        message.trim() ||
                        'Wishing you calm mornings, bright nights, and a joyful 2027!'
                      }
                      compact
                    />
                  </div>
                </div>
              </div>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
