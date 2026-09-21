import { motion } from 'framer-motion';
import { publications, placements, certifications, education } from '../../data/credentials';
import { SectionHead, MonoLabel } from '../ui/MonoLabel';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { revealUp, staggerGroup, inView } from '../../design/motion';

/**
 * Research, competition results, certifications and education as one editorial
 * credentials block.
 *
 * Publication links render only when a real URL exists — the previous build
 * shipped `href="#"` with `target="_blank"`, so "Read Paper" opened a blank
 * duplicate tab.
 */
export function Recognition() {
  const reduce = useReducedMotion();

  return (
    <section id="recognition" className="py-section">
      <div className="shell">
        <motion.div
          variants={revealUp(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
        >
          <SectionHead index="05" title="Recognition" />
        </motion.div>

        {/* Published work */}
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="mt-16"
        >
          <motion.div variants={revealUp(reduce, 12)}>
            <MonoLabel>Published</MonoLabel>
          </motion.div>

          <div className="mt-8 space-y-10">
            {publications.map((item) => (
              <motion.article
                key={item.title}
                variants={revealUp(reduce)}
                className="readable grid gap-x-12 gap-y-4 border-t border-line pt-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-3">
                  <p className="font-mono text-label uppercase text-ash">
                    {item.kind === 'paper' ? 'Conference paper' : 'Book chapter'} · {item.year}
                  </p>
                  {item.accolade && (
                    <p className="mt-3 font-mono text-label uppercase text-amber">
                      {item.accolade}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-9">
                  <h3 className="max-w-measure-wide text-xl font-medium leading-snug text-bone">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline transition-colors duration-micro hover:text-amber"
                      >
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </h3>
                  {item.venue && (
                    <p className="mt-3 font-mono text-label uppercase text-ash">{item.venue}</p>
                  )}
                  <p className="mt-4 max-w-measure text-ash">{item.detail}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>

        {/* Competition results */}
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="mt-24"
        >
          <motion.div variants={revealUp(reduce, 12)}>
            <MonoLabel>Placements</MonoLabel>
          </motion.div>

          <ul className="mt-8">
            {placements.map((placement) => (
              <motion.li
                key={`${placement.event}-${placement.result}`}
                variants={revealUp(reduce, 14)}
                className="readable grid items-baseline gap-x-8 gap-y-2 border-t border-line py-6 lg:grid-cols-12"
              >
                <span className="font-mono text-xl text-amber lg:col-span-2">
                  {placement.result}
                </span>
                <div className="lg:col-span-6">
                  <p className="text-bone">{placement.event}</p>
                  <p className="mt-1 text-sm text-ash">{placement.detail}</p>
                </div>
                <span className="font-mono text-label uppercase text-ash lg:col-span-4 lg:text-right">
                  {placement.project ? `${placement.project} · ${placement.year}` : placement.year}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Certifications + education */}
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="mt-24 grid gap-x-12 gap-y-14 lg:grid-cols-12"
        >
          <motion.div variants={revealUp(reduce, 12)} className="readable lg:col-span-7">
            <MonoLabel>Certifications</MonoLabel>
            <ul className="mt-8 space-y-4">
              {certifications.map((cert) => (
                <li
                  key={cert.name}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line pt-4"
                >
                  <span className="text-bone/90">
                    {cert.name}
                    <span className="text-ash"> · {cert.issuer}</span>
                  </span>
                  <span className="font-mono text-label uppercase text-ash">
                    {cert.status === 'pursuing' ? 'In progress' : (cert.score ?? 'Certified')}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={revealUp(reduce, 12)} className="readable lg:col-span-5">
            <MonoLabel>Education</MonoLabel>
            <div className="mt-8 border-t border-line pt-4">
              <p className="text-bone">{education.degree}</p>
              <p className="mt-2 text-ash">{education.specialisation}</p>
              <p className="mt-4 font-mono text-label uppercase text-ash">
                {education.institution} · {education.year}
              </p>
              <p className="mt-3 font-mono text-xl text-amber">{education.grade}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
