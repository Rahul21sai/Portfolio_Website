import { motion } from 'framer-motion';
import { capabilities } from '../../data/profile';
import { MonoLabel } from '../ui/MonoLabel';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { revealUp, staggerGroup, inView } from '../../design/motion';

/**
 * A typographic statement plus a dense index. Replaces the tabbed card grid and
 * the frozen 3D orbit whose ~30 labels all rendered stacked at the canvas centre.
 *
 * Counts are derived from the data. The old section hardcoded "6+ Cloud & DevOps
 * Tools" above a list of five.
 */
export function Capabilities() {
  const reduce = useReducedMotion();
  const total = capabilities.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <section id="capabilities" className="border-t border-line bg-raise/40 py-section">
      <div className="shell">
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
        >
          <motion.div variants={revealUp(reduce, 12)} className="readable">
            <MonoLabel as="h2" className="text-amber">04 · Capabilities</MonoLabel>
          </motion.div>

          <motion.p
            variants={revealUp(reduce)}
            className="readable mt-8 max-w-measure-wide text-display-m font-medium text-bone"
          >
            Applied AI on one side, production Java on the other. Most of what I ship
            lives where the two meet.
          </motion.p>

          <motion.div
            variants={revealUp(reduce, 12)}
            className="readable mt-16 grid gap-x-12 gap-y-14 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-4"
          >
            {capabilities.map((group) => (
              <div key={group.title}>
                <h3 className="font-mono text-label uppercase text-amber">{group.title}</h3>
                <ul className="mt-6 space-y-3">
                  {group.items.map((item) => (
                    <li key={item} className="text-bone/85">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </motion.div>

          <motion.p
            variants={revealUp(reduce, 10)}
            className="readable mt-14 font-mono text-label uppercase text-ash"
          >
            {total} technologies across {capabilities.length} disciplines
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
