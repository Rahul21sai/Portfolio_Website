import { motion } from 'framer-motion';
import { caseStudies, type CaseStudySlug } from '../../data/caseStudies';
import { revealFrom, revealUp, staggerGroup, inView } from '../../design/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ProjectVisual } from '../ui/ProjectVisual';
import { SectionHead } from '../ui/MonoLabel';

export function FlagshipWork({
  openCaseStudy,
}: {
  openCaseStudy: (slug: CaseStudySlug, opener: HTMLElement) => void;
}) {
  const reduce = useReducedMotion();

  return (
    <section id="work" className="py-section">
      <div className="shell">
        <motion.div
          variants={revealUp(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
        >
          <SectionHead index="01" title="Selected work" headingTabIndex={-1} />
          <p className="readable mt-8 max-w-measure-wide text-display-m font-medium text-bone">
            Three systems, shown through the decisions that made them work.
          </p>
        </motion.div>

        <div className="mt-20 space-y-20 lg:space-y-32">
          {caseStudies.map((study, index) => {
            const flip = index % 2 === 1;
            return (
              <motion.article
                key={study.slug}
                data-case-study-slug={study.slug}
                variants={staggerGroup(reduce)}
                initial="hidden"
                whileInView="visible"
                viewport={inView}
                className="grid items-center gap-x-12 gap-y-10 border-t border-line pt-12 lg:grid-cols-12"
              >
                <motion.div
                  variants={revealFrom(reduce, flip ? 'right' : 'left')}
                  className={flip ? 'lg:col-span-6 lg:col-start-7' : 'lg:col-span-6'}
                >
                  <ProjectVisual study={study} />
                </motion.div>

                <div
                  className={
                    flip
                      ? 'readable lg:col-span-5 lg:col-start-1 lg:row-start-1'
                      : 'readable lg:col-span-5 lg:col-start-8'
                  }
                >
                  <motion.p
                    variants={revealUp(reduce, 12)}
                    className="font-mono text-label uppercase text-amber"
                  >
                    {study.project.kind} · {study.project.year}
                  </motion.p>
                  <motion.h3
                    variants={revealUp(reduce, 16)}
                    className="mt-5 text-display-m font-medium text-bone"
                  >
                    {study.project.title}
                  </motion.h3>
                  <motion.p
                    variants={revealUp(reduce)}
                    className="mt-5 max-w-measure text-body-l text-ash"
                  >
                    {study.problem}
                  </motion.p>
                  <motion.p
                    variants={revealUp(reduce)}
                    className="mt-5 max-w-measure text-sm leading-relaxed text-ash"
                  >
                    {study.role}
                  </motion.p>
                  <motion.p
                    variants={revealUp(reduce, 12)}
                    className="mt-7 font-mono text-label uppercase text-bone"
                  >
                    {study.outcome}
                  </motion.p>
                  <motion.button
                    type="button"
                    data-open-case-study={study.slug}
                    onClick={(event) => openCaseStudy(study.slug, event.currentTarget)}
                    variants={revealUp(reduce, 10)}
                    className="mt-7 border border-line-strong px-5 py-3 font-mono text-label uppercase text-bone transition-colors duration-micro hover:border-amber hover:text-amber"
                  >
                    Read case study
                  </motion.button>
                  {(study.project.repo || study.project.demo) && (
                    <motion.div
                      variants={revealUp(reduce, 10)}
                      className="mt-5 flex gap-6 font-mono text-label uppercase"
                    >
                      {study.project.repo && (
                        <a
                          href={study.project.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline py-2 text-bone transition-colors duration-micro hover:text-amber"
                        >
                          Source
                        </a>
                      )}
                      {study.project.demo && (
                        <a
                          href={study.project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline py-2 text-bone transition-colors duration-micro hover:text-amber"
                        >
                          Live
                        </a>
                      )}
                    </motion.div>
                  )}
                  <motion.ul
                    variants={revealUp(reduce, 10)}
                    className="mt-7 flex flex-wrap gap-2 font-mono text-label uppercase text-ash"
                  >
                    {study.project.stack.slice(0, 5).map((item) => (
                      <li key={item} className="border border-line px-2.5 py-1.5">
                        {item}
                      </li>
                    ))}
                  </motion.ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
