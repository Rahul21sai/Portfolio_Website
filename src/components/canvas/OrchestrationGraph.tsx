import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useIsBelowDesktop } from '../../hooks/useMediaQuery';

/**
 * The signature scene: an orchestration graph.
 *
 * Nodes flow left to right through four layers — specification, model calls,
 * generated components, build — with amber signal pulses travelling the edges.
 * It depicts what the AEM Orchestrator actually does rather than being a
 * decorative primitive.
 *
 * Correctness notes, all of which were defects in the previous scenes:
 *  - `frameloop` is 'always' only while in view and motion is allowed; it falls
 *    back to 'demand' plus an explicit invalidate() for a single static frame.
 *    The old code used 'demand' with no invalidate() anywhere, so every scene
 *    froze after roughly one frame.
 *  - Pointer parallax is lerped from a ref inside useFrame, never React state,
 *    so moving the mouse does not re-render the React tree.
 *  - Nothing applies a continuous delta and a lerp to the same axis; the old
 *    icosahedron cancelled its own rotation that way.
 *  - Geometries and materials are disposed on unmount.
 *  - `dpr` is [1, 2]; the old [1, 1] guaranteed an upscaled aliased canvas.
 */

const LAYERS: readonly number[] = [5, 9, 13, 7];
const NODE_COUNT = LAYERS.reduce((sum, n) => sum + n, 0);
const PULSE_COUNT = 26;
const SPAN_X = 3.4;

/** Deterministic PRNG so the composition is identical on every load. */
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
    const x = -SPAN_X + (layer / (LAYERS.length - 1)) * SPAN_X * 2;
    for (let i = 0; i < count; i += 1) {
      // Spread vertically with jitter; shallow depth keeps it readable.
      const spread = 2.5;
      const y = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread + (rng() - 0.5) * 0.28;
      const z = (rng() - 0.5) * 1.5;
      nodes.push(new THREE.Vector3(x + (rng() - 0.5) * 0.22, y, z));
    }
  });

  const edges: Array<{ a: number; b: number }> = [];
  for (let layer = 0; layer < LAYERS.length - 1; layer += 1) {
    const from = layerStart[layer];
    const fromCount = LAYERS[layer];
    const to = layerStart[layer + 1];
    const toCount = LAYERS[layer + 1];

    for (let i = 0; i < fromCount; i += 1) {
      // Each node fans out to 2-3 nodes in the next layer.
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

/**
 * Drives rendering. With frameloop='demand' R3F renders only when invalidate()
 * is called, which is exactly what we want for a single static frame.
 */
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
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.Points>(null);

  /** Pulse state lives outside React — mutated in place every frame. */
  const pulses = useMemo(() => {
    const rng = makeRng(77001);
    return Array.from({ length: PULSE_COUNT }, () => ({
      edge: Math.floor(rng() * graph.edges.length),
      // Spread across the full range so a single static frame still looks alive.
      t: rng(),
      speed: 0.18 + rng() * 0.3,
    }));
  }, [graph.edges.length]);

  const pulsePositions = useMemo(() => new Float32Array(PULSE_COUNT * 3), []);

  const edgeGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(graph.edgePositions, 3));
    return geometry;
  }, [graph.edgePositions]);

  const pulseGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    return geometry;
  }, [pulsePositions]);

  // Place instanced nodes once. Static positions need no per-frame work.
  useLayoutEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    graph.nodes.forEach((position, i) => {
      dummy.position.copy(position);
      const scale = 0.7 + (i % 5) * 0.12;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [graph.nodes]);

  // Seed pulse positions so the static frame is correct even without animation.
  useLayoutEffect(() => {
    writePulses(graph, pulses, pulsePositions);
    pulseGeometry.attributes.position.needsUpdate = true;
  }, [graph, pulses, pulsePositions, pulseGeometry]);

  useEffect(
    () => () => {
      edgeGeometry.dispose();
      pulseGeometry.dispose();
    },
    [edgeGeometry, pulseGeometry]
  );

  useFrame((_, delta) => {
    if (!animate) return;
    const dt = Math.min(delta, 0.05);

    for (const pulse of pulses) {
      pulse.t += pulse.speed * dt;
      if (pulse.t > 1) {
        pulse.t -= 1;
        pulse.edge = (pulse.edge + 7) % graph.edges.length;
      }
    }

    writePulses(graph, pulses, pulsePositions);
    if (pulsesRef.current) {
      (pulsesRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    const group = groupRef.current;
    if (group) {
      // Parallax only. No competing continuous rotation on the same axes.
      const targetY = pointer.current.x * 0.32;
      const targetX = pointer.current.y * 0.18;
      group.rotation.y += (targetY - group.rotation.y) * 0.05;
      group.rotation.x += (targetX - group.rotation.x) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#F4F1EA" transparent opacity={0.13} />
      </lineSegments>

      <instancedMesh ref={nodesRef} args={[undefined, undefined, NODE_COUNT]}>
        <octahedronGeometry args={[0.052, 0]} />
        <meshBasicMaterial color="#F4F1EA" transparent opacity={0.55} />
      </instancedMesh>

      <points ref={pulsesRef} geometry={pulseGeometry}>
        <pointsMaterial
          color="#E8A33D"
          size={0.085}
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

export function OrchestrationGraph() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const belowDesktop = useIsBelowDesktop();
  const pointer = useRef({ x: 0, y: 0 });

  const animate = inView && !reduce && !belowDesktop;

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!animate) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.current.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.current.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const onPointerLeave = () => {
    pointer.current.x = 0;
    pointer.current.y = 0;
  };

  return (
    <div
      ref={ref}
      className="h-full w-full"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 42 }}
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
