import { motion } from 'framer-motion';
import { projects, type Project } from '../../data/work';
import { ProjectFigure } from '../ui/ProjectFigure';
import { SectionHead } from '../ui/MonoLabel';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { revealUp, revealFrom, staggerGroup, inView } from '../../design/motion';

const STATUS_COPY: Record<Project['status'], string> = {
  shipped: 'Shipped',
  'in-progress': 'In progress',
  internal: 'Internal',
  research: 'Research',
};

/**
 * Image-led, alternating offset rows — one project per row rather than a grid of
 * identical cards. Replaces the horizontal-scroll "carousel" that produced
 * 8268px of scroll and had non-functional indicator dots.
 */
function ProjectRow({ project, i }: { project: Project; i: number }) {
  const reduce = useReducedMotion();
  const flip = i % 2 === 1;

  return (
    <motion.article
      variants={staggerGroup(reduce)}
      initial="hidden"
      whileInView="visible"
      viewport={inView}
      className={`grid items-center gap-x-12 gap-y-8 border-t border-line pt-12 lg:grid-cols-12 ${
        // Vertical offset breaks the grid so rows don't read as a table.
        flip ? 'lg:pt-24' : ''
      }`}
    >
      <motion.div
        variants={revealFrom(reduce, flip ? 'right' : 'left')}
        className={flip ? 'lg:col-span-6 lg:col-start-7' : 'lg:col-span-6'}
      >
        <ProjectFigure project={project} />
      </motion.div>

      <div
        className={
          flip ? 'lg:col-span-5 lg:col-start-1 lg:row-start-1' : 'lg:col-span-5 lg:col-start-8'
        }
      >
        <motion.div variants={revealUp(reduce, 14)} className="flex items-baseline gap-4">
          <span className="font-mono text-label uppercase text-amber">{project.index}</span>
          <span className="font-mono text-label uppercase text-ash">
            {project.kind} · {project.year}
          </span>
        </motion.div>

        <motion.h3
          variants={revealUp(reduce, 16)}
          className="mt-5 text-display-m font-medium text-bone"
        >
          {project.title}
        </motion.h3>

        <motion.p variants={revealUp(reduce)} className="mt-5 max-w-measure text-body-l text-ash">
          {project.summary}
        </motion.p>

        <motion.p variants={revealUp(reduce)} className="mt-4 max-w-measure text-sm leading-relaxed text-ash/80">
          {project.detail}
        </motion.p>

        {project.outcome && (
          <motion.div variants={revealUp(reduce, 12)} className="mt-7 flex items-baseline gap-3">
            <span className="font-mono text-2xl text-amber">{project.outcome.value}</span>
            <span className="font-mono text-label uppercase text-ash">{project.outcome.label}</span>
          </motion.div>
        )}

        <motion.ul
          variants={revealUp(reduce, 10)}
          className="mt-7 flex flex-wrap gap-x-3 gap-y-2 font-mono text-label uppercase text-ash"
        >
          {project.stack.map((tech) => (
            <li key={tech} className="border border-line px-2.5 py-1.5">
              {tech}
            </li>
          ))}
        </motion.ul>

        <motion.div
          variants={revealUp(reduce, 10)}
          className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-label uppercase"
        >
          <span className="text-ash">{STATUS_COPY[project.status]}</span>

          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-bone transition-colors duration-micro hover:text-amber"
            >
              Source
            </a>
          )}

          {/* Only rendered when a demo is actually reachable — the previous build
              shipped a live-demo link to a URL returning HTTP 500. */}
          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-bone transition-colors duration-micro hover:text-amber"
            >
              Live
            </a>
          )}
        </motion.div>
      </div>
    </motion.article>
  );
}

export function Work() {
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
          <SectionHead index="02" title="Selected work" />
          <p className="mt-8 max-w-measure-wide text-display-m font-medium text-bone">
            Six things I built, and what each one actually does.
          </p>
        </motion.div>

        <div className="mt-20 space-y-20 lg:space-y-28">
          {projects.map((project, i) => (
            <ProjectRow key={project.slug} project={project} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
