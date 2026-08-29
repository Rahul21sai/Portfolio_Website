import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { MonoLabel } from '../ui/MonoLabel';
import { identity, metrics } from '../../data/profile';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useIsBelowDesktop } from '../../hooks/useMediaQuery';
import { revealDisplay, revealUp, staggerGroup, inView } from '../../design/motion';

/**
 * three.js is ~934KB and only ever renders in the hero on desktop, so it is
 * code-split out of the critical path. The page paints on the ~94KB app chunk
 * and the scene streams in after.
 */
const OrchestrationGraph = lazy(() =>
  import('../canvas/OrchestrationGraph').then((m) => ({ default: m.OrchestrationGraph }))
);

/**
 * Reference implementation of the editorial language.
 *
 * The canvas bleeds past the right edge and sits behind the display type so the
 * two read as one composition, replacing the generic text-left / canvas-right
 * split. The top padding clears the 80px fixed header — the old hero started at
 * y=0 underneath it on every phone.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const belowDesktop = useIsBelowDesktop();

  return (
    <section
      id="hero"
      className="relative flex min-h-viewport items-center overflow-hidden pb-20 pt-28 sm:pt-32"
    >
      {/*
       * Canvas: bleeds off the right edge, behind the type.
       *
       * Gated by UNMOUNTING, not by `hidden lg:block`. When a canvas container is
       * display:none R3F measures it at 0x0, and its configure() call is guarded
       * behind a non-zero size — so a frameloop prop change never reaches the
       * store. A CSS-hidden canvas kept rendering at full rate forever (measured
       * 180 draws/s into a display:none element, unstoppable even under
       * prefers-reduced-motion). Unmounting also releases the WebGL context.
       */}
      {!belowDesktop && (
        <div
          className="pointer-events-none absolute inset-y-0 right-[-18%] w-[78%] opacity-90"
          aria-hidden="true"
        >
          <Suspense fallback={null}>
            <OrchestrationGraph />
          </Suspense>
        </div>
      )}

      <div className="shell relative z-10">
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          animate="visible"
          className="max-w-[54rem]"
        >
          <motion.div variants={revealUp(reduce, 12)}>
            <MonoLabel className="text-amber">
              {identity.role} · {identity.company}
            </MonoLabel>
          </motion.div>

          <motion.h1
            variants={revealDisplay(reduce)}
            className="mt-8 text-display-xl font-medium text-bone"
          >
            {identity.statement}
          </motion.h1>

          <motion.p
            variants={revealUp(reduce)}
            className="mt-8 max-w-measure text-body-l text-ash"
          >
            {identity.lead}
          </motion.p>

          <motion.div variants={revealUp(reduce)} className="mt-10 flex flex-wrap gap-4">
            <a
              href="#work"
              className="group inline-flex items-center gap-3 bg-bone px-7 py-4 font-mono text-label uppercase text-ink transition-colors duration-micro ease-quad-out hover:bg-amber"
            >
              Selected work
              <span className="transition-transform duration-micro ease-quad-out group-hover:translate-x-1">
                →
              </span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-3 border border-line-strong px-7 py-4 font-mono text-label uppercase text-bone transition-colors duration-micro ease-quad-out hover:border-amber hover:text-amber"
            >
              Get in touch
            </a>
          </motion.div>
        </motion.div>

        {/* Outcomes, not a years counter. Every figure here is checkable. */}
        <motion.dl
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="mt-20 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-10 lg:mt-28 lg:grid-cols-4"
        >
          {metrics.map((metric) => (
            <motion.div key={metric.label} variants={revealUp(reduce, 14)}>
              <dt className="font-mono text-2xl text-amber sm:text-3xl">{metric.value}</dt>
              <dd className="mt-3 text-sm leading-snug text-bone">{metric.label}</dd>
              <dd className="mt-1 font-mono text-label uppercase text-ash">{metric.detail}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
