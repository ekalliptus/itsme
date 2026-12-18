export interface SystemTier {
  label: string;
  nodes: string[];
}

export interface FlagshipSystem {
  id: string;
  code: string;
  name: string;
  tagline: string;
  role: string;
  livePortalUrl?: string;
  websiteUrl?: string;
  highlights: string[];
  layers: SystemTier[];
  stack: string[];
}

export interface EngineeringLayer {
  step: string;
  title: string;
  layerKey: 'interface' | 'logic' | 'system';
  subtitle: string;
  details: string;
  tools: string[];
}

export const FLAGSHIP_SYSTEMS: FlagshipSystem[] = [
  {
    id: 'ekalliptus-erp',
    code: 'SYS-01',
    name: 'Ekalliptus ERP Ecosystem',
    tagline:
      'End-to-end operations platform: finance, inventory, geofenced attendance, POS billing, and smart WhatsApp printing.',
    role: 'Full-Stack Architect & Lead Engineer',
    livePortalUrl: 'https://my.ekalliptus.com',
    websiteUrl: 'https://ekalliptus.com',
    highlights: [
      'Rust API core compiled to Linux x86_64 with PostgreSQL LISTEN/NOTIFY real-time SSE streams',
      'Vue 3 + TypeScript web workspace and Flutter Android client distributed with SHA-256 OTA verification',
      'Windows Print Bridge with interactive WhatsApp PDF/image options, WinUSB auto-detect, and HP Wi-Fi provisioning',
    ],
    layers: [
      { label: 'Clients', nodes: ['Vue 3 Web ERP', 'Flutter Android', 'Windows Bridge'] },
      { label: 'Core API', nodes: ['Rust (erpapi)', 'SSE Ticket Auth', 'AES-256-GCM'] },
      { label: 'Persistence & Edge', nodes: ['PostgreSQL', 'S3 Storage', 'Cloudflare'] },
    ],
    stack: ['Rust', 'Vue 3', 'Flutter', 'PostgreSQL', 'TypeScript', 'Cloudflare'],
  },
  {
    id: 'ekalliptus-pay-relay',
    code: 'SYS-02',
    name: 'Ekalliptus Pay Relay',
    tagline:
      'Android notification-listener bridge powering dynamic QRIS checkout and HMAC-verified payment confirmation.',
    role: 'System Designer & Android Developer',
    highlights: [
      'CRC-16/CCITT-FALSE dynamic QRIS generator matching exact bill amounts for zero-fee reconciliation',
      'Dedicated Android relay listening to merchant wallet notifications and signing webhooks with HMAC-SHA256',
      'Dual-backend routing engine separating exact-amount ERP sales from micro-coded checkout flows',
    ],
    layers: [
      { label: 'POS Register', nodes: ['Dynamic TLV QRIS', '30m Expiry Guard'] },
      { label: 'Merchant Device', nodes: ['Android Listener', 'HMAC-SHA256 Sign'] },
      { label: 'Settlement', nodes: ['Rust Webhook', 'Atomic Sale Lock'] },
    ],
    stack: ['Android', 'Java', 'Rust', 'PostgreSQL', 'QRIS TLV'],
  },
];

export const ENGINEERING_LAYERS: EngineeringLayer[] = [
  {
    step: '01',
    title: 'Surface & Motion',
    layerKey: 'interface',
    subtitle: 'Interfaces built for tactile speed, spatial depth, and visual clarity.',
    details:
      'Semantic HTML, accessible keyboard navigation, responsive CSS architectures, GSAP ScrollTrigger choreography, and TresJS WebGL shaders that honor reduced motion preferences.',
    tools: ['Nuxt 4', 'Vue 3', 'React', 'Flutter', 'GSAP', 'TresJS'],
  },
  {
    step: '02',
    title: 'Core Logic & Realtime',
    layerKey: 'logic',
    subtitle: 'Transactional APIs, type-safe contracts, and deterministic state workflows.',
    details:
      'Atomic balance locking, QRIS payment verification, RBAC permissions, server-side pricing validation, and instant real-time event broadcasting.',
    tools: ['Rust', 'Node.js', 'Go', 'PostgreSQL', 'Redis', 'REST API'],
  },
  {
    step: '03',
    title: 'Infrastructure & Hardware',
    layerKey: 'system',
    subtitle: 'From Cloudflare edge deployments down to Linux hosts, printers, and local USB hardware.',
    details:
      'Containerized deployments, WinUSB & Wi-Fi IPP print pipelines, OS troubleshooting across Windows and Linux, and local network diagnostics.',
    tools: ['Docker', 'Linux', 'Cloudflare', 'Supabase', 'Windows', 'Python'],
  },
];
