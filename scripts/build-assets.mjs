// Builds web-ready portfolio images from the raw portfolio folder.
// Usage: PORTFOLIO_DIR=/path/to/Portfolio npm run assets
// Needs poppler-utils (pdftoppm) for PDF pages. Output: src/assets/work/<slug>/NN.webp
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const SRC = resolve(process.env.PORTFOLIO_DIR ?? '../Portfolio');
const OUT = resolve('src/assets/work');
const TMP = join(tmpdir(), 'bayaan-assets');
const WIDTH = 2000;

const BI = 'Designs/Brand Identity Designs';
const PK = 'Designs/Package Designs';
const pdf = (file, pages) => pages.map((p) => ({ pdf: file, page: p }));
const img = (...files) => files.map((f) => ({ img: f }));
// Very tall single-page boards are cut into bands at the board's own section edges.
// Each band is [top, bottom] as a fraction of the page height (found from where the row colour changes).
const bands = (file, list, opts = {}) => list.map((band) => ({ pdf: file, page: 1, band, ...opts }));
// Trim plain white margins and put back an even one, for artwork that sits small on a big white page.
const trimmed = (items) => items.map((item) => ({ ...item, trim: true }));

const PROJECTS = {
  'avp-ayush': [
    ...pdf('Designs/Brochures/Ayush_Brochure.pdf', [1, 2, 3, 6, 7, 9, 10, 11, 13]),
    ...pdf(`${BI}/Ayush_Brand.pdf`, [2, 3, 5, 7, 8, 9, 10, 11, 13, 15, 17]),
  ],
  snoozy: pdf(`${BI}/Snoozy_Brand.pdf`, [1, 3, 4, 5, 9, 10, 11, 12, 13, 14, 15, 16]),
  quicurry: [
    ...pdf(`${PK}/chickencurry.pdf`, [1, 4]),
    ...pdf(`${PK}/beef.pdf`, [5]),
    ...pdf(`${PK}/sambar.pdf`, [1, 4]),
    ...pdf(`${PK}/channa.pdf`, [4]),
    ...pdf(`${PK}/egg.pdf`, [1]),
    ...pdf(`${PK}/fishcurry.pdf`, [5]),
    ...pdf(`${PK}/stew.pdf`, [1]),
    ...pdf(`${PK}/veg stew.pdf`, [4]),
    ...img(`${PK}/12.jpeg`),
  ],
  'kims-academy': pdf(`${BI}/KIMS_Brand.pdf`, [1, 2, 3, 6, 8, 7]),
  astra: pdf(`${BI}/Astra_Brand.pdf`, [1, 5, 4, 7, 8, 11]),
  tegfly: pdf(`${BI}/Tegfly_Brand.pdf`, [1, 3, 4, 6, 7, 8]),
  togito: pdf(`${BI}/Togito_Brand.pdf`, [1]),
  sapota: pdf(`${BI}/Sapota_Brand.pdf`, [1, 3, 2, 5]),
  'abdulrahman-al-mutawa': pdf(`${BI}/Abdulrahman Almutawa_Brand.pdf`, [1, 2, 4, 6, 7, 8, 9, 10]),
  'mouzy-avil-milk': pdf(`${BI}/Mouzy_Pattern.pdf`, [1, 2, 5, 6, 7, 9, 10, 11]),
  // White board of rounded panels: one band per row (rows 3 and 4 together), trimmed to the panels.
  luxeline: bands(`${BI}/Luxeline_Brand.pdf`, [[0.0105, 0.1951], [0.1951, 0.3749], [0.3749, 0.6269], [0.6269, 0.8060], [0.8060, 0.9900]], { trim: true }),
  // Full-bleed sections, each about 16:9.
  'helora-coteria': bands(`${BI}/HelloraCoteria_Brand.pdf`, [
    [0.59548, 0.67636], // sweatshirt
    [0.21269, 0.36797], // selected logo and colour
    [0.43359, 0.51446], // stationery
    [0.67636, 0.75738], // key tags
    [0.75738, 0.83825], // tote bags
    [0.51446, 0.59548], // scooter and wall
    [0.83825, 0.91913], // building signage
    [0.36797, 0.43359], // responsive logo
  ]),
  'salty-fresh': [...pdf(`${PK}/Salty Fresh Products.pdf`, [1, 2, 3, 4]), ...pdf(`${PK}/Salty Fresh Products (All).pdf`, [1, 2])],
  'clear-fresh': img(`${PK}/20.jpeg`, `${PK}/1.jpeg`, `${PK}/13.jpeg`, `${PK}/2.jpeg`, `${PK}/21.jpeg`, `${PK}/3.jpeg`, `${PK}/6.jpeg`, `${PK}/7.jpeg`),
  'nims-cafe': img(
    'Designs/Poster Designs/Poster 01.jpg',
    'Photography/Food Photography/02.jpg',
    'Photography/Food Photography/16.jpg',
    'Photography/Food Photography/09.jpg',
    'Photography/Food Photography/18.jpg',
    'Photography/Food Photography/1.jpeg',
    'Photography/Food Photography/2.jpeg',
    'Photography/Food Photography/3.jpeg',
    'Photography/Food Photography/4.jpeg',
    'Designs/Poster Designs/7.jpeg',
  ),
  'social-creatives': [
    ...img('Designs/Poster Designs/6.jpeg', 'Designs/Poster Designs/2.jpeg', 'Designs/Poster Designs/1.jpeg'),
    ...trimmed(pdf('Designs/Poster Designs/Designs.pdf', [1, 2, 3, 4])),
  ],
};

