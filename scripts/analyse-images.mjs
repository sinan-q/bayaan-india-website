// Finds the focal point of every portfolio image, so cropped frames (cards, covers, the home gallery)
// keep the subject in view instead of cutting from the centre.
// Usage: npm run focus                 writes src/data/image-focus.json
//        npm run focus -- --preview DIR also writes contact sheets of the crops to DIR for checking
//
// How it works: the image is shrunk to a small grid. Each cell is scored by how far its colour is from
// the background (taken from the image border) and by how much detail it has. The focal point is the
// weighted centre of the high-scoring cells. Small corner labels count for little because the grid
// blurs them away. Where the result is wrong, add the point by hand to OVERRIDES.
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const ROOT = resolve('src/assets/work');
const OUT = resolve('src/data/image-focus.json');
const GRID = 96;

// [x, y] in 0–1, checked by eye against the contact sheets.
// Mostly logo and text slides, where small labels pull the automatic point off the real centre.
const OVERRIDES = {
  'abdulrahman-al-mutawa/02.webp': [0.5, 0.5],
  'abdulrahman-al-mutawa/03.webp': [0.5, 0.42],
  'abdulrahman-al-mutawa/04.webp': [0.5, 0.5],
  'abdulrahman-al-mutawa/06.webp': [0.5, 0.5],
  'abdulrahman-al-mutawa/08.webp': [0.45, 0.45],
  'helora-coteria/05.webp': [0.5, 0.5],
  'helora-coteria/08.webp': [0.5, 0.5],
  'kims-academy/02.webp': [0.3, 0.5],
  'kims-academy/03.webp': [0.5, 0.5],
  'kims-academy/06.webp': [0.45, 0.5],
  'snoozy/02.webp': [0.5, 0.42],
  'snoozy/03.webp': [0.52, 0.55],
  'snoozy/12.webp': [0.66, 0.5],
  'social-creatives/03.webp': [0.5, 0.45],
  'tegfly/01.webp': [0.5, 0.5],
  'tegfly/02.webp': [0.62, 0.5],
  'tegfly/03.webp': [0.5, 0.55],
};

async function analyse(file) {
  const { data, info } = await sharp(file).resize(GRID, GRID, { fit: 'inside' }).blur(0.8).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };

  // Background: median of the border pixels, per channel.
  const border = [];
  for (let x = 0; x < W; x++) border.push(px(x, 0), px(x, H - 1));
  for (let y = 0; y < H; y++) border.push(px(0, y), px(W - 1, y));
  const bg = [0, 1, 2].map((c) => border.map((p) => p[c]).sort((a, b) => a - b)[border.length >> 1]);

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const score = new Float32Array(W * H);
  let max = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = px(x, y);
      const contrast = dist(p, bg) / 441;
      const detail = (dist(px(x - 1, y), px(x + 1, y)) + dist(px(x, y - 1), px(x, y + 1))) / 882;
      const s = contrast * 0.6 + detail * 1.4;
      score[y * W + x] = s;
      if (s > max) max = s;
    }
  }
  // Keep only the stronger cells so flat texture does not pull the point to the middle.
  let sx = 0, sy = 0, sw = 0;
  const cut = max * 0.35;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const s = score[y * W + x];
      if (s < cut) continue;
      const w = (s - cut) ** 2;
      sx += w * (x + 0.5); sy += w * (y + 0.5); sw += w;
    }
  }
  if (!sw) return [0.5, 0.5];
  const round = (v) => Math.round(v * 100) / 100;
  return [round(sx / sw / W), round(sy / sw / H)];
}

// Same mapping as src/lib/work.ts: focal point to CSS object-position.
const position = (f) => Math.min(1, Math.max(0, 0.5 + (f - 0.5) * 1.6));

async function previewSheet(slug, files, focus, dir) {
  const frames = [[4, 3], [16, 9], [3, 4]];
  const T = 220, gap = 10, colW = files.length;
  const rowH = (fw, fh) => Math.round((T * fh) / fw);
  const heights = frames.map(([fw, fh]) => rowH(fw, fh));
  const sheetH = heights.reduce((a, b) => a + b + gap, gap) + T + gap;
  const comps = [];
  for (const [i, f] of files.entries()) {
    const file = join(ROOT, slug, f);
    const meta = await sharp(file).metadata();
    const [fx, fy] = focus[`${slug}/${f}`];
    const left = gap + i * (T + gap);
    // Top: the whole image with the focal point marked.
    const thumb = await sharp(file).resize(T, T, { fit: 'contain', background: '#222' }).toBuffer();
    const scale = Math.min(T / meta.width, T / meta.height);
    const ox = (T - meta.width * scale) / 2, oy = (T - meta.height * scale) / 2;
    const dot = Buffer.from(`<svg width="${T}" height="${T}"><circle cx="${ox + fx * meta.width * scale}" cy="${oy + fy * meta.height * scale}" r="6" fill="none" stroke="#f22" stroke-width="3"/><text x="4" y="14" font-size="12" fill="#f22" font-family="sans-serif">${f}</text></svg>`);
    comps.push({ input: thumb, left, top: gap }, { input: dot, left, top: gap });
    let top = gap * 2 + T;
    for (const [k, [fw, fh]] of frames.entries()) {
      const h = heights[k];
      const ar = meta.width / meta.height, far = fw / fh;
      let cw = meta.width, ch = meta.height;
      if (ar > far) cw = Math.round(meta.height * far); else ch = Math.round(meta.width / far);
      const x = Math.round((meta.width - cw) * position(fx));
      const y = Math.round((meta.height - ch) * position(fy));
      const crop = await sharp(file).extract({ left: x, top: y, width: cw, height: ch }).resize(T, h).toBuffer();
      comps.push({ input: crop, left, top });
      top += h + gap;
    }
  }
  await sharp({ create: { width: gap + colW * (T + gap), height: sheetH, channels: 3, background: '#444' } })
    .composite(comps).jpeg({ quality: 78 }).toFile(join(dir, `${slug}.jpg`));
}

const args = process.argv.slice(2);
const previewDir = args.includes('--preview') ? resolve(args[args.indexOf('--preview') + 1]) : null;
if (previewDir) mkdirSync(previewDir, { recursive: true });

const focus = {};
for (const slug of readdirSync(ROOT).sort()) {
  const files = readdirSync(join(ROOT, slug)).filter((f) => f.endsWith('.webp')).sort();
  for (const f of files) {
    const key = `${slug}/${f}`;
    focus[key] = OVERRIDES[key] ?? (await analyse(join(ROOT, slug, f)));
  }
  if (previewDir) await previewSheet(slug, files, focus, previewDir);
  process.stdout.write('.');
}
writeFileSync(OUT, JSON.stringify(focus, null, 0).replace(/\],/g, '],\n') + '\n');
console.log(`\n${Object.keys(focus).length} images → ${OUT}`);
