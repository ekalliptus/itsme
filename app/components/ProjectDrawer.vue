<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-vue-next';
import { PROJECTS } from '~/data/projects';
import { useStudioState } from '~/composables/useStudioState';

const { state, openProjectDrawer } = useStudioState();
const drawerPanelRef = ref<HTMLElement | null>(null);

const currentIndex = computed(() =>
  state.selectedProject ? PROJECTS.findIndex((p) => p.name === state.selectedProject?.name) : -1
);

function closeDrawer() {
  openProjectDrawer(null);
}

function goPrev() {
  if (currentIndex.value < 0) return;
  const prevIdx = (currentIndex.value - 1 + PROJECTS.length) % PROJECTS.length;
  openProjectDrawer(PROJECTS[prevIdx]);
}

function goNext() {
  if (currentIndex.value < 0) return;
  const nextIdx = (currentIndex.value + 1) % PROJECTS.length;
  openProjectDrawer(PROJECTS[nextIdx]);
}

function onKeyDown(e: KeyboardEvent) {
  if (!state.selectedProject) return;
  if (e.key === 'Escape') closeDrawer();
  if (e.key === 'ArrowRight') goNext();
  if (e.key === 'ArrowLeft') goPrev();
}

watch(
  () => state.selectedProject,
  () => {
    if (drawerPanelRef.value) {
      drawerPanelRef.value.scrollTop = 0;
    }
  }
);

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <div
    v-if="state.selectedProject"
    id="project-drawer"
    class="fixed inset-0 z-[800] flex justify-end"
    role="dialog"
    aria-modal="true"
    :aria-label="`${state.selectedProject.name} project details`"
  >
    <!-- Backdrop -->
    <button
      type="button"
      class="absolute inset-0 bg-[#03040a]/75 backdrop-blur-sm"
      aria-label="Close project details backdrop"
      @click="closeDrawer"
      @wheel.prevent.stop
      @touchmove.prevent.stop
    />

    <!-- Slide-over editorial case panel with pinned header & bottom action bar -->
    <aside
      class="relative z-10 w-full max-w-2xl h-full max-h-[100dvh] flex flex-col overflow-hidden bg-[#080d1b]/98 sm:border-l border-[var(--hairline-strong)] backdrop-blur-2xl"
    >
      <div class="shrink-0 flex items-center justify-between gap-4 px-5 py-3.5 sm:px-8 sm:py-5 border-b border-[var(--hairline)] bg-[#060a16]/96">
        <div class="flex items-center gap-3 font-mono-tech text-xs uppercase tracking-widest">
          <span class="text-[var(--cyan)]">{{ String(currentIndex + 1).padStart(2, '0') }} / {{ String(PROJECTS.length).padStart(2, '0') }}</span>
          <span class="text-[var(--gold)]">{{ state.selectedProject.category }}</span>
        </div>

        <button
          id="drawer-close-btn"
          type="button"
          class="studio-press inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          aria-label="Close project details"
          @click="closeDrawer"
        >
          <X class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div
        id="project-drawer-panel"
        ref="drawerPanelRef"
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        class="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pt-5 pb-8 sm:px-8 sm:pt-6 sm:pb-10 space-y-5"
        @wheel.stop
        @touchmove.stop
      >
        <div class="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[#03040a]">
          <img
            :src="state.selectedProject.previewImage"
            :alt="`${state.selectedProject.name} screenshot preview`"
            width="1280"
            height="800"
            class="w-full h-full object-cover object-top"
          />
        </div>

        <div class="space-y-2.5 sm:space-y-3">
          <p v-if="state.selectedProject.role" class="font-mono-tech text-[11px] sm:text-xs uppercase tracking-widest text-[var(--gold)]">
            {{ state.selectedProject.role }}
          </p>
          <h3 class="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
            {{ state.selectedProject.name }}
          </h3>
          <p class="text-sm sm:text-base leading-relaxed text-[var(--ink-sec)]">
            {{ state.selectedProject.description }}
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <span
            v-for="tag in state.selectedProject.tags"
            :key="tag"
            class="px-3 py-1 rounded-full border border-[var(--hairline-strong)] font-mono-tech text-[11px] sm:text-xs text-[var(--ink)]"
          >
            {{ tag }}
          </span>
        </div>

        <ul
          v-if="state.selectedProject.highlights?.length"
          class="space-y-2.5 pt-4 border-t border-[var(--hairline)] text-sm text-[var(--ink-sec)] leading-relaxed"
          aria-label="Project highlights"
        >
          <li
            v-for="point in state.selectedProject.highlights"
            :key="point"
            class="flex items-start gap-2.5"
          >
            <span class="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--cyan)] shrink-0" aria-hidden="true" />
            <span>{{ point }}</span>
          </li>
        </ul>
      </div>

      <!-- Pinned bottom controls stay visible without scrolling -->
      <div class="shrink-0 px-5 py-3.5 sm:px-8 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[var(--hairline)] bg-[#060a16]/96 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2.5">
        <div class="flex items-center gap-2">
          <button
            id="drawer-prev-btn"
            type="button"
            class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 rounded-full border border-[var(--hairline)] text-xs font-mono-tech text-[var(--ink-sec)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
            @click="goPrev"
          >
            <ArrowLeft class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            id="drawer-next-btn"
            type="button"
            class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 rounded-full border border-[var(--hairline)] text-xs font-mono-tech text-[var(--ink-sec)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
            @click="goNext"
          >
            <span>Next</span>
            <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <a
            v-if="state.selectedProject.portfolioUrl"
            :href="state.selectedProject.portfolioUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-[var(--hairline-strong)] text-xs font-mono-tech uppercase tracking-wider text-[var(--ink)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            <span>Case Study</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <a
            :href="state.selectedProject.liveUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-press inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[var(--cyan)] text-[var(--cosmos)] text-xs sm:text-sm font-semibold hover:bg-[#8beaff]"
          >
            <span>Visit Live Website</span>
            <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </aside>
  </div>
</template>
