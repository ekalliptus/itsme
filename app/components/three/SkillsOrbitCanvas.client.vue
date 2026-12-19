<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { TresCanvas } from '@tresjs/core';
import type { SkillItem } from '~/data/skills';
import { useStudioState } from '~/composables/useStudioState';
import SkillsOrbitScene from './SkillsOrbitScene.vue';

defineProps<{
  activeDomain: string;
  reducedMotion?: boolean;
}>();

const { state } = useStudioState();

const containerRef = ref<HTMLElement | null>(null);
const sphereReady = ref(false);
const webglOk = ref(false);
const isVisible = ref(true);
const isMobileCoarse = ref(false);
const dpr = ref(1.4);
const hoveredSkill = ref<SkillItem | null>(null);

let observer: IntersectionObserver | null = null;

function checkSupport() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) {
      webglOk.value = false;
      return;
    }
    webglOk.value = true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
    const isSw = /SwiftShader|llvmpipe|Software Adapter|Microsoft Basic Render/i.test(renderer);
    isMobileCoarse.value = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    dpr.value = isSw ? 1 : Math.min(window.devicePixelRatio || 1, isMobileCoarse.value ? 1.15 : 1.5);
  } catch {
    webglOk.value = false;
  }
}

onMounted(() => {
  checkSupport();
  if (containerRef.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        isVisible.value = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px' }
    );
    observer.observe(containerRef.value);
  }
});

onUnmounted(() => {
  observer?.disconnect();
});
</script>

<template>
  <div
    ref="containerRef"
    id="skills-orbit-container"
    class="relative w-full h-[270px] sm:h-[340px] md:h-[460px]"
    :data-orbit-ready="sphereReady ? 'true' : 'false'"
    aria-label="Interactive 3D skills constellation"
  >
    <TresCanvas
      v-if="webglOk"
      class="w-full h-full block touch-pan-y md:touch-none cursor-grab active:cursor-grabbing"
      :alpha="true"
      :antialias="!isMobileCoarse"
      :clear-alpha="0"
      :dpr="dpr"
      render-mode="always"
      @ready="sphereReady = true"
      @error="webglOk = false"
    >
      <SkillsOrbitScene
        :active-domain="activeDomain"
        :reduced-motion="reducedMotion"
        :is-paused="state.isPaused"
        :is-visible="isVisible"
        @hover-skill="(s) => (hoveredSkill = s)"
      />
    </TresCanvas>

    <div
      v-if="hoveredSkill"
      class="pointer-events-none absolute left-4 bottom-4 px-3.5 py-2 rounded-full border border-[var(--hairline-strong)] bg-[#03040a]/85 backdrop-blur-md text-xs font-mono-tech text-[var(--ink)]"
    >
      {{ hoveredSkill.name }} · <span class="text-[var(--cyan)] uppercase">{{ hoveredSkill.category }}</span>
    </div>

    <div
      v-if="!webglOk"
      class="flex items-center justify-center h-full text-sm text-[var(--ink-sec)] font-mono-tech border border-[var(--hairline)] rounded-2xl"
    >
      WebGL unavailable here. Browse the indexed toolkit alongside.
    </div>
  </div>
</template>
