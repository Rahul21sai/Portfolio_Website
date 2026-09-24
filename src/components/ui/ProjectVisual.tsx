import { useState } from 'react';
import type { CaseStudy, CaseStudyVisual } from '../../data/caseStudies';

function PipelineDiagram() {
  const nodes = [
    { x: 86, y: 306, label: 'SPEC' },
    { x: 258, y: 196, label: 'GENERATE' },
    { x: 438, y: 282, label: 'WATCH' },
    { x: 616, y: 152, label: 'BUILD' },
  ];
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true" focusable="false" className="project-diagram">
      <g className="project-grid">
        {[96, 192, 288, 384].map((y) => <path key={y} d={`M40 ${y}H680`} />)}
        {[120, 240, 360, 480, 600].map((x) => <path key={x} d={`M${x} 48V432`} />)}
      </g>
      <path d="M86 306L258 196L438 282L616 152" className="project-route" />
      {nodes.map((node, index) => (
        <g key={node.label} transform={`translate(${node.x} ${node.y})`}>
          <rect x="-58" y="-34" width="116" height="68" className="project-node" />
          <text y="5" textAnchor="middle" className="project-diagram-label">
            {node.label}
          </text>
          <text x="-58" y="-48" className="project-diagram-meta">
            0{index + 1}
          </text>
        </g>
      ))}
      <circle cx="350" cy="240" r="8" className="project-signal" />
      <text x="42" y="52" className="project-diagram-meta">JAVA 11 / HTL / MAVEN</text>
      <text x="678" y="428" textAnchor="end" className="project-diagram-meta">AUTO BUILD</text>
    </svg>
  );
}

function ReviewLoopDiagram() {
  const nodes = [
    { x: 174, y: 126, label: 'DIFF' },
    { x: 546, y: 126, label: 'REVIEW' },
    { x: 546, y: 354, label: 'FEEDBACK' },
    { x: 174, y: 354, label: 'FIX PR' },
  ];
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true" focusable="false" className="project-diagram">
      <path d="M174 126H546V354H174V126" className="project-route" />
      <path d="M360 184V214M360 266V296" className="project-route project-route--quiet" />
      {nodes.map((node, index) => (
        <g key={node.label} transform={`translate(${node.x} ${node.y})`}>
          <rect x="-62" y="-32" width="124" height="64" className="project-node" />
          <text y="5" textAnchor="middle" className="project-diagram-label">
            {node.label}
          </text>
          <circle cx={index === 1 ? 48 : -48} cy="-24" r="6" className={index === 2 ? 'project-signal' : 'project-port'} />
        </g>
      ))}
      <g transform="translate(360 240)">
        <rect x="-88" y="-28" width="176" height="56" className="project-node project-node--core" />
        <text y="5" textAnchor="middle" className="project-diagram-label">TEAM_STYLE.md</text>
      </g>
      <text x="42" y="52" className="project-diagram-meta">LEARN FROM MAINTAINER SIGNAL</text>
      <text x="678" y="428" textAnchor="end" className="project-diagram-meta">AUDITABLE LOOP</text>
    </svg>
  );
}

function ItineraryDiagram() {
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true" focusable="false" className="project-diagram">
      <path d="M76 356C164 218 242 314 330 182S502 112 640 198" className="project-route project-route--map" />
      {[{ x: 76, y: 356 }, { x: 330, y: 182 }, { x: 640, y: 198 }].map((point, index) => (
        <g key={index} transform={`translate(${point.x} ${point.y})`}>
          <circle r="14" className={index === 1 ? 'project-signal' : 'project-map-point'} />
          <text y="-28" textAnchor="middle" className="project-diagram-meta">DAY {index + 1}</text>
        </g>
      ))}
      <g transform="translate(74 86)">
        <rect width="248" height="82" className="project-node" />
        <text x="18" y="28" className="project-diagram-meta">TRAVEL INTENT</text>
        <text x="18" y="56" className="project-diagram-label">food · design · two days</text>
      </g>
      <g transform="translate(474 328)">
        <rect width="174" height="76" className="project-node project-node--core" />
        <text x="87" y="31" textAnchor="middle" className="project-diagram-meta">GROUNDED</text>
        <text x="87" y="54" textAnchor="middle" className="project-diagram-label">SAVED TRIP</text>
      </g>
      <text x="678" y="52" textAnchor="end" className="project-diagram-meta">PLACES / MAPS</text>
    </svg>
  );
}

export function ProjectDiagram({ visual }: { visual: CaseStudyVisual }) {
  if (visual === 'pipeline') return <PipelineDiagram />;
  if (visual === 'review-loop') return <ReviewLoopDiagram />;
  return <ItineraryDiagram />;
}

export function ProjectVisual({
  study,
  mode = 'chapter',
}: {
  study: CaseStudy;
  mode?: 'chapter' | 'panel';
}) {
  const [failed, setFailed] = useState(false);
  const useImage =
    study.visual === 'review-loop' &&
    mode === 'chapter' &&
    Boolean(study.project.image) &&
    !failed;
  const showFallback = !useImage;

  return (
    <figure
      data-project-visual={study.visual}
      className={`project-visual project-visual--${study.visual}`}
    >
      {useImage && (
        <img
          src={study.project.image ?? undefined}
          alt=""
          onError={() => setFailed(true)}
          className="project-visual-image"
        />
      )}
      <div
        data-project-visual-fallback={showFallback ? study.visual : undefined}
        className={`project-visual-diagram ${useImage ? 'project-visual-diagram--overlay' : ''}`}
      >
        <ProjectDiagram visual={study.visual} />
      </div>
      <figcaption className="sr-only">
        Architecture visual for {study.project.title}.{' '}
        {study.architecture.map((step) => `${step.label}: ${step.detail}`).join('. ')}
      </figcaption>
    </figure>
  );
}
