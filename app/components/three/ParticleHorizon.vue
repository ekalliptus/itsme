<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue';
import * as THREE from 'three';
import { useLoop, useTres } from '@tresjs/core';
import { generateMorphTargets } from '~/utils/horizon-math';
import { useStudioState } from '~/composables/useStudioState';

const props = defineProps<{
  particleCount: number;
}>();

const { state, chapter, motionScale } = useStudioState();
const { invalidate } = useTres();
const { onBeforeRender } = useLoop();

const morph = generateMorphTargets(props.particleCount);
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(morph.orb, 3));
geometry.setAttribute('aHelix', new THREE.BufferAttribute(morph.helix, 3));
geometry.setAttribute('aCluster', new THREE.BufferAttribute(morph.clusters, 3));
geometry.setAttribute('aConstellation', new THREE.BufferAttribute(morph.constellation, 3));
geometry.setAttribute('aRandom', new THREE.BufferAttribute(morph.randoms, 1));

const uniforms = {
  uTime: { value: 0 },
  uWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
  uPointer: { value: new THREE.Vector2(0, 0) },
  uPointerSpeed: { value: 0 },
  uPulseRadius: { value: -1 },
  uPulseAlpha: { value: 0 },
  uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1 },
};

const material = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */ `
    attribute vec3 aHelix;
    attribute vec3 aCluster;
    attribute vec3 aConstellation;
    attribute float aRandom;

    uniform float uTime;
    uniform vec4 uWeights;
    uniform vec2 uPointer;
    uniform float uPointerSpeed;
    uniform float uPulseRadius;
    uniform float uPulseAlpha;
    uniform float uPixelRatio;

    varying float vMix;
    varying float vAlpha;
    varying float vPulseHit;
    varying float vCursorHit;

    void main() {
      vec3 basePos =
        position * uWeights.x +
        aHelix * uWeights.y +
        aCluster * uWeights.z +
        aConstellation * uWeights.w;

      // Continuous Keplerian orbital swirl around Y axis
      float spinAngle = uTime * (0.14 + (1.0 - aRandom) * 0.16);
      float cs = cos(spinAngle);
      float sn = sin(spinAngle);
      float spunX = basePos.x * cs - basePos.z * sn;
      float spunZ = basePos.x * sn + basePos.z * cs;
      basePos.x = spunX;
      basePos.z = spunZ;

      // Fluid multi-harmonic organic drift
      float phase = aRandom * 6.28318;
      vec3 drift = vec3(
        sin(uTime * 0.95 + basePos.y * 1.1 + phase),
        cos(uTime * 0.82 + basePos.z * 1.1 + phase),
        sin(uTime * 0.88 + basePos.x * 1.1 + phase)
      ) * (0.18 + aRandom * 0.16);

      vec3 p = basePos + drift;

      // Responsive cursor vortex repulsion in screen space projection
      vec2 cursorWorld = uPointer * vec2(4.2, 2.5);
      vec2 delta = p.xy - cursorWorld;
      float dist = length(delta);
      float influence = smoothstep(3.2, 0.0, dist);
      vec2 pushDir = dist > 0.001 ? normalize(delta) : vec2(0.0, 1.0);
      vec2 swirlDir = vec2(-pushDir.y, pushDir.x);

      p.xy += pushDir * influence * (0.75 + uPointerSpeed * 0.65);
      p.xy += swirlDir * influence * 0.55;
      p.z += influence * 1.05;

      // Shockwave pulse expanding outward on HUD action / drawer open
      float radialDist = length(p.xy);
      float waveBand = exp(-pow((radialDist - uPulseRadius) * 1.4, 2.0)) * uPulseAlpha;
      p += normalize(p + vec3(0.0001)) * waveBand * 0.55;

      vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mvPos;

      float sizeBase = mix(18.0, 42.0, aRandom);
      gl_PointSize = clamp((sizeBase * uPixelRatio / max(1.0, -mvPos.z)) * (1.0 + influence * 0.72 + waveBand * 0.9), 2.2, 11.5);

      vMix = aRandom;
      vAlpha = (0.58 + 0.42 * aRandom) * (0.9 + 0.25 * influence);
      vPulseHit = waveBand;
      vCursorHit = influence;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying float vMix;
    varying float vAlpha;
    varying float vPulseHit;
    varying float vCursorHit;

    void main() {
      vec2 c = gl_PointCoord - vec2(0.5);
      float d = length(c);
      if (d > 0.5) discard;

      float glow = pow(smoothstep(0.5, 0.0, d), 1.35);
      float twinkle = 0.72 + 0.28 * sin(uTime * (2.2 + vMix * 3.2) + vMix * 37.0);
      vec3 cyan = vec3(0.36, 0.88, 1.0);
      vec3 indigo = vec3(0.54, 0.64, 1.0);
      vec3 gold = vec3(0.95, 0.79, 0.54);

      vec3 col = mix(indigo, cyan, smoothstep(0.15, 0.78, vMix));
      if (vMix > 0.88) col = mix(cyan, gold, (vMix - 0.88) / 0.12);
      col = mix(col, gold, clamp(vPulseHit * 0.8 + vCursorHit * 0.55, 0.0, 1.0));

      gl_FragColor = vec4(col, glow * vAlpha * twinkle);
    }
  `,
});

