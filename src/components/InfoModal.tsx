import { useEffect } from 'react';
import { AnimatePresence, m } from 'motion/react';

export type ModalKind = 'privacy' | 'credits' | null;

interface InfoModalProps {
  kind: ModalKind;
  onClose: () => void;
}

export function InfoModal({ kind, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!kind) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [kind, onClose]);

  return (
    <AnimatePresence>
      {kind && (
        <m.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <m.div
            className="modal-panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="modal-title" className="modal-title">
                {kind === 'privacy' ? 'Privacy' : 'Credits'}
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {kind === 'privacy' ? (
              <div className="modal-body">
                <p>
                  This site is built to send private New Year 2027 wishes on{' '}
                  <strong>ny.priyanshugupta.com</strong> without accounts, tracking cookies, or ads.
                </p>
                <ul>
                  <li>
                    Pages include <code>noindex, nofollow</code> so wish links stay out of search engines.
                  </li>
                  <li>
                    Wishes are rendered strictly as plain text (max 30 characters for name, 300 for message; links blocked).
                  </li>
                  <li>
                    Before 00:00 on 1 January 2027 in the viewer&apos;s local time zone, the server will return only seconds remaining.
                  </li>
                  <li>
                    Saved wishes are kept without auto-deletion; reporting and admin removal are included with the wish backend.
                  </li>
                </ul>
              </div>
            ) : (
              <div className="modal-body">
                <p>Built with open-source tools and licensed creative code:</p>
                <ul>
                  <li>
                    <strong>React &amp; React DOM</strong> — MIT License
                  </li>
                  <li>
                    <strong>Vite &amp; TypeScript</strong> — MIT / Apache-2.0
                  </li>
                  <li>
                    <strong>Motion</strong> (UI &amp; tear physics) — MIT License
                  </li>
                  <li>
                    <strong>canvas-confetti</strong> (monochrome tear burst) — ISC License
                  </li>
                  <li>
                    <strong>Typography</strong> — Instrument Serif, Inter, JetBrains Mono &amp; Noto Sans Devanagari (SIL Open Font License)
                  </li>
                </ul>
              </div>
            )}

            <div className="modal-footer">
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Close
              </button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
