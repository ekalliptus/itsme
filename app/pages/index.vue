<script setup lang="ts">
import { defineAsyncComponent, onMounted, onUnmounted, watch } from 'vue';
import type Lenis from 'lenis';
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

const { state, setScrollProgress, setActiveSection, setReducedMotion, registerScrollTo } = useStudioState();

const SECTION_IDS = ['hero', 'practice', 'systems', 'work', 'skills', 'contact'] as const;

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let gsapRef: typeof import('gsap').default | null = null;
let scrollTriggerRef: typeof import('gsap/ScrollTrigger').ScrollTrigger | null = null;
let splitTextRef: typeof import('gsap/SplitText').SplitText | null = null;
let gsapCtx: ReturnType<typeof import('gsap').default.context> | null = null;
let reduceMedia: MediaQueryList | null = null;
let stopIntroWatch: (() => void) | null = null;
let stopOverlayScrollWatch: (() => void) | null = null;
let entrancePlayed = false;
let isUnmounted = false;

function playHomeEntrance() {
  if (entrancePlayed || !gsapCtx || !gsapRef) return;
  const gsap = gsapRef;
  const SplitText = splitTextRef;
  entrancePlayed = true;

  gsapCtx.add(() => {
    gsap.fromTo(
      '#studio-header',
      { y: -24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.58, ease: 'expo.out', clearProps: 'transform,opacity' }
    );

    const heroHeading = document.querySelector<HTMLElement>('[data-hero-split]');
    if (heroHeading && SplitText) {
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
            duration: 0.78,
            stagger: 0.055,
            delay: 0.06,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          }
        );
      } catch {
        gsap.fromTo(
          heroHeading,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out', clearProps: 'transform,opacity' }
        );
      }
    }

    const heroStagger = document.querySelectorAll('[data-hero-stagger]');
    if (heroStagger.length) {
      gsap.fromTo(
        heroStagger,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.64,
          stagger: 0.07,
          delay: 0.14,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    gsap.fromTo(
      '#stage-hud',
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.58, delay: 0.28, ease: 'expo.out', clearProps: 'transform,opacity' }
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

onMounted(async () => {
  reduceMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncReducedMotion();
  reduceMedia.addEventListener('change', syncReducedMotion);
  updateActiveSection();
  window.addEventListener('scroll', updateNativeScroll, { passive: true });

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

  const [{ default: gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
  ]);
  if (isUnmounted) return;

  gsapRef = gsap;
  scrollTriggerRef = ScrollTrigger;
  splitTextRef = SplitText;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const isDesktopFine = window.matchMedia('(pointer: fine)').matches;
  if (isDesktopFine && !reduceMedia.matches) {
    const { default: LenisCtor } = await import('lenis');
    if (isUnmounted) return;

    lenis = new LenisCtor({
      duration: 1.04,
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

    if (state.selectedProject || state.mobileMenuOpen) {
      lenis.stop();
    }

    registerScrollTo((target) => {
      lenis?.scrollTo(target, { offset: -72, duration: 1.05 });
    });
  }

  gsapCtx = gsap.context(() => {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.62,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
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
});

onUnmounted(() => {
  isUnmounted = true;
  stopIntroWatch?.();
  stopOverlayScrollWatch?.();
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  reduceMedia?.removeEventListener('change', syncReducedMotion);
  window.removeEventListener('scroll', updateNativeScroll);
  registerScrollTo(null);
  if (tickerFn && gsapRef) gsapRef.ticker.remove(tickerFn);
  lenis?.destroy();
  lenis = null;
  gsapCtx?.revert();
  scrollTriggerRef?.getAll().forEach((st) => st.kill());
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
