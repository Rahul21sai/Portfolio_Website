import type { CaseStudy } from '../../data/caseStudies';
import { ArchitectureDiagram } from './ArchitectureDiagram';

export function CaseStudyContent({
  study,
  headingId,
}: {
  study: CaseStudy;
  headingId: string;
}) {
  return (
    <article className="case-study-content">
      <p className="font-mono text-label uppercase text-amber">
        {study.project.kind} · {study.project.year}
      </p>
      <h2
        id={headingId}
        tabIndex={-1}
        className="mt-5 max-w-[58rem] text-display-l font-medium text-bone"
      >
        {study.project.title}
      </h2>
      <p className="mt-7 max-w-measure text-body-l text-ash">{study.problem}</p>

      <dl className="mt-12 grid gap-8 border-y border-line py-8 md:grid-cols-2">
        <div>
          <dt className="font-mono text-label uppercase text-ash">Role</dt>
          <dd className="mt-3 text-bone">{study.role}</dd>
        </div>
        <div>
          <dt className="font-mono text-label uppercase text-ash">Context</dt>
          <dd className="mt-3 text-bone">{study.context}</dd>
        </div>
      </dl>

      <section className="mt-16" aria-labelledby={`${headingId}-constraints`}>
        <h3 id={`${headingId}-constraints`} className="text-2xl text-bone">
          Constraints
        </h3>
        <ul className="mt-6 space-y-3 text-ash">
          {study.constraints.map((constraint) => (
            <li key={constraint}>{constraint}</li>
          ))}
        </ul>
      </section>

      <section className="mt-16" aria-labelledby={`${headingId}-architecture`}>
        <h3 id={`${headingId}-architecture`} className="text-2xl text-bone">
          Architecture
        </h3>
        <ArchitectureDiagram visual={study.visual} steps={study.architecture} />
        <ol className="mt-8 grid gap-6 md:grid-cols-2">
          {study.architecture.map((step, index) => (
            <li key={step.id} className="border-t border-line pt-5">
              <span className="font-mono text-label text-amber">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h4 className="mt-3 text-bone">{step.label}</h4>
              <p className="mt-2 text-sm text-ash">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16" aria-labelledby={`${headingId}-decisions`}>
        <h3 id={`${headingId}-decisions`} className="text-2xl text-bone">
          Key decisions
        </h3>
        <div className="mt-6 space-y-8">
          {study.decisions.map((decision) => (
            <div key={decision.title} className="border-t border-line pt-5">
              <h4 className="text-bone">{decision.title}</h4>
              <p className="mt-3 text-ash">{decision.choice}</p>
              <p className="mt-2 text-sm text-ash">Trade-off: {decision.tradeoff}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 border-y border-line py-8" aria-labelledby={`${headingId}-outcome`}>
        <h3 id={`${headingId}-outcome`} className="font-mono text-label uppercase text-ash">
          Outcome
        </h3>
        <p className="mt-3 text-2xl text-bone">{study.outcome}</p>
      </section>

      <section className="mt-12" aria-labelledby={`${headingId}-stack`}>
        <h3 id={`${headingId}-stack`} className="font-mono text-label uppercase text-ash">
          Stack
        </h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {study.project.stack.map((item) => (
            <li key={item} className="border border-line px-3 py-2 text-sm text-bone">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <aside className="mt-12 border-l border-amber pl-5">
        <p className="font-mono text-label uppercase text-ash">Discuss in an interview</p>
        <p className="mt-3 text-bone">{study.interviewPrompt}</p>
      </aside>

      <div className="mt-12 flex flex-wrap gap-6 font-mono text-label uppercase">
        {study.project.repo && (
          <a
            href={study.project.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-bone transition-colors duration-micro hover:text-amber"
          >
            Source on GitHub
          </a>
        )}
        {study.project.demo && (
          <a
            href={study.project.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-bone transition-colors duration-micro hover:text-amber"
          >
            Live demo
          </a>
        )}
      </div>
    </article>
  );
}
