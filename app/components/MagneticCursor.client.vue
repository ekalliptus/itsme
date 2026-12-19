<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useStudioState } from '~/composables/useStudioState';

const { state } = useStudioState();
const visible = ref(false);
const ringStyle = ref({ transform: 'translate3d(-100px, -100px, 0)' });
const dotStyle = ref({ transform: 'translate3d(-100px, -100px, 0)' });

let targetX = -100;
let targetY = -100;
let curX = -100;
let curY = -100;
let rafId = 0;
let enabled = false;

function scheduleTick() {
  if (!rafId) rafId = requestAnimationFrame(tick);
}

function onMove(e: PointerEvent) {
  if (e.pointerType === 'touch') {
    visible.value = false;
    return;
  }
  const wasHidden = !visible.value;
  visible.value = true;
  targetX = e.clientX;
  targetY = e.clientY;
  if (wasHidden) {
    curX = targetX;
    curY = targetY;
  }
  scheduleTick();
}

function onLeave() {
  visible.value = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function tick() {
  rafId = 0;
  if (!visible.value) return;
  const dx = targetX - curX;
  const dy = targetY - curY;
  curX += dx * 0.45;
  curY += dy * 0.45;
  dotStyle.value = { transform: `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)` };
  ringStyle.value = { transform: `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)` };
  if (Math.hypot(dx, dy) >= 0.15) {
    rafId = requestAnimationFrame(tick);
  }
}

onMounted(() => {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHover) return;

  enabled = true;
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('scroll', onLeave, { passive: true });
  window.addEventListener('blur', onLeave, { passive: true });
});

onUnmounted(() => {
  if (!enabled) return;
  if (rafId) cancelAnimationFrame(rafId);
  window.removeEventListener('pointermove', onMove);
  window.removeEventListener('scroll', onLeave);
  window.removeEventListener('blur', onLeave);
});
</script>

<template>
  <div class="magnetic-cursor-root fixed inset-0 z-[900] pointer-events-none" aria-hidden="true">
    <div
      v-show="visible"
      class="fixed top-0 left-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200"
      :class="
        state.cursorActive
          ? 'w-20 h-9 bg-[#03040a]/85 border-[var(--cyan)] backdrop-blur-md'
          : 'w-8 h-8 border-[var(--cyan)]/45 bg-transparent'
      "
      :style="ringStyle"
    >
      <span
        v-if="state.cursorActive"
        class="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--cyan)] font-medium"
      >
        {{ state.cursorLabel }}
      </span>
    </div>
    <div
      v-show="visible && !state.cursorActive"
      class="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[var(--cyan)]"
      :style="dotStyle"
    />
  </div>
</template>