const pointsObj = new THREE.Points(geometry, material);

let pulseAge = 99;
let lastPulseSeq = state.pulseSeq;
let currentWeights = [1, 0, 0, 0];
let smoothPtrX = 0;
let smoothPtrY = 0;
let smoothSpeed = 0;
let simTime = 0;
let renderTicks = 0;

watch(
  () => state.pulseSeq,
  (seq) => {
    if (seq !== lastPulseSeq) {
      lastPulseSeq = seq;
      pulseAge = 0;
      invalidate();
    }
  }
);

watch(
  () => [state.scrollProgress, state.activeSection],
  () => {
    if (state.isPaused) {
      const target = chapter.value.morphWeights;
      uniforms.uWeights.value.set(target[0], target[1], target[2], target[3]);
      invalidate();
    }
  }
);

onBeforeRender(({ delta }) => {
  const simDt = Math.min(delta, 0.05);
  const convDt = Math.min(delta, 0.35);
  const paused = state.isPaused;
  if (!paused) {
    simTime += simDt * motionScale.value;
  }

  const targetW = chapter.value.morphWeights;
  const k = paused ? 1 : 1 - Math.exp(-convDt * 12);
  for (let i = 0; i < 4; i++) {
    currentWeights[i] += (targetW[i] - currentWeights[i]) * k;
  }

  smoothPtrX += (state.pointerX - smoothPtrX) * (1 - Math.exp(-convDt * 9));
  smoothPtrY += (state.pointerY - smoothPtrY) * (1 - Math.exp(-convDt * 9));
  smoothSpeed += (state.pointerSpeed - smoothSpeed) * (1 - Math.exp(-convDt * 8));

  if (pulseAge < 1.8) {
    pulseAge += convDt;
    uniforms.uPulseRadius.value = pulseAge * 4.8;
    uniforms.uPulseAlpha.value = Math.max(0, 1 - pulseAge / 1.8);
  } else {
    uniforms.uPulseAlpha.value = 0;
  }

  // Distinct spatial framing per morphed shape + continuous gentle cosmic tilt sway
  const targetRotY = targetW[1] * 0.42 + targetW[3] * -0.25;
  const targetPosX = targetW[1] * 0.85 - targetW[2] * 0.15;
  pointsObj.rotation.y += (targetRotY - pointsObj.rotation.y) * k;
  pointsObj.rotation.z = Math.sin(simTime * 0.35) * 0.08;
  pointsObj.rotation.x = Math.cos(simTime * 0.28) * 0.06;
  pointsObj.position.x += (targetPosX - pointsObj.position.x) * k;

  uniforms.uTime.value = simTime;
  uniforms.uWeights.value.set(currentWeights[0], currentWeights[1], currentWeights[2], currentWeights[3]);
  uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
  uniforms.uPointerSpeed.value = smoothSpeed;

  renderTicks += 1;
  if (typeof document !== 'undefined' && (renderTicks <= 4 || renderTicks % 3 === 0 || Math.abs(targetW[0] - currentWeights[0]) > 0.02)) {
    const stageEl = document.getElementById('horizon-stage');
    if (stageEl) {
      stageEl.setAttribute('data-render-ticks', String(renderTicks));
      stageEl.setAttribute('data-sim-time', simTime.toFixed(2));
      stageEl.setAttribute(
        'data-morph-weights',
        currentWeights.map((w) => w.toFixed(2)).join(',')
      );
    }
  }
});

const pointsCountLabel = computed(() => `${props.particleCount} particles`);

onUnmounted(() => {
  geometry.dispose();
  material.dispose();
});
</script>

<template>
  <primitive :object="pointsObj" :name="pointsCountLabel" />
</template>
