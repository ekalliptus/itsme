<script setup lang="ts">
import { ref } from 'vue';
import { ArrowUpRight, Check, Copy } from 'lucide-vue-next';

const topics = [
  'Web / App Development',
  'Full-Stack / Rust API',
  'IT & Hardware Support',
  'Full-Time / Contract Role',
];

const subject = ref('');
const copied = ref(false);
const copyStatus = ref('');

function selectTopic(topic: string) {
  subject.value = topic;
}

async function copyEmail() {
  const email = 'salam@ekalliptus.com';
  try {
    await navigator.clipboard.writeText(email);
    copied.value = true;
    copyStatus.value = `Copied ${email} to clipboard.`;
    setTimeout(() => {
      copied.value = false;
    }, 2400);
  } catch {
    copyStatus.value = `Email: ${email}`;
  }
}
</script>

<template>
  <section
    id="contact"
    class="relative py-14 sm:py-24 lg:py-32 border-t border-[var(--hairline)] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
    aria-labelledby="contact-heading"
  >
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
      <div class="lg:col-span-6 space-y-6 lg:space-y-8" data-reveal>
        <div>
          <p class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--cyan)] mb-4">
            06 · Direct Signal
          </p>
          <h2
            id="contact-heading"
            class="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.03] tracking-tight text-[var(--ink)]"
          >
            Let's build something
            <span class="block font-serif-italic font-normal text-[var(--gold)]">unmistakable.</span>
          </h2>
          <p class="mt-4 sm:mt-6 text-[15px] sm:text-lg text-[var(--ink-sec)] leading-relaxed max-w-lg">
            Available for freelance web/mobile builds, full-time software engineering roles, Rust backend systems, or technical hardware integrations.
          </p>
        </div>

        <div class="pt-5 sm:pt-6 border-t border-[var(--hairline)] space-y-3 sm:space-y-4">
          <p class="font-mono-tech text-xs uppercase tracking-widest text-[var(--gold)]">Direct email</p>
          <div class="flex flex-wrap items-center gap-3">
            <a
              href="mailto:salam@ekalliptus.com"
              class="inline-flex items-center min-h-[44px] font-display text-lg sm:text-2xl font-bold text-[var(--ink)] hover:text-[var(--cyan)] transition-colors break-all sm:break-normal"
            >
              salam@ekalliptus.com
            </a>

            <button
              id="copy-email-btn"
              type="button"
              class="studio-press inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-[var(--hairline-strong)] bg-[#060a16]/86 backdrop-blur-sm font-mono-tech text-xs text-[var(--cyan)] hover:bg-[var(--cyan)] hover:text-[var(--cosmos)]"
              aria-label="Copy email address salam@ekalliptus.com"
              @click="copyEmail"
            >
              <Check v-if="copied" class="w-3.5 h-3.5" aria-hidden="true" />
              <Copy v-else class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ copied ? 'Copied' : 'Copy email' }}</span>
            </button>
          </div>
          <p id="copy-status" class="min-h-[20px] font-mono-tech text-xs text-[var(--cyan)]" role="status" aria-live="polite">
            {{ copyStatus }}
          </p>
        </div>
      </div>

      <!-- Borderless bottom-line editorial inquiry form -->
      <div class="lg:col-span-6 space-y-6" data-reveal>
        <div>
          <p class="font-mono-tech text-xs uppercase tracking-widest text-[var(--ink-mut)] mb-3">Quick topic presets</p>
          <div class="grid grid-cols-1 sm:flex sm:flex-wrap gap-2" role="group" aria-label="Quick subject templates">
            <button
              v-for="t in topics"
              :key="t"
              type="button"
              class="topic-chip studio-press min-h-[44px] px-4 rounded-full border font-mono-tech text-xs transition-colors backdrop-blur-sm text-center"
              :class="
                subject === t
                  ? 'border-[var(--cyan)] bg-[var(--cyan)] text-[var(--cosmos)] font-semibold'
                  : 'border-[var(--hairline-strong)]/40 bg-[#060a16]/86 text-[var(--ink-sec)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink)]'
              "
              @click="selectTopic(t)"
            >
              {{ t }}
            </button>
          </div>
        </div>

        <form action="https://formsubmit.co/salam@ekalliptus.com" method="POST" class="space-y-6">
          <input type="hidden" name="_subject" value="Portfolio Studio Inquiry" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_captcha" value="false" />
          <input type="hidden" name="_next" value="https://bio.ekalliptus.com/#contact" />
          <input type="hidden" name="_honey" style="display: none" />

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label for="contact-name" class="block font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-mut)] mb-2">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                name="name"
                autocomplete="name"
                required
                placeholder="Your name"
                class="w-full min-h-[48px] bg-transparent border-b border-[var(--hairline-strong)] px-1 py-2 text-[var(--ink)] placeholder:text-[var(--ink-mut)] focus:border-[var(--cyan)] focus:outline-none"
              />
            </div>

            <div>
              <label for="contact-email" class="block font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-mut)] mb-2">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                name="email"
                autocomplete="email"
                required
                placeholder="you@domain.com"
                class="w-full min-h-[48px] bg-transparent border-b border-[var(--hairline-strong)] px-1 py-2 text-[var(--ink)] placeholder:text-[var(--ink-mut)] focus:border-[var(--cyan)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label for="subject" class="block font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-mut)] mb-2">
              Subject
            </label>
            <input
              id="subject"
              v-model="subject"
              type="text"
              name="subject"
              required
              placeholder="Project scope, timeline, or role"
              class="w-full min-h-[48px] bg-transparent border-b border-[var(--hairline-strong)] px-1 py-2 text-[var(--ink)] placeholder:text-[var(--ink-mut)] focus:border-[var(--cyan)] focus:outline-none"
            />
          </div>

          <div>
            <label for="contact-message" class="block font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-mut)] mb-2">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows="4"
              required
              placeholder="Share technical requirements, timeline, or context..."
              class="w-full bg-transparent border-b border-[var(--hairline-strong)] px-1 py-2 text-[var(--ink)] placeholder:text-[var(--ink-mut)] focus:border-[var(--cyan)] focus:outline-none resize-y"
            />
          </div>

          <button
            type="submit"
            class="studio-press w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-[48px] px-8 rounded-full bg-[var(--cyan)] text-[var(--cosmos)] text-sm font-semibold hover:bg-[#8beaff]"
          >
            <span>Send Message</span>
            <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  </section>
</template>
