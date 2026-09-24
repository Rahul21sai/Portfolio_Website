import type Lenis from '@studio-freight/lenis';

/**
 * Scroll control, kept out of SmoothScroll.tsx so that file only exports a
 * component (react-refresh/only-export-components).
 *
 * A module singleton rather than context: the nav and the mobile overlay need to
 * drive scrolling from event handlers, not render.
 */

let instance: Lenis | null = null;
let lockRequested = false;

function applyScrollLock() {
  if (instance) {
    document.documentElement.style.overflow = '';
    if (lockRequested) instance.stop();
    else instance.start();
    return;
  }

  document.documentElement.style.overflow = lockRequested ? 'hidden' : '';
}

export function registerLenis(next: Lenis | null) {
  instance = next;
  applyScrollLock();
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

export function scrollToSection(
  hash: string,
  { immediate = false, focusHeading = false }: { immediate?: boolean; focusHeading?: boolean } = {}
) {
  if (!hash.startsWith('#')) return false;

  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return false;
  }

  const target = document.getElementById(id);
  if (!target) return false;

  const headerOffset = Math.ceil(
    document.querySelector('header')?.getBoundingClientRect().bottom ?? 80
  );
  if (instance) {
    instance.scrollTo(target, { offset: -headerOffset, immediate });
  } else {
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerOffset);
    window.scrollTo({ top, behavior: immediate ? 'auto' : fallbackBehavior() });
  }

  if (focusHeading) {
    target.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
  }
  return true;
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
  lockRequested = locked;
  applyScrollLock();
}
