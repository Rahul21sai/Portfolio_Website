import { useEffect, type ReactNode } from 'react';
import Lenis from '@studio-freight/lenis';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { registerLenis } from './scroll';

/**
 * Lenis smooth scroll on a plain rAF loop.
 *
 * GSAP is gone: it was pulled in solely to borrow `gsap.ticker`, and every
 * ScrollTrigger animation it once drove is now Framer Motion. That removed a
 * ~70KB dependency. The old cleanup also passed a freshly-allocated arrow
 * function to `gsap.ticker.remove()`, so it never actually removed anything and
 * leaked a callback on every StrictMode remount.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();

  useEffect(() => {
    // Honour the OS setting: native scrolling, no smoothing, no rAF loop at all.
    if (reduce) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    registerLenis(lenis);

    let frame = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      registerLenis(null);
    };
  }, [reduce]);

  return <>{children}</>;
}
