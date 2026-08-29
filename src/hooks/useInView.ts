import { useEffect, useRef, useState } from 'react';

/**
 * Tracks whether an element is intersecting the viewport.
 *
 * Used to drive the canvas `frameloop`, so WebGL stops entirely once the hero
 * scrolls away instead of rendering forever behind the rest of the page.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: IntersectionObserverInit = { rootMargin: '128px', threshold: 0 }
) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver !== 'function') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      const rect = entry.boundingClientRect;

      /*
       * The observer's first callback can fire before the element has been laid
       * out, reporting isIntersecting: false against a zero-size rect. Latching
       * that would freeze the consumer permanently — the element never moves
       * afterwards, so no further callback ever arrives. Measured: this froze the
       * hero canvas on roughly 1 load in 3.
       */
      if (rect.width === 0 && rect.height === 0) return;

      setInView(entry.isIntersecting);
    }, options);

    observer.observe(element);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.rootMargin, options.threshold]);

  return { ref, inView };
}
