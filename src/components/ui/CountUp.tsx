import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Counts a metric up when it scrolls into view.
 *
 * Takes the display string as authored ("60%", "#62", "90.2%", "8.98") and
 * animates only the numeric run inside it, preserving prefix, suffix and decimal
 * places. The data layer stays authoritative — this never invents or reformats a
 * value, and the authored string is what assistive tech reads.
 *
 * The animation is cancelled ONLY on unmount. An earlier version returned the
 * cleanup from the same effect that started it, so the moment the observer
 * reported a new value React cancelled the running rAF, and the "already started"
 * guard then blocked a restart — leaving every below-the-fold metric frozen near
 * zero. `npm run verify` now asserts each counter lands on its authored value.
 */
export function CountUp({ value, className = '' }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>({
    // Trigger slightly before the row is on screen so no visitor sees a bare 0.
    rootMargin: '0px 0px 25% 0px',
    threshold: 0,
  });

  const match = useMemo(() => value.match(/[\d.,]+/), [value]);
  const [display, setDisplay] = useState(() =>
    reduce || !match ? value : value.replace(/[\d.,]+/, '0')
  );

  const startedRef = useRef(false);
  const frameRef = useRef(0);

  /*
   * Cancel on unmount, and clear the guard so a remount can start again.
   *
   * Without the reset this deadlocks under React 18 StrictMode, which mounts,
   * unmounts and remounts every component in development: the first mount set the
   * guard and scheduled the frame, the unmount cancelled the frame, and the
   * remount then bailed out on the still-set guard. Every metric sat at 0 for the
   * whole session.
   */
  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      startedRef.current = false;
    },
    []
  );

  useEffect(() => {
    if (reduce || !match) {
      setDisplay(value);
      return;
    }
    if (!inView || startedRef.current) return;

    const raw = match[0];
    const target = Number(raw.replace(/,/g, ''));
    if (!Number.isFinite(target)) {
      setDisplay(value);
      return;
    }

    startedRef.current = true;

    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
    const grouped = raw.includes(',');
    const DURATION = 1100;
    const start = performance.now();

    const tick = (nowTs: number) => {
      const t = Math.min(1, (nowTs - start) / DURATION);
      // expoOut, matching the entrance curve used everywhere else.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = target * eased;
      const text = grouped
        ? current.toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : current.toFixed(decimals);

      if (t < 1) {
        setDisplay(value.replace(/[\d.,]+/, text));
        frameRef.current = requestAnimationFrame(tick);
      } else {
        // Land exactly on the authored string rather than a re-formatted number.
        setDisplay(value);
      }
    };

    frameRef.current = requestAnimationFrame(tick);
  }, [inView, reduce, value, match]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
