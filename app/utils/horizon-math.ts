export interface ChapterState {
  id: 'hero' | 'practice' | 'systems' | 'work' | 'skills' | 'contact';
  label: string;
  morphWeights: [number, number, number, number];
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  arcDrop: number;
}

export const CHAPTER_LABELS: Record<ChapterState['id'], string> = {
  hero: '01 · HORIZON ORB',
  practice: '02 · PRACTICE HELIX',
  systems: '03 · CORE SYSTEMS',
  work: '04 · SELECTED WORK',
  skills: '05 · TOOLKIT ORBIT',
  contact: '06 · SIGNAL',
};

/**
 * Maps normalized scroll progress (0..1) into active studio chapter, HUD telemetry label,
 * particle morph weights (Orb, Helix, Dual Cluster, Open Constellation), and camera orbit pose.
 */
export function computeChapterState(scrollProgress: number): ChapterState {
  const p = Math.max(0, Math.min(1, Number.isFinite(scrollProgress) ? scrollProgress : 0));

  let id: ChapterState['id'] = 'hero';
  if (p >= 0.84) {
    id = 'contact';
  } else if (p >= 0.66) {
    id = 'skills';
  } else if (p >= 0.48) {
    id = 'work';
  } else if (p >= 0.30) {
    id = 'systems';
  } else if (p >= 0.12) {
    id = 'practice';
  }
  const label = CHAPTER_LABELS[id];

  // Smooth tent weights across 4 morph targets centered at p = 0.0, 0.25, 0.52, 0.85
  const wOrb = Math.max(0, 1 - p / 0.26);
  const wHelix = Math.max(0, 1 - Math.abs(p - 0.26) / 0.24);
  const wCluster = Math.max(0, 1 - Math.abs(p - 0.54) / 0.24);
  const wConstellation = Math.max(0, Math.min(1, (p - 0.58) / 0.32));
  const sum = wOrb + wHelix + wCluster + wConstellation || 1;

  const morphWeights: [number, number, number, number] = [
    wOrb / sum,
    wHelix / sum,
    wCluster / sum,
    wConstellation / sum,
  ];

  // Smooth orbital trajectory across scroll
  const angle = p * Math.PI * 0.72;
  const radius = 8.4 + Math.sin(p * Math.PI) * 1.6;
  const camX = Math.sin(angle) * 1.15;
  const camY = 0.35 + Math.sin(p * Math.PI * 1.4) * 1.15;
  const camZ = radius;

  const arcDrop = p > 0.75 ? Math.max(0.28, 1 - (p - 0.75) * 2.6) : Math.min(1, p * 2.1);

  return {
    id,
    label,
    morphWeights,
    camX,
    camY,
    camZ,
    lookX: 0,
    lookY: -0.15 + p * 0.35,
    lookZ: 0,
    arcDrop,
  };
}

export interface MorphBuffers {
  orb: Float32Array;
  helix: Float32Array;
  clusters: Float32Array;
  constellation: Float32Array;
  randoms: Float32Array;
}

// Deterministic pseudo-random generator for reproducible particle layouts & unit tests
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates 4 GPU attribute morph targets (Orb, Helix, Dual Clusters, Open Constellation)
 * for `count` bioluminescent particles in the Horizon WebGL stage.
 */
export function generateMorphTargets(count: number, seed = 42): MorphBuffers {
  const safeCount = Math.max(0, Math.floor(count));
  const orb = new Float32Array(safeCount * 3);
  const helix = new Float32Array(safeCount * 3);
  const clusters = new Float32Array(safeCount * 3);
  const constellation = new Float32Array(safeCount * 3);
  const randoms = new Float32Array(safeCount);
  const rand = mulberry32(seed);

  for (let i = 0; i < safeCount; i++) {
    const i3 = i * 3;
    const t = i / Math.max(1, safeCount - 1);
    const rVal = rand();
    randoms[i] = rVal;

    // 1. Hero Horizon Orb (glowing shell + subtle equatorial ring + ambient stardust)
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const isRing = i % 5 === 0;
    if (isRing) {
      const ringR = 2.9 + rand() * 2.5;
      const a = rand() * Math.PI * 2;
      orb[i3] = Math.cos(a) * ringR;
      orb[i3 + 1] = -0.35 + (rand() - 0.5) * 0.5 + Math.sin(a * 2) * 0.28;
      orb[i3 + 2] = Math.sin(a) * ringR;
    } else {
      const shellR = 1.7 + (rand() - 0.5) * 0.65;
      orb[i3] = shellR * Math.sin(phi) * Math.cos(theta);
      orb[i3 + 1] = shellR * Math.cos(phi) + 0.15;
      orb[i3 + 2] = shellR * Math.sin(phi) * Math.sin(theta);
    }

    // 2. Practice Cosmic Helix Ribbon
    const turns = 4.5;
    const strand = i % 2 === 0 ? 0 : Math.PI;
    const hAngle = t * Math.PI * 2 * turns + strand;
    const hRad = 1.9 + Math.sin(t * Math.PI) * 1.65 + (rand() - 0.5) * 0.5;
    helix[i3] = Math.cos(hAngle) * hRad;
    helix[i3 + 1] = (t - 0.5) * 8.0 + (rand() - 0.5) * 0.4;
    helix[i3 + 2] = Math.sin(hAngle) * hRad;

    // 3. Systems Dual Connected Clusters (ERP vs Pay Relay nodes)
    const clusterSign = i % 2 === 0 ? -1 : 1;
    const cTheta = rand() * Math.PI * 2;
    const cPhi = Math.acos(2 * rand() - 1);
    const cR = 0.9 + rand() * 1.45;
    const isBridge = i % 7 === 0;
    if (isBridge) {
      const bx = (rand() - 0.5) * 6.0;
      clusters[i3] = bx;
      clusters[i3 + 1] = Math.sin(bx * 0.9) * 0.45 + (rand() - 0.5) * 0.3;
      clusters[i3 + 2] = (rand() - 0.5) * 0.7;
    } else {
      clusters[i3] = clusterSign * 2.75 + cR * Math.sin(cPhi) * Math.cos(cTheta);
      clusters[i3 + 1] = clusterSign * 0.35 + cR * Math.cos(cPhi);
      clusters[i3 + 2] = cR * Math.sin(cPhi) * Math.sin(cTheta);
    }

    // 4. Skills & Contact Open Expansive Nebula Plane
    const cSpreadR = 1.6 + Math.pow(rand(), 0.65) * 7.6;
    const cAngle = rand() * Math.PI * 2;
    constellation[i3] = Math.cos(cAngle) * cSpreadR;
    constellation[i3 + 1] = -0.8 + Math.sin(cSpreadR * 0.65) * 1.1 + (rand() - 0.5) * 2.8;
    constellation[i3 + 2] = Math.sin(cAngle) * cSpreadR - 0.6;
  }

  return { orb, helix, clusters, constellation, randoms };
}

export interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

/**
 * Distributes `count` items evenly on a Fibonacci sphere of radius `radius`.
 */
export function distributeOnSphere(count: number, radius: number): SpherePoint[] {
  if (count <= 0 || radius <= 0) return [];
  const points: SpherePoint[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const angleIncrement = Math.PI * 2 * goldenRatio;

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1 || 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = angleIncrement * i;
    points.push({
      x: Math.cos(theta) * radiusAtY * radius,
      y: y * radius,
      z: Math.sin(theta) * radiusAtY * radius,
    });
  }

  return points;
}
