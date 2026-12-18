import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeChapterState, distributeOnSphere, generateMorphTargets } from '../app/utils/horizon-math.ts';
import { ENGINEERING_LAYERS, FLAGSHIP_SYSTEMS } from '../app/data/systems.ts';

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) results.push(...walkFiles(full));
    else results.push(full);
  }
  return results;
}

describe('Horizon 3D Math & Production Systems', () => {
  it('computes normalized morph weights and distinct chapter states across 0..1 scroll', () => {
    const samples = [0, 0.2, 0.4, 0.56, 0.72, 0.92].map((p) => computeChapterState(p));
    for (const ch of samples) {
      const sum = ch.morphWeights.reduce((acc, v) => acc + v, 0);
      expect(sum).toBeCloseTo(1, 5);
      expect(Number.isFinite(ch.camX)).toBe(true);
      expect(Number.isFinite(ch.camZ)).toBe(true);
    }
    expect(new Set(samples.map((s) => s.id)).size).toBe(6);
  });

  it('generates valid morph attribute buffers without NaN', () => {
    const count = 120;
    const buffers = generateMorphTargets(count);
    expect(buffers.orb.length).toBe(count * 3);
    expect(buffers.helix.length).toBe(count * 3);
    expect(buffers.clusters.length).toBe(count * 3);
    expect(buffers.constellation.length).toBe(count * 3);
    expect(buffers.randoms.length).toBe(count);
    for (const arr of [buffers.orb, buffers.helix, buffers.clusters, buffers.constellation, buffers.randoms]) {
      expect(arr.every((v) => Number.isFinite(v))).toBe(true);
    }
  });

  it('distributes Fibonacci sphere points accurately around target radius', () => {
    const pts = distributeOnSphere(48, 190);
    expect(pts).toHaveLength(48);
    for (const p of pts) {
      const dist = Math.hypot(p.x, p.y, p.z);
      expect(dist).toBeCloseTo(190, 4);
    }
  });

  it('ships factual flagship system definitions and engineering layers', () => {
    expect(FLAGSHIP_SYSTEMS.length).toBe(2);
    expect(FLAGSHIP_SYSTEMS[0].livePortalUrl).toBe('https://my.ekalliptus.com');
    expect(ENGINEERING_LAYERS).toHaveLength(3);
  });

  it('contains zero em-dash characters anywhere in app/ source files', () => {
    const files = walkFiles('app');
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      expect(content).not.toContain('\u2014');
    }
  });
});
