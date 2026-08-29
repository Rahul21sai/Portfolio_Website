import type Lenis from '@studio-freight/lenis';

/**
 * Scroll control, kept out of SmoothScroll.tsx so that file only exports a
 * component (react-refresh/only-export-components).
 *
 * A module singleton rather than context: the nav and the mobile overlay need to
 * drive scrolling from event handlers, not render.
 */

let instance: Lenis | null = null;

export function registerLenis(next: Lenis | null) {
  instance = next;
}

export function scrollToSection(hash: string) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (instance) instance.scrollTo(target as HTMLElement, { offset: -80 });
  else target.scrollIntoView({ behavior: 'smooth' });
}

export function scrollToTop() {
  if (instance) instance.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** Locks the page while the mobile menu overlay is open. */
export function setScrollLocked(locked: boolean) {
  if (!instance) {
    // Reduced-motion path: no Lenis, so fall back to a native lock.
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    return;
  }
  if (locked) instance.stop();
  else instance.start();
}
