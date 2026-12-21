import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/work/*/*.webp', { eager: true });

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
