/**
 * A single shared scroll signal, readable from inside `useFrame` without causing
 * React re-renders.
 *
 * The canvas needs scroll position every frame. Putting that in React state would
 * re-render the whole tree on every scroll event — the exact mistake the old
 * build made with `useMousePosition`. This is a plain mutable object updated by
 * one rAF-throttled listener, shared by every consumer.
 */

export interface ScrollSignal {
  /** 0 at the top of the document, 1 at the bottom. */
  progress: number;
  /** Signed px/frame, smoothed. Positive when scrolling down. */
  velocity: number;
  /** Raw scrollY, for consumers that want absolute position. */
  y: number;
}

export const scrollSignal: ScrollSignal = { progress: 0, velocity: 0, y: 0 };

let started = false;
let frame = 0;
let lastY = 0;

function read() {
  frame = 0;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;

  scrollSignal.y = y;
  scrollSignal.progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

  // Smooth the delta so a single large jump doesn't spike the scene.
  const delta = y - lastY;
  scrollSignal.velocity += (delta - scrollSignal.velocity) * 0.25;
  lastY = y;
}

/** Idempotent — safe to call from multiple mount points and under StrictMode. */
export function startScrollSignal(): () => void {
  if (started) return () => {};
  started = true;
  lastY = window.scrollY;
  read();

  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(read);
  };

  // Velocity must decay when scrolling stops, otherwise it latches at its last
  // value and the scene keeps drifting.
  const decay = () => {
    if (!frame) scrollSignal.velocity *= 0.9;
    tick = requestAnimationFrame(decay);
  };
  let tick = requestAnimationFrame(decay);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (frame) cancelAnimationFrame(frame);
    cancelAnimationFrame(tick);
    started = false;
  };
}
