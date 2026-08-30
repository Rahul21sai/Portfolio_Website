import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useIsBelowDesktop } from '../../hooks/useMediaQuery';
import { scrollSignal } from '../../design/scrollSignal';

/**
 * The signature scene: an orchestration graph you travel through.
 *
 * Six layers of nodes recede along -Z — specification, model calls, generated
 * code, build, deploy — with amber signal pulses running the edges between them.
 * Scrolling dollies the camera through the pipeline, so the page has one
 * continuous spatial move rather than a decoration parked in the hero.
 *
 * Correctness invariants, every one of which was a real bug at some point:
 *  - `frameloop` is 'always' only while visible and motion is allowed, otherwise
 *    'demand' plus one explicit invalidate() for a single static frame. The old
 *    build used 'demand' with no invalidate() anywhere and every scene froze.
 *  - The component is gated by UNMOUNTING, never by `display: none`. A hidden
 *    container measures 0x0, R3F skips configure(), and the frameloop change
 *    never reaches the store — measured 180 draws/sec into an invisible canvas.
 *  - Scroll and pointer are read from refs inside useFrame, never React state.
 *  - No axis gets both a continuous delta and a lerp toward a target; the old
 *    icosahedron cancelled its own rotation that way.
 *  - Rendering stops when the tab is hidden.
 */

const LAYERS = [5, 9, 13, 11, 8, 4] as const;
const NODE_COUNT = LAYERS.reduce((sum, n) => sum + n, 0);
const PULSE_COUNT = 58;
const LATTICE_COUNT = 220;

const Z_NEAR = 1.5;
const Z_FAR = -13;
/** Camera travel across the full scroll range. */
const CAM_START = 4.6;
const CAM_END = -10.5;

function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Graph {
  nodes: THREE.Vector3[];
  edges: Array<{ a: number; b: number }>;
  edgePositions: Float32Array;
}

function buildGraph(): Graph {
  const rng = makeRng(20260829);
  const nodes: THREE.Vector3[] = [];
  const layerStart: number[] = [];

  LAYERS.forEach((count, layer) => {
    layerStart.push(nodes.length);
    const t = layer / (LAYERS.length - 1);
    const z = Z_NEAR + (Z_FAR - Z_NEAR) * t;
    // Wider spread further away so the funnel reads as perspective, not scale.
    const spread = 2.1 + t * 2.6;

    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + rng() * 0.6;
      const radius = spread * (0.35 + rng() * 0.65);
      nodes.push(
        new THREE.Vector3(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * 0.72,
          z + (rng() - 0.5) * 1.4
        )
      );
    }
  });

  const edges: Array<{ a: number; b: number }> = [];
  for (let layer = 0; layer < LAYERS.length - 1; layer += 1) {
    const from = layerStart[layer];
    const fromCount = LAYERS[layer];
    const to = layerStart[layer + 1];
    const toCount = LAYERS[layer + 1];

    for (let i = 0; i < fromCount; i += 1) {
      const fanout = 2 + Math.floor(rng() * 2);
      for (let k = 0; k < fanout; k += 1) {
        const target = to + Math.floor(rng() * toCount);
        if (!edges.some((e) => e.a === from + i && e.b === target)) {
          edges.push({ a: from + i, b: target });
        }
      }
    }
  }

  const edgePositions = new Float32Array(edges.length * 6);
  edges.forEach((edge, i) => {
    const a = nodes[edge.a];
    const b = nodes[edge.b];
    edgePositions.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
  });

  return { nodes, edges, edgePositions };
}

/** Sparse regular lattice for depth reference — architectural, not a starfield. */
function buildLattice(): Float32Array {
  const rng = makeRng(4242);
  const out = new Float32Array(LATTICE_COUNT * 3);
  for (let i = 0; i < LATTICE_COUNT; i += 1) {
    // Quantised to a grid so it reads as structure rather than noise.
    const q = (v: number, step: number) => Math.round(v / step) * step;
    out[i * 3] = q((rng() - 0.5) * 24, 1.5);
    out[i * 3 + 1] = q((rng() - 0.5) * 16, 1.5);
    out[i * 3 + 2] = q(Z_NEAR + (Z_FAR - Z_NEAR) * rng() - 4, 1.5);
  }
  return out;
}

function writePulses(
  graph: Graph,
  pulses: Array<{ edge: number; t: number }>,
  out: Float32Array
) {
  pulses.forEach((pulse, i) => {
    const edge = graph.edges[pulse.edge];
    const a = graph.nodes[edge.a];
    const b = graph.nodes[edge.b];
    out[i * 3] = a.x + (b.x - a.x) * pulse.t;
    out[i * 3 + 1] = a.y + (b.y - a.y) * pulse.t;
    out[i * 3 + 2] = a.z + (b.z - a.z) * pulse.t;
  });
}

