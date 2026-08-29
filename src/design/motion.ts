import type { Variants, Transition } from 'framer-motion';

/**
 * Motion system. The previous implementation had exactly one easing curve for
 * the whole app and 28 elements sharing one fade-up; every animation also
 * ignored `prefers-reduced-motion`. Both are fixed here: three curves with
 * distinct jobs, and every factory takes `reduce` so motion can collapse.
 */

export const ease = {
  /** Entrances — decelerates hard, feels expensive. */
  expoOut: [0.16, 1, 0.3, 1],
  /** State transitions — symmetric, for things that reverse. */
  quartIo: [0.76, 0, 0.24, 1],
  /** Micro-interactions — short and crisp. */
  quadOut: [0.25, 1, 0.5, 1],
} as const;

export const duration = {
  micro: 0.18,
  element: 0.42,
  section: 0.72,
  signature: 1.2,
} as const;

export const stagger = {
  sibling: 0.06,
  group: 0.12,
} as const;

const instant: Transition = { duration: 0 };

/** Section-level reveal. Distance scales with importance, not uniformly. */
export function revealUp(reduce: boolean, distance = 20): Variants {
  return {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: distance },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduce ? instant : { duration: duration.section, ease: ease.expoOut },
    },
  };
}

/** Display type reveal — larger travel, longer duration, for hero-scale text. */
export function revealDisplay(reduce: boolean): Variants {
  return {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: '0.4em' },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduce ? instant : { duration: duration.signature, ease: ease.expoOut },
    },
  };
}

/** Container that staggers its children. Use with `revealUp` on the children. */
export function staggerGroup(reduce: boolean, step: number = stagger.sibling): Variants {
  return {
    hidden: {},
    visible: {
      transition: reduce
        ? instant
        : { staggerChildren: step, delayChildren: stagger.group },
    },
  };
}

/** Horizontal reveal, for editorial offset rows. */
export function revealFrom(reduce: boolean, side: 'left' | 'right', distance = 40): Variants {
  const x = side === 'left' ? -distance : distance;
  return {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, x },
    visible: {
      opacity: 1,
      x: 0,
      transition: reduce ? instant : { duration: duration.section, ease: ease.expoOut },
    },
  };
}

/** Standard in-view config. `once` prevents replay thrash on scroll-up. */
export const inView = { once: true, amount: 0.25 } as const;
