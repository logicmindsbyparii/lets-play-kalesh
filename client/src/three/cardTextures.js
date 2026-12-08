import * as THREE from 'three';
import { LOGO } from '../config/site.js';

export const CARD_W = 1;
export const CARD_H = 1.4;
const TW = 512;
const TH = Math.round(TW * (CARD_H / CARD_W)); // 717

const DISPLAY = '"Luckiest Guy", sans-serif';
const BODY = '"Nunito", sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src, timeout = 2500) {
  return new Promise((resolve) => {
    const img = new Image();
    const t = setTimeout(() => resolve(null), timeout);
    img.onload = () => { clearTimeout(t); resolve(img); };
    img.onerror = () => { clearTimeout(t); resolve(null); };
    img.src = src;
  });
}

function makeCanvas() {
  const c = document.createElement('canvas');
  c.width = TW;
  c.height = TH;
  return [c, c.getContext('2d')];
}

function toTexture(canvas, anisotropy) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ── Card back: black stock, red inlay, fine lattice, monogram (or the real logo) ── */
function drawBack(ctx, colors, logo) {
  const { red, black } = colors;
  ctx.fillStyle = black;
  ctx.fillRect(0, 0, TW, TH);

  const inset = 24;
  rr(ctx, inset, inset, TW - inset * 2, TH - inset * 2, 22);
  ctx.fillStyle = red;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // diagonal lattice
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  for (let i = -TH; i < TW + TH; i += 26) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + TH, TH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i, TH); ctx.lineTo(i + TH, 0); ctx.stroke();
  }
  // radial sheen
  const g = ctx.createRadialGradient(TW / 2, TH * 0.42, 20, TW / 2, TH / 2, TH * 0.7);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TW, TH);
  ctx.restore();

  // inner hairline
  rr(ctx, inset + 14, inset + 14, TW - (inset + 14) * 2, TH - (inset + 14) * 2, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // centre medallion
  const cx = TW / 2, cy = TH / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  rr(ctx, -112, -112, 224, 224, 28);
  ctx.fillStyle = black;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  if (logo) {
    const maxW = 230, maxH = 130;
    const s = Math.min(maxW / logo.width, maxH / logo.height);
    ctx.drawImage(logo, cx - (logo.width * s) / 2, cy - (logo.height * s) / 2, logo.width * s, logo.height * s);
  } else {
    ctx.fillStyle = '#fff';
    ctx.font = `150px ${DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('K', cx, cy + 10);
  }

  ctx.fillStyle = '#fff';
  ctx.font = `900 22px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '10px';
  ctx.fillText('KALESH', cx + 5, inset + 50);
  ctx.save();
  ctx.translate(cx, TH - inset - 50);
  ctx.rotate(Math.PI);
  ctx.fillText('KALESH', 5, 0);
  ctx.restore();
  ctx.letterSpacing = '0px';
}

/* ── Card faces: a mysterious, typographic set ── */
const FACES = [
  { glyph: 'K', ink: 'red', paper: 'white' },
  { glyph: '?', ink: 'black', paper: 'white' },
  { glyph: '7', ink: 'white', paper: 'black', accent: 'red' },
  { glyph: '!', ink: 'white', paper: 'red' },
  { glyph: '55', ink: 'black', paper: 'white', accent: 'red' },
  { glyph: '0', ink: 'red', paper: 'black' },
  { glyph: '+', ink: 'red', paper: 'white' },
  { word: 'KALESH', ink: 'white', paper: 'black', accent: 'red' },
];

function drawFace(ctx, face, colors) {
  const pal = { red: colors.red, black: colors.black, white: '#FAF8F4' };
  const paper = pal[face.paper];
  const ink = pal[face.ink];
  const accent = pal[face.accent || face.ink];
  const darkPaper = face.paper !== 'white';

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, TW, TH);

  // subtle stock gradient
  const g = ctx.createLinearGradient(0, 0, TW, TH);
  g.addColorStop(0, darkPaper ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.6)');
  g.addColorStop(1, darkPaper ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.06)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TW, TH);

  // frame
  const inset = 30;
  rr(ctx, inset, inset, TW - inset * 2, TH - inset * 2, 18);
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // fine hatch in the centre panel
  ctx.save();
  rr(ctx, 70, 120, TW - 140, TH - 240, 14);
  ctx.clip();
  ctx.strokeStyle = darkPaper ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.045)';
  ctx.lineWidth = 2;
  for (let i = -TH; i < TW + TH; i += 14) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + TH, TH); ctx.stroke();
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // corner indices
  const idx = face.word ? 'K' : face.glyph;
  const corner = (rot) => {
    ctx.save();
    if (rot) { ctx.translate(TW, TH); ctx.rotate(Math.PI); }
    ctx.fillStyle = ink;
    ctx.font = `${idx.length > 1 ? 46 : 60}px ${DISPLAY}`;
    ctx.fillText(idx, 82, 98);
    ctx.save();
    ctx.translate(82, 152);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = accent;
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
    ctx.restore();
  };
  corner(false);
  corner(true);

  // centre glyph
  ctx.save();
  ctx.translate(TW / 2, TH / 2 + 12);
  if (face.word) {
    ctx.rotate(-Math.PI / 2.6);
    ctx.font = `110px ${DISPLAY}`;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(face.word, 6, 10);
    ctx.fillStyle = ink;
    ctx.fillText(face.word, 0, 0);
    ctx.fillStyle = accent;
    ctx.fillRect(-150, 62, 300, 10);
  } else {
    const size = face.glyph.length > 1 ? 250 : 330;
    ctx.font = `${size}px ${DISPLAY}`;
    ctx.fillStyle = darkPaper ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.12)';
    ctx.fillText(face.glyph, 8, 14);
    ctx.fillStyle = ink;
    ctx.fillText(face.glyph, 0, 0);
  }
  ctx.restore();

  // footer mark
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.55;
  ctx.font = `900 16px ${BODY}`;
  ctx.letterSpacing = '8px';
  ctx.fillText('KALESH', TW / 2 + 4, TH - 62);
  ctx.letterSpacing = '0px';
  ctx.globalAlpha = 1;
}

export async function createCardTextures({ colors, anisotropy = 4 }) {
  try {
    await Promise.all([
      document.fonts.load(`100px ${DISPLAY}`),
      document.fonts.load(`900 20px ${BODY}`),
    ]);
  } catch { /* fall back to whatever is loaded */ }

  const logo = await loadImage(LOGO.src);

  const [bc, bctx] = makeCanvas();
  drawBack(bctx, colors, logo);
  const back = toTexture(bc, anisotropy);

  const faces = FACES.map((f) => {
    const [c, ctx] = makeCanvas();
    drawFace(ctx, f, colors);
    return toTexture(c, anisotropy);
  });

  return { back, faces };
}

/* ── Geometry ── */
function cardShape(w = CARD_W, h = CARD_H, r = 0.07) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export const CARD_DEPTH = 0.012;

export function createCardGeometries() {
  const shape = cardShape();
  const face = new THREE.ShapeGeometry(shape, 6);
  // ShapeGeometry UVs are raw coordinates → normalise to 0..1
  const uv = face.attributes.uv;
  const pos = face.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) + CARD_W / 2) / CARD_W, (pos.getY(i) + CARD_H / 2) / CARD_H);
  }
  uv.needsUpdate = true;

  const edge = new THREE.ExtrudeGeometry(shape, { depth: CARD_DEPTH, bevelEnabled: false, curveSegments: 6 });
  edge.translate(0, 0, -CARD_DEPTH / 2);
  return { face, edge };
}
