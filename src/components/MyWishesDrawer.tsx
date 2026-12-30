import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import type { SavedWishEntry } from '../lib/myWishes';

interface MyWishesDrawerProps {
  open: boolean;
  wishes: SavedWishEntry[];
  onClose: () => void;
  onNavigate: (to: string) => void;
  onRemove: (slug: string) => void;
}

export function MyWishesDrawer({
  open,
  wishes,
  onClose,
  onNavigate,
  onRemove,
}: MyWishesDrawerProps) {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleCopy = async (slug: string) => {
    const url = `${window.location.origin}/w/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="modal-backdrop modal-backdrop--drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="my-wishes-title"
        >
          <m.aside
            className="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer__head">
              <div>
                <h2 id="my-wishes-title" className="drawer__title">
                  My wishes
                </h2>
                <p className="drawer__sub">Saved only in this browser</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Close my wishes"
              >
                ✕
              </button>
            </div>

            <div className="drawer__body">
              {wishes.length === 0 ? (
                <div className="drawer__empty">
                  <p>You haven&apos;t created any wishes on this device yet.</p>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => onNavigate('/create')}
                  >
                    Make a wish <span className="btn__arrow" aria-hidden="true">→</span>
                  </button>
                </div>
              ) : (
                <ul className="saved-list">
                  {wishes.map((wish) => (
                    <li key={wish.slug} className="saved-item">
                      <div className="saved-item__top">
                        <span className="saved-item__name">{wish.name}</span>
                        <span className="saved-item__theme">{wish.theme}</span>
                      </div>
                      <p className="saved-item__url">/w/{wish.slug}</p>
                      <div className="saved-item__actions">
                        <button
                          type="button"
                          className="chip-btn"
                          onClick={() => void handleCopy(wish.slug)}
                        >
                          {copiedSlug === wish.slug ? 'Copied ✓' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          className="chip-btn"
                          onClick={() => onNavigate(`/w/${wish.slug}`)}
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          className="chip-btn chip-btn--dim"
                          onClick={() => onRemove(wish.slug)}
                          aria-label={`Remove ${wish.name}'s wish from this browser list`}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </m.aside>
        </m.div>
      )}
    </AnimatePresence>
  );
}
