import { useEffect, useState } from 'react';

function readMatch(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(query).matches;
}

/**
 * Reads the query synchronously in the state initialiser rather than defaulting
 * to `false` and correcting in an effect. The old version rendered one commit
 * with the wrong answer, which mattered most for reduced-motion: motion played
 * for a frame before being switched off.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => readMatch(query));

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);

    setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
export const useIsBelowDesktop = () => useMediaQuery('(max-width: 1023px)');
export const useHasFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
