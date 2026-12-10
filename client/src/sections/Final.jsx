import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/device.js';
import { useSceneSegment } from '../hooks/useSceneSegment.js';
import { useReveal } from '../hooks/useReveal.js';
import { SEG } from '../lib/sceneState.js';
import { scrollToId } from '../lib/scroll.js';
import CTAButton from '../components/CTAButton.jsx';

export default function Final() {
  const ref = useRef(null);
  useSceneSegment(ref, SEG.SIGNUP_TO_FINAL, { start: 'top bottom', end: 'top 15%' });
  useReveal(ref);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo('[data-final-bg]', { scale: 0.7, opacity: 0 }, {
        scale: 1.1,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    },
    { scope: ref }
  );

  return (
    <section id="final" ref={ref} className="relative flex min-h-[100svh] items-center justify-center overflow-hidden section-pad py-[14vh]" aria-labelledby="final-title">
      <div data-final-bg className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-[transform,opacity]" aria-hidden="true">
        <div className="h-[70vmin] w-[70vmin] rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.35),transparent_65%)]" />
      </div>
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 id="final-title" data-reveal="chars" className="font-display text-[clamp(2.6rem,7vw,6.75rem)] uppercase display-shadow landscape:mx-auto landscape:max-w-[56svh] landscape:text-[clamp(1.5rem,min(7vw,7.5svh),6.75rem)]">
          Something big is coming.
        </h2>
        <p data-reveal="fade" className="mt-6 text-xl font-extrabold sm:text-2xl [@media(orientation:landscape)_and_(max-height:500px)]:mt-2 [@media(orientation:landscape)_and_(max-height:500px)]:text-base">Are you ready?</p>
        <p data-reveal="lines" className="mt-3 font-display text-[clamp(1.4rem,3vw,2.4rem)] uppercase text-white/90 landscape:text-[clamp(1rem,min(3vw,4svh),2.4rem)]">
          One deck. Endless Kalesh.
        </p>
        <div data-reveal="scale" className="mt-10 flex flex-col items-center gap-4 [@media(orientation:landscape)_and_(max-height:500px)]:mt-4 [@media(orientation:landscape)_and_(max-height:500px)]:gap-2">
          <CTAButton onClick={() => scrollToId('signup')}>Get Early Access</CTAButton>
          <p className="eyebrow flex items-center gap-2.5 text-white">
            <span className="h-2 w-2 rounded-full bg-white animate-blink" aria-hidden="true" />
            Coming Soon.
          </p>
        </div>
      </div>
    </section>
  );
}
