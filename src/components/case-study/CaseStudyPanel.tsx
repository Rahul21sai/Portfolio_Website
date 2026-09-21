import { useEffect, useRef } from 'react';
import type { CaseStudy } from '../../data/caseStudies';
import { setScrollLocked } from '../layout/scroll';
import { CaseStudyContent } from './CaseStudyContent';

export function CaseStudyPanel({
  study,
  onClose,
}: {
  study: CaseStudy | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (focusable.length === 1) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    if (study && !dialog.open) {
      setScrollLocked(true);
      dialog.showModal();
      dialog.addEventListener('keydown', onKeyDown);
      requestAnimationFrame(() => dialog.querySelector<HTMLElement>('h2')?.focus());
    } else if (!study && dialog.open) {
      dialog.close();
      setScrollLocked(false);
    }

    return () => {
      dialog.removeEventListener('keydown', onKeyDown);
      setScrollLocked(false);
    };
  }, [study]);

  return (
    <dialog
      ref={dialogRef}
      data-case-study-panel
      aria-labelledby={study ? `case-study-${study.slug}` : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => setScrollLocked(false)}
      className="case-study-dialog"
    >
      {study && (
        <div className="case-study-shell">
          <button
            type="button"
            data-close-case-study
            onClick={onClose}
            className="case-study-close"
          >
            Close
          </button>
          <CaseStudyContent study={study} headingId={`case-study-${study.slug}`} />
        </div>
      )}
    </dialog>
  );
}
