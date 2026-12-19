<script setup lang="ts">
import { Pause, Play, Sparkles } from 'lucide-vue-next';
import { useStudioState } from '~/composables/useStudioState';

const { state, chapter, triggerPulse, togglePause } = useStudioState();
</script>

<template>
  <aside
    v-show="!state.mobileMenuOpen && !state.selectedProject"
    id="stage-hud"
    class="fixed inset-x-3 bottom-[max(0.65rem,env(safe-area-inset-bottom))] md:inset-x-auto md:right-6 md:bottom-6 z-40 flex items-center justify-between md:justify-start gap-2 md:gap-3 px-3 py-1 md:pl-3.5 md:pr-1.5 rounded-full border border-[var(--hairline-strong)] bg-[#040712]/96 shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md"
    aria-label="Interactive WebGL stage telemetry"
  >
    <div class="flex items-center gap-2 min-w-0">
      <span
        class="h-2 w-2 rounded-full shrink-0 transition-colors"
        :class="state.isPaused ? 'bg-[var(--gold)]' : 'bg-[var(--cyan)]'"
        aria-hidden="true"
      />
      <span id="hud-chapter-label" class="font-mono-tech text-[10px] sm:text-[11px] tracking-wider text-[var(--ink-sec)] whitespace-nowrap truncate">
        {{ chapter.label }}
      </span>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <button
        id="hud-pulse-btn"
        type="button"
        class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full border border-[var(--hairline)] bg-[#080d1b]/90 text-[11px] sm:text-xs font-mono-tech text-[var(--cyan)] hover:border-[var(--cyan)] hover:bg-[var(--cyan)]/10"
        aria-label="Send radial energy pulse across 3D particles"
        @click="triggerPulse"
      >
        <Sparkles class="w-3.5 h-3.5" aria-hidden="true" />
        <span>Pulse</span>
      </button>

      <button
        id="hud-motion-btn"
        type="button"
        class="studio-press inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[var(--hairline)] bg-[#080d1b]/90 text-[var(--ink)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
        :aria-pressed="state.isPaused ? 'true' : 'false'"
        :aria-label="state.isPaused ? 'Resume 3D horizon motion' : 'Pause 3D horizon motion'"
        @click="togglePause"
      >
        <Play v-if="state.isPaused" class="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        <Pause v-else class="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  </aside>
</template>
