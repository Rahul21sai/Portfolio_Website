import { useMediaQuery } from './useMediaQuery';

/**
 * The single source of truth for motion suppression.
 *
 * This hook already existed but had zero consumers, so every GSAP, Framer
 * Motion and WebGL animation ignored the OS setting — a WCAG 2.3.3 failure.
 * It is now consumed by the motion system, the canvas and every section.
 */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
