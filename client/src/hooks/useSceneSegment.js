import { ScrollTrigger, useGSAP } from '../lib/gsap.js';
import { setSegment } from '../lib/sceneState.js';

/**
 * Maps a section's arrival on screen to a 3D layout transition.
 * By default the segment runs while the section's top travels from the bottom to the top of the viewport.
 */
export function useSceneSegment(ref, index, { start = 'top bottom', end = 'top top' } = {}) {
  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: ref.current,
        start,
        end,
        onUpdate: (self) => setSegment(index, self.progress),
        onRefresh: (self) => setSegment(index, self.progress),
      });
      return () => st.kill();
    },
    { scope: ref }
  );
}
