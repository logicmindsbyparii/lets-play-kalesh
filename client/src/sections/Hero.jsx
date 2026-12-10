import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/device.js';
import { scrollToId } from '../lib/scroll.js';
import Logo from '../components/Logo.jsx';
import CTAButton from '../components/CTAButton.jsx';

export default function Hero({ started }) {
  const ref = useRef(null);

  // Hidden until the loader lifts.
  useGSAP(() => gsap.set('[data-hero]', { opacity: 0 }), { scope: ref });

  useGSAP(
    () => {
      if (!started) return;
      const reduced = prefersReducedMotion();
      if (reduced) {
        gsap.to('[data-hero]', { opacity: 1, duration: 0.6 });
        return;
      }
      gsap.set('[data-hero]', { opacity: 1 });
      const split = SplitText.create('[data-hero-title] span', { type: 'lines,words,chars', mask: 'lines' });
      split.masks?.forEach((m) => m.classList.add('split-line-mask'));

      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('[data-hero-logo]', { y: -50, opacity: 0, scale: 0.9, duration: 1.4, clearProps: 'transform' }, 0.1)
        // Once the letters have landed, drop their identity transforms: ~40 transformed
        // letters would otherwise be re-layered by the browser on every scroll frame.
        .from(split.chars, { yPercent: 120, rotate: 8, duration: 1.1, stagger: 0.022, clearProps: 'transform' }, 0.35)
        .from('[data-hero-copy]', { y: 24, opacity: 0, duration: 1, clearProps: 'transform' }, 1.0)
        .from('[data-hero-cta]', { y: 30, opacity: 0, scale: 0.9, duration: 1, clearProps: 'transform' }, 1.15)
        .from('[data-hero-soon]', { opacity: 0, duration: 1 }, 1.35)
        .from('[data-hero-cue]', { opacity: 0, y: -10, duration: 1 }, 1.6);

      // Parallax exit as the hero scrolls away.
      gsap.to('[data-hero-content]', {
        yPercent: -18,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      // Parallax exit as the hero scrolls away (on outer wrapper so it never fights the intro tween).
      gsap.fromTo(
        '[data-hero-logo-wrap]',
        { y: 0 },
        {
          y: -80,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
        }
      );
    },
    { scope: ref, dependencies: [started] }
  );

  return (
    <section id="hero" ref={ref} className="relative flex min-h-[100svh] flex-col section-pad" aria-labelledby="hero-title">
      <div data-hero-logo-wrap className="relative z-10 flex justify-center will-change-transform pt-9 sm:pt-12 [@media(orientation:landscape)_and_(max-height:500px)]:pt-5">
        <div data-hero data-hero-logo>
          <Logo className="w-[clamp(150px,17vw,250px)]" textClassName="text-[clamp(2.6rem,5.5vw,4.25rem)]" />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 items-end pb-20 landscape:items-center landscape:pb-14 [@media(orientation:landscape)_and_(max-height:500px)]:pb-6">
        <div
          data-hero-content
          className="mx-auto w-full max-w-xl text-center will-change-[transform,opacity] landscape:mx-0 landscape:w-[52%] landscape:max-w-none landscape:text-left"
        >
          <h1
            id="hero-title"
            data-hero
            data-hero-title
            className="font-display text-[clamp(2.4rem,6.4vw,6.6rem)] uppercase text-white display-shadow landscape:text-[clamp(1.6rem,min(5.6vw,10svh),6.6rem)]"
          >
            <span className="block">Easy to learn.</span>
            <span className="block">Impossible to predict.</span>
          </h1>
          <p data-hero data-hero-copy className="mx-auto mt-5 [@media(orientation:landscape)_and_(max-height:500px)]:mt-2 max-w-md text-base font-semibold text-white/85 sm:text-lg landscape:mx-0 lg:text-xl">
            Something unexpected is coming to your game nights.
          </p>
          <div className="mt-8 [@media(orientation:landscape)_and_(max-height:500px)]:mt-4 [@media(orientation:landscape)_and_(max-height:500px)]:gap-2 flex flex-col items-center gap-4 landscape:items-start">
            <div data-hero data-hero-cta>
              <CTAButton onClick={() => scrollToId('signup')}>
                Get Early Access
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </CTAButton>
            </div>
            <p data-hero data-hero-soon className="eyebrow flex items-center gap-2.5 text-white">
              <span className="h-2 w-2 rounded-full bg-white animate-blink" aria-hidden="true" />
              Coming Soon.
            </p>
          </div>
        </div>
      </div>

      <div data-hero data-hero-cue className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex" aria-hidden="true">
        <span className="eyebrow text-[0.6rem]">Scroll</span>
        <span className="block h-10 w-px bg-white/80 animate-scroll-line" />
      </div>
    </section>
  );
}
