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
// Very tall single-page boards are cut into horizontal bands.
const slices = (file, n, pick) => (pick ?? [...Array(n).keys()]).map((i) => ({ pdf: file, page: 1, slice: [i, n] }));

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
  luxeline: slices(`${BI}/Luxeline_Brand.pdf`, 3),
  'helora-coteria': slices(`${BI}/HelloraCoteria_Brand.pdf`, 7, [1, 2, 3, 4, 5, 6]),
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
    ...pdf('Designs/Poster Designs/Designs.pdf', [1, 2, 3, 4]),
  ],
};

// Short reels are copied as-is (they are already small). Re-encode later with ffmpeg if needed.
const VIDEOS = {
  'gazals-dental.mp4': 'Video Production/Reels/Presentation Reels/Gazal_sDental_3.mp4',
  'zahra-travels-1.mp4': 'Video Production/Reels/Presentation Reels/ZahraTravels_2.mp4',
  'zahra-travels-2.mp4': 'Video Production/Reels/Presentation Reels/ZahraTravels_4.mp4',
};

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
      const width = item.slice ? WIDTH * 1.2 : WIDTH;
      execFileSync('pdftoppm', ['-f', String(item.page), '-l', String(item.page), '-singlefile', '-scale-to-x', String(Math.round(width)), '-scale-to-y', '-1', '-png', join(SRC, item.pdf), base]);
      input = `${base}.png`;
    } else {
      input = join(SRC, item.img);
    }
    let pipeline = sharp(input, { limitInputPixels: false }).rotate();
    if (item.slice) {
      const meta = await sharp(input, { limitInputPixels: false }).metadata();
      const [i, total] = item.slice;
      const h = Math.floor(meta.height / total);
      pipeline = sharp(input, { limitInputPixels: false }).extract({ left: 0, top: i * h, width: meta.width, height: h });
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
  for (const [to, from] of Object.entries(VIDEOS)) {
    if (existsSync(join(SRC, from))) copyFileSync(join(SRC, from), join(vdir, to));
  }
  console.log('videos:', readdirSync(vdir).join(', '));
}
rmSync(TMP, { recursive: true, force: true });
