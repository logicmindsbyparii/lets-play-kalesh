import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { gsap, ScrollTrigger, ScrollSmoother, useGSAP } from './lib/gsap.js';
import { detectQuality } from './lib/device.js';
import { lockScroll, setSmoother } from './lib/scroll.js';
import { scene } from './lib/sceneState.js';
import Backdrop from './components/Backdrop.jsx';
import Header from './components/Header.jsx';
import Loader from './components/Loader.jsx';
import CssFallback from './three/CssFallback.jsx';
import Hero from './sections/Hero.jsx';
import VideoTeaser from './sections/VideoTeaser.jsx';
import Teaser from './sections/Teaser.jsx';
import Statement from './sections/Statement.jsx';
import Experience from './sections/Experience.jsx';
import Signup from './sections/Signup.jsx';
import Final from './sections/Final.jsx';
import Footer from './sections/Footer.jsx';

// The 3D scene (three.js + R3F) is code-split and loaded in parallel with the page.
const Scene = lazy(() => import('./three/Scene.jsx'));

/** Inertial smooth scrolling on desktop pointers. Must mount before any ScrollTrigger. */
function SmoothScroll({ enabled }) {
  useGSAP(() => {
    if (!enabled) return;
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 0.6, // seconds of inertia: lower = more responsive
      effects: false,
      smoothTouch: false,
    });
    setSmoother(smoother);
    return () => {
      setSmoother(null);
      smoother.kill();
    };
  });
  return null;
}

export default function Landing() {
  const [quality] = useState(detectQuality);
  const [sceneReady, setSceneReady] = useState(() => !quality.webgl);
  const [fontsReady, setFontsReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    document.fonts.ready.then(() => setFontsReady(true));
  }, []);

  const onSceneReady = useCallback(() => setSceneReady(true), []);

  const onLoaderDone = useCallback(() => {
    setLoaderGone(true);
    setStarted(true);
    lockScroll(false);
    gsap.to(scene, { intro: 1, duration: quality.reduced ? 0.01 : 2.8, ease: 'power2.out' });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [quality.reduced]);

  return (
    <>
      <SmoothScroll enabled={!quality.coarse && !quality.reduced} />
      <Backdrop />

      <div className="pointer-events-none fixed inset-0 z-[1]" aria-hidden="true">
        {quality.webgl ? (
          <Suspense fallback={null}>
            <Scene quality={quality} onReady={onSceneReady} />
          </Suspense>
        ) : (
          <CssFallback />
        )}
      </div>

      <Header />

      <div id="smooth-wrapper" className="relative z-[2]">
        <div id="smooth-content">
          <main>
            <Hero started={started} />
            <VideoTeaser />
            <Teaser />
            <Statement />
            <Experience />
            <Signup />
            <Final />
          </main>
          <Footer />
        </div>
      </div>

      {!loaderGone && <Loader ready={sceneReady && fontsReady} onDone={onLoaderDone} />}
    </>
  );
}
