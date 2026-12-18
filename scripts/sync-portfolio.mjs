import { createRequire } from 'node:module';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'public', 'img', 'projects');
const API_URL = process.env.PORTFOLIO_API_URL || 'https://erp-api.ekalliptus.com/api/public/portfolio';

function hostSlug(url) {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return host.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}

async function run() {
  await mkdir(OUT_DIR, { recursive: true });
  const res = await fetch(API_URL, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Portfolio API returned HTTP ${res.status}`);
  }
  const payload = await res.json();
  const items = Array.isArray(payload?.items) ? payload.items : [];
  if (items.length === 0) {
    throw new Error('Portfolio API returned no items');
  }

  for (const item of items) {
    const liveUrl = item.demo_url;
    const coverUrl = item.cover_image_url;
    if (!liveUrl || !coverUrl) {
      console.warn(`SKIP ${item.title}: missing demo_url or cover_image_url`);
      continue;
    }

    const slug = hostSlug(liveUrl);
    const outPath = join(OUT_DIR, `${slug}.webp`);
    const imgRes = await fetch(coverUrl, { headers: { Accept: 'image/*' } });
    if (!imgRes.ok) {
      throw new Error(`Cover download failed for ${item.title}: HTTP ${imgRes.status}`);
    }
    const rawBuf = Buffer.from(await imgRes.arrayBuffer());
    await sharp(rawBuf)
      .resize(1280, 800, { fit: 'cover', position: 'top' })
      .webp({ quality: 84 })
      .toFile(outPath);

    const info = await stat(outPath);
    console.log(`SYNCED ${item.title} -> public/img/projects/${slug}.webp (${info.size} bytes)`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
