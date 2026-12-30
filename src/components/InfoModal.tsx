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
                  Built for private New Year 2027 wishes on <strong>ny.priyanshugupta.com</strong> without accounts, tracking cookies, or ads.
                </p>
                <ul>
                  <li>Pages include <code>noindex, nofollow</code> so wish links stay unlisted.</li>
                  <li>Wishes are rendered strictly as plain text (links blocked, max 30 / 300 chars).</li>
                  <li>Before midnight on January 1, 2027 in the viewer&apos;s local time zone, the server returns only seconds remaining.</li>
                  <li>Saved wishes are kept without auto-deletion, with reporting and admin removal support.</li>
                </ul>
              </div>
            ) : (
              <div className="modal-body">
                <p>Open-source tools &amp; licensed animations used on this site:</p>
                <ul>
                  <li>
                    <strong>Dahlia Bouquet &amp; Fireworks in Code</strong> — MIT License, Copyright (c) 2026 Rohit (CodeSmash). Notices preserved in <code>/animations/dahlia/LICENSE.txt</code> &amp; <code>/animations/fireworks/LICENSE.txt</code>.
                  </li>
                  <li>
                    <strong>DOOM, in dots</strong> — Code MIT License, Copyright (c) 2026 RohitN22595; 3D model &ldquo;Victor von Doom&rdquo; by Little Cammie (CC BY 4.0). Notice preserved in <code>/animations/doom-in-dots/LICENSE.txt</code>.
                  </li>
                  <li>
                    <strong>React, Vite &amp; TypeScript</strong> — MIT / Apache-2.0
                  </li>
                  <li>
                    <strong>Motion</strong> — MIT License
                  </li>
                  <li>
                    <strong>Google Fonts</strong> — Space Grotesk, Playfair Display, Cormorant Garamond, Instrument Serif, Inter &amp; JetBrains Mono (SIL OFL)
                  </li>
                </ul>
              </div>
            )}

            <div className="modal-footer">
              <button type="button" className="cta-secondary" onClick={onClose}>
                Close
              </button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
