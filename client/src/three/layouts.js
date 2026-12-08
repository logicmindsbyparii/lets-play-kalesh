/**
 * Card layouts, one per keyframe. Each writes a pose into `o`:
 *   px,py,pz  position · rx,ry,rz  rotation (Euler XYZ) · s scale
 *   flip      show the back (rotate π around local Y)
 *   fl        idle float amount
 * ctx: { vw, vh, portrait, time, exp, reduced }
 */
const TAU = Math.PI * 2;
const rnd = (i, salt) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const wrap = (a) => ((a % TAU) + TAU) % TAU;

function set(o, px, py, pz, rx, ry, rz, s, flip = false, fl = 0.5) {
  o.px = px; o.py = py; o.pz = pz; o.rx = rx; o.ry = ry; o.rz = rz; o.s = s; o.flip = flip; o.fl = fl;
}

/* 0 · HERO — a fanned hand in front, a cloud of cards drifting behind */
function hero(i, n, c, o) {
  const cx = c.portrait ? 0 : c.vw * 0.24;
  const cy = c.portrait ? c.vh * 0.13 : -0.15;
  const HAND = 7;
  if (i < HAND) {
    const j = i - (HAND - 1) / 2;
    const a = j * (c.portrait ? 0.16 : 0.17);
    const R = c.portrait ? 2.1 : 3.4;
    const s = c.portrait ? 0.92 : 1.45;
    set(o,
      cx + Math.sin(a) * R,
      cy + Math.cos(a) * R - R - Math.abs(j) * 0.04,
      0.6 - Math.abs(j) * 0.05 + j * 0.012,
      -0.12, c.portrait ? 0 : -0.28 + j * 0.03, -a, s, false, 1);
    return;
  }
  const r1 = rnd(i, 1), r2 = rnd(i, 2), r3 = rnd(i, 3), r4 = rnd(i, 4);
  set(o,
    (c.portrait ? cx : cx + c.vw * 0.06) + (r1 - 0.5) * (c.portrait ? c.vw * 1.3 : c.vw * 0.46),
    c.portrait ? cy + 0.3 + (r2 - 0.5) * c.vh * 0.42 : cy + (r2 - 0.5) * c.vh,
    c.portrait ? -4 - r3 * 7 : -2.5 - r3 * 7,
    (r4 - 0.5) * 1.4, r1 * TAU, (r2 - 0.5) * 1.6, 0.95, r3 > 0.5, 1.2);
}

/* 1 · VIDEO — cards frame the screen, angled toward the centre */
function video(i, n, c, o) {
  const r1 = rnd(i, 5), r2 = rnd(i, 6);
  const side = i % 2 === 0 ? -1 : 1;
  const k = Math.floor(i / 2), half = Math.ceil(n / 2);
  if (c.portrait) {
    const top = i % 2 === 0 ? 1 : -1;
    set(o,
      (k / half - 0.5) * c.vw * 1.6,
      top * (c.vh * 0.38 + r1 * 0.6),
      -1.5 - r2 * 4,
      top * 0.5, (r1 - 0.5) * 1.2, (r2 - 0.5) * 0.8, 0.8, r1 > 0.5, 0.6);
    return;
  }
  set(o,
    side * (c.vw * 0.5 - 0.2 + r1 * 0.6),
    (k / half - 0.5) * c.vh * 1.25,
    -1 - r2 * 5,
    (r2 - 0.5) * 0.4, -side * 0.95, side * 0.18 + (r1 - 0.5) * 0.3, 1, k % 3 === 0, 0.6);
}

/* 2 · TEASER — slow tumbling field of cards far behind the type */
function teaser(i, n, c, o) {
  const r1 = rnd(i, 7), r2 = rnd(i, 8), r3 = rnd(i, 9), r4 = rnd(i, 10);
  const spin = c.reduced ? 0 : c.time * 0.12 * (r4 - 0.5);
  const side = i % 2 === 0 ? -1 : 1;
  set(o,
    side * (c.vw * (c.portrait ? 0.46 : 0.26) + r1 * c.vw * (c.portrait ? 0.3 : 0.42)),
    (r2 - 0.5) * c.vh * 1.35,
    -4.5 - r3 * 9,
    r4 * TAU + spin, r1 * TAU + spin * 1.3, r2 * TAU, 1, r4 > 0.5, 1.6);
}

function statementCentre(c) {
  return c.portrait ? [0, c.vh * 0.17] : [c.vw * 0.2, 0];
}

