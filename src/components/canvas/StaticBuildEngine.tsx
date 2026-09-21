const clusters = [
  { id: 'specify', x: 72, label: 'SPEC' },
  { id: 'reason', x: 256, label: 'REASON' },
  { id: 'build', x: 440, label: 'BUILD' },
  { id: 'ship', x: 624, label: 'SHIP' },
] as const;

export function StaticBuildEngine() {
  return (
    <div data-build-fallback data-build-phase="specify" className="static-build-engine">
      <svg viewBox="0 0 720 420" aria-hidden="true" focusable="false">
        <path d="M72 210H624" className="engine-line" />
        {clusters.map((cluster, index) => (
          <g
            key={cluster.id}
            data-static-phase={cluster.id}
            transform={`translate(${cluster.x} 210)`}
          >
            <rect x="-44" y="-44" width="88" height="88" className="engine-node" />
            <circle r={index === 0 ? 8 : 5} className="engine-signal" />
            <text y="72" textAnchor="middle" className="engine-label">
              {cluster.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
