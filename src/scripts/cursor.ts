import { gsap } from 'gsap';

/* Custom cursor and magnetic buttons (mouse only, motion allowed).

   Cursor: an exact dot plus a trailing ring that stretches in the direction of travel.
   - links and buttons: the ring grows into a soft halo
   - [data-cursor="Label"]: the ring becomes a yellow disc with the label and an arrow
   - magnetic elements: the ring lets go of the mouse and wraps the element, following it
   - text fields and iframes: hidden, the native cursor takes over
   - over cream (.paper) sections it switches to purple so it stays visible

   Magnetic: every .btn and [data-magnetic] leans towards the mouse from a short way off,
   its label leans further (two layers of depth), and it springs back when the mouse leaves.
   The button fill grows from where the mouse came in and shrinks towards where it left. */

const MAGNET_ZONE = 36; // px around an element where the pull starts
const MAGNET_PULL = 0.32; // share of the distance the element moves
const INNER_PULL = 0.18; // extra share for its label

type Magnet = {
  el: HTMLElement;
  inner: HTMLElement;
  x: (v: number) => void;
  y: (v: number) => void;
  ix: (v: number) => void;
  iy: (v: number) => void;
  active: boolean;
};

export function init() {
  const html = document.documentElement;

  /* ── Magnetic elements ─────────────────────────────── */
  const magnets: Magnet[] = [...document.querySelectorAll<HTMLElement>('.btn, [data-magnetic]')].map((el) => {
    // Wrap the contents so the label can move further than the button itself
    const inner = document.createElement('span');
    inner.className = 'mag__inner';
    inner.append(...el.childNodes);
    el.append(inner);
    const spring = { duration: 0.9, ease: 'elastic.out(1, 0.35)' };
    return {
      el,
      inner,
      x: gsap.quickTo(el, 'x', spring),
      y: gsap.quickTo(el, 'y', spring),
      ix: gsap.quickTo(inner, 'x', spring),
      iy: gsap.quickTo(inner, 'y', spring),
      active: false,
    };
  });

  // Fill grows from the entry point and retracts towards the exit point
  const setOrigin = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  magnets.forEach(({ el }) => {
    el.addEventListener('pointerenter', setOrigin);
    el.addEventListener('pointerleave', setOrigin);
  });

  /* ── Cursor element ────────────────────────────────── */
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML =
    '<div class="cursor__ring"><span class="cursor__shape"></span>' +
    '<span class="cursor__label"><span class="cursor__text"></span>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></span></div>' +
    '<span class="cursor__dot"></span>';
  document.body.append(cursor);
  const ring = cursor.querySelector<HTMLElement>('.cursor__ring')!;
  const shape = cursor.querySelector<HTMLElement>('.cursor__shape')!;
  const dot = cursor.querySelector<HTMLElement>('.cursor__dot')!;
  const text = cursor.querySelector<HTMLElement>('.cursor__text')!;

  // Start where the mouse was on the previous page, hidden until it actually moves
  const saved = JSON.parse(sessionStorage.getItem('cursor') ?? 'null') as { x: number; y: number } | null;
  const mouse = { x: saved?.x ?? innerWidth / 2, y: saved?.y ?? innerHeight / 2 };
  const pos = { ...mouse }; // ring position
  let stretch = 0, angle = 0;
  gsap.set(cursor, { autoAlpha: 0 });

  const setDotX = gsap.quickSetter(dot, 'x', 'px');
  const setDotY = gsap.quickSetter(dot, 'y', 'px');
  const setRingX = gsap.quickSetter(ring, 'x', 'px');
  const setRingY = gsap.quickSetter(ring, 'y', 'px');

  let shown = false, moved = false;
  const show = (on: boolean) => {
    if (on === shown) return;
    shown = on;
    html.classList.toggle('has-cursor', on); // native cursor stays until ours is on screen
    gsap.to(cursor, { autoAlpha: on ? 1 : 0, duration: 0.25 });
  };

  let stuck: Magnet | null = null;
  const setState = (t: HTMLElement | null) => {
    const field = t?.closest('input, textarea, select, iframe, [contenteditable="true"]');
    cursor.classList.toggle('is-off', !!field);
    // List view on the portfolio has its own floating preview, so no label there
    const labelled = t?.closest<HTMLElement>('[data-cursor]');
    const useLabel = !!labelled && !labelled.closest('[data-work-list][data-mode="list"]');
    cursor.classList.toggle('is-label', useLabel);
    if (useLabel) text.textContent = labelled!.dataset.cursor ?? '';
    cursor.classList.toggle('is-hover', !useLabel && !!t?.closest('a, button, [role="button"], label, summary'));
    cursor.classList.toggle('is-paper', !!t?.closest('.paper, .hdr.is-light'));
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (!moved) { pos.x = mouse.x; pos.y = mouse.y; moved = true; }
    show(true);
  }, { passive: true });
  document.addEventListener('pointerover', (e) => setState(e.target as HTMLElement));
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) show(false); });
  addEventListener('blur', () => show(false));
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  addEventListener('pagehide', () => sessionStorage.setItem('cursor', JSON.stringify(mouse)));

  /* ── Every frame: magnets, then the cursor ─────────── */
  const cache = new Map<Magnet, { left: number; top: number; width: number; height: number; radius: number }>();
  let cacheDirty = true;
  const markDirty = () => { cacheDirty = true; };
  addEventListener('scroll', markDirty, { passive: true });
  addEventListener('resize', markDirty, { passive: true });
  document.querySelector('[data-header]')?.addEventListener('transitionend', markDirty); // the bar changes width
  const refreshCache = () => {
    for (const m of magnets) {
      const r = m.el.getBoundingClientRect();
      const ox = (gsap.getProperty(m.el, 'x') as number) || 0;
      const oy = (gsap.getProperty(m.el, 'y') as number) || 0;
      cache.set(m, {
        left: r.left - ox,
        top: r.top - oy,
        width: r.width,
        height: r.height,
        radius: parseFloat(getComputedStyle(m.el).borderTopLeftRadius) || 0,
      });
    }
    cacheDirty = false;
  };

  gsap.ticker.add((_, dt) => {
    if (!moved) return;
    if (cacheDirty) refreshCache();
    const k = 1 - Math.pow(0.8, dt / 16.7); // frame-rate independent easing

    stuck = null;
    for (const m of magnets) {
      const box = cache.get(m);
      if (!box || box.width === 0) continue;
      const { left, top, width, height } = box;
      const cx = left + width / 2, cy = top + height / 2;
      const inZone = shown
        && mouse.x > left - MAGNET_ZONE && mouse.x < left + width + MAGNET_ZONE
        && mouse.y > top - MAGNET_ZONE && mouse.y < top + height + MAGNET_ZONE;
      if (inZone) {
        const dx = mouse.x - cx, dy = mouse.y - cy;
        m.x(dx * MAGNET_PULL); m.y(dy * MAGNET_PULL);
        m.ix(dx * INNER_PULL); m.iy(dy * INNER_PULL);
        m.active = true;
        if (mouse.x >= left && mouse.x <= left + width && mouse.y >= top && mouse.y <= top + height) stuck = m;
      } else if (m.active) {
        m.x(0); m.y(0); m.ix(0); m.iy(0);
        m.active = false;
      }
    }

    setDotX(mouse.x);
    setDotY(mouse.y);

    if (stuck) {
      // Wrap the element: follow its live position and take its size and corners
      const box = cache.get(stuck)!;
      const ox = (gsap.getProperty(stuck.el, 'x') as number) || 0;
      const oy = (gsap.getProperty(stuck.el, 'y') as number) || 0;
      const tx = box.left + ox + box.width / 2, ty = box.top + oy + box.height / 2;
      pos.x += (tx - pos.x) * Math.min(1, k * 1.6);
      pos.y += (ty - pos.y) * Math.min(1, k * 1.6);
      shape.style.setProperty('--sw', `${box.width + 14}px`);
      shape.style.setProperty('--sh', `${box.height + 14}px`);
      shape.style.setProperty('--sr', `${Math.min(box.radius + 7, (box.height + 14) / 2)}px`);
      stretch += (0 - stretch) * k;
      angle = 0; // a wrapped button stays level
    } else {
      const px = pos.x, py = pos.y;
      pos.x += (mouse.x - pos.x) * k;
      pos.y += (mouse.y - pos.y) * k;
      // Stretch along the direction of travel, more the faster it goes
      const vx = pos.x - px, vy = pos.y - py;
      const speed = Math.hypot(vx, vy) / (dt / 16.7);
      if (speed > 0.5) angle = Math.atan2(vy, vx) * (180 / Math.PI);
      stretch += (Math.min(speed * 0.02, 0.45) - stretch) * 0.25;
    }
    cursor.classList.toggle('is-stuck', !!stuck);
    setRingX(pos.x);
    setRingY(pos.y);
    shape.style.transform = `translate(-50%, -50%) rotate(${angle}deg) scale(${1 + stretch}, ${1 - stretch * 0.45})`;
  });
}
