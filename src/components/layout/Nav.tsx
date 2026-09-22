import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { identity, contact } from '../../data/profile';
import { scrollToSection, setScrollLocked } from './scroll';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ease, duration } from '../../design/motion';
import { ThemeToggle } from '../ui/ThemeToggle';

/** Every section is reachable. The old nav silently omitted Publications. */
const LINKS = [
  { label: 'Work', hash: '#work' },
  { label: 'About', hash: '#story' },
  { label: 'Capabilities', hash: '#capabilities' },
  { label: 'Recognition', hash: '#recognition' },
  { label: 'Contact', hash: '#contact' },
] as const;

export function Nav() {
  const reduce = useReducedMotion();
  const isMobileViewport = useMediaQuery('(max-width: 767px)');
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('');
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Reading-progress rule under the header. Spring-smoothed so it glides rather
  // than snapping with each scroll event.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  /*
   * Close the menu when the viewport grows past the mobile breakpoint. The panel
   * is md:hidden, so widening while it is open hid the overlay but left `open`
   * true — leaving the page scroll-locked with no visible control to unlock it.
   */
  useEffect(() => {
    if (!isMobileViewport) setOpen(false);
  }, [isMobileViewport]);

  // rAF-throttled. The old handler ran getBoundingClientRect() on five elements
  // for every scroll event, thrashing layout.
  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);

      let current = '';
      for (const link of LINKS) {
        const el = document.querySelector(link.hash);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 120 && rect.bottom >= 120) {
          current = link.hash;
          break;
        }
      }
      // Always assigned, so it clears when no section matches. The old code only
      // ever set it, leaving the last match stuck highlighted.
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Escape to close, focus trap, and scroll lock while the overlay is up.
  useEffect(() => {
    setScrollLocked(open);
    if (!open) return;

    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('a, button')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;

      const focusable = panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      setScrollLocked(false);
    };
  }, [open, close]);

  /*
   * Release the scroll lock synchronously BEFORE scrolling.
   *
   * setOpen(false) only queues a re-render, so the effect cleanup that unlocks
   * runs after this handler returns — and Lenis silently ignores scrollTo() while
   * stopped. The result was that every mobile nav link did nothing at all:
   * measured scrollY 0 -> 0. The later setScrollLocked(false) from the effect is
   * idempotent, so calling it here is safe.
   */
  const go = (hash: string) => {
    setOpen(false);
    setScrollLocked(false);
    scrollToSection(hash);
  };

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-bone focus:px-4 focus:py-2 focus:font-mono focus:text-label focus:uppercase focus:text-ink"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-element ease-quart-io ${
          scrolled ? 'border-b border-line bg-ink/85 backdrop-blur-md' : 'border-b border-transparent'
        }`}
      >
        <div className="shell flex h-20 items-center justify-between">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              go('#hero');
            }}
            className="font-mono text-label uppercase tracking-[0.2em] text-bone transition-colors duration-micro hover:text-amber"
          >
            {identity.initials}
          </a>

          <nav aria-label="Sections" className="hidden items-center gap-5 md:flex lg:gap-8">
            {LINKS.map((link) => (
              <button
                key={link.hash}
                onClick={() => go(link.hash)}
                aria-current={active === link.hash ? 'true' : undefined}
                className={`-my-2 py-2 font-mono text-label uppercase transition-colors duration-micro ${
                  active === link.hash ? 'text-amber' : 'text-ash hover:text-bone'
                }`}
              >
                {link.label}
              </button>
            ))}

            <ThemeToggle />

            {contact.resume && (
              <a
                href={contact.resume}
                download
                className="border border-line-strong px-4 py-2 font-mono text-label uppercase text-bone transition-colors duration-micro hover:border-amber hover:text-amber"
              >
                Résumé
              </a>
            )}
          </nav>

          <button
            ref={toggleRef}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="-mr-3 px-3 py-3 font-mono text-label uppercase text-bone md:hidden"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>

        <motion.div
          aria-hidden="true"
          style={{ scaleX: reduce ? 0 : progress }}
          className="h-px origin-left bg-amber"
        />
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            initial={reduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : duration.element, ease: ease.quartIo }}
            className="fixed inset-0 z-[60] bg-ink md:hidden"
          >
            <div className="shell flex h-full flex-col justify-center gap-2 overflow-y-auto py-24">
              {LINKS.map((link) => (
                <button
                  key={link.hash}
                  onClick={() => go(link.hash)}
                  className="py-3 text-left text-display-m font-medium text-bone transition-colors duration-micro hover:text-amber"
                >
                  {link.label}
                </button>
              ))}

              {contact.resume && (
                <a
                  href={contact.resume}
                  download
                  className="mt-8 inline-flex w-fit items-center gap-3 border border-line-strong px-6 py-3.5 font-mono text-label uppercase text-bone"
                >
                  Résumé ↓
                </a>
              )}

              <ThemeToggle className="mt-8 w-fit" />

              <button
                onClick={close}
                className="mt-10 w-fit font-mono text-label uppercase text-ash hover:text-bone"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
