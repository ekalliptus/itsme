import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { PROJECTS } from '../app/data/projects.ts';
import { SKILLS_DATA } from '../app/data/skills.ts';
import { ekalliptusLoadingTemplate } from '../app/templates/loading-template.ts';

const SITE = 'https://bio.ekalliptus.com';

describe('generated Nuxt static SEO output', () => {
  it('aligns canonical metadata, Schema.org graph, and all 10 ItemList projects in dist/index.html', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    const dom = new JSDOM(html);
    const document = dom.window.document;

    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE}/`);
    expect(document.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(`${SITE}/`);

    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
    expect(scripts.length).toBeGreaterThanOrEqual(1);
    const parsed = JSON.parse(scripts[0].textContent || '{}');
    const graph = parsed['@graph'] || [];
    const raw = JSON.stringify(graph);

    for (const spamType of ['LocalBusiness', 'ProfessionalService', 'Offer', 'Service']) {
      expect(raw).not.toContain(`"@type":"${spamType}"`);
    }

    const list = graph.find((n) => n['@type'] === 'ItemList');
    expect(list).toBeTruthy();
    expect(list.itemListElement).toHaveLength(PROJECTS.length);
    expect(list.itemListElement.map((item) => item.item.name)).toEqual(PROJECTS.map((p) => p.name));
    expect(list.itemListElement.map((item) => item.item.url)).toEqual(PROJECTS.map((p) => p.liveUrl));

    // Prerendered crawlable skills catalog
    expect(document.querySelectorAll('.skills-list .skill-name')).toHaveLength(SKILLS_DATA.length);
    expect(html).not.toContain('\u2014');
    expect(html).not.toContain('/ Studio');
    expect(html).not.toContain('border-b border-[var(--cyan)]/18');
    expect(html).toContain('Simalungun');
    expect(html).toContain('Sumatra Utara');
    expect(html).not.toContain('Tegal');
  });

  it('ships valid sitemap.xml and robots.txt', () => {
    expect(existsSync('public/sitemap.xml')).toBe(true);
    const xml = readFileSync('public/sitemap.xml', 'utf8');
    expect(xml).toContain(`<loc>${SITE}/</loc>`);
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(robots).toContain(`${SITE}/sitemap.xml`);
  });

  it('keeps the screenshot pipeline aligned with declared WebP previews', () => {
    const script = readFileSync('scripts/screenshot-projects.mjs', 'utf8');
    expect(script).toContain('project.previewImage');
    expect(script).toContain("type: 'webp'");
    expect(script).not.toContain("type: 'png'");
  });

  it('ships Cloudflare headers with /_nuxt immutable cache and FormSubmit CSP', () => {
    expect(existsSync('public/_headers')).toBe(true);
    const headers = readFileSync('public/_headers', 'utf8');
    for (const value of [
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'X-Frame-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Content-Security-Policy',
    ]) {
      expect(headers).toContain(value);
    }
    expect(headers).toContain("form-action 'self' https://formsubmit.co");
    expect(headers).toMatch(/\/_nuxt\/\*[\s\S]*immutable/);
    expect(headers).toMatch(/\r?\n\/\r?\n\s+Cache-Control:/);
    expect(headers).toContain('/sw.js');
    expect(headers).not.toMatch(/\/img\/\*[\s\S]*immutable/);
  });

  it('ships multi-variant brand logos, favicons, Service Worker, and valid animated loading template', () => {
    for (const file of [
      'public/img/brand/logo-mark-dark.png',
      'public/img/brand/logo-mark-light.png',
      'public/img/brand/logo-wordmark-dark.png',
      'public/img/brand/logo-badge-circle.png',
      'public/img/brand/logo-mark-dark.webp',
      'public/img/favicon/favicon.svg',
      'public/img/favicon/favicon.ico',
      'public/img/favicon/favicon-32x32.png',
      'public/img/favicon/apple-touch-icon.png',
      'public/sw.js',
      'public/loading-preview.html',
    ]) {
      expect(existsSync(file)).toBe(true);
    }

    const html = ekalliptusLoadingTemplate({ loading: 'preparing app · step 2/7' });
    expect(html).toContain('__NUXT_LOADING__');
    expect(html).toContain('nuxt-loader-bar');
    expect(html).toContain('#nuxt-dev-phase');
    expect(html).toContain('Haikal Akhalul Azhar');
    expect(html).not.toContain('/ Studio');
    expect(html).not.toContain('\u2014');

    const preview = readFileSync('public/loading-preview.html', 'utf8');
    expect(preview).toContain('nuxt-loader-bar');
    expect(preview).toContain('Haikal Akhalul Azhar');
    expect(preview).not.toContain('/ Studio');
    expect(preview).not.toContain('\u2014');
  });
});
