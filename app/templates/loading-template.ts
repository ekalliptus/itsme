import { BRAND_MARK_DATA_URI } from './brand-mark-data';

export interface LoadingTemplateData {
  loading?: string;
}

/**
 * Self-contained animated HTML/CSS/SVG loading template for `nuxt dev` (`devServer.loadingTemplate`)
 * and brand preview. Includes `__NUXT_LOADING__` + `.nuxt-loader-bar` so Nuxt streams live progress.
 */
export function ekalliptusLoadingTemplate(data: LoadingTemplateData = {}): string {
  const rawMessage = typeof data?.loading === 'string' && data.loading.trim() ? data.loading.trim() : 'Preparing Haikal Akhalul Azhar...';
  const safeMessage = rawMessage
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>Haikal Akhalul Azhar · Initializing</title>
  <meta name="theme-color" content="#03040a" />
  <link rel="icon" type="image/svg+xml" href="/img/favicon/favicon.svg" />
  <style>
    :root {
      color-scheme: dark;
      --cosmos: #03040a;
      --nebula: #080d1b;
      --ink: #f2f6ff;
      --ink-sec: #a4b5d1;
      --cyan: #5ce1ff;
      --indigo: #8ba4ff;
      --gold: #f2c98a;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      height: 100%;
      width: 100%;
      background: var(--cosmos);
      color: var(--ink);
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      overflow: hidden;
    }

    .ek-loader-shell {
      position: relative;
      display: grid;
      place-items: center;
      width: 100%;
      height: 100%;
      padding: 24px;
      background:
        radial-gradient(ellipse 90% 50% at 50% 96%, rgba(92, 225, 255, 0.14), rgba(139, 164, 255, 0.08) 42%, transparent 74%),
        radial-gradient(circle at 50% 42%, rgba(16, 26, 54, 0.45), transparent 65%),
        var(--cosmos);
    }

    .ek-starfield {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        radial-gradient(1px 1px at 14% 22%, rgba(242, 246, 255, 0.55) 100%, transparent),
        radial-gradient(1.5px 1.5px at 28% 72%, rgba(92, 225, 255, 0.6) 100%, transparent),
        radial-gradient(1px 1px at 41% 16%, rgba(139, 164, 255, 0.5) 100%, transparent),
        radial-gradient(1.5px 1.5px at 67% 28%, rgba(242, 201, 138, 0.6) 100%, transparent),
        radial-gradient(1px 1px at 82% 64%, rgba(92, 225, 255, 0.55) 100%, transparent),
        radial-gradient(1.2px 1.2px at 88% 18%, rgba(242, 246, 255, 0.45) 100%, transparent),
        radial-gradient(1px 1px at 22% 86%, rgba(139, 164, 255, 0.45) 100%, transparent),
        radial-gradient(1.4px 1.4px at 58% 82%, rgba(92, 225, 255, 0.5) 100%, transparent);
      animation: ek-stars-drift 9s ease-in-out infinite alternate;
    }

    .ek-horizon-arc {
      position: absolute;
      left: 50%;
      bottom: -24vh;
      width: 140vw;
      max-width: 1400px;
      height: 46vh;
      transform: translateX(-50%);
      border-radius: 50%;
      border-top: 1px solid rgba(92, 225, 255, 0.45);
      box-shadow: 0 -22px 68px rgba(92, 225, 255, 0.14);
      pointer-events: none;
      animation: ek-arc-breathe 4.4s ease-in-out infinite;
    }

    .ek-center {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 20px;
      width: min(360px, 90vw);
    }

    .ek-orbit-stage {
      position: relative;
      width: 136px;
      height: 136px;
      display: grid;
      place-items: center;
    }

    .ek-orbit-svg {
      width: 136px;
      height: 136px;
      overflow: visible;
    }

    .ek-ring-outer {
      transform-origin: 68px 68px;
      animation: ek-spin-cw 8s linear infinite;
    }

    .ek-ring-inner {
      transform-origin: 68px 68px;
      animation: ek-spin-ccw 5.6s linear infinite;
    }

    .ek-emblem-ring {
      animation: ek-pulse-glyph 3.2s ease-in-out infinite;
    }

    .ek-brand-title {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
    }

    .ek-brand-sub {
      margin-left: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--cyan);
    }

    .ek-bar-track {
      position: relative;
      width: 100%;
      height: 3px;
      border-radius: 999px;
      background: rgba(164, 181, 209, 0.14);
      overflow: hidden;
    }

    .nuxt-loader-bar {
      position: absolute;
      inset: 0 auto 0 0;
      width: var(--nuxt-progress, 12%);
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--indigo), var(--cyan), var(--gold));
      transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .ek-status-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ink-sec);
    }

    #nuxt-dev-phase {
      color: var(--ink-sec) !important;
      opacity: 0.78 !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;
      letter-spacing: 0.08em;
    }

    @keyframes ek-spin-cw {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes ek-spin-ccw {
      from { transform: rotate(360deg); }
      to { transform: rotate(0deg); }
    }

    @keyframes ek-pulse-glyph {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.84; }
    }

    @keyframes ek-arc-breathe {
      0%, 100% { opacity: 0.55; transform: translateX(-50%) scale(1); }
      50% { opacity: 0.9; transform: translateX(-50%) scale(1.03); }
    }

    @keyframes ek-stars-drift {
      from { opacity: 0.65; transform: translateY(0px); }
      to { opacity: 1; transform: translateY(-6px); }
    }
  </style>
