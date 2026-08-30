import { motion } from 'framer-motion';
import { now, history, identity } from '../../data/profile';
import { MonoLabel } from '../ui/MonoLabel';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { revealUp, staggerGroup, inView } from '../../design/motion';

/**
 * About and Experience merged. Opens with a prose lead rather than a centered
 * header, and uses a dated list instead of the glass-card timeline whose
 * two-column mode never rendered and left a pulsing dot on every card.
 */
export function Now() {
  const reduce = useReducedMotion();

  return (
    <section id="now" className="py-section">
      <div className="shell">
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="grid gap-x-12 gap-y-12 lg:grid-cols-12"
        >
          {/* Left rail: the standing facts. */}
          <motion.div variants={revealUp(reduce, 14)} className="readable lg:col-span-4">
            <MonoLabel as="h2" className="text-amber">02 · Now</MonoLabel>
            <dl className="mt-8 space-y-6">
              <div>
                <dt className="font-mono text-label uppercase text-ash">Role</dt>
                <dd className="mt-2 text-bone">{now.role}</dd>
              </div>
              <div>
                <dt className="font-mono text-label uppercase text-ash">Team</dt>
                <dd className="mt-2 text-bone">
                  {now.team} · {now.platform}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-label uppercase text-ash">Since</dt>
                <dd className="mt-2 text-bone">{now.since}</dd>
              </div>
              <div>
                <dt className="font-mono text-label uppercase text-ash">Based in</dt>
                <dd className="mt-2 text-bone">{identity.location}</dd>
              </div>
            </dl>
          </motion.div>

          {/* Right: prose lead, then the three threads of the work. */}
          <div className="readable lg:col-span-8">
            <motion.p
              variants={revealUp(reduce)}
              className="max-w-measure-wide text-display-m font-medium text-bone"
            >
              {now.summary}
            </motion.p>

            <div className="mt-16 space-y-12">
              {now.threads.map((thread, i) => (
                <motion.div
                  key={thread.title}
                  variants={revealUp(reduce)}
                  className="grid gap-x-8 gap-y-3 border-t border-line pt-8 sm:grid-cols-12"
                >
                  <div className="flex items-baseline gap-4 sm:col-span-4">
                    <span className="font-mono text-label uppercase text-amber">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-bone">{thread.title}</h3>
                  </div>
                  <p className="max-w-measure text-ash sm:col-span-8">{thread.body}</p>
                </motion.div>
              ))}
            </div>

            {/* Prior roles, deliberately compact. */}
            <motion.div variants={revealUp(reduce)} className="mt-20">
              <MonoLabel>Previously</MonoLabel>
              <ul className="mt-8 space-y-8">
                {history.map((role) => (
                  <li
                    key={`${role.company}-${role.period}`}
                    className="grid gap-x-8 gap-y-2 border-t border-line pt-6 sm:grid-cols-12"
                  >
                    <span className="font-mono text-label uppercase text-ash sm:col-span-3">
                      {role.period}
                    </span>
                    <div className="sm:col-span-9">
                      <p className="text-bone">
                        {role.role} · <span className="text-ash">{role.company}</span>
                      </p>
                      <p className="mt-2 max-w-measure text-sm text-ash">{role.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
