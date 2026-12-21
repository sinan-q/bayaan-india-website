import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

import focusPoints from '../data/image-focus.json';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/work/*/*.webp', { eager: true });
const keyOf = new Map(Object.entries(files).map(([k, v]) => [v.default, k.replace('/src/assets/work/', '')]));

/** All images for a project, in file-name order. */
export function imagesFor(slug: string): ImageMetadata[] {
  return Object.keys(files)
    .filter((k) => k.startsWith(`/src/assets/work/${slug}/`))
    .sort()
    .map((k) => files[k].default);
}

export function coverFor(entry: CollectionEntry<'work'>): ImageMetadata | undefined {
  const imgs = imagesFor(entry.id);
  return imgs[entry.data.cover - 1] ?? imgs[0];
}

export async function allWork() {
  const items = await getCollection('work');
  return items.sort((a, b) => a.data.order - b.data.order);
}

export const disciplines = ['Branding', 'Packaging', 'Real Estate', 'Video', 'Social & Photo'] as const;

/**
 * CSS object-position that keeps an image's subject in view when a frame crops it.
 * Focal points come from scripts/analyse-images.mjs (npm run focus). The point is pushed out
 * from the centre a little (x1.6) so it ends up near the middle of the visible part in typical frames.
 */
export function focus(img: ImageMetadata | undefined): string | undefined {
  const point = img && (focusPoints as Record<string, number[]>)[keyOf.get(img) ?? ''];
  if (!point) return undefined;
  const pos = (f: number) => Math.round(Math.min(1, Math.max(0, 0.5 + (f - 0.5) * 1.6)) * 100);
  return `object-position: ${pos(point[0])}% ${pos(point[1])}%`;
}
