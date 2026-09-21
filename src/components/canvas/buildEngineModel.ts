export type BuildPhase = 'specify' | 'reason' | 'build' | 'ship';

export const BUILD_PHASES = [
  { id: 'specify', start: 0, end: 0.18 },
  { id: 'reason', start: 0.18, end: 0.42 },
  { id: 'build', start: 0.42, end: 0.78 },
  { id: 'ship', start: 0.78, end: 1 },
] as const;

export type PhaseTargets = Record<BuildPhase, Float32Array>;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

export function getBuildPhase(progress: number): BuildPhase {
  const value = clamp01(progress);
  return BUILD_PHASES.find((phase) => value >= phase.start && value < phase.end)?.id ?? 'ship';
}

export function getPhaseBlend(progress: number) {
  const value = clamp01(progress);
  const found = BUILD_PHASES.findIndex(
    (phase) => value >= phase.start && value < phase.end
  );
  const index = found < 0 ? BUILD_PHASES.length - 1 : found;
  const from = BUILD_PHASES[index];
  const to = BUILD_PHASES[Math.min(index + 1, BUILD_PHASES.length - 1)];
  const transitionWidth = Math.min(0.04, (from.end - from.start) * 0.25);
  const transitionStart = from.end - transitionWidth;
  const local = from.id === to.id ? 1 : clamp01((value - transitionStart) / transitionWidth);
  return { from: from.id, to: to.id, mix: smooth(local) };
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

export function createPhaseTargets(count = 48): PhaseTargets {
  const random = createRng(20260921);
  const targets: PhaseTargets = {
    specify: new Float32Array(count * 3),
    reason: new Float32Array(count * 3),
    build: new Float32Array(count * 3),
    ship: new Float32Array(count * 3),
  };

  for (let index = 0; index < count; index += 1) {
    const row = Math.floor(index / 8);
    const column = index % 8;
    const angle = (index / count) * Math.PI * 4;
    const module = index % 6;

    targets.specify.set(
      [(column - 3.5) * 0.9, (row - 2.5) * 0.75, -row * 1.2],
      index * 3
    );
    targets.reason.set(
      [
        Math.cos(angle) * (2.2 + random() * 2.8),
        Math.sin(angle * 0.7) * (1.6 + random() * 1.8),
        -index * 0.34,
      ],
      index * 3
    );
    targets.build.set(
      [(module - 2.5) * 1.1, (Math.floor(index / 6) - 3.5) * 0.72, -module * 2.1],
      index * 3
    );
    targets.ship.set(
      [
        Math.cos(angle) * (1.1 + (index % 4) * 0.24),
        (Math.floor(index / 12) - 1.5) * 0.72,
        -13 + Math.sin(angle) * 1.1,
      ],
      index * 3
    );
  }

  return targets;
}

export function writeInterpolatedPositions(
  progress: number,
  targets: PhaseTargets,
  output: Float32Array
) {
  const blend = getPhaseBlend(progress);
  const from = targets[blend.from];
  const to = targets[blend.to];
  for (let index = 0; index < output.length; index += 1) {
    output[index] = from[index] + (to[index] - from[index]) * blend.mix;
  }
}