/* 3 · SPREAD — the whole deck fans into a wide arc */
function spread(i, n, c, o) {
  const [cx, cy] = statementCentre(c);
  const A = c.portrait ? 1.0 : 1.25;
  const R = c.portrait ? 2.2 : 3.4;
  const a = -A + (2 * A * i) / Math.max(1, n - 1);
  set(o,
    cx + Math.sin(a) * R,
    cy - R * 0.75 + Math.cos(a) * R,
    i * 0.006,
    0, 0, -a, c.portrait ? 0.72 : 1, false, 0.25);
}

/* 4 · LAYER — a rotating helix: a layered, sculptural composition */
function layer(i, n, c, o) {
  const [cx, cy] = statementCentre(c);
  const u = i / n;
  const ang = wrap(u * Math.PI * 4 + (c.reduced ? 0 : c.time * 0.25));
  const radius = c.portrait ? 1.25 : 1.9;
  set(o,
    cx + Math.cos(ang) * radius,
    cy + (u - 0.5) * (c.portrait ? 3.0 : 4.6),
    Math.sin(ang) * radius,
    0, Math.PI / 2 - ang, 0.15, c.portrait ? 0.58 : 0.8, false, 0.2);
}

/* 5 · DECK — everything collapses into one neat, tilted deck */
const DECK_RX = -1.05, DECK_RZ = 0.32;
// stacking direction = rotated local +Z for Euler(DECK_RX, 0, DECK_RZ)
const NX = 0, NY = -Math.sin(DECK_RX), NZ = Math.cos(DECK_RX);
function deck(i, n, c, o, cxOverride, cyOverride, sOverride) {
  const [cx0, cy0] = statementCentre(c);
  const cx = cxOverride ?? cx0, cy = cyOverride ?? (cy0 - 0.4);
  const s = sOverride ?? (c.portrait ? 1.0 : 1.35);
  const h = i * 0.016 * s;
  set(o,
    cx + NX * h + (rnd(i, 11) - 0.5) * 0.03,
    cy + NY * h,
    NZ * h,
    DECK_RX, 0, DECK_RZ + (rnd(i, 12) - 0.5) * 0.06, s, true, 0.05);
}

/* 6 · EXPERIENCE — a carousel ring orbiting the type, driven by scroll */
function experience(i, n, c, o) {
  const u = i / n;
  const ang = wrap(u * TAU + c.exp * Math.PI * 1.5 + (c.reduced ? 0 : c.time * 0.06));
  const R = c.portrait ? 1.9 : Math.min(c.vw * 0.36, 5.2);
  set(o,
    Math.cos(ang) * R,
    Math.sin(ang * 2) * 0.3 + (c.portrait ? c.vh * 0.32 : c.vh * 0.06),
    Math.sin(ang) * R - R * 0.85 - (c.portrait ? 6 : 2.5),
    0, Math.PI / 2 - ang, 0, c.portrait ? 0.75 : 1, false, 0.5);
}

/* 7 · SIGNUP — two calm decks rest at the sides, out of the form's way */
function signup(i, n, c, o) {
  if (c.portrait) {
    deck(i, n, c, o, 0, c.vh * 0.5 + 2.2, 0.9);
    return;
  }
  const side = i % 2 === 0 ? -1 : 1;
  const k = Math.floor(i / 2);
  deck(k, n, c, o, side * (c.vw * 0.5 - 0.55), -c.vh * 0.36, 1.05);
  o.rz += side * 0.15;
  o.pz -= 1.5;
}

/* 8 · FINAL — a slow sunburst crown around the last call to action */
function final(i, n, c, o) {
  const u = i / n;
  const ang = wrap(u * TAU + (c.reduced ? 0 : c.time * 0.05));
  const R = c.portrait ? c.vw * 0.62 : Math.min(c.vh * 0.47, c.vw * 0.32);
  set(o,
    Math.cos(ang) * R,
    Math.sin(ang) * R * (c.portrait ? 1.25 : 1),
    -1.2 + Math.sin(ang * 3) * 0.3,
    0, 0, ang - Math.PI / 2, c.portrait ? 0.62 : 0.85, i % 2 === 1, 0.3);
}

export const LAYOUTS = [hero, video, teaser, spread, layer, deck, experience, signup, final];

/* Intro: every card starts in a tight stack below the screen */
export function intro(i, n, c, o) {
  set(o, 0, -c.vh * 0.85, i * 0.012, -1.3, 0, 0, 1.2, true, 0);
}
