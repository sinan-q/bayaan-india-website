import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

/* Header: scroll capsule, brush marker, services panel, reading progress and the mobile menu. */

const HIDE_AFTER = 28; // px scrolled down before the bar leaves
const SHOW_AFTER = 8; // px scrolled up before it returns
const PANEL_SCROLL = 140; // px of scrolling that closes the services panel

export function initHeader(lenis: Lenis | null, reduced: boolean) {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const html = document.documentElement;
  const find = <T extends Element = HTMLElement>(sel: string, root: ParentNode = header) => root.querySelector<T>(sel);
  const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = header) => [...root.querySelectorAll<T>(sel)];

  /* ── Services panel ────────────────────────────────── */
  const shell = find('[data-header-shell]')!;
  const navEl = find('[data-nav]')!;
  const panel = find('[data-panel]')!;
  const panelToggle = find<HTMLButtonElement>('[data-panel-toggle]')!;
  const servicesLink = panelToggle.previousElementSibling as HTMLElement;
  const shots = all('[data-panel-shot]');
  const panelLinks = all<HTMLAnchorElement>('a', panel);
  let panelOpen = false, byHover = false, openedAt = 0, timer = 0;

  // Pictures are only downloaded once someone reaches for the bar
  const loadShots = () => all<HTMLImageElement>('img[data-src]', panel).forEach((img) => {
    img.src = img.dataset.src!;
    img.removeAttribute('data-src');
  });
  shell.addEventListener('pointerenter', loadShots, { once: true });

  const setPanel = (open: boolean, hover = false) => {
    clearTimeout(timer);
    if (open) { loadShots(); openedAt = scrollY; }
    panelOpen = open;
    byHover = open && hover;
    header.classList.toggle('is-open', open);
    panelToggle.setAttribute('aria-expanded', String(open));
    panelToggle.setAttribute('aria-label', open ? 'Hide services' : 'Show all services');
    if (!navEl.matches(':hover')) rest();
  };
  const later = (open: boolean, ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(() => setPanel(open, true), ms);
  };
  const isMouse = (e: PointerEvent) => e.pointerType === 'mouse';

  [servicesLink, panelToggle].forEach((el) => el.addEventListener('pointerenter', (e) => {
    if (isMouse(e)) panelOpen ? clearTimeout(timer) : later(true, 110);
  }));
  servicesLink.parentElement!.addEventListener('pointerleave', (e) => { if (isMouse(e) && !panelOpen) clearTimeout(timer); });
  panel.addEventListener('pointerenter', () => clearTimeout(timer));
  shell.addEventListener('pointerleave', (e) => { if (isMouse(e)) panelOpen ? later(false, 220) : clearTimeout(timer); });
  // A click right after hover-opening keeps the panel open instead of snapping it shut
  panelToggle.addEventListener('click', () => (panelOpen && byHover ? (byHover = false) : setPanel(!panelOpen)));
  document.addEventListener('pointerdown', (e) => { if (panelOpen && !shell.contains(e.target as Node)) setPanel(false); });
  header.addEventListener('focusout', (e) => { if (panelOpen && e.relatedTarget && !header.contains(e.relatedTarget as Node)) setPanel(false); });

  all('[data-panel-item]').forEach((item) => {
    const show = () => shots.forEach((s, i) => s.classList.toggle('is-on', i === Number(item.dataset.panelItem)));
    item.addEventListener('pointerenter', show);
    item.addEventListener('focus', show);
  });

  // The panel sits after the bar in the page, so Tab is steered: Services button, panel, then the next link
  const navLinks = all<HTMLAnchorElement>('[data-nav-link]');
  const afterServices = navLinks[navLinks.indexOf(servicesLink as HTMLAnchorElement) + 1];
  header.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !panelOpen) return;
    const at = document.activeElement;
    const go = (el: HTMLElement | undefined) => { if (el) { e.preventDefault(); el.focus(); } };
    if (!e.shiftKey && at === panelToggle) go(panelLinks[0]);
    else if (!e.shiftKey && at === panelLinks.at(-1)) go(afterServices);
    else if (e.shiftKey && at === panelLinks[0]) go(panelToggle);
    else if (e.shiftKey && at === afterServices) go(panelLinks.at(-1));
  });

  /* ── Brush marker ──────────────────────────────────── */
  const brush = find<SVGElement>('[data-brush]')!;
  const active = navLinks.find((l) => l.classList.contains('is-active'));
  const rest = () => place(panelOpen ? servicesLink : active); // stays on Services while its panel is open
  const place = (link: HTMLElement | undefined) => {
    if (!link) return brush.classList.remove('is-drawn');
    // Slide only when a stroke is already showing; otherwise draw it in place
    brush.classList.toggle('is-moving', brush.classList.contains('is-drawn'));
    brush.style.width = `${link.offsetWidth + 6}px`;
    brush.style.transform = `translateX(${link.offsetLeft - 3}px)`;
    brush.getBoundingClientRect(); // apply the position before drawing starts
    brush.classList.add('is-drawn');
  };
  navLinks.forEach((l) => {
    l.addEventListener('pointerenter', (e) => { if (isMouse(e)) place(l); });
    l.addEventListener('focus', () => place(l));
  });
  navEl.addEventListener('pointerleave', rest);
  navEl.addEventListener('focusout', rest);
  document.fonts.ready.then(() => setTimeout(() => place(active), reduced ? 0 : 350));
  addEventListener('resize', () => { if (brush.classList.contains('is-drawn')) rest(); });

  /* ── Scroll state ──────────────────────────────────── */
  const progress = find('[data-read-progress]');
  const article = progress && document.querySelector<HTMLElement>('main article');
  let last = scrollY, travel = 0;
  const onScroll = () => {
    const y = scrollY;
    const step = y - last;
    last = y;
    travel = Math.sign(step) === Math.sign(travel) ? travel + step : step; // distance in the current direction
    header.classList.toggle('is-scrolled', y > 40);
    if (panelOpen && Math.abs(y - openedAt) > PANEL_SCROLL) setPanel(false);

    const keep = y < 300 || panelOpen || html.classList.contains('menu-open') || !!header.querySelector(':focus-visible');
    if (keep || travel < -SHOW_AFTER) header.classList.remove('is-hidden');
    else if (travel > HIDE_AFTER) header.classList.add('is-hidden');

    if (progress && article) {
      const end = article.offsetTop + article.offsetHeight - innerHeight;
      progress.style.transform = `scaleX(${gsap.utils.clamp(0, 1, end > 0 ? y / end : 1)})`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  header.addEventListener('focusin', onScroll); // tabbing into a hidden bar brings it back

  // Light version (purple logo) over cream sections
  document.querySelectorAll('.paper').forEach((section) => {
    ScrollTrigger.create({ trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: (self) => header.classList.toggle('is-light', self.isActive) });
  });

  // The header's quote button stays an outline while the hero's yellow one is visible
  const cta = find('[data-header-cta]');
  const heroButtons = document.querySelector('.hero__btns');
  if (cta && heroButtons) new IntersectionObserver(([e]) => cta.classList.toggle('is-quiet', e.isIntersecting)).observe(heroButtons);

  /* ── Mobile menu ───────────────────────────────────── */
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const toggle = find<HTMLButtonElement>('[data-menu-toggle]');
  if (!menu || !toggle) return;
  const inks = all('[data-menu-ink]', menu);
  const outside = [...document.body.children].filter((el) => el !== header && el !== menu && !el.matches('script, .cursor'));

  // An uneven, slowly turning blob drawn as a polygon around the menu button
  const POINTS = 220;
  const blob = (cx: number, cy: number, r: number, turn: number) => {
    const pts: string[] = [];
    for (let i = 0; i < POINTS; i++) {
      const a = (i / POINTS) * Math.PI * 2;
      const wave = 1 + 0.08 * Math.sin(a * 5 + turn) + 0.045 * Math.sin(a * 9 - turn * 1.7) + 0.015 * Math.sin(a * 16 + turn * 2.3);
      pts.push(`${(cx + Math.cos(a) * r * wave).toFixed(1)}px ${(cy + Math.sin(a) * r * wave).toFixed(1)}px`);
    }
    return `polygon(${pts.join(',')})`;
  };
  const pour = { lead: 0, main: 0 };
  let flow: gsap.core.Timeline | null = null;
  const drawInk = () => {
    const b = toggle.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const reach = Math.hypot(innerWidth, innerHeight) * 1.3; // still covers the far corner at the blob's shallowest point
    [pour.lead, pour.main].forEach((p, i) => { inks[i].style.clipPath = p >= 1 ? 'none' : blob(cx, cy, p * reach, p * 2.2 + i * 0.5); });
  };

  let menuOpen = false;
  const setMenu = (open: boolean) => {
    if (open === menuOpen) return;
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    html.classList.toggle('menu-open', open);
    all('a', menu).forEach((a) => (a.tabIndex = open ? 0 : -1));
    outside.forEach((el) => el.toggleAttribute('inert', open)); // keeps keyboard focus in the bar and menu
    open ? lenis?.stop() : lenis?.start();

    flow?.kill();
    if (open) menu.classList.add('is-shown');
    const done = () => { if (!menuOpen) menu.classList.remove('is-shown'); };
    if (reduced) {
      pour.lead = pour.main = open ? 1 : 0;
      drawInk();
      return done();
    }
    flow = gsap.timeline({ onUpdate: drawInk, onComplete: done });
    if (open) flow.to(pour, { lead: 1, duration: 0.8, ease: 'power2.inOut' }, 0).to(pour, { main: 1, duration: 0.8, ease: 'power2.inOut' }, 0.045);
    else flow.to(pour, { main: 0, duration: 0.5, ease: 'power2.inOut' }, 0.05).to(pour, { lead: 0, duration: 0.5, ease: 'power2.inOut' }, 0.09);
    drawInk();
  };
  toggle.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false); });
  // The menu button disappears on wide screens, so an open menu must not be left behind (and the same for the panel)
  matchMedia('(min-width: 961px)').addEventListener('change', () => { setMenu(false); setPanel(false); });

  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (menuOpen) { setMenu(false); toggle.focus(); }
    if (panelOpen) {
      const inside = panel.contains(document.activeElement);
      setPanel(false);
      if (inside) panelToggle.focus();
    }
  });
}
