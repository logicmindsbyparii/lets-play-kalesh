import { useEffect } from 'react';

/**
 * Marks every section (and the footer) with [data-offscreen] while it is out of view,
 * so CSS can pause its infinite decorative animations. Running loops nobody can see
 * still cost style and compositing work on every frame, which phones feel while scrolling.
 */
export function useOffscreenPause() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute('data-offscreen', !e.isIntersecting);
      },
      { rootMargin: '150px 0px' }
    );
    document.querySelectorAll('main section, footer').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
