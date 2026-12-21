import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(Flip, ScrollTrigger);

// Portfolio index: animated filtering, grid/list views, cursor-following preview in list view.
export function init(reduced: boolean, finePointer: boolean) {
  const list = document.querySelector<HTMLElement>('[data-work-list]');
  if (!list) return;
  const items = [...list.querySelectorAll<HTMLElement>('[data-work-item]')];
  const count = document.querySelector('[data-work-count]');

  // Every second visible card drops lower in the grid. Done here rather than with :nth-child,
  // which also counts the hidden cards and breaks the pattern once a filter is on.
  const markOffsets = () => {
    let n = 0;
    items.forEach((item) => item.classList.toggle('is-offset', !item.hidden && n++ % 2 === 1));
  };
  markOffsets();
  list.dataset.ready = '';

  const apply = (filter: string, viewChange?: () => void) => {
    const state = Flip.getState(items);
    viewChange?.();
    let n = 0;
    items.forEach((item) => {
      const show = filter === 'all' || item.dataset.discipline === filter;
      item.hidden = !show;
      if (show) n++;
    });
    markOffsets();
    if (count) count.textContent = `Showing ${n} project${n === 1 ? '' : 's'}`;
    if (reduced) return;
    Flip.from(state, {
      duration: 0.8, ease: 'expo.inOut', scale: true, absolute: true, stagger: 0.02,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'expo.out' }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.85, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  };

  let current = 'all';
  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current = btn.dataset.filter!;
      document.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply(current);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply(current, () => (list.dataset.mode = btn.dataset.view!));
    });
  });

  // Floating preview that follows the cursor in list view
  const preview = document.querySelector<HTMLElement>('[data-work-preview]');
  if (!preview || !finePointer || reduced) return;
  const img = preview.querySelector('img')!;
  const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
  const rTo = gsap.quickTo(preview, 'rotate', { duration: 0.8, ease: 'power3' });
  let lastX = 0;
  list.addEventListener('pointermove', (e) => {
    if (list.dataset.mode !== 'list') return;
    xTo(e.clientX); yTo(e.clientY);
    rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
    lastX = e.clientX;
  });
  items.forEach((item) => {
    item.addEventListener('pointerenter', () => {
      if (list.dataset.mode !== 'list') return;
      const { previewSrc, previewPos } = item.dataset;
      // No image for this project: hide the preview rather than leave the last project's picture up.
      if (!previewSrc) return void gsap.to(preview, { autoAlpha: 0, scale: 0.6, duration: 0.4 });
      img.src = previewSrc;
      img.style.objectPosition = previewPos ?? '';
      gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
    });
  });
  list.addEventListener('pointerleave', () => gsap.to(preview, { autoAlpha: 0, scale: 0.6, duration: 0.4 }));
}
