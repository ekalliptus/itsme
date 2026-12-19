<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next';

const year = new Date().getFullYear();
</script>

<template>
  <footer class="relative z-10 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-12 pb-28 sm:pt-14 sm:pb-24">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--hairline)]">
      <div class="md:col-span-5 space-y-3">
        <div class="flex items-center gap-3">
          <img
            src="/img/brand/logo-mark-dark.webp"
            alt=""
            width="36"
            height="36"
            loading="lazy"
            class="w-9 h-9 rounded-full object-cover ring-1 ring-[var(--hairline-strong)]"
          />
          <p class="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
            Haikal Akhalul Azhar<span class="text-[var(--cyan)]">.</span>
          </p>
        </div>
        <p class="text-sm text-[var(--ink-sec)] max-w-sm leading-relaxed">
          Software engineer building interactive web applications, Flutter mobile products, Rust APIs, and resilient systems from Simalungun, Sumatra Utara, Indonesia.
        </p>
      </div>

      <div class="md:col-span-3 space-y-2">
        <p class="font-mono-tech text-xs uppercase tracking-widest text-[var(--gold)] mb-3">Documents</p>
        <a
          href="https://anrdart-my.sharepoint.com/:b:/g/personal/salam_ekalliptus_com/IQDTxgH0B1ZKQ6Jm77oC6n5wAVyIOSxSOfjG-QI258s2fjw?e=UMVXyM"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 min-h-[44px] text-sm text-[var(--ink-sec)] hover:text-[var(--cyan)]"
        >
          <span>Resume (English)</span>
          <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
        </a>
        <a
          href="/cv/Haikal-Akhalul-Azhar-CV-ID.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 min-h-[44px] text-sm text-[var(--ink-sec)] hover:text-[var(--cyan)]"
        >
          <span>CV (Bahasa Indonesia)</span>
          <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      <div class="md:col-span-4 space-y-2">
        <p class="font-mono-tech text-xs uppercase tracking-widest text-[var(--gold)] mb-3">Channels</p>
        <div class="flex flex-wrap gap-2.5">
          <a
            href="https://github.com/ekalliptus"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-[var(--hairline)] bg-[#060a16]/80 backdrop-blur-sm text-sm text-[var(--ink-sec)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            <span>GitHub</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://www.linkedin.com/in/ekalliptus/"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-[var(--hairline)] bg-[#060a16]/80 backdrop-blur-sm text-sm text-[var(--ink-sec)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            <span>LinkedIn</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://ekalliptus.com"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-[var(--hairline)] bg-[#060a16]/80 backdrop-blur-sm text-sm text-[var(--ink-sec)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            <span>Ekalliptus Digital</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>

    <div class="pt-6 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-xs text-[var(--ink-mut)]">
      <p>&copy; {{ year }} Haikal Akhalul Azhar</p>
      <p class="text-[var(--cyan)]">Nuxt 4 · TresJS WebGL · Built for exploration</p>
    </div>
  </footer>
</template>
