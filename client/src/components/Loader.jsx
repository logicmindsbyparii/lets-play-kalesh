import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/device.js';
import Logo from './Logo.jsx';

const MIN_TIME = 1600;
const MAX_TIME = 8000;

/** Cinematic loading screen: shuffling cards, live progress, then a curtain wipe. */
export default function Loader({ ready, onDone }) {
  const root = useRef(null);
  const [progress, setProgress] = useState(0);
  const [start] = useState(() => performance.now());
  const done = useRef(false);

  // Ease progress toward 90% while assets load.
  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p < 90 ? p + (90 - p) * 0.08 : p)), 60);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const finish = () => {
      if (done.current) return;
      done.current = true;
      setProgress(100);
      const reduced = prefersReducedMotion();
      const tl = gsap.timeline({ onComplete: onDone });
      if (reduced) {
        tl.to(root.current, { autoAlpha: 0, duration: 0.3 });
        return;
      }
      root.current.querySelectorAll('[data-loader-card]').forEach((el) => (el.style.animation = 'none'));
      tl.to('[data-loader-card]', { y: -40, rotate: 0, stagger: 0.06, duration: 0.35, ease: 'power2.in' }, 0.25)
        .to('[data-loader-card]', { y: '-120vh', stagger: 0.05, duration: 0.7, ease: 'power3.in' }, '>-0.05')
        .to('[data-loader-meta]', { autoAlpha: 0, y: -20, duration: 0.4 }, '<')
        .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '>-0.35');
    };

    if (ready) {
      const wait = Math.max(0, MIN_TIME - (performance.now() - start));
      const t = setTimeout(finish, wait);
      return () => clearTimeout(t);
    }
    const t = setTimeout(finish, MAX_TIME);
    return () => clearTimeout(t);
  }, [ready, onDone, start]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-kblack"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      role="status"
      aria-live="polite"
      aria-label="Loading KALESH"
    >
      <div className="relative mb-12 h-40 w-32" aria-hidden="true">
        {[-14, 0, 14].map((r, i) => (
          <div
            key={i}
            data-loader-card
            className="absolute inset-0 rounded-xl border-[5px] border-white bg-kred shadow-2xl shadow-black"
            style={{ '--r': `${r}deg`, '--x': `${(i - 1) * 46}px`, transform: `rotate(${r}deg)`, animation: `k-shuffle 1.6s cubic-bezier(.6,0,.3,1) ${i * 0.12}s infinite` }}
          >
            <div className="absolute inset-2 flex items-center justify-center rounded-md border border-white/70 font-display text-5xl text-white">K</div>
          </div>
        ))}
      </div>
      <div data-loader-meta className="flex w-[min(280px,70vw)] flex-col items-center gap-5">
        <Logo className="w-44" textClassName="text-5xl" />
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-kred transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>
        <p className="eyebrow tabular-nums">Shuffling the deck · {Math.round(progress)}%</p>
      </div>
    </div>
  );
}
