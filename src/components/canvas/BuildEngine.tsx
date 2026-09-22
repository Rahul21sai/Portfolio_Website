import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollSignal } from '../../design/scrollSignal';
import { useInView } from '../../hooks/useInView';
import {
  BUILD_ENGINE_PALETTES,
  type BuildEnginePalette,
  type Theme,
} from '../../theme/themePalette';
import {
  createPhaseTargets,
  getBuildPhase,
  writeInterpolatedPositions,
} from './buildEngineModel';
import { StaticBuildEngine } from './StaticBuildEngine';

export interface BuildEngineProps {
  theme: Theme;
}

const NODE_COUNT = 48;
const PULSE_COUNT = 52;
const LATTICE_COUNT = 220;
const CAM_START = 4.6;
const CAM_END = -10.5;

interface Edge {
  a: number;
  b: number;
}

function createRng(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function buildEdges(): Edge[] {
  const edges: Edge[] = [];
  for (let index = 0; index < NODE_COUNT; index += 1) {
    edges.push({ a: index, b: (index + 1) % NODE_COUNT });
    if (index % 2 === 0) edges.push({ a: index, b: (index + 7) % NODE_COUNT });
  }
  return edges;
}

function buildLattice(): Float32Array {
  const random = createRng(4242);
  const output = new Float32Array(LATTICE_COUNT * 3);
  const quantize = (value: number, step: number) => Math.round(value / step) * step;
  for (let index = 0; index < LATTICE_COUNT; index += 1) {
    output[index * 3] = quantize((random() - 0.5) * 24, 1.5);
    output[index * 3 + 1] = quantize((random() - 0.5) * 16, 1.5);
    output[index * 3 + 2] = quantize(-18 * random(), 1.5);
  }
  return output;
}

function writeEdgePositions(edges: Edge[], positions: Float32Array, output: Float32Array) {
  edges.forEach((edge, index) => {
    output.set(
      [
        positions[edge.a * 3],
        positions[edge.a * 3 + 1],
        positions[edge.a * 3 + 2],
        positions[edge.b * 3],
        positions[edge.b * 3 + 1],
        positions[edge.b * 3 + 2],
      ],
      index * 6
    );
  });
}

function writePulsePositions(
  edges: Edge[],
  positions: Float32Array,
  pulses: Array<{ edge: number; t: number }>,
  output: Float32Array
) {
  pulses.forEach((pulse, index) => {
    const edge = edges[pulse.edge];
    const a = edge.a * 3;
    const b = edge.b * 3;
    output[index * 3] = positions[a] + (positions[b] - positions[a]) * pulse.t;
    output[index * 3 + 1] =
      positions[a + 1] + (positions[b + 1] - positions[a + 1]) * pulse.t;
    output[index * 3 + 2] =
      positions[a + 2] + (positions[b + 2] - positions[a + 2]) * pulse.t;
  });
}

function updateInstances(
  mesh: THREE.InstancedMesh | null,
  positions: Float32Array,
  dummy: THREE.Object3D
) {
  if (!mesh) return;
  for (let index = 0; index < NODE_COUNT; index += 1) {
    dummy.position.set(
      positions[index * 3],
      positions[index * 3 + 1],
      positions[index * 3 + 2]
    );
    dummy.scale.setScalar(0.72 + (index % 5) * 0.13);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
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
  wrapperRef,
  statusRef,
  palette,
}: {
  pointer: MutableRefObject<{ x: number; y: number }>;
  animate: boolean;
  wrapperRef: MutableRefObject<HTMLDivElement | null>;
  statusRef: MutableRefObject<HTMLSpanElement | null>;
  palette: BuildEnginePalette;
}) {
  const targets = useMemo(() => createPhaseTargets(NODE_COUNT), []);
  const positions = useMemo(() => new Float32Array(NODE_COUNT * 3), []);
  const edges = useMemo(buildEdges, []);
  const edgePositions = useMemo(() => new Float32Array(edges.length * 6), [edges.length]);
  const lattice = useMemo(buildLattice, []);
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  const camZ = useRef(CAM_START);
  const phaseRef = useRef(getBuildPhase(scrollSignal.progress));
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const latticeMaterialRef = useRef<THREE.PointsMaterial>(null);
  const edgeMaterialRef = useRef<THREE.LineBasicMaterial>(null);
  const nodeMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const pulseMaterialRef = useRef<THREE.PointsMaterial>(null);

  useEffect(() => {
    latticeMaterialRef.current?.color.set(palette.structure);
    edgeMaterialRef.current?.color.set(palette.structure);
    nodeMaterialRef.current?.color.set(palette.structure);
    pulseMaterialRef.current?.color.set(palette.signal);
  }, [palette]);

  const pulses = useMemo(() => {
    const random = createRng(77001);
    return Array.from({ length: PULSE_COUNT }, () => ({
      edge: Math.floor(random() * edges.length),
      t: random(),
      speed: 0.2 + random() * 0.42,
    }));
  }, [edges.length]);
  const pulsePositions = useMemo(() => new Float32Array(PULSE_COUNT * 3), []);

  const edgeGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const attribute = new THREE.BufferAttribute(edgePositions, 3);
    attribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', attribute);
    return geometry;
  }, [edgePositions]);
  const pulseGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const attribute = new THREE.BufferAttribute(pulsePositions, 3);
    attribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', attribute);
    return geometry;
  }, [pulsePositions]);
  const latticeGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(lattice, 3));
    return geometry;
  }, [lattice]);

  useLayoutEffect(() => {
    writeInterpolatedPositions(scrollSignal.progress, targets, positions);
    updateInstances(nodesRef.current, positions, dummy);
    if (nodesRef.current) nodesRef.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    writeEdgePositions(edges, positions, edgePositions);
    writePulsePositions(edges, positions, pulses, pulsePositions);
    edgeGeometry.attributes.position.needsUpdate = true;
    pulseGeometry.attributes.position.needsUpdate = true;
  }, [
    dummy,
    edgeGeometry.attributes.position,
    edgePositions,
    edges,
    positions,
    pulseGeometry.attributes.position,
    pulsePositions,
    pulses,
    targets,
  ]);

  useEffect(
    () => () => {
      edgeGeometry.dispose();
      pulseGeometry.dispose();
      latticeGeometry.dispose();
    },
    [edgeGeometry, latticeGeometry, pulseGeometry]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, velocity } = scrollSignal;

    writeInterpolatedPositions(progress, targets, positions);
    updateInstances(nodesRef.current, positions, dummy);
    writeEdgePositions(edges, positions, edgePositions);
    edgeGeometry.attributes.position.needsUpdate = true;

    const phase = getBuildPhase(progress);
    if (phaseRef.current !== phase) {
      phaseRef.current = phase;
      wrapperRef.current?.setAttribute('data-build-phase', phase);
      if (statusRef.current) statusRef.current.textContent = phase;
    }

    const targetZ = CAM_START + (CAM_END - CAM_START) * progress;
    camZ.current += (targetZ - camZ.current) * (animate ? 0.06 : 1);
    state.camera.position.z = camZ.current;
    state.camera.position.x = pointer.current.x * 0.55;
    state.camera.position.y = -pointer.current.y * 0.38;
    state.camera.lookAt(0, 0, camZ.current - 6);

    if (animate) {
      const boost = 1 + Math.min(3, Math.abs(velocity) * 0.05);
      for (const pulse of pulses) {
        pulse.t += pulse.speed * dt * boost;
        if (pulse.t > 1) {
          pulse.t -= 1;
          pulse.edge = (pulse.edge + 7) % edges.length;
        }
      }
    }

    writePulsePositions(edges, positions, pulses, pulsePositions);
    pulseGeometry.attributes.position.needsUpdate = true;

    const group = groupRef.current;
    if (group) {
      group.rotation.y = progress * 0.35 + state.clock.elapsedTime * 0.006;
      group.rotation.x = pointer.current.y * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={latticeGeometry}>
        <pointsMaterial
          ref={latticeMaterialRef}
          color={palette.structure}
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </points>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial
          ref={edgeMaterialRef}
          color={palette.structure}
          transparent
          opacity={0.24}
          depthWrite={false}
        />
      </lineSegments>
      <instancedMesh ref={nodesRef} args={[undefined, undefined, NODE_COUNT]}>
        <octahedronGeometry args={[0.085, 0]} />
        <meshBasicMaterial
          ref={nodeMaterialRef}
          color={palette.structure}
          transparent
          opacity={0.78}
        />
      </instancedMesh>
      <points ref={pulsesRef} geometry={pulseGeometry}>
        <pointsMaterial
          ref={pulseMaterialRef}
          color={palette.signal}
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

export function BuildEngine({ theme }: BuildEngineProps) {
  const palette = BUILD_ENGINE_PALETTES[theme];
  const { ref: wrapperRef, inView } = useInView<HTMLDivElement>({
    rootMargin: '0px',
    threshold: 0,
  });
  const statusRef = useRef<HTMLSpanElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const animate = inView && pageVisible;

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
    <div
      ref={wrapperRef}
      data-build-engine
      data-build-phase="specify"
      data-build-theme={theme}
      data-build-structure={palette.structure}
      data-build-signal={palette.signal}
      className="build-engine"
      aria-hidden="true"
    >
      <span ref={statusRef} className="build-engine-status" aria-hidden="true">
        specify
      </span>
      <Canvas
        camera={{ position: [0, 0, CAM_START], fov: 55 }}
        dpr={[1, 2]}
        frameloop={animate ? 'always' : 'demand'}
        fallback={<StaticBuildEngine />}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
        }}
      >
        <FrameControl active={animate} />
        <Scene
          pointer={pointer}
          animate={animate}
          wrapperRef={wrapperRef}
          statusRef={statusRef}
          palette={palette}
        />
      </Canvas>
    </div>
  );
}
