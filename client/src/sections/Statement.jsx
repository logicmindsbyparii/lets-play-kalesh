import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';
import { useSceneSegment } from '../hooks/useSceneSegment.js';
import { SEG, setSegment } from '../lib/sceneState.js';

/**
 * Pinned, scroll-scrubbed: the deck spreads (55 CARDS), layers into a helix (ONE DECK),
 * and collapses into a complete deck (ENDLESS KALESH).
 */
export default function Statement() {
  const ref = useRef(null);
  const countRef = useRef(null);
  useSceneSegment(ref, SEG.TEASER_TO_SPREAD);

  useGSAP(
    () => {
      const counter = { v: 0 };
      gsap.set('[data-line]', { opacity: 0.2, x: '-0.4em' });
      gsap.set('[data-sub]', { opacity: 0, y: 16 });
      gsap.set('[data-bar]', { scaleX: 0, transformOrigin: 'left center' });
      const mobile = window.innerWidth < 768;

      // "55 CARDS." — counts up while the section scrolls in, in sync with the deck
      // fanning into its arc (the arc is complete exactly when the section pins).
      const showCount = () => {
        if (countRef.current) countRef.current.textContent = Math.round(counter.v);
      };
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'top top', scrub: true },
        })
        .fromTo(counter, { v: 0 }, { v: 55, duration: 1, onUpdate: showCount }, 0)
        .to('[data-line="1"]', { opacity: 1, x: 0, duration: 0.5 }, 0.5);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: ref.current,
          start: 'top top',
          end: mobile ? '+=200%' : '+=260%',
          pin: true,
          scrub: true, // tied 1:1 to native scroll; the 3D deck adds its own easing
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            setSegment(SEG.SPREAD_TO_LAYER, p / 0.42);
            setSegment(SEG.LAYER_TO_DECK, (p - 0.45) / 0.4);
          },
          onRefresh: (self) => {
            const p = self.progress;
            setSegment(SEG.SPREAD_TO_LAYER, p / 0.42);
            setSegment(SEG.LAYER_TO_DECK, (p - 0.45) / 0.4);
          },
        },
      });

      tl.to('[data-bar="1"]', { scaleX: 1, duration: 0.42 }, 0)
        .to('[data-line="2"]', { opacity: 1, x: 0, duration: 0.1 }, 0.42)
        .to('[data-bar="2"]', { scaleX: 1, duration: 0.4 }, 0.42)
        .to('[data-line="3"]', { opacity: 1, x: 0, duration: 0.1 }, 0.78)
        .to('[data-bar="3"]', { scaleX: 1, duration: 0.15 }, 0.82)
        .to('[data-sub]', { opacity: 1, y: 0, duration: 0.08 }, 0.86)
        .to({}, { duration: 0.06 });
    },
    { scope: ref }
  );

  const line = 'block';

  return (
    <section id="statement" ref={ref} className="relative h-[100svh] overflow-hidden section-pad" aria-labelledby="statement-title">
      <div className="mx-auto flex h-full max-w-7xl items-end pb-[9svh] landscape:items-center landscape:pb-0 [@media(orientation:landscape)_and_(max-height:500px)]:pt-16">
        <div className="w-full text-center landscape:w-[48%] landscape:text-left">
          <p className="eyebrow mb-6 [@media(orientation:landscape)_and_(max-height:500px)]:mb-2">The deck</p>
          <h2 id="statement-title" className="font-display text-[clamp(2.7rem,7.6vw,7.25rem)] uppercase display-shadow landscape:text-[clamp(1.6rem,min(6.4vw,11svh),7.25rem)]">
            <span data-line="1" className={line}>
              <span ref={countRef} className="tabular-nums">55</span> cards.
            </span>
            <span data-line="2" className={line}>One deck.</span>
            <span data-line="3" className={line}>Endless Kalesh.</span>
          </h2>
          <p data-sub className="mt-6 [@media(orientation:landscape)_and_(max-height:500px)]:mt-2 text-lg font-bold text-white/85 sm:text-2xl">
            No two games are ever the same.
          </p>
          <div className="mx-auto mt-8 [@media(orientation:landscape)_and_(max-height:500px)]:mt-4 flex max-w-xs gap-2 landscape:mx-0" aria-hidden="true">
            {[1, 2, 3].map((i) => (
              <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/15">
                <span data-bar={i} className="block h-full rounded-full bg-kred" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
