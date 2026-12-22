/**
 * Brand tile for each client in the home page strip, keyed by portfolio slug. Colours are sampled from the brand files.
 * The logo itself is src/assets/logos/<slug>.svg (made by scripts/build-logos.py). A client with no
 * SVG there is shown as its name in text, so adding the file is all it takes to switch it to a logo.
 */
type Brand = {
  bg: string; // brand colour; the strip uses its hue in a deeper, muted tone for the tile
  fg: string; // logo colour on the tile
  scale?: number; // optical size correction, 1 = same area as the others
};

export const brands: Record<string, Brand> = {
  'abdulrahman-al-mutawa': { bg: '#c81e2c', fg: '#ffffff', scale: 1.2 },
  astra: { bg: '#1f81c5', fg: '#ffffff' },
  'avp-ayush': { bg: '#2e4a45', fg: '#ffffff', scale: 1.08 },
  'clear-fresh': { bg: '#17797f', fg: '#ffffff' },
  'helora-coteria': { bg: '#7b937e', fg: '#ffffff', scale: 0.95 },
  'kims-academy': { bg: '#6346df', fg: '#ffffff', scale: 1.08 },
  luxeline: { bg: '#001f66', fg: '#ffffff', scale: 0.95 },
  'mouzy-avil-milk': { bg: '#06682d', fg: '#fff100', scale: 1.1 },
  'nims-cafe': { bg: '#2450a0', fg: '#ffffff' },
  qucurry: { bg: '#dd1f26', fg: '#ffffff', scale: 0.95 },
  'salty-fresh': { bg: '#2e4f3c', fg: '#ffffff' },
  sapota: { bg: '#41c3d7', fg: '#ffffff', scale: 1.05 },
  snoozy: { bg: '#00006b', fg: '#d7f2f9' },
  tegfly: { bg: '#221bf7', fg: '#0af8ff', scale: 0.95 },
  togito: { bg: '#0b50b5', fg: '#cae80e', scale: 0.95 },
};
