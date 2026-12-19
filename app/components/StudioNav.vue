<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { ArrowUpRight, Menu, X } from 'lucide-vue-next';
import { useStudioState } from '~/composables/useStudioState';

const { state, chapter, lenisScrollTo } = useStudioState();

const navLinks = [
  { id: 'hero', label: 'Index', href: '#hero' },
  { id: 'practice', label: 'Practice', href: '#practice' },
  { id: 'systems', label: 'Systems', href: '#systems' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && state.mobileMenuOpen) {
    state.mobileMenuOpen = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <header
    id="studio-header"
    class="fixed top-0 inset-x-0 z-50 h-16 lg:h-20 border-b border-[var(--hairline)] transition-colors duration-150"
    :class="state.mobileMenuOpen ? 'bg-[#03040a]' : 'bg-[#03040a]/94 backdrop-blur-md'"
  >
    <nav class="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-3 lg:gap-4" aria-label="Primary navigation">
      <a
        href="#hero"
        class="inline-flex items-center gap-3 min-h-[44px] pr-2 group"
        @click.prevent="lenisScrollTo('#hero')"
      >
        <img
          src="/img/brand/logo-mark-dark.webp"
          alt=""
          width="30"
          height="30"
          decoding="async"
          class="w-[30px] h-[30px] rounded-full object-cover ring-1 ring-[var(--hairline-strong)] transition-transform duration-200 group-hover:scale-105"
        />
        <span class="font-display text-sm lg:text-base font-bold tracking-tight text-[var(--ink)] group-hover:text-[var(--cyan)] transition-colors whitespace-nowrap">
          Haikal Akhalul Azhar
        </span>
      </a>

      <ul class="hidden lg:flex items-center gap-1" role="list">
        <li v-for="item in navLinks" :key="item.id">
          <a
            :href="item.href"
            class="studio-press relative inline-flex items-center min-h-[44px] px-2 lg:px-3.5 text-xs lg:text-sm font-medium transition-colors"
            :class="chapter.id === item.id ? 'text-[var(--cyan)]' : 'text-[var(--ink-sec)] hover:text-[var(--ink)]'"
            @click.prevent="lenisScrollTo(item.href)"
          >
            <span>{{ item.label }}</span>
            <span
              v-if="chapter.id === item.id"
              class="absolute inset-x-2 lg:inset-x-3.5 bottom-2 h-[1px] bg-[var(--cyan)]"
              aria-hidden="true"
            />
          </a>
        </li>
      </ul>

      <div class="flex items-center gap-2.5">
        <a
          href="/cv/Haikal-Akhalul-Azhar-CV-ID.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="hidden lg:inline-flex studio-press items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-[var(--hairline)] text-xs font-mono-tech uppercase tracking-wider text-[var(--ink-sec)] hover:border-[var(--cyan)] hover:text-[var(--ink)]"
        >
          <span>Resume</span>
          <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
        </a>

        <a
          href="#contact"
          class="hidden lg:inline-flex studio-press items-center min-h-[44px] px-5 rounded-full bg-[var(--cyan)] text-[var(--cosmos)] text-xs font-semibold tracking-wide hover:bg-[#8beaff]"
          @click.prevent="lenisScrollTo('#contact')"
        >
          Start inquiry
        </a>

        <button
          id="nav-mob-btn"
          type="button"
          class="lg:hidden studio-press inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-[var(--hairline-strong)] bg-[#060a16]/85 text-xs font-mono-tech uppercase tracking-wider text-[var(--ink)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          :aria-expanded="state.mobileMenuOpen ? 'true' : 'false'"
          aria-controls="nav-mob-overlay"
          aria-label="Toggle navigation menu"
          @click="state.mobileMenuOpen = !state.mobileMenuOpen"
        >
          <X v-if="state.mobileMenuOpen" class="w-4 h-4" aria-hidden="true" />
          <Menu v-else class="w-4 h-4" aria-hidden="true" />
          <span>{{ state.mobileMenuOpen ? 'Close' : 'Menu' }}</span>
        </button>
      </div>
    </nav>
  </header>

  <!-- Fullscreen mobile/tablet drawer kept outside <header> so backdrop-filter never clips fixed positioning -->
  <div
    id="nav-mob-overlay"
    v-show="state.mobileMenuOpen"
    data-lenis-prevent
    data-lenis-prevent-wheel
    data-lenis-prevent-touch
    class="lg:hidden fixed inset-0 top-16 z-[850] bg-[#03040a]/98 backdrop-blur-2xl px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col justify-between gap-6 border-t border-[var(--hairline)] overflow-y-auto overscroll-contain"
    role="dialog"
    aria-modal="true"
    aria-label="Mobile navigation"
  >
    <ul class="flex flex-col divide-y divide-[var(--hairline)]" role="list">
      <li v-for="(item, idx) in navLinks" :key="item.id">
        <a
          :href="item.href"
          class="flex items-center justify-between min-h-[54px] font-display text-2xl text-[var(--ink)] hover:text-[var(--cyan)]"
          @click.prevent="lenisScrollTo(item.href)"
        >
          <span>{{ item.label }}</span>
          <span class="font-mono-tech text-xs text-[var(--ink-mut)]">0{{ idx + 1 }}</span>
        </a>
      </li>
    </ul>

    <div class="pt-5 border-t border-[var(--hairline)] flex flex-col gap-3 shrink-0">
      <a
        href="#contact"
        class="studio-press inline-flex items-center justify-center min-h-[48px] rounded-full bg-[var(--cyan)] text-[var(--cosmos)] text-sm font-semibold hover:bg-[#8beaff]"
        @click.prevent="lenisScrollTo('#contact')"
      >
        Start inquiry
      </a>
      <a
        href="/cv/Haikal-Akhalul-Azhar-CV-ID.pdf"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center justify-center min-h-[48px] rounded-full border border-[var(--hairline-strong)] bg-[#060a16]/80 text-sm font-mono-tech text-[var(--cyan)]"
      >
        Download CV (PDF)
      </a>
      <p class="text-center font-mono-tech text-xs text-[var(--ink-mut)]">
        Simalungun, Sumatra Utara · salam@ekalliptus.com
      </p>
    </div>
  </div>
</template>
