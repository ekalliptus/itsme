<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue';
import { SKILL_CATEGORIES, SKILLS_DATA } from '~/data/skills';
import { useStudioState } from '~/composables/useStudioState';

const SkillsOrbitCanvas = defineAsyncComponent(
  () => import('~/components/three/SkillsOrbitCanvas.client.vue')
);

const { state } = useStudioState();
const orbitTriggerRef = ref<HTMLElement | null>(null);
const inViewport = ref(false);
const shouldMountOrbit = computed(() => inViewport.value && state.preloaderDone);
let mountObserver: IntersectionObserver | null = null;

onMounted(() => {
  if (!orbitTriggerRef.value || !('IntersectionObserver' in window)) {
    inViewport.value = true;
    return;
  }
  mountObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        inViewport.value = true;
        mountObserver?.disconnect();
        mountObserver = null;
      }
    },
    { rootMargin: '480px' }
  );
  mountObserver.observe(orbitTriggerRef.value);
});

onUnmounted(() => {
  mountObserver?.disconnect();
});

const filteredSkills = computed(() =>
  state.activeSkillDomain === 'all'
    ? SKILLS_DATA
    : SKILLS_DATA.filter((s) => s.category === state.activeSkillDomain)
);

function countForDomain(id: string): number {
  return id === 'all' ? SKILLS_DATA.length : SKILLS_DATA.filter((s) => s.category === id).length;
}
</script>

<template>
  <section
    id="skills"
    class="relative pt-14 pb-20 sm:py-24 lg:py-32 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="skills-heading"
  >
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8 pb-6 lg:pb-12 border-b border-[var(--hairline)]" data-reveal>
      <div>
        <p class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--cyan)] mb-4">
          05 · Interactive 3D Toolkit
        </p>
        <h2
          id="skills-heading"
          class="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.03] tracking-tight text-[var(--ink)]"
        >
          48 technologies in
          <span class="block font-serif-italic font-normal text-[var(--cyan)]">orbital constellation.</span>
        </h2>
      </div>

      <p class="max-w-md text-sm sm:text-base text-[var(--ink-sec)] leading-relaxed">
        Drag the 3D WebGL constellation to spin through languages, frameworks, databases, and edge tooling, or isolate a single discipline below.
      </p>
    </div>

    <!-- Domain filters (single scrollable rail on phones with fade cue) -->
    <div class="relative -mx-5 sm:mx-0">
      <div class="py-5 sm:py-8 flex flex-nowrap overflow-x-auto no-scrollbar px-5 sm:px-0 sm:flex-wrap items-center gap-2 pr-10 sm:pr-0" role="group" aria-label="Filter toolkit by domain">
        <button
          v-for="cat in SKILL_CATEGORIES"
          :key="cat.id"
          type="button"
          :data-skill-filter="cat.id"
          :aria-pressed="state.activeSkillDomain === cat.id ? 'true' : 'false'"
          class="skill-filter-btn studio-press shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border font-mono-tech text-xs uppercase tracking-wider transition-colors backdrop-blur-sm"
          :class="
            state.activeSkillDomain === cat.id
              ? 'border-[var(--cyan)] bg-[var(--cyan)] text-[var(--cosmos)] font-semibold'
              : 'border-[var(--hairline-strong)]/40 bg-[#060a16]/86 text-[var(--ink-sec)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink)]'
          "
          @click="state.activeSkillDomain = cat.id"
        >
          <span>{{ cat.label }}</span>
          <span class="opacity-75">{{ countForDomain(cat.id) }}</span>
        </button>
      </div>
      <div
        class="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#03040a] via-[#03040a]/75 to-transparent"
        aria-hidden="true"
      />
    </div>

    <!-- Borderless sticky 3D TresJS Constellation (deferred mount) + Accessible Crawlable Toolkit Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
      <div ref="orbitTriggerRef" class="lg:col-span-5 lg:sticky lg:top-24 min-h-[270px] sm:min-h-[340px] md:min-h-[460px]">
        <ClientOnly>
          <SkillsOrbitCanvas
            v-if="shouldMountOrbit"
            :active-domain="state.activeSkillDomain"
            :reduced-motion="state.reducedMotion"
          />
          <div
            v-else
            class="h-[270px] sm:h-[340px] md:h-[460px] flex flex-col items-center justify-center gap-3 font-mono-tech text-xs text-[var(--ink-mut)]"
            aria-hidden="true"
          >
            <img
              src="/img/brand/logo-mark-dark.webp"
              alt=""
              width="36"
              height="36"
              loading="lazy"
              class="w-10 h-10 rounded-full object-cover ring-1 ring-[var(--hairline)] opacity-75 animate-pulse"
            />
            <span>3D Constellation Standby</span>
          </div>
          <template #fallback>
            <div class="h-[270px] sm:h-[340px] md:h-[460px] flex items-center justify-center font-mono-tech text-xs text-[var(--ink-mut)]">
              Initializing 3D Constellation...
            </div>
          </template>
        </ClientOnly>
      </div>

      <ul
        id="skills-catalog-grid"
        class="skills-list lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 border-t border-[var(--hairline)] pt-4 pb-24 sm:pb-28"
        role="list"
        aria-label="Technical skills catalog"
      >
        <li
          v-for="skill in filteredSkills"
          :key="skill.name"
          class="skill-item flex items-center gap-3 py-2 border-b border-[var(--hairline)] group"
          :data-skill-cat="skill.category"
        >
          <span class="w-9 h-9 rounded-lg bg-[#0d1526] border border-[var(--hairline)] grid place-items-center shrink-0">
            <img :src="skill.icon" alt="" width="22" height="22" loading="lazy" class="w-[22px] h-[22px] object-contain" />
          </span>
          <div class="min-w-0">
            <span class="skill-name block text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--cyan)] transition-colors truncate">
              {{ skill.name }}
            </span>
            <span class="block font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-mut)]">
              {{ skill.category }}
            </span>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>
