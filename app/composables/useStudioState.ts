import { computed, reactive } from 'vue';
import type { ProjectItem } from '~/data/projects';
import { CHAPTER_LABELS, computeChapterState, type ChapterState } from '~/utils/horizon-math';

const SECTION_PROGRESS_ANCHOR: Record<ChapterState['id'], number> = {
  hero: 0.0,
  practice: 0.25,
  systems: 0.54,
  work: 0.68,
  skills: 0.82,
  contact: 0.95,
};

interface HoverPreviewState {
  project: ProjectItem | null;
  x: number;
  y: number;
  vx: number;
}

const state = reactive({
  scrollProgress: 0,
  activeSection: 'hero' as ChapterState['id'],
  pointerX: 0,
  pointerY: 0,
  pointerSpeed: 0,
  pulseSeq: 0,
  isPaused: false,
  reducedMotion: false,
  selectedProject: null as ProjectItem | null,
  hoverPreview: {
    project: null,
    x: 0,
    y: 0,
    vx: 0,
  } as HoverPreviewState,
  cursorLabel: '',
  cursorActive: false,
  activeSystemIndex: 0,
  activeSkillDomain: 'all',
  horizonReady: false,
  introRevealed: false,
  preloaderDone: false,
  mobileMenuOpen: false,
  scrollToHandler: null as ((target: string | HTMLElement) => void) | null,
});

export function useStudioState() {
  const motionScale = computed(() => (state.reducedMotion ? 0.72 : 1));
  const chapter = computed(() => {
    const anchoredP = SECTION_PROGRESS_ANCHOR[state.activeSection];
    const effectiveP = state.scrollProgress * 0.35 + anchoredP * 0.65;
    const base = computeChapterState(effectiveP);
    return {
      ...base,
      id: state.activeSection,
      label: CHAPTER_LABELS[state.activeSection],
    };
  });

  function setScrollProgress(progress: number) {
    state.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  function setActiveSection(sectionId: ChapterState['id']) {
    state.activeSection = sectionId;
  }

  function setPointer(nx: number, ny: number, speed: number) {
    state.pointerX = nx;
    state.pointerY = ny;
    state.pointerSpeed = speed;
  }

  function markIntroRevealed() {
    if (!state.introRevealed) {
      state.introRevealed = true;
      triggerPulse();
    }
  }

  function markPreloaderDone() {
    state.preloaderDone = true;
  }

  function triggerPulse() {
    state.pulseSeq += 1;
  }

  function togglePause() {
    state.isPaused = !state.isPaused;
  }

  function setReducedMotion(value: boolean) {
    state.reducedMotion = value;
  }

  function openProjectDrawer(project: ProjectItem | null) {
    state.selectedProject = project;
    if (project) triggerPulse();
  }

  function setHoverPreview(project: ProjectItem | null, x = 0, y = 0, vx = 0) {
    state.hoverPreview.project = project;
    state.hoverPreview.x = x;
    state.hoverPreview.y = y;
    state.hoverPreview.vx = vx;
  }

  function setCursorHint(label: string) {
    state.cursorLabel = label;
    state.cursorActive = Boolean(label);
  }

  function registerScrollTo(handler: ((target: string | HTMLElement) => void) | null) {
    state.scrollToHandler = handler;
  }

  function lenisScrollTo(target: string | HTMLElement) {
    state.mobileMenuOpen = false;
    if (state.scrollToHandler) {
      state.scrollToHandler(target);
      return;
    }
    if (typeof document !== 'undefined') {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth' });
    }
  }

  return {
    state,
    chapter,
    motionScale,
    setScrollProgress,
    setActiveSection,
    setPointer,
    markIntroRevealed,
    markPreloaderDone,
    triggerPulse,
    togglePause,
    setReducedMotion,
    openProjectDrawer,
    setHoverPreview,
    setCursorHint,
    registerScrollTo,
    lenisScrollTo,
  };
}
