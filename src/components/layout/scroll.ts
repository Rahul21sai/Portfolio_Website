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

/**
 * The no-Lenis path is reached precisely when the user has asked for reduced
 * motion, so it must not animate. Defaulting to `behavior: 'smooth'` made the
 * reduced-motion path the *only* one with an animated scroll — exactly backwards.
 */
function fallbackBehavior(): ScrollBehavior {
  const reduce =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'auto' : 'smooth';
}

export function scrollToSection(hash: string) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (instance) instance.scrollTo(target as HTMLElement, { offset: -80 });
  else target.scrollIntoView({ behavior: fallbackBehavior(), block: 'start' });
}

export function scrollToTop() {
  if (instance) instance.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: fallbackBehavior() });
}

/** Restores the exact reading position after dismissing a modal layer. */
export function restoreScrollPosition(top: number) {
  setScrollLocked(false);
  if (instance) instance.scrollTo(top, { immediate: true });
  else window.scrollTo({ top, behavior: 'auto' });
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
