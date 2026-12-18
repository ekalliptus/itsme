<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{
  error: NuxtError;
}>();

useHead({
  title: `${props.error?.statusCode || 404} · Signal Lost · Haikal Akhalul Azhar`,
  meta: [{ name: 'robots', content: 'noindex, follow' }],
});
</script>

<template>
  <main class="min-h-screen bg-[var(--cosmos)] text-[var(--ink)] flex flex-col items-center justify-center px-6 text-center">
    <p class="font-mono-tech text-xs uppercase tracking-[0.24em] text-[var(--cyan)] mb-4">
      Telemetry {{ error?.statusCode || 404 }}
    </p>
    <h1 class="font-display text-5xl sm:text-7xl font-extrabold tracking-tight mb-4">
      Signal not
      <span class="font-serif-italic font-normal text-[var(--gold)]">found.</span>
    </h1>
    <p class="max-w-md text-[var(--ink-sec)] mb-8 leading-relaxed">
      The requested coordinate is outside the studio horizon. Return to the main interactive canvas to continue exploring.
    </p>
    <a
      href="/"
      class="studio-press inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-[var(--cyan)] text-[var(--cosmos)] text-sm font-semibold hover:bg-[#8beaff]"
    >
      Return to Studio Horizon
    </a>
  </main>
</template>
