import { gsap, ScrollTrigger } from './gsap.js';
import { prefersReducedMotion } from './device.js';

export function lockScroll(locked) {
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Smoothly scrolls the (native) page to a section, e.g. the signup form. */
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = prefersReducedMotion();
  gsap.to(window, {
    duration: reduced ? 0 : 1.4,
    ease: 'power3.inOut',
    scrollTo: { y: el, autoKill: true },
    onComplete: () => ScrollTrigger.update(),
  });
  // Move keyboard focus to the first field for accessibility once we arrive.
  const focusTarget = el.querySelector('input, button');
  if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), reduced ? 50 : 1500);
}
