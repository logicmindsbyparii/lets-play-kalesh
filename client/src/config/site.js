/**
 * ─── KALESH SITE CONFIG ───────────────────────────────────────────────
 * Everything you are likely to swap lives here.
 */

// Brand colours. Replace `red` with the exact hex sampled from the KALESH logo:
// it feeds Tailwind (bg-kred / text-kred) AND the 3D card textures.
export const BRAND = {
  red: '#E3121B',
  black: '#0A0A0A',
  white: '#FFFFFF',
};

// Drop the original logo file at client/public/brand/kalesh-logo.png
// (transparent PNG or SVG works best). Until the file exists, a white
// typographic placeholder is shown.
export const LOGO = {
  src: '/brand/kalesh-logo.png',
  alt: 'KALESH',
};

// Promotional video. Put the file in client/public/video/ and set
// src: '/video/kalesh-teaser.mp4'. A full https:// URL to an .mp4/.webm also works.
// Leave src empty to show the cinematic placeholder.
export const VIDEO = {
  src: '',
  poster: '', // optional, e.g. '/video/kalesh-teaser-poster.jpg'
};

export const CONTACT = {
  instagramHandle: '@letsplaykalesh',
  instagramUrl: 'https://instagram.com/letsplaykalesh',
  madeBy: 'logicmindsbyparii.com',
  madeByUrl: 'https://logicmindsbyparii.com',
  email: 'letsplaykalesh@gmail.com',
};
