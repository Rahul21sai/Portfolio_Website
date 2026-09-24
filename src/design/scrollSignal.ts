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
let readFrame = 0;
let decayFrame = 0;
let lastY = 0;
const SETTLED_VELOCITY = 0.01;

function scheduleDecay() {
  if (!started || decayFrame) return;
  if (Math.abs(scrollSignal.velocity) <= SETTLED_VELOCITY) {
    scrollSignal.velocity = 0;
    return;
  }

  decayFrame = requestAnimationFrame(() => {
    decayFrame = 0;
    scrollSignal.velocity *= 0.9;
    scheduleDecay();
  });
}

function read() {
  readFrame = 0;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;

  scrollSignal.y = y;
  scrollSignal.progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

  // Smooth the delta so a single large jump doesn't spike the scene.
  const delta = y - lastY;
  scrollSignal.velocity += (delta - scrollSignal.velocity) * 0.25;
  lastY = y;
  scheduleDecay();
}

export function getScrollSignalDiagnostics() {
  return {
    started,
    readScheduled: readFrame !== 0,
    decayScheduled: decayFrame !== 0,
    velocity: scrollSignal.velocity,
  };
}

/** Idempotent — safe to call from multiple mount points and under StrictMode. */
export function startScrollSignal(): () => void {
  if (started) return () => {};
  started = true;
  lastY = window.scrollY;
  scrollSignal.velocity = 0;
  read();

  const onScroll = () => {
    if (!readFrame) readFrame = requestAnimationFrame(read);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (readFrame) cancelAnimationFrame(readFrame);
    if (decayFrame) cancelAnimationFrame(decayFrame);
    readFrame = 0;
    decayFrame = 0;
    scrollSignal.velocity = 0;
    started = false;
  };
}
