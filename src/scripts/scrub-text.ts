import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(ScrollTrigger, SplitText);

// Words brighten one by one as the paragraph scrolls through the viewport.
export function init(reduced: boolean) {
  if (reduced) return;
  document.fonts.ready.then(() => {
    document.querySelectorAll<HTMLElement>('[data-scrub-text]').forEach((el) => {
      const split = SplitText.create(el, { type: 'words', wordsClass: 'scrub-word' });
      gsap.fromTo(split.words, { opacity: 0.16 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
    });
  });
}
