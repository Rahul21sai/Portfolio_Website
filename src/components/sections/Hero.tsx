import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MonoLabel } from '../ui/MonoLabel';
import { RevealText } from '../ui/RevealText';
import { identity } from '../../data/profile';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { revealUp, staggerGroup } from '../../design/motion';

/**
 * The WebGL scene is no longer mounted here — it is a persistent fixed layer in
 * App.tsx so the whole page shares one camera move. This section owns the type.
 *
 * The top padding clears the 80px fixed header; the old hero started at y=0
 * underneath it on every phone.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll-linked departure: the hero lifts and dissolves as you leave it, so the
  // transition into Work is a move rather than a cut.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-18%']);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0.15]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-viewport items-center overflow-hidden pb-20 pt-28 sm:pt-32"
    >
      <motion.div style={{ y, opacity }} className="shell relative z-10">
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          animate="visible"
          className="max-w-[70rem]"
        >
          <motion.div variants={revealUp(reduce, 12)}>
            <MonoLabel className="text-amber">
              {identity.name} · {identity.role} at {identity.company}
            </MonoLabel>
          </motion.div>

          <RevealText
            as="h1"
            text={identity.statement}
            delay={0.15}
            className="mt-8 text-display-xl font-medium text-bone"
          />

          <motion.p
            variants={revealUp(reduce)}
            className="readable mt-8 max-w-measure text-body-l text-ash"
          >
            {identity.lead}
          </motion.p>

          <motion.p
            data-availability
            variants={revealUp(reduce, 10)}
            className="readable mt-5 font-mono text-label uppercase text-bone"
          >
            {identity.availability}
          </motion.p>

          <motion.div variants={revealUp(reduce)} className="mt-10 flex flex-wrap gap-4">
            <a
              href="#work"
              className="group inline-flex items-center gap-3 bg-bone px-7 py-4 font-mono text-label uppercase text-ink transition-colors duration-micro ease-quad-out hover:bg-amber"
            >
              View selected work
              <span className="transition-transform duration-micro ease-quad-out group-hover:translate-x-1">
                →
              </span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-3 border border-line-strong px-7 py-4 font-mono text-label uppercase text-bone transition-colors duration-micro ease-quad-out hover:border-amber hover:text-amber"
            >
              Contact Rahul
            </a>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
