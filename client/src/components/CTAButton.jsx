import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';
import { isCoarsePointer, prefersReducedMotion } from '../lib/device.js';

/**
 * Magnetic CTA button with a light sweep.
 * variant: "light" (white on red/black) · "red" (red on white/black)
 */
export default function CTAButton({ children, onClick, variant = 'light', type = 'button', className = '', disabled, ...rest }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || isCoarsePointer() || prefersReducedMotion()) return;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      };
      const leave = () => { xTo(0); yTo(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    { scope: ref }
  );

  const styles =
    variant === 'red'
      ? 'bg-kred text-white shadow-[0_10px_24px_-8px_rgba(227,18,27,0.75)] hover:shadow-[0_12px_30px_-8px_rgba(227,18,27,0.9)]'
      : 'bg-white text-kblack shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.7)]';

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`group relative inline-flex min-h-[3.5rem] items-center justify-center gap-3 overflow-hidden rounded-full px-8 py-4 font-body text-sm font-black uppercase tracking-[0.22em] transition-[box-shadow,transform,opacity] duration-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap sm:px-10 sm:text-base [@media(orientation:landscape)_and_(max-height:500px)]:min-h-12 [@media(orientation:landscape)_and_(max-height:500px)]:px-7 [@media(orientation:landscape)_and_(max-height:500px)]:py-3 [@media(orientation:landscape)_and_(max-height:500px)]:text-sm ${styles} ${className}`}
      {...rest}
    >
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sweep" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center gap-3">{children}</span>
    </button>
  );
}
