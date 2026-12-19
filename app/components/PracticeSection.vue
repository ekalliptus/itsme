<script setup lang="ts">
import { ref } from 'vue';
import { ENGINEERING_LAYERS } from '~/data/systems';

const openStep = ref<string>(ENGINEERING_LAYERS[0].step);

function toggleLayer(step: string) {
  openStep.value = openStep.value === step ? '' : step;
}
</script>

<template>
  <section
    id="practice"
    class="relative pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-32 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="practice-heading"
  >
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
      <!-- Editorial portrait dissolved seamlessly into deep space via closest-side radial mask -->
      <div class="lg:col-span-5 space-y-4 sm:space-y-5" data-reveal>
        <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[var(--ink-mut)] pb-3 border-b border-[var(--hairline)]">
          <span class="whitespace-nowrap">02 · Practice</span>
          <span class="text-[var(--gold)] whitespace-nowrap">Simalungun, Sumatra Utara, ID</span>
        </div>

        <div class="relative w-full max-w-[260px] sm:max-w-[340px] lg:max-w-[420px] mx-auto lg:mx-0">
          <div
            class="relative aspect-[4/5] w-full overflow-hidden"
            style="-webkit-mask-image: radial-gradient(ellipse closest-side at 50% 48%, #000 38%, rgba(0, 0, 0, 0.42) 70%, transparent 98%); mask-image: radial-gradient(ellipse closest-side at 50% 48%, #000 38%, rgba(0, 0, 0, 0.42) 70%, transparent 98%);"
          >
            <img
              src="/img/ekal.webp"
              alt="Portrait of Haikal Akhalul Azhar"
              width="600"
              height="750"
              loading="lazy"
              decoding="async"
              data-parallax-img
              class="w-full h-full object-cover object-center brightness-[0.94] contrast-[1.03]"
            />
          </div>
          <div id="practice-portrait-caption" class="pt-3 border-t border-[var(--hairline)] flex flex-col items-center text-center lg:flex-row lg:flex-wrap lg:items-baseline lg:justify-between lg:text-left gap-1.5 lg:gap-2">
            <p class="font-display text-lg font-bold text-[var(--ink)]">Haikal Akhalul Azhar</p>
            <p class="font-mono-tech text-xs text-[var(--cyan)]">Information Systems · UBSI</p>
          </div>
        </div>
      </div>

      <!-- Borderless manifesto + interactive hairline discipline layers -->
      <div class="lg:col-span-7 space-y-8" data-reveal>
        <div>
          <p class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--cyan)] mb-3">
            Engineering Philosophy
          </p>
          <h2
            id="practice-heading"
            class="font-display text-3xl sm:text-5xl font-bold leading-[1.06] tracking-tight text-[var(--ink)]"
          >
            From delicate pixel craft
            <span class="font-serif-italic font-normal text-[var(--gold)]">to bare-metal shop hardware.</span>
          </h2>
          <p class="mt-4 text-base sm:text-lg leading-relaxed text-[var(--ink-sec)] max-w-2xl">
            Most software fails in the handoff between screen and reality. I design responsive interfaces in Nuxt, Vue, React, and Flutter, back them with atomic Rust and PostgreSQL state machines, and wire local USB printers, Linux hosts, and notification relays directly into daily operations.
          </p>
        </div>

        <!-- 3-tier interactive engineering accordion -->
        <div class="border-t border-[var(--hairline)] divide-y divide-[var(--hairline)]">
          <div
            v-for="layer in ENGINEERING_LAYERS"
            :key="layer.step"
            class="py-4"
          >
            <button
              type="button"
              class="expertise-trigger studio-press w-full flex items-center justify-between gap-4 min-h-[48px] text-left group"
              :aria-expanded="openStep === layer.step ? 'true' : 'false'"
              @click="toggleLayer(layer.step)"
            >
              <div class="flex items-baseline gap-4 sm:gap-6">
                <span class="font-mono-tech text-xs text-[var(--cyan)]">{{ layer.step }}</span>
                <span class="font-display text-xl sm:text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--cyan)] transition-colors">
                  {{ layer.title }}
                </span>
              </div>
              <span
                class="font-mono-tech text-lg text-[var(--cyan)] transition-transform duration-200"
                :class="openStep === layer.step ? 'rotate-45' : ''"
                aria-hidden="true"
              >
                +
              </span>
            </button>

            <div
              v-show="openStep === layer.step"
              class="pt-4 pl-8 sm:pl-11 space-y-4"
            >
              <p class="text-sm sm:text-base font-medium text-[var(--ink)]">{{ layer.subtitle }}</p>
              <p class="text-sm leading-relaxed text-[var(--ink-sec)] max-w-2xl">{{ layer.details }}</p>
              <div class="flex flex-wrap gap-2 pt-1">
                <span
                  v-for="tool in layer.tools"
                  :key="tool"
                  class="px-3 py-1 rounded-full border border-[var(--hairline)] font-mono-tech text-[11px] text-[var(--ink-sec)]"
                >
                  {{ tool }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
