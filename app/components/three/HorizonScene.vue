<script setup lang="ts">
import { shallowRef, watch } from 'vue';
import { useLoop, useTres } from '@tresjs/core';
import { useStudioState } from '~/composables/useStudioState';
import ParticleHorizon from './ParticleHorizon.vue';
import HorizonArc from './HorizonArc.vue';
import SingularityCore from './SingularityCore.vue';

defineProps<{
  particleCount: number;
}>();

const { state, chapter, motionScale } = useStudioState();
const { invalidate } = useTres();
const { onBeforeRender, start, stop } = useLoop();

const cameraRef = shallowRef();
let camX = 0;
let camY = 1.45;
let camZ = 12.6;
let lookY = -0.15;
let simTime = 0;

watch(
  () => state.isPaused,
  (paused) => {
    if (paused) stop();
    else start();
  }
);

watch(
  () => [state.scrollProgress, state.isPaused],
  () => {
    invalidate();
  }
);

onBeforeRender(({ delta }) => {
  const cam = cameraRef.value;
  if (!cam) return;
  const simDt = Math.min(delta, 0.05);
  const convDt = Math.min(delta, 0.35);
  const target = chapter.value;
  const paused = state.isPaused;
  if (!paused) {
    simTime += simDt * motionScale.value;
  }

  const breatheX = paused ? 0 : Math.sin(simTime * 0.48) * 0.34;
  const breatheY = paused ? 0 : Math.cos(simTime * 0.38) * 0.2;
  const ptrXOffset = paused ? 0 : state.pointerX * 0.85;
  const ptrYOffset = paused ? 0 : -state.pointerY * 0.5;

  const targetCamX = state.introRevealed ? target.camX + breatheX + ptrXOffset : ptrXOffset * 0.25;
  const targetCamY = state.introRevealed ? target.camY + breatheY + ptrYOffset : 1.45;
  const targetCamZ = state.introRevealed ? target.camZ : 12.6;
  const camRate = state.introRevealed && Math.abs(targetCamZ - camZ) > 0.35 ? 3.8 : 9;
  const smooth = paused ? 1 : 1 - Math.exp(-convDt * camRate);

  camX += (targetCamX - camX) * smooth;
  camY += (targetCamY - camY) * smooth;
  camZ += (targetCamZ - camZ) * smooth;
  lookY += (target.lookY - lookY) * smooth;

  cam.position.set(camX, camY, camZ);
  cam.lookAt(target.lookX, lookY, target.lookZ);
});
</script>

<template>
  <TresPerspectiveCamera ref="cameraRef" :fov="44" :near="0.1" :far="100" :position="[0, 1.45, 12.6]" />
  <HorizonArc />
  <SingularityCore />
  <ParticleHorizon :particle-count="particleCount" />
</template>