// Reels are copied as-is (720p, about 1 Mbps, already web friendly). Each also gets a poster frame:
// `poster` is the time in seconds of a frame with the face clear and no half-finished caption.
const REELS = 'Video Production/Reels/Presentation Reels';
const VIDEOS = {
  'gazals-dental': { from: `${REELS}/Gazal_sDental_3.mp4`, poster: 11.5 },
  'zahra-travels-1': { from: `${REELS}/ZahraTravels_2.mp4`, poster: 9.5 },
  'zahra-travels-2': { from: `${REELS}/ZahraTravels_4.mp4`, poster: 28.5 },
};
// Silent looping clip for the portfolio card: 3 s from each reel, cropped to the card's 4:3 around the
// faces (top 12% to 54% of the frame), which leaves out the captions in the lower half.
// [reel, start, seconds]; the chosen stretches have no full-screen graphics at the top.
const CARD_PREVIEW = { name: 'reels-preview', crop: 0.12, clips: [['zahra-travels-2', 25.0, 3], ['gazals-dental', 24.9, 3], ['zahra-travels-1', 9.0, 3]] };

const only = process.argv.slice(2);
mkdirSync(TMP, { recursive: true });

for (const [slug, items] of Object.entries(PROJECTS)) {
  if (only.length && !only.includes(slug)) continue;
  const dir = join(OUT, slug);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let n = 0;
  for (const item of items) {
    n += 1;
    const name = join(dir, `${String(n).padStart(2, '0')}.webp`);
    let input;
    if (item.pdf) {
      const base = join(TMP, `${slug}-${n}`);
      // Render bigger when part of the page will be cut away, so the result is still WIDTH wide.
      const width = item.trim ? WIDTH * 2.5 : item.band ? WIDTH * 1.2 : WIDTH;
      execFileSync('pdftoppm', ['-f', String(item.page), '-l', String(item.page), '-singlefile', '-scale-to-x', String(Math.round(width)), '-scale-to-y', '-1', '-png', join(SRC, item.pdf), base]);
      input = `${base}.png`;
    } else {
      input = join(SRC, item.img);
    }
    let pipeline = sharp(input, { limitInputPixels: false }).rotate();
    if (item.band) {
      const meta = await sharp(input, { limitInputPixels: false }).metadata();
      const [a, b] = item.band;
      const top = Math.round(a * meta.height);
      const height = Math.min(meta.height, Math.round(b * meta.height)) - top;
      pipeline = sharp(await sharp(input, { limitInputPixels: false }).extract({ left: 0, top, width: meta.width, height }).toBuffer());
    }
    if (item.trim) {
      const buf = await pipeline.flatten({ background: '#ffffff' }).trim({ background: '#ffffff', threshold: 12 }).toBuffer({ resolveWithObject: true });
      const m = Math.round(Math.max(buf.info.width, buf.info.height) * 0.04);
      pipeline = sharp(buf.data).extend({ top: m, bottom: m, left: m, right: m, background: '#ffffff' });
      pipeline = sharp(await pipeline.toBuffer());
    }
    await pipeline
      .resize({ width: WIDTH, withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .webp({ quality: 80, effort: 5 })
      .toFile(name);
    process.stdout.write('.');
  }
  console.log(` ${slug}: ${n}`);
}

if (!only.length || only.includes('videos')) {
  const vdir = resolve('public/media');
  mkdirSync(vdir, { recursive: true });
  const ff = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
  for (const [name, v] of Object.entries(VIDEOS)) {
    const to = join(vdir, `${name}.mp4`);
    if (existsSync(join(SRC, v.from))) copyFileSync(join(SRC, v.from), to);
    // Picked from a 2 fps contact sheet, so the frame is found the same way (-ss lands a few frames off in these files).
    ff('-i', to, '-vf', `fps=2,select=eq(n\\,${Math.round(v.poster * 2)})`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', join(vdir, `${name}.webp`));
  }
  const { name, crop, clips } = CARD_PREVIEW;
  const inputs = clips.flatMap(([reel, start, secs]) => ['-ss', String(start), '-t', String(secs), '-i', join(vdir, `${reel}.mp4`)]);
  const parts = clips.map((_, i) => `[${i}:v]fps=30,crop=iw:iw*3/4:0:ih*${crop},scale=640:480,setsar=1[v${i}]`);
  const graph = `${parts.join(';')};${clips.map((_, i) => `[v${i}]`).join('')}concat=n=${clips.length}:v=1:a=0[out]`;
  ff(...inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-c:v', 'libx264', '-profile:v', 'main', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(vdir, `${name}.mp4`));
  ff('-i', join(vdir, `${name}.mp4`), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', join(vdir, `${name}.webp`));
  console.log('videos:', readdirSync(vdir).join(', '));
}
rmSync(TMP, { recursive: true, force: true });