function FrameControl({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!active) invalidate();
  }, [active, invalidate]);
  return null;
}

function Scene({
  pointer,
  animate,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  animate: boolean;
}) {
  const graph = useMemo(buildGraph, []);
  const lattice = useMemo(buildLattice, []);
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  const camZ = useRef(CAM_START);

  const pulses = useMemo(() => {
    const rng = makeRng(77001);
    return Array.from({ length: PULSE_COUNT }, () => ({
      edge: Math.floor(rng() * graph.edges.length),
      t: rng(),
      speed: 0.2 + rng() * 0.42,
    }));
  }, [graph.edges.length]);

  const pulsePositions = useMemo(() => new Float32Array(PULSE_COUNT * 3), []);

  const edgeGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(graph.edgePositions, 3));
    return g;
  }, [graph.edgePositions]);

  const pulseGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    return g;
  }, [pulsePositions]);

  const latticeGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(lattice, 3));
    return g;
  }, [lattice]);

  useLayoutEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    graph.nodes.forEach((position, i) => {
      dummy.position.copy(position);
      dummy.scale.setScalar(0.75 + (i % 5) * 0.14);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [graph.nodes]);

  // Seed pulse positions so the single static frame is populated, not empty.
  useLayoutEffect(() => {
    writePulses(graph, pulses, pulsePositions);
    pulseGeometry.attributes.position.needsUpdate = true;
  }, [graph, pulses, pulsePositions, pulseGeometry]);

  useEffect(
    () => () => {
      edgeGeometry.dispose();
      pulseGeometry.dispose();
      latticeGeometry.dispose();
    },
    [edgeGeometry, pulseGeometry, latticeGeometry]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, velocity } = scrollSignal;

    // Camera dollies through the pipeline as the page scrolls. Eased toward the
    // target rather than snapped, so fast scrolling still feels like travel.
    const targetZ = CAM_START + (CAM_END - CAM_START) * progress;
    camZ.current += (targetZ - camZ.current) * (animate ? 0.06 : 1);
    state.camera.position.z = camZ.current;
    state.camera.position.x = pointer.current.x * 0.55;
    state.camera.position.y = -pointer.current.y * 0.38;
    state.camera.lookAt(0, 0, camZ.current - 6);

    if (!animate) return;

    // Scroll velocity accelerates signal flow — the pipeline reacts to you.
    const boost = 1 + Math.min(3, Math.abs(velocity) * 0.05);
    for (const pulse of pulses) {
      pulse.t += pulse.speed * dt * boost;
      if (pulse.t > 1) {
        pulse.t -= 1;
        pulse.edge = (pulse.edge + 7) % graph.edges.length;
      }
    }

    writePulses(graph, pulses, pulsePositions);
    if (pulsesRef.current) {
      (pulsesRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate =
        true;
    }

    const group = groupRef.current;
    if (group) {
      // One slow continuous turn, plus a scroll-linked yaw. Neither axis also
      // gets a lerp toward a target, so nothing cancels out.
      group.rotation.y = progress * 0.9 + state.clock.elapsedTime * 0.012;
      group.rotation.x = pointer.current.y * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={latticeGeometry}>
        <pointsMaterial
          color="#F4F1EA"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </points>

      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#F4F1EA" transparent opacity={0.24} depthWrite={false} />
      </lineSegments>

      <instancedMesh ref={nodesRef} args={[undefined, undefined, NODE_COUNT]}>
        <octahedronGeometry args={[0.085, 0]} />
        <meshBasicMaterial color="#F4F1EA" transparent opacity={0.78} />
      </instancedMesh>

      <points ref={pulsesRef} geometry={pulseGeometry}>
        <pointsMaterial
          color="#E8A33D"
          size={0.13}
          sizeAttenuation
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export function OrchestrationGraph() {
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '0px', threshold: 0 });
  const reduce = useReducedMotion();
  const belowDesktop = useIsBelowDesktop();
  const pointer = useRef({ x: 0, y: 0 });
  const hiddenRef = useRef(false);

  // Stop rendering when the tab is backgrounded.
  useEffect(() => {
    const onVisibility = () => {
      hiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const animate = inView && !reduce && !belowDesktop && !hiddenRef.current;

  // Pointer is tracked on the window because the canvas sits behind the content
  // and must not intercept clicks.
  useEffect(() => {
    if (!animate) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [animate]);

  return (
    <div ref={ref} className="h-full w-full" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, CAM_START], fov: 55 }}
        dpr={[1, 2]}
        frameloop={animate ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      >
        <FrameControl active={animate} />
        <Scene pointer={pointer} animate={animate} />
      </Canvas>
    </div>
  );
}
