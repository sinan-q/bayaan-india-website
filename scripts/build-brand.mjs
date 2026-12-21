// Generates favicons and the social share image from the logo PNGs.
import sharp from 'sharp';
const light = 'src/assets/brand/bayaan-logo-white-yellow.png';
const dark = 'src/assets/brand/bayaan-logo-dark-purple.png';
const INK = '#0e0a14';
// Keep only the yellow "y" (drop white letters next to it)
const { data, info } = await sharp(light).extract({ left: 172, top: 10, width: 130, height: 155 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) if (data[i + 2] > 150) data[i + 3] = 0;
const y = await sharp(data, { raw: info }).png().trim().toBuffer();
const icon = async (size) => sharp({ create: { width: size, height: size, channels: 4, background: INK } })
  .composite([{ input: await sharp(y).resize({ height: Math.round(size * 0.78) }).toBuffer(), gravity: 'center' }]).png();
await (await icon(32)).toFile('public/brand/favicon-32.png');
await (await icon(180)).toFile('public/brand/apple-touch-icon.png');
const b64 = (await (await icon(128)).toBuffer()).toString('base64');
const { writeFileSync } = await import('node:fs');
writeFileSync('public/brand/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><clipPath id="r"><rect width="128" height="128" rx="28"/></clipPath><image clip-path="url(#r)" width="128" height="128" href="data:image/png;base64,${b64}"/></svg>`);
await sharp(dark).toFile('public/brand/logo-dark.png');
const logo = await sharp(light).resize({ width: 640 }).toBuffer();
const text = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="g" cx="75%" cy="40%" r="70%"><stop offset="0" stop-color="#7b4e9f" stop-opacity=".75"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="80" y="540" fill="#f3efe6" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="600">Advertising &amp; Marketing Agency · Calicut, Kerala</text></svg>`);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: INK } })
  .composite([{ input: text }, { input: logo, left: 80, top: 170 }]).jpeg({ quality: 86 }).toFile('public/brand/og.jpg');
console.log('brand assets done');
