import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/device.js';
import { useSceneSegment } from '../hooks/useSceneSegment.js';
import { useReveal } from '../hooks/useReveal.js';
import { SEG } from '../lib/sceneState.js';

export default function Teaser() {
  const ref = useRef(null);
  useSceneSegment(ref, SEG.VIDEO_TO_TEASER);
  useReveal(ref);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo('[data-marquee="a"]', { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } });
      gsap.fromTo('[data-marquee="b"]', { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } });
    },
    { scope: ref }
  );

  return (
    <section id="teaser" ref={ref} className="relative overflow-hidden section-pad py-[18vh]" aria-labelledby="teaser-title">
      <div className="pointer-events-none absolute inset-x-0 top-[8%] select-none whitespace-nowrap font-display text-[18vw] leading-none text-outline" aria-hidden="true">
        <div data-marquee="a" className="will-change-transform">KALESH KALESH KALESH KALESH</div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[6%] select-none whitespace-nowrap font-display text-[18vw] leading-none text-outline" aria-hidden="true">
        <div data-marquee="b" className="will-change-transform">KALESH KALESH KALESH KALESH</div>
      </div>

      <div className="relative mx-auto max-w-6xl text-center">
        <p data-reveal="fade" className="eyebrow mb-8">The teaser</p>
        <h2 id="teaser-title" data-reveal="lines" className="font-display text-[clamp(2.5rem,7.4vw,7.5rem)] uppercase display-shadow">
          Your game night will never be the same.
        </h2>

        <div className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-2 text-[clamp(1.25rem,2.6vw,2rem)] font-extrabold">
          <p data-reveal="lines">Unexpected moves.</p>
          <p data-reveal="lines" data-delay="0.12">Unpredictable turns.</p>
          <p data-reveal="lines" data-delay="0.24">Unforgettable moments.</p>
        </div>

        <div className="mx-auto mt-16 max-w-3xl">
          <p data-reveal="fade" className="text-lg font-semibold text-white/85 sm:text-2xl">Think you know how the game will end?</p>
          <p data-reveal="scale" className="mt-4 font-display text-[clamp(2.5rem,6vw,5.5rem)] uppercase display-shadow">Think again.</p>
        </div>

        <p data-reveal="chars" className="mt-16 inline-block rounded-full border-2 border-white px-6 py-3 font-display text-[clamp(1.1rem,2.4vw,1.9rem)] uppercase tracking-wide sm:px-10">
          The Kalesh is coming.
        </p>
      </div>
    </section>
  );
}
