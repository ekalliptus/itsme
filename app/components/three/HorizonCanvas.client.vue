<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { TresCanvas } from '@tresjs/core';
import { useStudioState } from '~/composables/useStudioState';
import HorizonScene from './HorizonScene.vue';

const { state, setPointer } = useStudioState();

const webglSupported = ref(false);
const mountCanvas = ref(false);
const isMobileCoarse = ref(false);
const particleCount = ref(12000);
const targetDpr = ref(1.5);
const hasSaveData = ref(false);
let mountRaf = 0;

function detectRendererProfile() {
  try {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      hasSaveData.value = true;
      return;
    }
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) {
      webglSupported.value = false;
      return;
    }
    webglSupported.value = true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    const isSoftware = /SwiftShader|llvmpipe|Software Adapter|Microsoft Basic Render/i.test(rendererStr);
    if (isSoftware) {
      particleCount.value = 3500;
      targetDpr.value = 0.85;
    } else {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      isMobileCoarse.value = coarse || window.innerWidth < 768;
      particleCount.value = isMobileCoarse.value ? 3600 : 12000;
      targetDpr.value = Math.min(window.devicePixelRatio || 1, isMobileCoarse.value ? 1.15 : 1.5);
    }
  } catch {
    webglSupported.value = false;
  }
}

let lastPtrX = 0;
let lastPtrY = 0;
let lastMoveTime = 0;

function onPointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch' || state.isPaused || state.reducedMotion) return;
  const w = Math.max(window.innerWidth, 1);
  const h = Math.max(window.innerHeight, 1);
  const nx = (e.clientX / w) * 2 - 1;
  const ny = -((e.clientY / h) * 2 - 1);

  const now = performance.now();
  const dt = Math.max(8, now - lastMoveTime);
  const dist = Math.hypot(nx - lastPtrX, ny - lastPtrY);
  const speed = Math.min(1.5, (dist / dt) * 60);

  lastPtrX = nx;
  lastPtrY = ny;
  lastMoveTime = now;
  setPointer(nx, ny, speed);
}

function onWindowBlur() {
  setPointer(0, 0, 0);
}

function onVisibilityChange() {
  if (document.hidden) setPointer(0, 0, 0);
}

function onCanvasReady() {
  state.horizonReady = true;
}

function onCanvasError() {
  webglSupported.value = false;
  state.horizonReady = false;
}

onMounted(() => {
  mountRaf = requestAnimationFrame(() => {
    detectRendererProfile();
    mountCanvas.value = true;
  });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('blur', onWindowBlur, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange, { passive: true });
});

onUnmounted(() => {
  if (mountRaf) cancelAnimationFrame(mountRaf);
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('blur', onWindowBlur);
  document.removeEventListener('visibilitychange', onVisibilityChange);
});
</script>

<template>
  <div
    id="horizon-stage"
    class="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    :data-horizon-ready="state.horizonReady ? 'true' : 'false'"
    aria-hidden="true"
  >
    <!-- Atmospheric CSS horizon fallback & subtle radiance layer -->
    <div
      class="absolute inset-0 transition-opacity duration-700"
      :class="state.horizonReady ? 'opacity-25' : 'opacity-80'"
      style="background: radial-gradient(ellipse 85% 48% at 50% 82%, rgba(92, 225, 255, 0.22), rgba(139, 164, 255, 0.12) 40%, transparent 72%);"
    />

    <TresCanvas
      v-if="mountCanvas && webglSupported && !hasSaveData"
      class="w-full h-full block"
      :alpha="true"
      :antialias="!isMobileCoarse"
      power-preference="high-performance"
      :dpr="targetDpr"
      :clear-alpha="0"
      render-mode="always"
      @ready="onCanvasReady"
      @error="onCanvasError"
    >
      <HorizonScene :particle-count="particleCount" />
    </TresCanvas>

    <!-- Mobile readability scrim keeps typography and chips crisp over starfield particles -->
    <div
      class="absolute inset-0 bg-[#03040a]/42 md:bg-transparent pointer-events-none"
      aria-hidden="true"
    />
  </div>
</template>
