/**
 * Shared, mutable (non-React) state between the scrolling DOM and the 3D scene.
 * Sections write scroll progress into `seg`; the scene reads it every frame.
 *
 * Keyframes (card layouts):
 *  0 HERO · 1 VIDEO · 2 TEASER · 3 SPREAD · 4 LAYER · 5 DECK · 6 EXPERIENCE · 7 SIGNUP · 8 FINAL
 * Segment j blends keyframe j → j+1, so t = sum(seg) ∈ [0, 8].
 */
export const KEYFRAMES = 9;

export const SEG = {
  HERO_TO_VIDEO: 0,
  VIDEO_TO_TEASER: 1,
  TEASER_TO_SPREAD: 2,
  SPREAD_TO_LAYER: 3,
  LAYER_TO_DECK: 4,
  DECK_TO_EXPERIENCE: 5,
  EXPERIENCE_TO_SIGNUP: 6,
  SIGNUP_TO_FINAL: 7,
};

export const scene = {
  seg: new Float32Array(KEYFRAMES - 1),
  intro: 0, // 0 → 1 once the loader finishes
  exp: 0, // horizontal-scroll progress in the experience section
  mouse: { x: 0, y: 0, moved: false },
};

const listeners = new Set();
export function onSceneChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function setSegment(index, value) {
  const v = Math.min(1, Math.max(0, value));
  if (scene.seg[index] === v) return;
  scene.seg[index] = v;
  listeners.forEach((fn) => fn());
}
export function sceneT() {
  let t = 0;
  for (let i = 0; i < scene.seg.length; i++) t += scene.seg[i];
  return t;
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      // Mouse/pen only: a finger dragging to scroll should not swing the parallax.
      if (e.pointerType === 'touch') return;
      scene.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      scene.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
      scene.mouse.moved = true;
    },
    { passive: true }
  );
}
