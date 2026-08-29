import type { Project } from '../../data/work';

/**
 * Project visual. Renders a captured screenshot when one exists, otherwise a
 * generated cover.
 *
 * The generated cover is deliberate design, not a grey placeholder: an abstract
 * system diagram — nodes joined by edges, one node amber — echoing the hero's
 * orchestration graph so a mixed grid of captured and generated covers still
 * reads as one system. Geometry is derived from the slug, so each project gets a
 * distinct but stable composition.
 */

function hash(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small deterministic PRNG seeded from the slug. */
function rngFor(slug: string) {
  let a = hash(slug);
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Node {
  x: number;
  y: number;
  w: number;
  h: number;
}

function buildDiagram(slug: string) {
  const rnd = rngFor(slug);
  const columns = 3;
  const nodes: Node[] = [];

  // Three columns of 1-3 nodes, laid out left to right like a pipeline.
  for (let c = 0; c < columns; c += 1) {
    const count = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < count; i += 1) {
      const w = 44 + rnd() * 34;
      const h = 16 + rnd() * 12;
      nodes.push({
        x: 30 + c * 100 + rnd() * 10,
        y: 40 + (count === 1 ? 70 : (i / (count - 1)) * 120) + rnd() * 12,
        w,
        h,
      });
    }
  }

  const edges: Array<[Node, Node]> = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      // Join nodes that sit in adjacent columns.
      if (nodes[j].x - nodes[i].x > 60 && nodes[j].x - nodes[i].x < 140 && rnd() > 0.35) {
        edges.push([nodes[i], nodes[j]]);
      }
    }
  }

  return { nodes, edges, accent: Math.floor(rnd() * nodes.length) };
}

export function ProjectFigure({ project }: { project: Project }) {
  if (project.image) {
    return (
      <figure className="relative aspect-[4/3] w-full overflow-hidden bg-raise">
        <img
          src={project.image}
          alt={`${project.title} — ${project.kind}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </figure>
    );
  }

  const { nodes, edges, accent } = buildDiagram(project.slug);

  return (
    <figure className="relative aspect-[4/3] w-full overflow-hidden bg-raise">
      <div className="absolute inset-0" aria-hidden="true">
        {/* Technical grid */}
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(244,241,234,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(244,241,234,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <svg
          viewBox="0 0 360 270"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
        >
          {edges.map(([a, b], i) => (
            <line
              key={i}
              x1={a.x + a.w}
              y1={a.y + a.h / 2}
              x2={b.x}
              y2={b.y + b.h / 2}
              stroke="rgba(244,241,234,0.22)"
              strokeWidth="1"
            />
          ))}

          {nodes.map((n, i) => (
            <rect
              key={i}
              x={n.x}
              y={n.y}
              width={n.w}
              height={n.h}
              rx="2"
              fill={i === accent ? 'rgba(232,163,61,0.16)' : 'rgba(244,241,234,0.05)'}
              stroke={i === accent ? 'rgba(232,163,61,0.75)' : 'rgba(244,241,234,0.26)'}
              strokeWidth="1"
            />
          ))}
        </svg>

        {/* Index, set large and outlined */}
        <span
          className="absolute bottom-4 left-5 font-mono text-[5.5rem] leading-none text-transparent sm:text-[7rem]"
          style={{ WebkitTextStroke: '1px rgba(244,241,234,0.22)' }}
        >
          {project.index}
        </span>

        <span className="absolute right-5 top-5 font-mono text-label uppercase text-ash">
          {project.kind}
        </span>

        <div className="absolute bottom-0 left-0 h-px w-1/3 bg-amber" />
      </div>
    </figure>
  );
}
