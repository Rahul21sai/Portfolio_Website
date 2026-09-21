import type { ArchitectureStep, CaseStudyVisual } from '../../data/caseStudies';

export function ArchitectureDiagram({
  visual,
  steps,
}: {
  visual: CaseStudyVisual;
  steps: readonly ArchitectureStep[];
}) {
  return (
    <figure data-architecture-visual={visual} className="mt-8">
      <svg viewBox="0 0 720 240" aria-hidden="true" focusable="false" className="w-full">
        <path d="M72 120H648" className="diagram-line" />
        {steps.map((step, index) => {
          const x = 72 + index * 192;
          return (
            <g key={step.id} transform={`translate(${x} 120)`}>
              <rect x="-42" y="-28" width="84" height="56" className="diagram-node" />
              <text x="0" y="5" textAnchor="middle" className="diagram-index">
                {String(index + 1).padStart(2, '0')}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        {steps.map((step) => `${step.label}: ${step.detail}`).join('. ')}
      </figcaption>
    </figure>
  );
}
