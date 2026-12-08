const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches;

export const prefersReducedMotion = () => mq('(prefers-reduced-motion: reduce)');
export const isCoarsePointer = () => mq('(pointer: coarse)');

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Picks a rendering tier once at startup.
 *  high   → desktop: 55 cards, shadows, environment reflections
 *  medium → tablets / mid devices: fewer cards, no shadows
 *  low    → phones / save-data: lightweight deck
 */
export function detectQuality() {
  const w = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 8;
  const saveData = navigator.connection?.saveData === true;
  const coarse = isCoarsePointer();
  const reduced = prefersReducedMotion();

  let tier = 'high';
  if (w < 768 || saveData || (coarse && (cores <= 4 || memory <= 3))) tier = 'low';
  else if (w < 1200 || coarse || cores <= 4) tier = 'medium';

  const presets = {
    high: { cards: 55, shadows: true, env: true, sparkles: 36, dpr: [1, 1.25], edges: true, antialias: true },
    medium: { cards: 36, shadows: false, env: true, sparkles: 18, dpr: [1, 1.15], edges: false, antialias: true },
    low: { cards: 24, shadows: false, env: false, sparkles: 0, dpr: [1, 1.5], edges: false, antialias: true },
  };

  return { tier, reduced, coarse, webgl: hasWebGL(), ...presets[tier] };
}
