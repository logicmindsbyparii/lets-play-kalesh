// Lightweight 2D/CSS-3D cards for browsers without WebGL.
const CARDS = [
  { left: '62%', top: '22%', ry: '-24deg', rz: '-8deg', delay: '0s', face: 'K' },
  { left: '72%', top: '30%', ry: '-14deg', rz: '6deg', delay: '-1.2s', face: '?' },
  { left: '80%', top: '18%', ry: '-30deg', rz: '14deg', delay: '-2.4s', face: '!' },
  { left: '8%', top: '70%', ry: '20deg', rz: '-12deg', delay: '-0.8s', face: '7' },
  { left: '88%', top: '68%', ry: '-20deg', rz: '10deg', delay: '-3s', face: '55' },
];

export default function CssFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [perspective:1200px]" aria-hidden="true">
      {CARDS.map((c, i) => (
        <div
          key={i}
          className="absolute h-[clamp(120px,16vw,220px)] w-[clamp(86px,11.4vw,157px)] rounded-xl border-[6px] border-kblack bg-white shadow-2xl shadow-black/50"
          style={{ left: c.left, top: c.top, '--ry': c.ry, '--rz': c.rz, animation: `k-float 7s ease-in-out ${c.delay} infinite` }}
        >
          <div className="flex h-full items-center justify-center rounded-md border-2 border-kred font-display text-[clamp(2.5rem,6vw,5rem)] text-kred">
            {c.face}
          </div>
        </div>
      ))}
    </div>
  );
}
