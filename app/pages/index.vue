<script setup lang="ts">
import { defineAsyncComponent, onMounted, onUnmounted, watch } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { useStudioState } from '~/composables/useStudioState';
import StudioNav from '~/components/StudioNav.vue';
import MagneticCursor from '~/components/MagneticCursor.client.vue';
import HeroSection from '~/components/HeroSection.vue';
import PracticeSection from '~/components/PracticeSection.vue';
import SystemsSection from '~/components/SystemsSection.vue';
import WorkSection from '~/components/WorkSection.vue';
import ProjectDrawer from '~/components/ProjectDrawer.vue';
import SkillsSection from '~/components/SkillsSection.vue';
import ContactSection from '~/components/ContactSection.vue';
import StudioFooter from '~/components/StudioFooter.vue';
import StageHud from '~/components/StageHud.vue';

const HorizonCanvas = defineAsyncComponent(
  () => import('~/components/three/HorizonCanvas.client.vue')
);

gsap.registerPlugin(ScrollTrigger, SplitText);

const { state, setScrollProgress, setActiveSection, setReducedMotion, registerScrollTo } = useStudioState();

const SECTION_IDS = ['hero', 'practice', 'systems', 'work', 'skills', 'contact'] as const;

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let gsapCtx: gsap.Context | null = null;
let reduceMedia: MediaQueryList | null = null;
let stopIntroWatch: (() => void) | null = null;
let stopOverlayScrollWatch: (() => void) | null = null;
let entrancePlayed = false;

function playHomeEntrance() {
  if (entrancePlayed || !gsapCtx) return;
  entrancePlayed = true;

  gsapCtx.add(() => {
    gsap.fromTo(
      '#studio-header',
      { y: -24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out', clearProps: 'transform,opacity' }
    );

    const heroHeading = document.querySelector<HTMLElement>('[data-hero-split]');
    if (heroHeading) {
      try {
        const split = SplitText.create(heroHeading, {
          type: 'lines,words',
          mask: 'lines',
          aria: 'none',
        });
        gsap.fromTo(
          split.words,
          { yPercent: 118, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.88,
            stagger: 0.065,
            delay: 0.08,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          }
        );
      } catch {
        gsap.fromTo(
          heroHeading,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, ease: 'expo.out', clearProps: 'transform,opacity' }
        );
      }
    }

    const heroStagger = document.querySelectorAll('[data-hero-stagger]');
    if (heroStagger.length) {
      gsap.fromTo(
        heroStagger,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          delay: 0.18,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    gsap.fromTo(
      '#stage-hud',
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, delay: 0.36, ease: 'expo.out', clearProps: 'transform,opacity' }
    );
  });
}

function syncReducedMotion() {
  if (!reduceMedia) return;
  setReducedMotion(reduceMedia.matches);
}

function updateActiveSection() {
  const doc = document.documentElement;
  if (window.scrollY + window.innerHeight >= doc.scrollHeight - 48) {
    setActiveSection('contact');
    return;
  }
  const threshold = window.innerHeight * 0.45;
  let current: (typeof SECTION_IDS)[number] = 'hero';
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= threshold) {
      current = id;
    }
  }
  setActiveSection(current);
}

function updateNativeScroll() {
  const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  setScrollProgress(window.scrollY / docHeight);
  updateActiveSection();
}

onMounted(() => {
  reduceMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncReducedMotion();
  reduceMedia.addEventListener('change', syncReducedMotion);
  updateActiveSection();
  window.addEventListener('scroll', updateNativeScroll, { passive: true });

  lenis = new Lenis({
    duration: 1.08,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });

  lenis.on('scroll', (e: { progress?: number }) => {
    ScrollTrigger.update();
    if (typeof e?.progress === 'number') {
      setScrollProgress(e.progress);
    } else {
      updateNativeScroll();
    }
    updateActiveSection();
  });

  tickerFn = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  registerScrollTo((target) => {
    lenis?.scrollTo(target, { offset: -72, duration: 1.1 });
  });

  gsapCtx = gsap.context(() => {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.68,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

    document.querySelectorAll<HTMLElement>('[data-parallax-img]').forEach((img) => {
      const parent = img.parentElement;
      if (!parent) return;
      gsap.fromTo(
        img,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: parent,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    });

    const pulses = gsap.utils.toArray('.arch-signal-pulse');
    if (pulses.length) {
      gsap.to(pulses, {
        strokeDashoffset: -48,
        duration: 1.8,
        repeat: -1,
        ease: 'none',
      });
    }

    // Track scroll progress reliably even during programmatic jumps
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        setScrollProgress(self.progress);
        updateActiveSection();
      },
    });

    ScrollTrigger.refresh();
  });

  stopIntroWatch = watch(
    () => state.introRevealed,
    (revealed) => {
      if (revealed) playHomeEntrance();
    },
    { immediate: true }
  );

  stopOverlayScrollWatch = watch(
    () => Boolean(state.selectedProject || state.mobileMenuOpen),
    (locked) => {
      if (locked) {
        lenis?.stop();
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
      } else {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        lenis?.start();
      }
    },
    { immediate: true }
  );
});

onUnmounted(() => {
  stopIntroWatch?.();
  stopOverlayScrollWatch?.();
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  reduceMedia?.removeEventListener('change', syncReducedMotion);
  window.removeEventListener('scroll', updateNativeScroll);
  registerScrollTo(null);
  if (tickerFn) gsap.ticker.remove(tickerFn);
  lenis?.destroy();
  lenis = null;
  gsapCtx?.revert();
  ScrollTrigger.getAll().forEach((st) => st.kill());
});
</script>

<template>
  <div class="relative min-h-screen">
    <ClientOnly>
      <HorizonCanvas />
      <MagneticCursor />
    </ClientOnly>

    <StudioNav />

    <main id="main-content" class="relative z-10" role="main">
      <HeroSection />
      <PracticeSection />
      <SystemsSection />
      <WorkSection />
      <SkillsSection />
      <ContactSection />
    </main>

    <StudioFooter />
    <ProjectDrawer />
    <StageHud />
  </div>
</template>
