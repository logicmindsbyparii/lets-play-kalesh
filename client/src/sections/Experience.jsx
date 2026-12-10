import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import { useSceneSegment } from '../hooks/useSceneSegment.js';
import { useReveal } from '../hooks/useReveal.js';
import { SEG, scene } from '../lib/sceneState.js';

const PANELS = [
  { n: '01', text: <>Friends become opponents.</> },
  { n: '02', text: <>Plans turn <span data-flip className="inline-block">upside down.</span></> },
  { n: '03', text: <>And every move can change everything.</> },
];

/** Pinned horizontal-scroll story on large landscape screens; vertical stack elsewhere. */
export default function Experience() {
  const ref = useRef(null);
  useSceneSegment(ref, SEG.DECK_TO_EXPERIENCE);
  useReveal(ref);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)', () => {
        const track = ref.current.querySelector('[data-track]');
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => (scene.exp = self.progress),
          },
        });
        // Panels tilt into place as they slide in.
        gsap.utils.toArray('[data-panel]', ref.current).forEach((panel) => {
          gsap.from(panel, {
            rotateY: -18,
            opacity: 0.35,
            scale: 0.92,
            ease: 'power2.out',
            scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 95%', end: 'left 45%', scrub: true },
          });
        });
        gsap.to('[data-flip]', {
          rotate: 180,
          ease: 'back.out(2)',
          duration: 0.9,
          scrollTrigger: { trigger: '[data-flip]', containerAnimation: tween, start: 'left 60%', toggleActions: 'play none none reverse' },
        });
      });

      mm.add('(max-width: 1023px), (orientation: portrait), (prefers-reduced-motion: reduce)', () => {
        ScrollTrigger.create({
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => (scene.exp = self.progress),
        });
        gsap.utils.toArray('[data-panel]', ref.current).forEach((panel) => {
          gsap.from(panel, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: panel, start: 'top 88%', once: true } });
        });
        gsap.to('[data-flip]', {
          rotate: 180,
          ease: 'back.out(2)',
          duration: 0.9,
          scrollTrigger: { trigger: '[data-flip]', start: 'top 70%', toggleActions: 'play none none reverse' },
        });
      });

      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <section id="experience" ref={ref} className="relative overflow-hidden" aria-labelledby="experience-title">
      <div className="flex min-h-[100svh] flex-col justify-center py-[12vh] lg:landscape:min-h-[100svh] lg:landscape:py-[7svh]">
        <div className="section-pad mx-auto w-full max-w-7xl">
          <p data-reveal="fade" className="eyebrow mb-5">Game night, rewired</p>
          <h2 id="experience-title" data-reveal="lines" className="max-w-4xl font-display text-[clamp(2.5rem,6.6vw,6.5rem)] lg:landscape:text-[clamp(2.25rem,min(6.6vw,11svh),6.5rem)] uppercase display-shadow">
            Ready for a little Kalesh?
          </h2>
        </div>

        <div
          data-track
          className="section-pad mt-10 flex flex-col gap-5 [perspective:1600px] lg:landscape:will-change-transform lg:landscape:mt-[5svh] lg:landscape:w-max lg:landscape:flex-row lg:landscape:gap-8 lg:landscape:pr-[10vw]"
        >
          {PANELS.map((p) => (
            <article
              key={p.n}
              data-panel
              className="flex min-h-[30svh] flex-col justify-between gap-10 rounded-[2rem] border border-white/25 bg-black/45 p-7 sm:p-10 lg:landscape:will-change-transform lg:landscape:min-h-[46svh] lg:landscape:w-[44vw] lg:landscape:gap-6 lg:landscape:p-[clamp(1.75rem,5svh,3rem)]"
            >
              <span className="eyebrow text-white">{p.n} / 03</span>
              <p className="font-display text-[clamp(2rem,4.4vw,4.4rem)] uppercase lg:landscape:text-[clamp(1.75rem,min(4.4vw,8svh),4.4rem)] display-shadow">{p.text}</p>
            </article>
          ))}
          <article
            data-panel
            className="flex min-h-[30svh] flex-col justify-between gap-10 rounded-[2rem] bg-white p-7 text-kblack shadow-[0_20px_44px_-16px_rgba(0,0,0,0.5)] sm:p-10 lg:landscape:min-h-[46svh] lg:landscape:w-[44vw] lg:landscape:gap-6 lg:landscape:p-[clamp(1.75rem,5svh,3rem)]"
          >
            <span className="eyebrow text-kred">The final word</span>
            <p className="font-display text-[clamp(2.1rem,4.6vw,4.6rem)] uppercase lg:landscape:text-[clamp(1.85rem,min(4.6vw,8.4svh),4.6rem)]">
              Start the Kalesh.
              <br />
              <span className="text-kred">Survive the Kalesh.</span>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
