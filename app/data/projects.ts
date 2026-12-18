export interface ProjectCategory {
  id: string;
  label: string;
}

export interface ProjectItem {
  icon: string;
  name: string;
  description: string;
  tags: string[];
  liveUrl: string;
  category: 'agency' | 'platform' | 'community' | 'tools';
  previewImage: string;
  role?: string;
  portfolioUrl?: string;
  highlights?: string[];
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  { id: 'all', label: 'All' },
  { id: 'agency', label: 'Agency' },
  { id: 'platform', label: 'Platform' },
  { id: 'community', label: 'Community' },
  { id: 'tools', label: 'Tools' },
];

export const PROJECTS: ProjectItem[] = [
  {
    icon: '🏢',
    name: 'Ekalliptus Digital',
    description: 'Digital agency website presenting web and mobile development services, selected work, and contact options.',
    tags: ['Astro', 'TypeScript', 'Supabase', 'Cloudflare'],
    liveUrl: 'https://ekalliptus.com',
    category: 'agency',
    previewImage: '/img/projects/ekalliptus-com.webp',
    role: 'Agency Architecture & Delivery',
  },
  {
    icon: '💬',
    name: 'Tentaklik',
    description: 'Product website for an omnichannel customer service platform with service pages, case studies, and multilingual content.',
    tags: ['Astro', 'TypeScript', 'Tailwind CSS', 'Cloudflare'],
    liveUrl: 'https://tentaklik.com',
    category: 'platform',
    previewImage: '/img/projects/tentaklik-com.webp',
    role: 'Product Interface & Edge Web',
  },
  {
    icon: '✈️',
    name: 'Jagatrip',
    description: 'Travel service website with tour packages, booking inquiries, and lead capture connected to Google Apps Script.',
    tags: ['Astro', 'TypeScript', 'Cloudflare'],
    liveUrl: 'https://jagatrip.com',
    category: 'platform',
    previewImage: '/img/projects/jagatrip-com.webp',
    role: 'Booking Flow & Automation',
  },
  {
    icon: '💚',
    name: 'Donasi Niat Baik',
    description: 'Donation platform for Yayasan Niat Baik with program listings, donation flows, and administrative content management.',
    tags: ['React', 'TypeScript', 'Go', 'PostgreSQL'],
    liveUrl: 'https://donasi.niatbaik.org',
    category: 'platform',
    previewImage: '/img/projects/donasi-niatbaik-org.webp',
    role: 'Full-Stack Web & Go Backend',
  },
  {
    icon: '💧',
    name: 'Sedekah Air Minum',
    description: 'Clean-water donation platform for mosques and Islamic boarding schools with program pages and a donation flow.',
    tags: ['Astro', 'React', 'Supabase', 'Cloudflare'],
    liveUrl: 'https://sedekahairminum.com',
    category: 'platform',
    previewImage: '/img/projects/sedekahairminum-com.webp',
    role: 'Campaign Platform & DB Sync',
  },
  {
    icon: '🌐',
    name: 'Media Pro',
    description: 'Digital marketing agency website covering web development, Google Ads, Meta Ads, and search optimization services.',
    tags: ['Astro', 'TypeScript', 'Tailwind CSS', 'Cloudflare'],
    liveUrl: 'https://mediapro.work',
    category: 'agency',
    previewImage: '/img/projects/mediapro-work.webp',
    role: 'Commercial Web Build',
  },
  {
    icon: '🤝',
    name: 'Yayasan Niat Baik',
    description: 'Organization profile for Yayasan Niat Baik covering education, social welfare, Quran, and humanitarian programs.',
    tags: ['Astro', 'Tailwind CSS', 'Cloudflare'],
    liveUrl: 'https://niatbaik.org',
    category: 'community',
    previewImage: '/img/projects/niatbaik-org.webp',
    role: 'Institutional Web Identity',
  },
  {
    icon: '🐾',
    name: 'Catventure',
    description: 'Android field journal and web showcase for photographing community cats, tagging OpenStreetMap spots, and controlling public or private visibility.',
    tags: ['Android', 'OpenStreetMap', 'Firebase FCM', 'SHA-256'],
    liveUrl: 'https://catventure.ekalliptus.com',
    category: 'community',
    previewImage: '/img/projects/catventure-ekalliptus-com.webp',
    role: 'Android Field App & Community Map',
    portfolioUrl: 'https://ekalliptus.com/id/portfolio/catventure-catatan-lapangan-kucing-komunitas',
    highlights: [
      'Captures cat photos with device GPS or manual pins on OpenStreetMap with radius filtering.',
      'Strips EXIF and GPS metadata locally on the device before upload with separate public and private tabs.',
      'Delivers Firebase Cloud Messaging alerts and SHA-256 verified APK auto-updates.',
    ],
  },
  {
    icon: '📥',
    name: 'EL-Saver',
    description: 'Multi-platform Android video downloader, WhatsApp status saver, and MP3 extractor with automated QRIS premium license activation.',
    tags: ['Android', 'Next.js', 'QRIS Payment', 'GitHub Releases'],
    liveUrl: 'https://saver.ekalliptus.com',
    category: 'tools',
    previewImage: '/img/projects/saver-ekalliptus-com.webp',
    role: 'Android Utility & QRIS Licensing',
    portfolioUrl: 'https://ekalliptus.com/id/portfolio/el-saver-pengunduh-video-sosial-status-whatsapp',
    highlights: [
      'Downloads videos from YouTube, Instagram, TikTok, X, Facebook, and Bilibili plus WhatsApp statuses.',
      'Extracts offline MP3 audio tracks with selectable resolution options.',
      'Activates ad-free per-device licenses automatically after QRIS payment confirmation.',
    ],
  },
  {
    icon: '🖥️',
    name: 'EL-Desk',
    description: 'Private cross-platform remote desktop suite across Windows, Linux, macOS, and Android with key-pinned relay and SHA-256 verified installers.',
    tags: ['RustDesk', 'Go API', 'Android', 'Cloudflare R2'],
    liveUrl: 'https://desk.ekalliptus.com',
    category: 'tools',
    previewImage: '/img/projects/desk-ekalliptus-com.webp',
    role: 'Private Remote Desktop & Fleet Relay',
    portfolioUrl: 'https://ekalliptus.com/id/portfolio/el-desk-private-remote-desktop',
    highlights: [
      'Pins sessions to a private key-locked relay with zero fallback to public servers.',
      'Supports unattended system service mode, synced device tags, audit logs, file transfer, and clipboard.',
      'Publishes Windows, Linux, macOS, and Android installers with SHA-256 checksums on Cloudflare R2.',
    ],
  },
];
