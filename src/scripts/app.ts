import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

/* ── Smooth scroll ─────────────────────────────────────── */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
(window as any).__lenis = lenis;

/* ── Header: hide on scroll down, show on scroll up ───── */
const header = document.querySelector<HTMLElement>('[data-header]');
if (header) {
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    header.classList.toggle('is-hidden', y > 300 && y > last && !html.classList.contains('menu-open'));
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Header switches to its light version (purple logo) over cream sections */
if (header) {
  $$('.paper').forEach((section) => {
    ScrollTrigger.create({ trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: (self) => header.classList.toggle('is-light', self.isActive) });
  });
}

/* ── Menu ─────────────────────────────────────────────── */
const menu = document.querySelector<HTMLElement>('[data-menu]');
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const setMenu = (open: boolean) => {
  if (!menu || !toggle) return;
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  toggle.setAttribute('aria-expanded', String(open));
  html.classList.toggle('menu-open', open);
  $$('a', menu).forEach((a) => (a.tabIndex = open ? 0 : -1));
  open ? lenis?.stop() : lenis?.start();
};
toggle?.addEventListener('click', () => setMenu(!menu?.classList.contains('is-open')));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
menu?.addEventListener('click', (e) => (e.target as HTMLElement).closest('a') && setMenu(false));

/* ── Reveals ──────────────────────────────────────────────
   Motion is kept for a few moments: page titles animate in with CSS on first paint,
   and cards/images fade softly as they come near. Anything already on screen is left alone. */
const onScreen = (el: Element) => el.getBoundingClientRect().top < innerHeight;

// Fires once the element is about 15% of the way up the screen, so the motion plays
// where it can be seen. Uses position rather than scroll events, so it also works
// for cards that a portfolio filter moves into view.
const whenSeen = (el: Element, run: () => void) => {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(el);
};
const delayOf = (el: HTMLElement, fallback = 0) => parseFloat(el.dataset.delay ?? String(fallback));
const mediaReady = (media: HTMLImageElement | HTMLVideoElement) => {
  const loaded = media instanceof HTMLImageElement ? media.complete && media.naturalWidth > 0 : media.readyState >= 2;
  if (loaded) return Promise.resolve();
  return new Promise<void>((res) => {
    media.addEventListener(media instanceof HTMLImageElement ? 'load' : 'loadeddata', () => res(), { once: true });
    media.addEventListener('error', () => res(), { once: true });
  });
};

if (!reduced) {
  // Section headings: a quick left-to-right wipe.
  $$('[data-wipe]').forEach((el) => {
    if (onScreen(el)) return;
    gsap.set(el, { clipPath: 'inset(-10% 100% -20% 0%)' });
    whenSeen(el, () => gsap.to(el, { clipPath: 'inset(-10% 0% -20% 0%)', duration: 0.9, ease: 'expo.out', delay: delayOf(el), clearProps: 'clipPath' }));
  });
  // Text blocks: fade in just after their heading, no movement.
  $$('[data-fade]').forEach((el) => {
    if (onScreen(el)) return;
    gsap.set(el, { autoAlpha: 0 });
    whenSeen(el, () => gsap.to(el, { autoAlpha: 1, duration: 0.8, ease: 'power1.out', delay: delayOf(el, 0.15) }));
  });
  // Cards, list items and single blocks: fade with a slight scale, not a slide.
  const arrive = (targets: Element[], trigger: Element) => {
    gsap.set(targets, { autoAlpha: 0, scale: 0.97 });
    whenSeen(trigger, () => gsap.to(targets, { autoAlpha: 1, scale: 1, duration: 0.75, ease: 'power2.out', stagger: 0.08, clearProps: 'transform' }));
  };
  $$('[data-reveal]').forEach((el) => { if (!onScreen(el)) arrive([el], el); });
  $$('[data-stagger]').forEach((el) => { if (!onScreen(el)) arrive([...el.children], el); });

  // Images and videos open from the centre with a slight zoom, once loaded and seen.
  $$('[data-media-in]').forEach((frame) => {
    const media = frame.querySelector<HTMLImageElement | HTMLVideoElement>('img, video');
    if (!media) return;
    if (onScreen(frame)) {
      // In the first screen: leave it if it has already painted, otherwise fade in when loaded.
      const loaded = media instanceof HTMLImageElement ? media.complete && media.naturalWidth > 0 : media.readyState >= 2;
      if (loaded) return;
      gsap.set(media, { autoAlpha: 0 });
      mediaReady(media).then(() => gsap.to(media, { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }));
      return;
    }
    const r = parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0;
    gsap.set(frame, { clipPath: `inset(12% 12% 12% 12% round ${r}px)` });
    gsap.set(media, { scale: 1.15 });
    whenSeen(frame, () => mediaReady(media).then(() => {
      gsap.to(frame, { clipPath: `inset(0% 0% 0% 0% round ${r}px)`, duration: 1.1, ease: 'expo.out', clearProps: 'clipPath' });
      gsap.to(media, { scale: 1, duration: 1.4, ease: 'expo.out' }); // no clearProps: the cover image also carries a parallax transform
    }));
  });
  // Parallax
  $$('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '0.15');
    gsap.fromTo(el, { yPercent: -amt * 100 }, { yPercent: amt * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Giant footer logo rises into place
  $$('[data-footer-mark]').forEach((el) => {
    gsap.from(el.querySelector('img'), { yPercent: 60, scaleY: 1.3, transformOrigin: 'bottom', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });
}

/* ── Counters ─────────────────────────────────────────── */
$$('[data-count]').forEach((el) => {
  const end = parseFloat(el.dataset.count!);
  if (reduced) return void (el.textContent = String(end));
  const obj = { v: 0 };
  gsap.to(obj, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => (el.textContent = String(Math.round(obj.v))) });
});

/* ── Marquees: clone near viewport, pause offscreen, scrolling speeds them up ── */
$$('[data-marquee]').forEach((el) => {
  const track = el.querySelector<HTMLElement>('[data-marquee-track]');
  if (!track || reduced) return;
  const dir = el.dataset.marquee === 'right' ? 1 : -1;
  let x = 0, boost = 0, pace = 1, paused = false, half = 0, cloned = false, active = false;
  const setX = gsap.quickSetter(track, 'x', 'px');
  const measure = () => { half = track.scrollWidth / 2; };
  const ro = new ResizeObserver(measure);

  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (self) => { boost = gsap.utils.clamp(-4, 4, self.getVelocity() / 400); } });

  const tick = (_: number, dt: number) => {
    if (!active || !half) return;
    pace += ((paused ? 0 : 1) - pace) * (1 - Math.pow(0.9, dt / 16.7));
    x += pace * (dir * (0.06 * dt) * (1 + Math.abs(boost))) * (boost < 0 ? -1 : 1);
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    boost *= 0.92;
    setX(x);
  };

  // [data-marquee-pause]: glide to a stop under the mouse or keyboard focus
  if ('marqueePause' in el.dataset) {
    let over = false, focused = false;
    const update = () => { paused = over || focused; };
    el.addEventListener('pointerenter', (e) => { over = e.pointerType === 'mouse'; update(); });
    el.addEventListener('pointerleave', () => { over = false; update(); });
    el.addEventListener('focusin', (e) => {
      const t = e.target as HTMLElement;
      if (!t.matches(':focus-visible')) return;
      focused = true;
      update();
      // The track moves by transform, so the browser cannot scroll a focused link into view itself
      const r = t.getBoundingClientRect();
      const left = r.left - track.getBoundingClientRect().left;
      if (half) { x = Math.min(0, innerWidth / 2 - r.width / 2 - left); setX(x); }
    });
    el.addEventListener('focusout', () => { focused = false; update(); });
  }

  // [data-marquee-lit] on touch screens: light up whichever item is crossing the middle
  const lightCentre = () => {
    const items = el.querySelectorAll('[data-marquee-lit]');
    if (!items.length || matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-lit', e.isIntersecting)), { rootMargin: '0px -49.9% 0px -49.9%' });
    items.forEach((i) => io.observe(i));
  };

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !cloned) {
      cloned = true;
      track.append(...[...track.children].map((c) => { const n = c.cloneNode(true) as HTMLElement; n.setAttribute('aria-hidden', 'true'); n.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; }); return n; }));
      lightCentre();
      measure();
      ro.observe(track);
      gsap.ticker.add(tick);
    }
    active = entry.isIntersecting;
  }, { rootMargin: '400px 0px' }).observe(el);
});

/* ── Analytics hooks (GA4 picks these up once installed) ─ */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('[data-wa]');
  if (a) (window as any).dataLayer?.push({ event: 'whatsapp_click', location: location.pathname });
});

/* ── Page modules, loaded only where needed ───────────── */
// Pinned sections add scroll length, so triggers created earlier must be re-sorted and re-measured.
const remeasure = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
if (document.querySelector('[data-hero-gl]')) import('./hero-gl').then((m) => m.init(reduced));
if (document.querySelector('[data-hscroll]')) import('./hscroll').then((m) => { m.init(reduced); remeasure(); });
if (document.querySelector('[data-work-list]')) import('./portfolio').then((m) => m.init(reduced, finePointer));
if (finePointer && !reduced) import('./cursor').then((m) => m.init());
if (document.querySelector('[data-form]')) import('./forms').then((m) => m.init());
if (document.querySelector('[data-scrub-text]')) import('./scrub-text').then((m) => m.init(reduced));

addEventListener('load', remeasure);
