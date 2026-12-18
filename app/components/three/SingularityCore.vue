<script setup lang="ts">
import { onUnmounted } from 'vue';
import * as THREE from 'three';
import { useLoop } from '@tresjs/core';
import { useStudioState } from '~/composables/useStudioState';

const { state, chapter, motionScale } = useStudioState();
const { onBeforeRender } = useLoop();

const coreGeo = new THREE.IcosahedronGeometry(1.04, 32);
const uniforms = {
  uTime: { value: 0 },
  uPointer: { value: new THREE.Vector2(0, 0) },
  uStrength: { value: 1 },
};

const coreMat = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: true,
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform vec2 uPointer;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    varying float vRipple;

    void main() {
      vec3 p = position;
      float n =
        sin(p.x * 3.4 + uTime * 1.55) * 0.085 +
        cos(p.y * 3.9 - uTime * 1.35) * 0.085 +
        sin(p.z * 3.2 + uTime * 1.2) * 0.07;
      p += normal * (n + (uPointer.x * p.x + uPointer.y * p.y) * 0.045);
      vRipple = n;
      vec4 wp = modelMatrix * vec4(p, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uStrength;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    varying float vRipple;

    void main() {
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float fresnel = pow(1.0 - clamp(dot(normalize(vNormal), viewDir), 0.0, 1.0), 2.8);

      // Deep obsidian interior keeps overlaid headline typography >12:1 legible
      vec3 obsidianCore = vec3(0.015, 0.025, 0.06);
      vec3 cyanEdge = vec3(0.36, 0.88, 1.0);
      vec3 indigoEdge = vec3(0.54, 0.64, 1.0);
      vec3 goldEdge = vec3(0.95, 0.79, 0.54);

      float scanWave = 0.5 + 0.5 * sin(vWorldPos.y * 3.2 - uTime * 2.1 + vWorldPos.x * 1.6);
      vec3 edgeCol = mix(cyanEdge, indigoEdge, scanWave * 0.55);
      edgeCol = mix(edgeCol, goldEdge, smoothstep(-0.04, 0.11, vRipple));
      vec3 col = mix(obsidianCore, edgeCol, fresnel * 0.94);
      float alpha = (0.36 + fresnel * 0.64) * uStrength;
      gl_FragColor = vec4(col, alpha);
    }
  `,
});

const coreMesh = new THREE.Mesh(coreGeo, coreMat);

// Translucent geodesic cage counter-rotating around core
const cageBaseGeo = new THREE.IcosahedronGeometry(1.26, 1);
const cageGeo = new THREE.EdgesGeometry(cageBaseGeo);
const cageMat = new THREE.LineBasicMaterial({
  color: 0x5ce1ff,
  transparent: true,
  opacity: 0.24,
  blending: THREE.AdditiveBlending,
});
const cageMesh = new THREE.LineSegments(cageGeo, cageMat);

// Dual orbiting gyroscope rings (cyan outer + stardust gold inner)
const outerRingGeo = new THREE.TorusGeometry(1.52, 0.014, 16, 128);
const outerRingMat = new THREE.MeshBasicMaterial({
  color: 0x5ce1ff,
  transparent: true,
  opacity: 0.52,
  blending: THREE.AdditiveBlending,
});
const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);

const innerRingGeo = new THREE.TorusGeometry(1.34, 0.011, 16, 128);
const innerRingMat = new THREE.MeshBasicMaterial({
  color: 0xf2c98a,
  transparent: true,
  opacity: 0.46,
  blending: THREE.AdditiveBlending,
});
const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);

const coreGroup = new THREE.Group();
coreGroup.add(coreMesh, cageMesh, outerRingMesh, innerRingMesh);
coreGroup.position.set(0, 0.12, -0.4);

let simTime = 0;
let coreX = 0;
let coreY = 0.12;
let coreScale = 0.62;
let coreStrength = 1;

onBeforeRender(({ delta }) => {
  const simDt = Math.min(delta, 0.05);
  const convDt = Math.min(delta, 0.35);
  const paused = state.isPaused;
  if (!paused) {
    simTime += simDt * motionScale.value;
  }
  const ch = chapter.value.id;
  const smooth = paused ? 1 : 1 - Math.exp(-convDt * 10);

  const targetX = ch === 'hero' ? 0 : ch === 'practice' ? 2.5 : ch === 'systems' ? 0.0 : ch === 'work' ? 3.1 : ch === 'skills' ? -2.35 : 1.85;
  const targetY = ch === 'hero' ? 0.12 : ch === 'practice' ? 0.65 : ch === 'systems' ? 0.25 : ch === 'work' ? 0.85 : ch === 'skills' ? -0.35 : -0.45;
  const targetScale = ch === 'hero' ? 1.0 : ch === 'practice' ? 0.78 : ch === 'systems' ? 0.54 : ch === 'work' ? 0.72 : ch === 'skills' ? 0.52 : 0.82;
  const targetStrength = ch === 'hero' ? 1 : ch === 'skills' ? 0.45 : ch === 'contact' ? 0.86 : 0.68;

  coreX += (targetX - coreX) * smooth;
  coreY += (targetY - coreY) * smooth;
  const desiredScale = state.introRevealed ? targetScale : 0.62;
  const scaleRate = state.introRevealed && Math.abs(desiredScale - coreScale) > 0.05 ? 4.2 : 10;
  const scaleSmooth = paused ? 1 : 1 - Math.exp(-convDt * scaleRate);
  coreScale += (desiredScale - coreScale) * scaleSmooth;
  coreStrength += (targetStrength - coreStrength) * smooth;

  const hoverY = paused ? 0 : Math.sin(simTime * 1.25) * 0.16;
  coreGroup.position.set(coreX, coreY + hoverY, -0.4);
  coreGroup.rotation.y = state.pointerX * 0.24;
  coreGroup.rotation.x = -state.pointerY * 0.16;
  coreGroup.scale.setScalar(coreScale);

  coreMesh.rotation.y = simTime * 0.34;
  coreMesh.rotation.x = simTime * 0.22;

  cageMesh.rotation.y = -simTime * 0.32;
  cageMesh.rotation.x = simTime * 0.2;
  cageMesh.scale.setScalar(1 + Math.sin(simTime * 1.4) * 0.035);

  outerRingMesh.rotation.x = Math.PI * 0.36 + simTime * 0.42;
  outerRingMesh.rotation.y = simTime * 0.58;

  innerRingMesh.rotation.x = -Math.PI * 0.32 - simTime * 0.52;
  innerRingMesh.rotation.z = simTime * 0.38;

  uniforms.uTime.value = simTime;
  uniforms.uPointer.value.set(state.pointerX, state.pointerY);
  uniforms.uStrength.value = coreStrength;
  cageMat.opacity = 0.24 * coreStrength;
  outerRingMat.opacity = 0.52 * coreStrength;
  innerRingMat.opacity = 0.46 * coreStrength;
});

onUnmounted(() => {
  coreGeo.dispose();
  coreMat.dispose();
  cageBaseGeo.dispose();
  cageGeo.dispose();
  cageMat.dispose();
  outerRingGeo.dispose();
  outerRingMat.dispose();
  innerRingGeo.dispose();
  innerRingMat.dispose();
});
</script>

<template>
  <primitive :object="coreGroup" />
</template>
