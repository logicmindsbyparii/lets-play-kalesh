import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/device.js';
import { useSceneSegment } from '../hooks/useSceneSegment.js';
import { useReveal } from '../hooks/useReveal.js';
import { SEG } from '../lib/sceneState.js';
import { VIDEO } from '../config/site.js';

function Timecode({ active }) {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setS((v) => (v + 1) % 3600), 1000);
    return () => clearInterval(id);
  }, [active]);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return <span className="tabular-nums">00:{mm}:{ss}</span>;
}

function Placeholder() {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-kblack" aria-hidden="true">
      <div
        className={`absolute -inset-1/4 bg-[radial-gradient(circle_at_30%_40%,rgba(227,18,27,0.65)_0%,transparent_55%)] will-change-transform ${active ? 'animate-glow' : ''}`}
      />
      <div
        className={`absolute -inset-1/4 bg-[radial-gradient(circle_at_70%_60%,rgba(255,255,255,0.14)_0%,transparent_50%)] will-change-transform [animation-delay:-4s] ${active ? 'animate-glow' : ''}`}
      />
      <div className={`absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/10 to-transparent will-change-transform ${active ? 'animate-sweep' : ''}`} />
      {/* letterbox bars */}
      <div className="absolute inset-x-0 top-0 h-[7%] bg-black/80" />
      <div className="absolute inset-x-0 bottom-0 h-[7%] bg-black/80" />
      <div className="absolute left-[4%] top-[10%] flex items-center gap-2 font-body text-[0.6rem] font-extrabold uppercase tracking-[0.3em] text-white/70 sm:text-xs">
        <span className={`h-2 w-2 rounded-full bg-kred ${active ? 'animate-blink' : ''}`} /> Teaser dropping soon
      </div>
      <div className="absolute bottom-[10%] right-[4%] font-body text-[0.6rem] font-bold tracking-[0.25em] text-white/60 sm:text-xs">
        <Timecode active={active} />
      </div>
    </div>
  );
}

function Player({ onPlayingChange }) {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);

  // Only play while on screen (saves battery + bandwidth).
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting && !prefersReducedMotion() ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src={VIDEO.src}
        poster={VIDEO.poster || undefined}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        controls={false}
        onPlaying={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
      />
      <button
        type="button"
        onClick={() => {
          setMuted((m) => !m);
          ref.current?.play().catch(() => {});
        }}
        className="absolute bottom-3 right-3 z-20 inline-flex min-h-11 items-center rounded-full bg-black/60 px-5 text-[0.65rem] font-black uppercase tracking-[0.2em] text-white backdrop-blur transition hover:bg-kred sm:text-xs"
        aria-label={muted ? 'Unmute video' : 'Mute video'}
      >
        {muted ? 'Sound on' : 'Sound off'}
      </button>
    </>
  );
}

export default function VideoTeaser() {
  const ref = useRef(null);
  // While the real teaser plays, the title steps aside so it does not cover the video.
  const [playing, setPlaying] = useState(false);
  useSceneSegment(ref, SEG.HERO_TO_VIDEO);
  useReveal(ref);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '[data-frame]',
        { scale: 0.78, rotateX: 22, y: 60 },
        {
          scale: 1,
          rotateX: 0,
          y: 0,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center center', scrub: true },
        }
      );
    },
    { scope: ref }
  );

  return (
    <section id="video" ref={ref} className="relative section-pad py-[14vh]" aria-label="Video teaser">
      <div className="mx-auto max-w-6xl [perspective:1400px]">
        <p data-reveal="fade" className="eyebrow mb-6 text-center">Official teaser</p>
        <div
          data-frame
          className="relative aspect-video w-full overflow-hidden rounded-3xl bg-kblack shadow-[0_20px_40px_-16px_rgba(0,0,0,0.85)] ring-1 ring-white/10 will-change-transform"
        >
          {VIDEO.src ? <Player onPlayingChange={setPlaying} /> : <Placeholder />}
          <div
            className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-t from-black/60 via-black/20 to-black/40 p-6 transition-opacity duration-700 ${
              playing ? 'opacity-0 delay-[1500ms]' : 'opacity-100'
            }`}
          >
            <h2
              data-reveal="chars"
              className="max-w-4xl text-center font-display text-[clamp(1.5rem,5.2vw,4.75rem)] uppercase text-white display-shadow"
            >
              The right kind of Kalesh is coming...
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
