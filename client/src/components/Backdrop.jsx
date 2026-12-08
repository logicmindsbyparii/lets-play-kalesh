import { useEffect, useRef } from 'react';
import { onSceneChange, sceneT } from '../lib/sceneState.js';
import { BRAND } from '../config/site.js';

// Background colour for each keyframe: red ↔ black storytelling rhythm.
const R = 1, B = 0;
const PLAN = [R, B, R, B, B, B, R, B, R];

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** Fixed, layered background that cross-fades via GPU-composited opacity as the story moves. */
export default function Backdrop() {
  const redRef = useRef(null);

  useEffect(() => {
    let last = -1;
    const update = () => {
      const t = Math.min(PLAN.length - 1, Math.max(0, sceneT()));
      const a = Math.min(PLAN.length - 2, Math.floor(t));
      const f = smooth(0.3, 0.7, t - a);
      const op = +(PLAN[a] + (PLAN[a + 1] - PLAN[a]) * f).toFixed(3);
      if (op !== last && redRef.current) {
        last = op;
        redRef.current.style.opacity = op;
      }
    };
    update();
    return onSceneChange(update);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-kblack contain-strict" style={{ backgroundColor: BRAND.black }} aria-hidden="true">
      <div
        ref={redRef}
        className="absolute inset-0 will-change-[opacity]"
        style={{ backgroundColor: BRAND.red, opacity: 1 }}
      />
      {/* soft light pool + vignette for depth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.10),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.55)_100%)]" />
    </div>
  );
}
