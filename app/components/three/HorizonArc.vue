<script setup lang="ts">
import { onUnmounted } from 'vue';
import * as THREE from 'three';
import { useLoop } from '@tresjs/core';
import { useStudioState } from '~/composables/useStudioState';

const { state, chapter, motionScale } = useStudioState();
const { onBeforeRender } = useLoop();

const arcGeo = new THREE.SphereGeometry(5.6, 64, 48);
const uniforms = {
  uTime: { value: 0 },
  uFade: { value: 1 },
};

const arcMat = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.FrontSide,
  vertexShader: /* glsl */ `
    varying vec3 vNormalWorld;
    varying vec3 vViewDir;

    void main() {
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vNormalWorld = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - worldPos.xyz);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uFade;
    varying vec3 vNormalWorld;
    varying vec3 vViewDir;

    void main() {
      float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 4.2);
      float fineEdge = pow(1.0 - ndotv, 11.0);

      // Focus glow cleanly along the upper planetary horizon limb
      float topMask = smoothstep(-0.05, 0.72, vNormalWorld.y);

      vec3 deepIndigo = vec3(0.32, 0.44, 0.92);
      vec3 cyan = vec3(0.36, 0.88, 1.0);
      vec3 gold = vec3(0.95, 0.79, 0.54);

      float wave = 0.78 + 0.22 * sin(vNormalWorld.x * 5.2 - uTime * 1.45) * cos(vNormalWorld.z * 3.0 + uTime * 0.95);
      vec3 col = mix(deepIndigo, cyan, rim);
      col = mix(col, gold, fineEdge * 0.78);

      float alpha = (rim * 0.56 + fineEdge * 0.72) * topMask * uFade * wave;
      gl_FragColor = vec4(col, alpha);
    }
  `,
});

const arcMesh = new THREE.Mesh(arcGeo, arcMat);
arcMesh.position.set(0, -6.15, -3.4);

let simTime = 0;

onBeforeRender(({ delta }) => {
  const simDt = Math.min(delta, 0.05);
  const convDt = Math.min(delta, 0.35);
  const paused = state.isPaused;
  if (!paused) {
    simTime += simDt * motionScale.value;
  }
  const drop = chapter.value.arcDrop;
  const k = paused ? 1 : 1 - Math.exp(-convDt * 9);
  const breathe = paused ? 0 : Math.sin(simTime * 0.85) * 0.1;
  const targetY = -6.0 - drop * 2.1 + breathe;
  const targetFade = Math.max(0.24, 1 - drop * 0.6);
  arcMesh.position.y += (targetY - arcMesh.position.y) * k;
  uniforms.uTime.value = simTime;
  uniforms.uFade.value += (targetFade - uniforms.uFade.value) * k;
});

onUnmounted(() => {
  arcGeo.dispose();
  arcMat.dispose();
});
</script>

<template>
  <primitive :object="arcMesh" />
</template>
