import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import { scrollToId } from '../lib/scroll.js';
import Logo from './Logo.jsx';

/** Compact sticky bar that appears once the hero has scrolled away. */
export default function Header() {
  const ref = useRef(null);

  useGSAP(() => {
    gsap.set(ref.current, { yPercent: -120 });
    const show = gsap.to(ref.current, { yPercent: 0, duration: 0.5, ease: 'power3.out', paused: true });
    const st = ScrollTrigger.create({
      trigger: '#hero',
      start: 'bottom 30%',
      endTrigger: '#signup',
      end: 'top 60%',
      refreshPriority: -1,
      onToggle: (self) => (self.isActive ? show.play() : show.reverse()),
    });
    return () => st.kill();
  });

  return (
    <header ref={ref} className="pointer-events-none fixed inset-x-0 top-0 z-50 section-pad pt-4">
      <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/15 bg-kblack/85 py-2 pl-5 pr-2 shadow-lg shadow-black/40">
        <button type="button" onClick={() => scrollToId('hero')} className="w-24 sm:w-28" aria-label="Back to top">
          <Logo textClassName="text-2xl" />
        </button>
        <button
          type="button"
          onClick={() => scrollToId('signup')}
          className="inline-flex min-h-11 items-center rounded-full bg-kred px-4 py-2.5 text-[0.7rem] font-black uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-kblack sm:px-6 sm:text-xs"
        >
          Get Early Access
        </button>
      </div>
    </header>
  );
}