</head>
<body>
  <!-- __NUXT_LOADING__ -->
  <div class="ek-loader-shell" role="status" aria-live="polite" aria-label="Loading Haikal Akhalul Azhar">
    <div class="ek-starfield" aria-hidden="true"></div>
    <div class="ek-horizon-arc" aria-hidden="true"></div>

    <div class="ek-center">
      <div class="ek-orbit-stage">
        <svg class="ek-orbit-svg" viewBox="0 0 136 136" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="ekCyanGold" x1="20" y1="20" x2="116" y2="116" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#5ce1ff" />
              <stop offset="65%" stop-color="#8ba4ff" />
              <stop offset="100%" stop-color="#f2c98a" />
            </linearGradient>
            <clipPath id="ekLoaderAvatarClip">
              <circle cx="68" cy="68" r="32" />
            </clipPath>
          </defs>
          <g class="ek-ring-outer">
            <circle cx="68" cy="68" r="60" stroke="rgba(92,225,255,0.22)" stroke-width="1" />
            <circle cx="68" cy="68" r="60" stroke="url(#ekCyanGold)" stroke-width="1.6" stroke-dasharray="92 286" stroke-linecap="round" />
            <circle cx="128" cy="68" r="2.6" fill="#5ce1ff" />
          </g>
          <g class="ek-ring-inner">
            <circle cx="68" cy="68" r="46" stroke="rgba(242,201,138,0.24)" stroke-width="1" stroke-dasharray="56 234" stroke-linecap="round" />
            <circle cx="68" cy="22" r="2.4" fill="#f2c98a" />
          </g>
          <image
            href="${BRAND_MARK_DATA_URI}"
            x="36"
            y="36"
            width="64"
            height="64"
            clip-path="url(#ekLoaderAvatarClip)"
            preserveAspectRatio="xMidYMid slice"
          />
          <circle class="ek-emblem-ring" cx="68" cy="68" r="32" stroke="url(#ekCyanGold)" stroke-width="1.6" />
        </svg>
      </div>

      <div>
        <span class="ek-brand-title">Haikal Akhalul Azhar</span>
      </div>

      <div class="ek-bar-track" aria-hidden="true">
        <div class="nuxt-loader-bar"></div>
      </div>

      <p class="ek-status-label">${safeMessage}</p>
    </div>
  </div>
</body>
</html>`;
}
