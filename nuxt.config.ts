import tailwindcss from '@tailwindcss/vite';
import { PROJECTS } from './app/data/projects';
import { ekalliptusLoadingTemplate } from './app/templates/loading-template';

const SITE = 'https://bio.ekalliptus.com';
const CANONICAL = `${SITE}/`;
const BUILD_DATE = new Date().toISOString();

const schemaGraph = [
  {
    '@type': 'Person',
    '@id': `${SITE}/#person`,
    name: 'Haikal Akhalul Azhar',
    alternateName: ['ekalliptus'],
    jobTitle: 'Software Engineer',
    description:
      'Software engineer and systems architect in Simalungun, Sumatra Utara, Indonesia building full-stack web applications, Flutter Android apps, Rust backend services, and hardware-connected workflows.',
    url: CANONICAL,
    image: `${SITE}/img/ekal-og.webp`,
    email: 'salam@ekalliptus.com',
    nationality: 'Indonesian',
    knowsLanguage: ['id', 'en'],
    sameAs: [
      'https://github.com/ekalliptus',
      'https://www.linkedin.com/in/ekalliptus/',
    ],
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Universitas Bina Sarana Informatika',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Simalungun',
      addressRegion: 'Sumatra Utara',
      addressCountry: 'ID',
    },
    knowsAbout: [
      'Web Development',
      'Mobile Development',
      'Rust Backend Systems',
      'Flutter',
      'IT Support',
      'Linux Administration',
      'Hardware Integrations',
    ],
    mainEntityOfPage: { '@id': `${SITE}/#webpage` },
  },
  {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: CANONICAL,
    name: 'Haikal Akhalul Azhar',
    publisher: { '@id': `${SITE}/#person` },
    inLanguage: 'en',
  },
  {
    '@type': 'ProfilePage',
    '@id': `${SITE}/#webpage`,
    url: CANONICAL,
    name: 'Haikal Akhalul Azhar - Software Engineer & Systems Architect',
    description:
      'Interactive 3D developer studio and engineering portfolio of Haikal Akhalul Azhar in Simalungun, Sumatra Utara, Indonesia.',
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#person` },
    mainEntity: { '@id': `${SITE}/#person` },
    dateModified: BUILD_DATE,
    inLanguage: 'en',
  },
  {
    '@type': 'ItemList',
    '@id': `${SITE}/#project-list`,
    name: 'Selected public projects',
    itemListElement: PROJECTS.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        name: project.name,
        description: project.description,
        url: project.liveUrl,
      },
    })),
  },
];

export default defineNuxtConfig({
  compatibilityDate: '2026-03-12',
  devtools: { enabled: false },
  ssr: true,
  devServer: {
    loadingTemplate: ekalliptusLoadingTemplate,
  },
  modules: ['@tresjs/nuxt'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['three', '@tresjs/core', 'gsap', 'lenis'],
    },
    server: {
      warmup: {
        clientFiles: ['./app/pages/index.vue', './app/components/HeroSection.vue'],
      },
    },
    build: {
      chunkSizeWarningLimit: 750,
    },
  },
  nitro: {
    output: {
      publicDir: 'dist',
    },
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      title: 'Haikal Akhalul Azhar · Software Engineer & Systems Architect',
      meta: [
        {
          name: 'description',
          content:
            'Portfolio of Haikal Akhalul Azhar in Simalungun, Sumatra Utara, Indonesia building full-stack web apps, Flutter mobile apps, Rust services, and hardware-connected workflows.',
        },
        { name: 'theme-color', content: '#03040a' },
        { name: 'robots', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' },
        { name: 'referrer', content: 'strict-origin-when-cross-origin' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: CANONICAL },
        { property: 'og:title', content: 'Haikal Akhalul Azhar · Software Engineer & Systems Architect' },
        {
          property: 'og:description',
          content:
            'Full-stack web products, Flutter Android apps, Rust backend APIs, and hardware-connected operational systems.',
        },
        { property: 'og:image', content: `${SITE}/img/ekal-og.webp` },
        { property: 'og:site_name', content: 'Haikal Akhalul Azhar' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Haikal Akhalul Azhar · Software Engineer' },
        { name: 'twitter:image', content: `${SITE}/img/ekal-og.webp` },
      ],
      link: [
        { rel: 'canonical', href: CANONICAL },
        { rel: 'icon', type: 'image/svg+xml', href: '/img/favicon/favicon.svg' },
        { rel: 'icon', type: 'image/x-icon', href: '/img/favicon/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/img/favicon/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/img/favicon/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/img/favicon/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': schemaGraph,
          }),
        },
      ],
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
});
