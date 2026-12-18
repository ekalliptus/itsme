<script setup lang="ts">
import { ArrowDownRight, ArrowRight } from 'lucide-vue-next';
import { PROJECTS } from '~/data/projects';
import { useStudioState } from '~/composables/useStudioState';

const { lenisScrollTo, setCursorHint } = useStudioState();
</script>

<template>
  <section
    id="hero"
    class="relative min-h-[100svh] pt-24 pb-24 sm:pb-16 flex flex-col justify-between max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="hero-heading"
  >
    <!-- Top studio coordinates row -->
    <div
      data-hero-stagger
      class="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-[var(--hairline)] font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-sec)]"
    >
      <span>Simalungun · Sumatra Utara, ID</span>
      <span class="text-[var(--cyan)]">Software Engineer & Systems Architect</span>
      <span class="hidden sm:inline text-[var(--gold)]">{{ PROJECTS.length }} Audited Platforms · Production ERP</span>
    </div>

    <!-- Center edge-to-edge monumental kinetic display -->
    <div class="my-auto py-8 sm:py-12">
      <p
        data-hero-stagger
        class="font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--cyan)] mb-4 sm:mb-6"
      >
        Interactive Digital Studio · 01
      </p>

      <h1
        id="hero-heading"
        data-hero-split
        aria-label="Haikal Akhalul Azhar"
        class="font-display text-[clamp(2.8rem,8.4vw,7.4rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-[var(--ink)] uppercase"
      >
        Haikal
        <span class="block">
          Akhalul
          <span class="font-serif-italic lowercase font-normal text-[var(--cyan)] tracking-[-0.02em]">
            Azhar.
          </span>
        </span>
      </h1>

      <div class="mt-6 sm:mt-8 max-w-2xl">
        <p
          data-hero-stagger
          class="text-base sm:text-xl leading-relaxed text-[var(--ink-sec)]"
        >
          Architecting tactile web interfaces,
          <span class="text-[var(--ink)] font-medium">Flutter mobile apps</span>,
          <span class="text-[var(--ink)] font-medium">Rust backend engines</span>,
          and hardware-connected workflows across the entire operational horizon.
        </p>
      </div>

      <div data-hero-stagger class="mt-8 sm:mt-10 flex flex-wrap items-center gap-4">
        <a
          href="#work"
          class="hero-cta studio-press inline-flex items-center gap-3 min-h-[48px] px-7 rounded-full bg-[var(--cyan)] text-[var(--cosmos)] text-sm font-semibold tracking-wide hover:bg-[#8beaff]"
          @mouseenter="setCursorHint('EXPLORE')"
          @mouseleave="setCursorHint('')"
          @click.prevent="lenisScrollTo('#work')"
        >
          <span>Explore Selected Work</span>
          <ArrowRight class="w-4 h-4" aria-hidden="true" />
        </a>

        <a
          href="#systems"
          class="studio-press inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full border border-[var(--hairline-strong)] text-sm font-medium text-[var(--ink)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          @mouseenter="setCursorHint('INSPECT')"
          @mouseleave="setCursorHint('')"
          @click.prevent="lenisScrollTo('#systems')"
        >
          <span>Production Systems</span>
          <ArrowDownRight class="w-4 h-4 text-[var(--cyan)]" aria-hidden="true" />
        </a>
      </div>
    </div>

    <!-- Bottom editorial telemetry hairline kept cleanly left of floating HUD -->
    <div
      data-hero-stagger
      class="pt-5 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4 sm:pr-72"
    >
      <div class="flex flex-wrap items-center gap-x-6 gap-y-1 font-mono-tech text-xs text-[var(--ink-mut)]">
        <span>Active stack: <strong class="text-[var(--ink)] font-medium">Rust · Nuxt · Vue · Flutter</strong></span>
        <span class="hidden sm:inline">Move cursor to warp field</span>
      </div>

      <a
        href="#practice"
        class="hero-scroll-cue studio-press inline-flex items-center gap-2 min-h-[44px] text-xs font-mono-tech uppercase tracking-widest text-[var(--cyan)] hover:text-[var(--ink)]"
        @click.prevent="lenisScrollTo('#practice')"
      >
        <span>Scroll to morph scene</span>
        <span aria-hidden="true">↓</span>
      </a>
    </div>
  </section>
</template>
