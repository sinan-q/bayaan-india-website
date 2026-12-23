// Interactive "Clarity Scrubber" controller.
// Dragging right wipes away the noisy brief layer (0% → 100% clarity).
// Works with mouse, touch (vertical scroll stays free), and keyboard arrows.

const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

export function initClarityScrubbers() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roots = [...document.querySelectorAll<HTMLElement>('[data-scrubber]')];

  roots.forEach((root) => {
    const stage = root.querySelector<HTMLElement>('[data-scrubber-stage]');
    const handle = root.querySelector<HTMLElement>('[data-scrubber-handle]');
    const readouts = [...root.querySelectorAll<HTMLElement>('[data-scrubber-pct]')];
    const presets = [...root.querySelectorAll<HTMLButtonElement>('[data-scrubber-set]')];
    const replay = root.querySelector<HTMLButtonElement>('[data-scrubber-play]');
    if (!stage || !handle) return;

    const initial = clamp(Number(root.dataset.initial ?? 64));
    let current = initial;
    let raf = 0;
    let dragging = false;

    const cancelAnim = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const render = (val: number) => {
      current = clamp(val);
      const rounded = Math.round(current);
      stage.style.setProperty('--pos', `${current.toFixed(2)}%`);
      handle.setAttribute('aria-valuenow', String(rounded));
      handle.setAttribute('aria-valuetext', `${rounded}% clear`);
      readouts.forEach((el) => {
        el.textContent = `${rounded}%`;
      });
      stage.dataset.side = rounded <= 18 ? 'noise' : rounded >= 82 ? 'clear' : 'split';
      presets.forEach((btn) => {
        const target = Number(btn.dataset.scrubberSet);
        btn.setAttribute('aria-pressed', String(Math.abs(current - target) < 4));
      });
    };

    const animateTo = (target: number, duration = 680) => {
      cancelAnim();
      const dest = clamp(target);
      if (reduced || duration <= 0) {
        render(dest);
        return;
      }
      const from = current;
      const start = performance.now();
      const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        render(from + (dest - from) * easeOutExpo(t));
        if (t < 1) raf = requestAnimationFrame(tick);
        else raf = 0;
      };
      raf = requestAnimationFrame(tick);
    };

    const posFromClientX = (clientX: number) => {
      const r = stage.getBoundingClientRect();
      if (!r.width) return current;
      return clamp(((clientX - r.left) / r.width) * 100);
    };

    // Drag anywhere on the stage or handle
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      // Allow clicking interactive links/buttons inside the clear layer without hijacking
      const target = e.target as HTMLElement;
      if (target.closest('a, button:not([data-scrubber-handle])')) return;
      cancelAnim();
      dragging = true;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(e.pointerId);
      render(posFromClientX(e.clientX));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      render(posFromClientX(e.clientX));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);

    // Keyboard slider support
    handle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 15 : 5;
      if (e.key === 'ArrowLeft') { e.preventDefault(); animateTo(current - step, 180); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); animateTo(current + step, 180); }
      else if (e.key === 'Home') { e.preventDefault(); animateTo(0, 420); }
      else if (e.key === 'End') { e.preventDefault(); animateTo(100, 420); }
    });

    // Quick preset buttons
    presets.forEach((btn) => {
      btn.addEventListener('click', () => {
        animateTo(Number(btn.dataset.scrubberSet), 650);
      });
    });

    // Demo wipe animation (0 → 100 → resting initial)
    replay?.addEventListener('click', () => {
      if (reduced) {
        render(initial);
        return;
      }
      cancelAnim();
      replay.disabled = true;
      const runPhase = (to: number, ms: number, next?: () => void) => {
        const from = current;
        const start = performance.now();
        const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / ms);
          render(from + (to - from) * ease(t));
          if (t < 1) raf = requestAnimationFrame(step);
          else {
            raf = 0;
            next?.();
          }
        };
        raf = requestAnimationFrame(step);
      };
      runPhase(12, 420, () => {
        setTimeout(() => {
          runPhase(92, 950, () => {
            setTimeout(() => {
              runPhase(initial, 650, () => { replay.disabled = false; });
            }, 220);
          });
        }, 120);
      });
    });

    // Initial render
    render(initial);

    // One-shot gentle nudge on first view so users immediately notice it's draggable
    if (!reduced && 'introNudge' in root.dataset) {
      let nudged = false;
      const io = new IntersectionObserver((entries) => {
        if (nudged || !entries.some((en) => en.isIntersecting)) return;
        nudged = true;
        io.disconnect();
        const from = clamp(initial - 18);
        render(from);
        setTimeout(() => {
          if (!dragging && Math.abs(current - from) < 1) animateTo(initial, 950);
        }, 380);
      }, { threshold: 0.35 });
      io.observe(stage);
    }
  });

  // Specimen tabs (Qucurry / Snoozy / AVP Ayush)
  document.querySelectorAll<HTMLElement>('[data-specimen-tabs]').forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll<HTMLButtonElement>('[data-specimen-tab]')];
    const panels = [...wrap.querySelectorAll<HTMLElement>('[data-specimen-panel]')];
    const activate = (id: string) => {
      tabs.forEach((t) => {
        const on = t.dataset.specimenTab === id;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => {
        p.hidden = p.dataset.specimenPanel !== id;
      });
    };
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab.dataset.specimenTab!));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        activate(next.dataset.specimenTab!);
      });
    });
  });
}
