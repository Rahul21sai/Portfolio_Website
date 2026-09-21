import type { ArchitectureStep, CaseStudyVisual } from '../../data/caseStudies';
import { ProjectDiagram } from '../ui/ProjectVisual';

export function ArchitectureDiagram({
  visual,
  steps,
}: {
  visual: CaseStudyVisual;
  steps: readonly ArchitectureStep[];
}) {
  return (
    <figure data-architecture-visual={visual} className="case-study-diagram mt-8">
      <ProjectDiagram visual={visual} />
      <figcaption className="sr-only">
        {steps.map((step) => `${step.label}: ${step.detail}`).join('. ')}
      </figcaption>
    </figure>
  );
}
