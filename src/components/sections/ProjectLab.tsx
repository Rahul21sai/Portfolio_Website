import { motion } from 'framer-motion';
import { labProjects } from '../../data/caseStudies';
import type { Project } from '../../data/work';
import { revealUp, staggerGroup, inView } from '../../design/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { SectionHead } from '../ui/MonoLabel';

const STATUS_COPY: Record<Project['status'], string> = {
  shipped: 'Shipped',
  'in-progress': 'In progress',
  internal: 'Internal',
  research: 'Research',
};

export function ProjectLab() {
  const reduce = useReducedMotion();

  return (
    <section id="lab" className="border-t border-line py-section">
      <div className="shell">
        <motion.div
          variants={revealUp(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="readable"
        >
          <SectionHead index="02" title="Project lab" />
          <p className="mt-8 max-w-measure-wide text-display-m font-medium text-bone">
            Smaller systems, security tools and experiments that widened the toolkit.
          </p>
        </motion.div>

        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
          className="readable mt-14 divide-y divide-line border-y border-line"
        >
          {labProjects.map((project) => (
            <motion.article
              key={project.slug}
              data-lab-project={project.slug}
              data-project-status={project.status}
              variants={revealUp(reduce, 12)}
              className="grid gap-x-8 gap-y-5 py-8 md:grid-cols-12"
            >
              <div className="md:col-span-3">
                <h3 data-project-title className="text-xl font-medium text-bone">{project.title}</h3>
                <p data-project-meta className="mt-2 font-mono text-label uppercase text-ash">
                  {project.kind} · {STATUS_COPY[project.status]}
                </p>
              </div>
              <div className="md:col-span-6">
                <p data-project-summary className="max-w-measure text-ash">{project.summary}</p>
                {project.outcome && (
                  <p data-project-outcome className="mt-4 font-mono text-label uppercase text-amber">
                    {project.outcome.value} · {project.outcome.label}
                  </p>
                )}
              </div>
              <div className="flex items-start gap-5 font-mono text-label uppercase md:col-span-3 md:justify-end">
                {project.repo && (
                  <a
                    className="link-underline py-2 text-bone transition-colors duration-micro hover:text-amber"
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Source
                  </a>
                )}
                {project.demo && (
                  <a
                    className="link-underline py-2 text-bone transition-colors duration-micro hover:text-amber"
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
