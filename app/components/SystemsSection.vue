<script setup lang="ts">
import { computed } from 'vue';
import { ArrowUpRight, Layers } from 'lucide-vue-next';
import { FLAGSHIP_SYSTEMS } from '~/data/systems';
import { useStudioState } from '~/composables/useStudioState';

const { state, triggerPulse, setCursorHint } = useStudioState();
const activeSystem = computed(() => FLAGSHIP_SYSTEMS[state.activeSystemIndex] || FLAGSHIP_SYSTEMS[0]);

function selectSystem(index: number) {
  state.activeSystemIndex = index;
  triggerPulse();
}
</script>

<template>
  <section
    id="systems"
    class="relative pt-14 pb-20 sm:pt-16 sm:pb-24 lg:pb-28 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="systems-heading"
  >
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8 pb-6 border-b border-[var(--hairline)]" data-reveal>
      <div>
        <p class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--cyan)] mb-4">
          03 · Production Architecture
        </p>
        <h2
          id="systems-heading"
          class="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.03] tracking-tight text-[var(--ink)]"
        >
          Operational platforms
          <span class="block font-serif-italic font-normal text-[var(--gold)]">shipped into daily work.</span>
        </h2>
      </div>

      <!-- Minimal tab switcher with live hairline active indicator -->
      <div class="grid grid-cols-2 sm:inline-flex items-center gap-2 w-full sm:w-auto" role="tablist" aria-label="Production systems switcher">
        <button
          v-for="(sys, idx) in FLAGSHIP_SYSTEMS"
          :key="sys.id"
          type="button"
          role="tab"
          :aria-selected="state.activeSystemIndex === idx ? 'true' : 'false'"
          :data-system-tab="sys.code"
          class="system-tab studio-press min-h-[44px] px-3 sm:px-5 rounded-full border font-mono-tech text-[11px] sm:text-xs tracking-wider transition-colors flex items-center justify-center text-center whitespace-nowrap backdrop-blur-sm"
          :class="
            state.activeSystemIndex === idx
              ? 'border-[var(--cyan)] bg-[#060a16]/92 text-[var(--cyan)]'
              : 'border-[var(--hairline-strong)]/45 bg-[#060a16]/86 text-[var(--ink-sec)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink)]'
          "
          @click="selectSystem(idx)"
        >
          {{ sys.code }} · <template v-if="sys.id === 'ekalliptus-erp'">ERP<span class="hidden sm:inline"> Ecosystem</span></template><template v-else>Pay Relay</template>
        </button>
      </div>
    </div>

    <!-- Active system narrative + fluid animated conduit signal topology -->
    <div class="pt-6 lg:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center" data-reveal>
      <div class="lg:col-span-6 space-y-6">
        <div class="flex flex-wrap items-center gap-3 font-mono-tech text-xs">
          <span class="px-3 py-1 rounded-full border border-[var(--hairline-strong)] text-[var(--cyan)]">
            {{ activeSystem.code }}
          </span>
          <span class="text-[var(--gold)] uppercase tracking-wider">{{ activeSystem.role }}</span>
        </div>

        <h3 class="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
          {{ activeSystem.name }}
        </h3>

        <p class="text-base sm:text-lg leading-relaxed text-[var(--ink-sec)]">
          {{ activeSystem.tagline }}
        </p>

        <ul class="space-y-3 pt-2 border-t border-[var(--hairline)]" role="list">
          <li
            v-for="item in activeSystem.highlights"
            :key="item"
            class="flex items-start gap-3 text-sm sm:text-base text-[var(--ink)] leading-relaxed pt-2"
          >
            <span class="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--cyan)] shrink-0" aria-hidden="true" />
            <span>{{ item }}</span>
          </li>
        </ul>

        <div class="pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap gap-2">
            <span
              v-for="tech in activeSystem.stack"
              :key="tech"
              class="px-3 py-1 rounded-full bg-[#060a16]/86 border border-[var(--hairline)] font-mono-tech text-[11px] text-[var(--ink-sec)]"
            >
              {{ tech }}
            </span>
          </div>

          <a
            v-if="activeSystem.livePortalUrl"
            :href="activeSystem.livePortalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-press inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full border border-[var(--cyan)]/60 text-xs font-mono-tech uppercase tracking-wider text-[var(--cyan)] hover:bg-[var(--cyan)] hover:text-[var(--cosmos)]"
            @mouseenter="setCursorHint('PORTAL')"
            @mouseleave="setCursorHint('')"
          >
            <span>Open ERP Portal</span>
            <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <!-- Borderless floating signal flow topology -->
      <div class="lg:col-span-6 relative py-3 px-4 sm:px-8 border-l border-[var(--hairline)]">
        <div class="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--ink-mut)] mb-4">
          <Layers class="w-3.5 h-3.5 text-[var(--cyan)]" aria-hidden="true" />
          <span>Realtime Signal Architecture</span>
        </div>

        <div class="relative space-y-3">
          <!-- Vertical signal pulse rail -->
          <svg
            class="systems-signal-rail pointer-events-none absolute left-3 top-5 bottom-8 w-4 h-[calc(100%-3.25rem)] z-0"
            viewBox="0 0 16 240"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line x1="8" y1="0" x2="8" y2="240" stroke="rgba(164, 181, 209, 0.2)" stroke-width="1.5" />
            <line
              x1="8"
              y1="0"
              x2="8"
              y2="240"
              stroke="#5ce1ff"
              stroke-width="2"
              stroke-dasharray="10 38"
              class="arch-signal-pulse"
              stroke-linecap="round"
            />
          </svg>

          <div
            v-for="(tier, tIdx) in activeSystem.layers"
            :key="tier.label"
            class="systems-tier-row relative pl-10 sm:pl-12 py-2.5 border-b border-[var(--hairline)] last:border-b-0"
          >
            <span
              class="systems-tier-dot absolute left-5 top-[18px] -translate-x-1/2 -translate-y-1/2 z-10 w-2.5 h-2.5 rounded-full border border-[var(--cyan)] bg-[var(--cosmos)]"
              aria-hidden="true"
            />
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="font-mono-tech text-xs uppercase tracking-widest text-[var(--cyan)]">
                Tier 0{{ tIdx + 1 }} · {{ tier.label }}
              </span>
            </div>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="node in tier.nodes"
                :key="node"
                class="px-3.5 py-1.5 rounded-full bg-[#080d1b]/90 border border-[var(--hairline)] text-xs sm:text-sm font-medium text-[var(--ink)]"
              >
                {{ node }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
