import { gsap, SplitText, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/device.js';

/**
 * Scroll-triggered text reveals for every [data-reveal] element inside `scope`.
 *   data-reveal="lines" | "chars" | "words" | "fade" | "scale"
 *   data-delay="0.2"   (seconds)
 */
export function useReveal(scope, { enabled = true } = {}) {
  useGSAP(
    () => {
      if (!enabled) return;
      const els = gsap.utils.toArray('[data-reveal]', scope.current);
      if (prefersReducedMotion()) {
        gsap.set(els, { autoAlpha: 1 });
        return;
      }
      els.forEach((el) => {
        const type = el.dataset.reveal;
        const delay = parseFloat(el.dataset.delay || '0');
        const scrollTrigger = { trigger: el, start: 'top 85%', once: true };

        if (type === 'fade' || type === 'scale') {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: type === 'fade' ? 28 : 0, scale: type === 'scale' ? 0.86 : 1 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 1, delay, ease: 'power3.out', clearProps: 'transform', scrollTrigger }
          );
          return;
        }

        gsap.set(el, { autoAlpha: 1 });
        SplitText.create(el, {
          type: type === 'chars' ? 'lines,words,chars' : type === 'words' ? 'lines,words' : 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit(self) {
            self.masks?.forEach((m) => m.classList.add('split-line-mask'));
            const targets = type === 'chars' ? self.chars : type === 'words' ? self.words : self.lines;
            return gsap.from(targets, {
              yPercent: 115,
              rotate: type === 'chars' ? 6 : 0,
              duration: type === 'chars' ? 0.9 : 1.1,
              stagger: type === 'chars' ? 0.025 : type === 'words' ? 0.05 : 0.12,
              ease: 'expo.out',
              delay,
              scrollTrigger,
              // Revealed: drop the leftover (identity) transforms. Every transformed span is a
              // separate piece the browser re-layers on each scroll frame, which adds up on
              // phones. The split itself stays, because the plain text sits a few px shorter.
              onComplete: () => gsap.set(targets, { clearProps: 'transform' }),
            });
          },
        });
      });
    },
    { scope, dependencies: [enabled] }
  );
}
