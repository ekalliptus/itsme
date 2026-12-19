<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useStudioState } from '~/composables/useStudioState';

const { state, markIntroRevealed, markPreloaderDone } = useStudioState();

const visible = ref(true);
const opening = ref(false);
const displayProgress = ref(0);

const paddedProgress = computed(() => String(displayProgress.value).padStart(2, '0'));
const phaseLabel = computed(() => {
  if (displayProgress.value >= 100) return '04 · Entering Portfolio';
  if (displayProgress.value >= 72) return '03 · Calibrating Horizon Core';
  if (displayProgress.value >= 38) return '02 · Compiling WebGL Shaders';
  return '01 · Loading Typography';
});

const MIN_SHOWCASE_MS = 420;
const MAX_CEILING_MS = 1250;

let rafId = 0;
let pauseTimer: ReturnType<typeof setTimeout> | null = null;
let unmountTimer: ReturnType<typeof setTimeout> | null = null;
let safetyTimer: ReturnType<typeof setTimeout> | null = null;
let fontsReady = false;
let smoothProgress = 0;
let startTime = 0;
let lastFrameTime = 0;
let completed = false;

function triggerReveal() {
  if (completed) return;
  completed = true;
  displayProgress.value = 100;
  if (safetyTimer) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }

  pauseTimer = setTimeout(() => {
    opening.value = true;
    markIntroRevealed();
    unmountTimer = setTimeout(() => {
      visible.value = false;
      markPreloaderDone();
    }, 550);
  }, 60);
}

function tick(now: number) {
  const elapsed = now - startTime;
  const dtSec = Math.min(0.15, Math.max(0.008, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  let target = Math.min(52, (elapsed / 260) * 52);

  if (fontsReady) {
    target = Math.max(target, 52 + Math.min(38, Math.max(0, (elapsed - 160) / 240) * 38));
  }

  if (((fontsReady || state.horizonReady) && elapsed >= MIN_SHOWCASE_MS) || elapsed >= MAX_CEILING_MS) {
    target = 100;
  }

  const rate = target === 100 ? 18 : 11;
  const factor = 1 - Math.exp(-dtSec * rate);
  smoothProgress += (target - smoothProgress) * factor;
  displayProgress.value = Math.min(100, Math.round(smoothProgress));

  if ((target === 100 && smoothProgress >= 99.0) || elapsed >= MAX_CEILING_MS + 200) {
    triggerReveal();
    return;
  }

  rafId = requestAnimationFrame(tick);
}

onMounted(() => {
  startTime = performance.now();
  lastFrameTime = startTime;
  safetyTimer = setTimeout(() => triggerReveal(), MAX_CEILING_MS + 300);

  const fontPromise =
    typeof document !== 'undefined' && document.fonts?.ready
      ? document.fonts.ready.catch(() => {})
      : Promise.resolve();

  Promise.race([
    fontPromise,
    new Promise((resolve) => setTimeout(resolve, 700)),
  ]).then(() => {
    fontsReady = true;
  });

  rafId = requestAnimationFrame(tick);
});

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
  if (pauseTimer) clearTimeout(pauseTimer);
  if (unmountTimer) clearTimeout(unmountTimer);
  if (safetyTimer) clearTimeout(safetyTimer);
});
</script>

<template>
  <div
    v-if="visible"
    id="studio-preloader"
    role="status"
    aria-live="polite"
    aria-label="Initializing Haikal Akhalul Azhar Portfolio"
    class="fixed inset-0 z-[950] flex items-center justify-center overflow-hidden"
    :class="opening ? 'pointer-events-none' : ''"
  >
    <!-- Dual Obsidian Split Shutters -->
    <div
      class="fixed inset-x-0 top-0 h-[51%] bg-[#03040a] transition-transform duration-[520ms] ease-[cubic-bezier(0.77,0,0.175,1)]"
      :class="opening ? '-translate-y-full' : 'translate-y-0'"
      aria-hidden="true"
    />
    <div
      class="fixed inset-x-0 bottom-0 h-[51%] bg-[#03040a] transition-transform duration-[520ms] ease-[cubic-bezier(0.77,0,0.175,1)]"
      :class="opening ? 'translate-y-full' : 'translate-y-0'"
      aria-hidden="true"
    />

    <!-- Subtle cosmic radiance inside preloader backdrop -->
    <div
      class="pointer-events-none fixed inset-0 transition-opacity duration-300"
      :class="opening ? 'opacity-0' : 'opacity-100'"
      style="background: radial-gradient(ellipse 85% 45% at 50% 94%, rgba(92, 225, 255, 0.14), rgba(139, 164, 255, 0.08) 42%, transparent 74%);"
      aria-hidden="true"
    />

    <!-- Centered Gyroscopic Astrolabe Stage + Telemetry -->
    <div
      class="relative z-10 flex flex-col items-center text-center gap-5 w-[min(340px,88vw)] transition-[opacity,transform] duration-300 ease-out"
      :class="opening ? 'opacity-0 scale-95' : 'opacity-100 scale-100'"
    >
      <div class="relative w-32 h-32 grid place-items-center">
        <svg
          class="absolute inset-0 w-32 h-32 overflow-visible preloader-spin-cw"
          viewBox="0 0 112 112"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="56" cy="56" r="52" stroke="rgba(92,225,255,0.24)" stroke-width="1" />
          <circle
            cx="56"
            cy="56"
            r="52"
            stroke="#5ce1ff"
            stroke-width="1.6"
            stroke-dasharray="78 248"
            stroke-linecap="round"
          />
          <circle cx="108" cy="56" r="2.5" fill="#5ce1ff" />
        </svg>

        <svg
          class="absolute inset-0 w-32 h-32 overflow-visible preloader-spin-ccw"
          viewBox="0 0 112 112"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="56"
            cy="56"
            r="41"
            stroke="#f2c98a"
            stroke-width="1.25"
            stroke-dasharray="52 206"
            stroke-linecap="round"
            opacity="0.82"
          />
          <circle cx="56" cy="15" r="2.2" fill="#f2c98a" />
        </svg>

        <img
          src="/img/brand/logo-mark-dark.webp"
          alt="Haikal Akhalul Azhar portrait emblem"
          width="64"
          height="64"
          decoding="sync"
          class="relative w-16 h-16 rounded-full object-cover ring-1 ring-[var(--cyan)]/60"
        />
      </div>

      <p class="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--ink)]">
        Haikal Akhalul Azhar
      </p>

      <p id="preloader-percent" class="font-display text-4xl font-extrabold tracking-tight text-[var(--ink)] tabular-nums leading-none">
        {{ paddedProgress }}<span class="text-[var(--cyan)] text-xl ml-0.5">%</span>
      </p>

      <div class="w-full h-[3px] rounded-full bg-[#a4b5d1]/16 overflow-hidden" aria-hidden="true">
        <div
          class="h-full rounded-full transition-[width] duration-150 ease-out"
          :style="{
            width: `${displayProgress}%`,
            background: 'linear-gradient(90deg, #8ba4ff, #5ce1ff, #f2c98a)',
          }"
        />
      </div>

      <p id="preloader-phase" class="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-sec)] tabular-nums">
        {{ phaseLabel }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.preloader-spin-cw {
  animation: ekPreloaderCw 6.4s linear infinite;
}

.preloader-spin-ccw {
  animation: ekPreloaderCcw 4.6s linear infinite;
}

@keyframes ekPreloaderCw {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes ekPreloaderCcw {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}
</style>
