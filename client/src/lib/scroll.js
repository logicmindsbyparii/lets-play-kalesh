import { gsap, ScrollTrigger } from './gsap.js';
import { prefersReducedMotion } from './device.js';

let smoother = null;
export const setSmoother = (s) => (smoother = s);
export const getSmoother = () => smoother;

export function lockScroll(locked) {
  if (smoother) smoother.paused(locked);
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = prefersReducedMotion();
  if (smoother) {
    smoother.scrollTo(el, !reduced, 'top top');
  } else {
    gsap.to(window, {
      duration: reduced ? 0 : 1.4,
      ease: 'power3.inOut',
      scrollTo: { y: el, autoKill: true },
      onComplete: () => ScrollTrigger.update(),
    });
  }
  // Move keyboard focus to the first field for accessibility once we arrive.
  const focusTarget = el.querySelector('input, button');
  if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), reduced ? 50 : 1500);
}
