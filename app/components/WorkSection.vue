<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { ArrowUpRight } from 'lucide-vue-next';
import { PROJECT_CATEGORIES, PROJECTS, type ProjectItem } from '~/data/projects';
import { useStudioState } from '~/composables/useStudioState';

const { state, openProjectDrawer, setCursorHint } = useStudioState();
const activeCategory = ref('all');

const filteredProjects = computed(() =>
  activeCategory.value === 'all'
    ? PROJECTS
    : PROJECTS.filter((p) => p.category === activeCategory.value)
);

function countForCategory(catId: string): number {
  return catId === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.category === catId).length;
}

// Floating cursor-following preview curtain (desktop fine pointer only)
const previewProject = ref<ProjectItem | null>(null);
const previewStyle = ref({ transform: 'translate3d(-999px, -999px, 0) rotate(0deg)' });
let curX = 0;
let curY = 0;
let targetX = 0;
let targetY = 0;
let rafId = 0;

function clampPreviewY(clientY: number): number {
  const gridEl = document.getElementById('projects-grid');
  const minY = gridEl ? Math.max(96, Math.ceil(gridEl.getBoundingClientRect().top) + 4) : 160;
  const maxY = Math.max(minY, window.innerHeight - 230);
  return Math.max(minY, Math.min(maxY, clientY - 96));
}

function onRowEnter(project: ProjectItem, e: MouseEvent) {
  setCursorHint('VIEW');
  if (typeof window === 'undefined') return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || state.reducedMotion) return;
  const wasHidden = !previewProject.value;
  previewProject.value = project;
  targetX = Math.min(window.innerWidth - 360, e.clientX + 28);
  targetY = clampPreviewY(e.clientY);
  if (wasHidden) {
    curX = targetX;
    curY = targetY;
  }
  if (!rafId) rafLoop();
}

function onRowMove(e: MouseEvent) {
  if (!previewProject.value || typeof window === 'undefined') return;
  targetX = Math.min(window.innerWidth - 360, e.clientX + 28);
  targetY = clampPreviewY(e.clientY);
}

function onRowLeave() {
  setCursorHint('');
  previewProject.value = null;
}

function rafLoop() {
  if (!previewProject.value) {
    rafId = 0;
    return;
  }
  const dx = targetX - curX;
  const dy = targetY - curY;
  curX += dx * 0.16;
  curY += dy * 0.16;
  const rot = Math.max(-5, Math.min(5, dx * 0.04));
  previewStyle.value = {
    transform: `translate3d(${curX}px, ${curY}px, 0) rotate(${rot.toFixed(2)}deg)`,
  };
  rafId = requestAnimationFrame(rafLoop);
}

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
});
</script>

