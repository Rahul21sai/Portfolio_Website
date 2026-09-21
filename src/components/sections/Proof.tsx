import { motion } from 'framer-motion';
import { metrics } from '../../data/profile';
import { revealUp, staggerGroup, inView } from '../../design/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { CountUp } from '../ui/CountUp';

export function Proof() {
  const reduce = useReducedMotion();

  return (
    <section id="proof" className="border-y border-line py-14">
      <h2 className="sr-only">Proof in numbers</h2>
      <motion.dl
        variants={staggerGroup(reduce)}
        initial="hidden"
        whileInView="visible"
        viewport={inView}
        className="shell readable grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4"
      >
        {metrics.map((metric) => (
          <motion.div key={metric.label} variants={revealUp(reduce, 14)}>
            <dt className="font-mono text-2xl text-amber sm:text-3xl">
              <CountUp value={metric.value} />
            </dt>
            <dd className="mt-3 text-sm leading-snug text-bone">{metric.label}</dd>
            <dd className="mt-1 font-mono text-label uppercase text-ash">{metric.detail}</dd>
          </motion.div>
        ))}
      </motion.dl>
    </section>
  );
}
