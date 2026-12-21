import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Pins a section and moves its track sideways as you scroll (desktop only).
export function init(reduced: boolean) {
  const mm = gsap.matchMedia();
  document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
    const track = section.querySelector<HTMLElement>('[data-hscroll-track]');
    const bar = section.querySelector<HTMLElement>('[data-hscroll-bar]');
    if (!track) return;
    mm.add('(min-width: 961px)', () => {
      if (reduced) return;
      const distance = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => bar && gsap.set(bar, { scaleX: self.progress }),
        },
      });
      // Cards tilt and their numbers drift as they travel through the viewport
      track.querySelectorAll<HTMLElement>('[data-hcard]').forEach((card) => {
        gsap.fromTo(card.querySelector('[data-hcard-num]'), { xPercent: 40 }, {
          xPercent: -40, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
        gsap.from(card, {
          rotate: 4, y: 60, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'left 55%', scrub: true },
        });
      });
    });
  });
}
