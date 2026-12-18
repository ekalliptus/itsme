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
    class="relative pt-24 pb-28 sm:py-32 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="work-heading"
  >
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10" data-reveal>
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

      <!-- Borderless filter bar -->
      <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by category">
        <button
          v-for="cat in PROJECT_CATEGORIES"
          :key="cat.id"
          type="button"
          :data-filter="cat.id"
          :aria-pressed="activeCategory === cat.id ? 'true' : 'false'"
          class="filter-btn studio-press inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border text-xs font-mono-tech uppercase tracking-wider transition-colors"
          :class="
            activeCategory === cat.id
              ? 'border-[var(--cyan)] bg-[var(--cyan)] text-[var(--cosmos)] font-semibold'
              : 'border-[var(--hairline)] text-[var(--ink-sec)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink)]'
          "
          @click="activeCategory = cat.id"
        >
          <span>{{ cat.label }}</span>
          <span class="opacity-75">{{ countForCategory(cat.id) }}</span>
        </button>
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
          class="w-full py-6 sm:py-8 text-left grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center transition-colors hover:bg-white/[0.02]"
          :aria-label="`Inspect ${project.name} details`"
          @mouseenter="onRowEnter(project, $event)"
          @mousemove="onRowMove($event)"
          @mouseleave="onRowLeave"
          @click="openProjectDrawer(project)"
        >
          <div class="md:col-span-5 flex items-baseline gap-4 sm:gap-6 transition-transform duration-300 group-hover:translate-x-2">
            <span class="font-mono-tech text-xs text-[var(--ink-mut)] group-hover:text-[var(--cyan)]">
              {{ String(idx + 1).padStart(2, '0') }}
            </span>
            <h3 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)] group-hover:text-[var(--cyan)] transition-colors">
              {{ project.name }}
            </h3>
          </div>

          <div class="md:col-span-4 flex flex-wrap items-center gap-2">
            <span class="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--gold)] mr-2">
              {{ project.category }}
            </span>
            <span
              v-for="tag in project.tags.slice(0, 3)"
              :key="tag"
              class="px-2.5 py-0.5 rounded-full border border-[var(--hairline)] font-mono-tech text-[11px] text-[var(--ink-sec)]"
            >
              {{ tag }}
            </span>
          </div>

          <div class="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
            <!-- Mobile / Tablet compact inline thumbnail preview -->
            <div class="lg:hidden w-20 h-12 rounded-lg overflow-hidden border border-[var(--hairline)] shrink-0">
              <img
                :src="project.previewImage"
                :alt="`${project.name} website preview`"
                width="320"
                height="200"
                loading="lazy"
                class="w-full h-full object-cover object-top"
              />
            </div>

            <span class="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-widest text-[var(--ink-sec)] group-hover:text-[var(--cyan)]">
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
