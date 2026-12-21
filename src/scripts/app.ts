import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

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

/* ── Text + block reveals ─────────────────────────────── */
document.fonts.ready.then(() => {
  $$('[data-split]').forEach((el) => {
    if (reduced) return;
    const delay = parseFloat(el.dataset.delay ?? '0');
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 110,
          rotate: 2,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.09,
          delay,
          scrollTrigger: el.hasAttribute('data-split-now') ? undefined : { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  });
  ScrollTrigger.refresh();
});

if (!reduced) {
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', delay: parseFloat(el.dataset.delay ?? '0'), scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $$('[data-stagger]').forEach((el) => {
    gsap.from(el.children, { y: 50, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  // Image curtain reveal
  $$('[data-curtain]').forEach((el) => {
    const img = el.querySelector('img, video');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    tl.from(el, { clipPath: 'inset(100% 0% 0% 0% round 22px)', duration: 1.3, ease: 'expo.inOut' });
    if (img) tl.from(img, { scale: 1.35, duration: 1.6, ease: 'expo.out' }, 0.1);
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

/* ── Marquees: scrolling speeds them up a little ───────── */
$$('[data-marquee]').forEach((el) => {
  const track = el.querySelector<HTMLElement>('[data-marquee-track]');
  if (!track || reduced) return;
  track.append(...[...track.children].map((c) => { const n = c.cloneNode(true) as HTMLElement; n.setAttribute('aria-hidden', 'true'); return n; }));
  const dir = el.dataset.marquee === 'right' ? 1 : -1;
  let x = 0, boost = 0;
  const setX = gsap.quickSetter(track, 'x', 'px');
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (self) => { boost = gsap.utils.clamp(-4, 4, self.getVelocity() / 400); } });
  gsap.ticker.add((_, dt) => {
    const half = track.scrollWidth / 2;
    x += (dir * (0.06 * dt) * (1 + Math.abs(boost))) * (boost < 0 ? -1 : 1);
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    boost *= 0.92;
    setX(x);
  });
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
if (document.querySelector('[data-form]')) import('./forms').then((m) => m.init());
if (document.querySelector('[data-scrub-text]')) import('./scrub-text').then((m) => m.init(reduced));

addEventListener('load', remeasure);