<template>
  <section
    id="work"
    class="relative pt-14 pb-20 sm:py-24 lg:py-32 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="work-heading"
  >
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8 pb-6 lg:pb-10" data-reveal>
      <div>
        <p class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--cyan)] mb-4">
          04 · Selected Public Platforms
        </p>
        <h2
          id="work-heading"
          class="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.03] tracking-tight text-[var(--ink)]"
        >
          Work deployed
          <span class="block font-serif-italic font-normal text-[var(--cyan)]">on the open web.</span>
        </h2>
      </div>

      <!-- Borderless filter bar (single horizontal scroll rail on phones with fade cue) -->
      <div class="relative -mx-5 sm:mx-0">
        <div class="flex flex-nowrap overflow-x-auto no-scrollbar px-5 sm:px-0 sm:flex-wrap items-center gap-2 pb-1 sm:pb-0 pr-10 sm:pr-0" role="group" aria-label="Filter projects by category">
          <button
            v-for="cat in PROJECT_CATEGORIES"
            :key="cat.id"
            type="button"
            :data-filter="cat.id"
            :aria-pressed="activeCategory === cat.id ? 'true' : 'false'"
            class="filter-btn studio-press shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border text-xs font-mono-tech uppercase tracking-wider transition-colors backdrop-blur-sm"
            :class="
              activeCategory === cat.id
                ? 'border-[var(--cyan)] bg-[var(--cyan)] text-[var(--cosmos)] font-semibold'
                : 'border-[var(--hairline-strong)]/40 bg-[#060a16]/86 text-[var(--ink-sec)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink)]'
            "
            @click="activeCategory = cat.id"
          >
            <span>{{ cat.label }}</span>
            <span class="opacity-75">{{ countForCategory(cat.id) }}</span>
          </button>
        </div>
        <div
          class="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#03040a] via-[#03040a]/75 to-transparent"
          aria-hidden="true"
        />
      </div>
    </div>

    <!-- Edge-to-edge editorial hairline index -->
    <div id="projects-grid" class="border-t border-[var(--hairline)] divide-y divide-[var(--hairline)]" data-reveal>
      <article
        v-for="(project, idx) in filteredProjects"
        :key="project.name"
        class="project-row group"
        :data-category="project.category"
      >
        <button
          type="button"
          class="w-full py-4 sm:py-6 lg:py-8 text-left flex flex-col gap-3 md:grid md:grid-cols-12 md:gap-6 md:items-center transition-colors hover:bg-white/[0.02]"
          :aria-label="`Inspect ${project.name} details`"
          @mouseenter="onRowEnter(project, $event)"
          @mousemove="onRowMove($event)"
          @mouseleave="onRowLeave"
          @click="openProjectDrawer(project)"
        >
          <div class="md:col-span-5 flex items-center md:items-baseline gap-3.5 sm:gap-5 transition-transform duration-300 group-hover:translate-x-2">
            <!-- Mobile / Tablet crisp thumbnail sits inline with title -->
            <div class="lg:hidden w-24 h-[60px] sm:w-28 sm:h-[70px] rounded-lg overflow-hidden border border-[var(--hairline-strong)]/35 bg-[#060a16] shrink-0">
              <img
                :src="project.previewImage"
                :alt="`${project.name} website preview`"
                width="320"
                height="200"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover object-top"
              />
            </div>

            <div class="min-w-0 flex-1 flex flex-col md:flex-row md:items-baseline md:gap-5 gap-0.5">
              <span class="font-mono-tech text-[11px] sm:text-xs text-[var(--cyan)] md:text-[var(--ink-mut)] md:group-hover:text-[var(--cyan)]">
                {{ String(idx + 1).padStart(2, '0') }} · <span class="md:hidden uppercase tracking-widest text-[var(--gold)]">{{ project.category }}</span>
              </span>
              <h3 class="font-display text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight text-[var(--ink)] group-hover:text-[var(--cyan)] transition-colors truncate">
                {{ project.name }}
              </h3>
            </div>
          </div>

          <div class="hidden md:flex md:col-span-4 flex-wrap items-center gap-2">
            <span class="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--gold)] mr-2">
              {{ project.category }}
            </span>
            <span
              v-for="tag in project.tags.slice(0, 3)"
              :key="tag"
              class="px-2.5 py-0.5 rounded-full border border-[var(--hairline)] bg-[#060a16]/75 font-mono-tech text-[11px] text-[var(--ink-sec)]"
            >
              {{ tag }}
            </span>
          </div>

          <div class="md:col-span-3 flex items-center justify-between md:justify-end gap-3">
            <div class="flex md:hidden flex-wrap items-center gap-1.5 min-w-0">
              <span
                v-for="tag in project.tags.slice(0, 2)"
                :key="tag"
                class="px-2 py-0.5 rounded-full border border-[var(--hairline)] bg-[#060a16]/80 font-mono-tech text-[10px] text-[var(--ink-sec)] whitespace-nowrap"
              >
                {{ tag }}
              </span>
            </div>

            <span class="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-widest text-[var(--cyan)] md:text-[var(--ink-sec)] group-hover:text-[var(--cyan)] shrink-0">
              <span>Inspect</span>
              <ArrowUpRight class="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </div>
        </button>
      </article>
    </div>

    <!-- Desktop cursor-following floating hover preview curtain -->
    <div
      v-if="previewProject"
      id="work-hover-curtain"
      class="hidden lg:block fixed top-0 left-0 z-30 pointer-events-none w-[320px] aspect-[16/10] rounded-xl overflow-hidden border border-[var(--cyan)]/45 bg-[#080d1b] shadow-2xl"
      :style="previewStyle"
      aria-hidden="true"
    >
      <img
        :src="previewProject.previewImage"
        :alt="`${previewProject.name} live preview`"
        width="640"
        height="400"
        class="w-full h-full object-cover object-top"
      />
      <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#03040a]/95 via-[#03040a]/70 to-transparent flex items-center justify-between">
        <span class="font-mono-tech text-[11px] text-[var(--ink)]">{{ previewProject.name }}</span>
        <span class="font-mono-tech text-[10px] uppercase text-[var(--cyan)]">Click to inspect</span>
      </div>
    </div>
  </section>
</template>
