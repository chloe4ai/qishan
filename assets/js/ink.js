/**
 * ink.js — a procedural ink-wash (水墨) drawing library.
 *
 * Every frame of this film is composed in code. There is no photography and no
 * generated imagery, so the visual language has to be one that code can
 * actually execute well: silhouette, value, negative space and bleed rather
 * than texture and detail. Ink-wash is that language, and it happens to be the
 * right one for a 3rd-century Chinese river battle fought at night.
 *
 * Everything here is deterministic given a seed, so a shot renders identically
 * on every playthrough — which is what makes recording it to video safe.
 */

/* --------------------------------- random -------------------------------- */

/** mulberry32 — small, fast, seedable. Same seed, same frame, every time. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const easeIn = (t) => t * t * t;

/* -------------------------------- palettes -------------------------------- */

export const PALETTES = {
  // Paper and black ink. Titles, chapter cards, the calm before.
  ink: {
    bg: ['#efe9db', '#e4dccb'],
    far: 'rgba(60,66,72,0.20)',
    mid: 'rgba(40,45,50,0.38)',
    near: 'rgba(22,24,27,0.86)',
    water: 'rgba(70,78,86,0.16)',
    fg: '#191b1e',
    text: '#1a1c1f',
    accent: '#a8362a',
    glow: 'rgba(200,190,170,0.5)',
    dark: false,
  },
  // High country. Thin cold light, blue-grey rock, everything receding into
  // haze. Qishan is a campaign fought at altitude and the palette has to carry
  // distance, because distance is what defeats Zhuge Liang.
  alpine: {
    bg: ['#b9c4cc', '#98a4ae', '#6e7a86'],
    far: 'rgba(150,168,184,0.42)',
    mid: 'rgba(74,86,98,0.62)',
    near: 'rgba(28,32,38,0.94)',
    water: 'rgba(108,116,124,0.95)',
    fg: '#1b1f24',
    text: '#1a1e23',
    accent: '#8a4426',
    glow: 'rgba(238,244,250,0.55)',
    dark: false,
  },
  // Late autumn at Wuzhang. The campaign's last colour.
  autumn: {
    bg: ['#4a4038', '#7d6248', '#a8794c'],
    far: 'rgba(214,176,132,0.34)',
    mid: 'rgba(72,58,46,0.66)',
    near: 'rgba(24,20,17,0.95)',
    water: 'rgba(104,84,62,0.95)',
    fg: '#1c1815',
    text: '#f0e2d0',
    accent: '#c8763c',
    glow: 'rgba(255,214,160,0.5)',
    dark: false,
  },
  // The long night on the river.
  night: {
    bg: ['#0a1018', '#111c28', '#1b2a38'],
    far: 'rgba(120,150,180,0.16)',
    mid: 'rgba(30,45,62,0.85)',
    near: 'rgba(5,8,12,0.96)',
    water: 'rgba(12,22,34,0.9)',
    fg: '#050809',
    text: '#dfe6ec',
    accent: '#e8622a',
    glow: 'rgba(150,190,225,0.5)',
    dark: true,
  },
  // Once the fleet is alight, the fire is the only light source. The base has
  // to stay dark: brightness is painted in deliberately where the fire is, so
  // the ships still read as black silhouettes against it. A bright base makes
  // the whole frame an orange wash with no contrast anywhere.
  fire: {
    bg: ['#070403', '#130806', '#220d07'],
    far: 'rgba(255,170,90,0.22)',
    mid: 'rgba(60,20,10,0.8)',
    near: 'rgba(10,5,3,0.95)',
    water: 'rgba(70,22,8,0.85)',
    fg: '#0a0503',
    text: '#ffe4c4',
    accent: '#ffb347',
    glow: 'rgba(255,150,60,0.75)',
    dark: true,
  },
  // Morning after. Deliberately kept dark at the top and bottom with the light
  // confined to the horizon — an evenly lit dawn goes flat and beige, which is
  // the opposite of what this beat needs.
  dawn: {
    bg: ['#171520', '#3c2f36', '#8a6a58'],
    far: 'rgba(255,215,180,0.3)',
    mid: 'rgba(48,38,42,0.85)',
    near: 'rgba(14,11,14,0.95)',
    water: 'rgba(58,46,46,0.82)',
    fg: '#171418',
    text: '#f2e2d2',
    accent: '#d8763c',
    glow: 'rgba(255,205,150,0.5)',
    dark: true,
  },
};

/* --------------------------------- paper ---------------------------------- */

let grainTile = null;

/** Pre-rendered noise, drawn once and reused — real paper is never flat. */
function getGrain() {
  if (grainTile) return grainTile;
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  const img = g.createImageData(160, 160);
  const r = rng(9137);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 90;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  grainTile = c;
  return c;
}

export function paper(ctx, w, h, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  const stops = pal.bg;
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function grain(ctx, w, h, alpha = 0.05) {
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = alpha;
  const t = getGrain();
  const p = ctx.createPattern(t, 'repeat');
  ctx.fillStyle = p;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Vignette — keeps the eye centred and hides the canvas edges. */
export function vignette(ctx, w, h, strength = 0.5) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.85);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/* ------------------------------- brushwork -------------------------------- */

/** A tapered brush stroke through points — thick in the belly, thin at the ends. */
export function brush(ctx, pts, width, color, alpha = 1) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const n = pts.length;
  const w = (i) => width * Math.sin((i / (n - 1)) * Math.PI) ** 0.6;
  // Up one side...
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const ang = Math.atan2(next[1] - prev[1], next[0] - prev[0]) + Math.PI / 2;
    const o = w(i) / 2;
    const x = p[0] + Math.cos(ang) * o;
    const y = p[1] + Math.sin(ang) * o;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  // ...and back down the other.
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const ang = Math.atan2(next[1] - prev[1], next[0] - prev[0]) - Math.PI / 2;
    const o = w(i) / 2;
    ctx.lineTo(p[0] + Math.cos(ang) * o, p[1] + Math.sin(ang) * o);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * A soft blot, the way wet ink spreads into paper.
 *
 * `soft` removes the solid core: with it, overlapping blots merge into one
 * mass instead of reading as a row of discs, which is what smoke needs.
 */
export function bleed(ctx, x, y, r, color, alpha = 0.5, soft = false) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  if (!soft) g.addColorStop(0.45, color);
  else g.addColorStop(0.5, color.replace(/[\d.]+\)$/, '0.45)'));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* -------------------------------- landscape ------------------------------- */

/**
 * A ridgeline. Depth comes from value, not detail: distant ranges are pale and
 * low-contrast, near ones nearly black. Layer three and you have a river gorge.
 */
export function ridge(ctx, { w, h, baseY, amp, seed, color, alpha = 1, jag = 3, roll = 0 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, h + 10);
  const peaks = [];
  const n = 7 + Math.floor(r() * 4);
  for (let i = 0; i <= n; i++) {
    const x = -w * 0.2 + (w * 1.4 * i) / n;
    const bias = Math.sin((i / n) * Math.PI * (1 + r() * 0.6)) ** jag;
    peaks.push([x + roll, baseY - amp * bias * (0.55 + r() * 0.65)]);
  }
  ctx.lineTo(peaks[0][0], peaks[0][1]);
  for (let i = 0; i < peaks.length - 1; i++) {
    const [x0, y0] = peaks[i];
    const [x1, y1] = peaks[i + 1];
    const mx = (x0 + x1) / 2;
    ctx.quadraticCurveTo(x0 + (mx - x0) * 0.6, y0 + (y1 - y0) * 0.15, mx, (y0 + y1) / 2);
    ctx.quadraticCurveTo(x1 - (x1 - mx) * 0.6, y1 - (y1 - y0) * 0.15, x1, y1);
  }
  ctx.lineTo(w * 1.2, h + 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The cliffs themselves — near-vertical, blunt, oppressive. */
export function cliffWall(ctx, { w, h, side = 'left', width, color, alpha = 1, seed = 5 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const sgn = side === 'left' ? 1 : -1;
  const x0 = side === 'left' ? 0 : w;
  ctx.moveTo(x0, -20);
  const steps = 9;
  for (let i = 0; i <= steps; i++) {
    const y = (-20 + (h + 40) * i) / steps;
    const bulge = width * (0.55 + r() * 0.6) * (0.5 + 0.5 * Math.sin(i * 1.7));
    ctx.lineTo(x0 + sgn * bulge, y);
  }
  ctx.lineTo(x0, h + 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Horizontal river band with drifting ripple strokes. */
export function water(ctx, { w, h, y, color, t, seed = 3, ripples = 26, alpha = 1, glowColor, glowX, glowSpread }) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(-w * 0.2, y, w * 1.4, h - y + 20);

  if (glowColor) {
    // A light source on the water. This has to be a soft pool with broken
    // highlights riding on it — drawn as a hard-edged wedge it reads as a
    // spotlight cone, which is the one thing water never looks like.
    const spreadX = w * (glowSpread || 0.22);
    const spreadY = (h - y) * 1.15;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w * 0.2, y, w * 1.4, h - y + 20);
    ctx.clip();
    ctx.globalAlpha = alpha * 0.9;
    ctx.translate(glowX, y);
    ctx.scale(spreadX / spreadY, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, spreadY);
    g.addColorStop(0, glowColor);
    g.addColorStop(0.45, glowColor.replace(/[\d.]+\)$/, '0.35)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-spreadY * 2, 0, spreadY * 4, spreadY);
    ctx.restore();

    // Broken glints scattered down the reflection path — this is what actually
    // sells it as a reflection rather than a glow.
    const gr = rng(seed * 13 + 5);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w * 0.2, y, w * 1.4, h - y + 20);
    ctx.clip();
    ctx.strokeStyle = glowColor;
    ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const d = gr();
      const ry = y + (h - y) * d ** 1.25 + 3;
      const jitter = (gr() - 0.5) * spreadX * (0.35 + d * 1.5);
      const len = spreadX * (0.06 + gr() * 0.3) * (0.4 + d);
      const drift = Math.sin(t * (0.6 + d) + i) * 6 * (0.3 + d);
      ctx.globalAlpha = alpha * (0.5 - d * 0.35) * (0.4 + gr() * 0.6);
      ctx.lineWidth = 1 + d * 2.6;
      ctx.beginPath();
      ctx.moveTo(glowX + jitter + drift - len / 2, ry);
      ctx.lineTo(glowX + jitter + drift + len / 2, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  const r = rng(seed);
  for (let i = 0; i < ripples; i++) {
    const ry = y + (h - y) * (i / ripples) ** 1.5 + 4;
    const speed = 6 + (i / ripples) * 26;
    const off = (t * speed + r() * w) % (w * 1.4) - w * 0.2;
    const len = w * (0.04 + r() * 0.16) * (0.4 + (i / ripples));
    const a = alpha * (0.05 + (i / ripples) * 0.22);
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 0.6 + (i / ripples) * 1.6;
    ctx.beginPath();
    ctx.moveTo(off, ry);
    ctx.quadraticCurveTo(off + len / 2, ry - 1.5, off + len, ry);
    ctx.stroke();
  }
  ctx.restore();
}

/* --------------------------------- mist ----------------------------------- */

/**
 * River mist. Many thin, wide, near-transparent streaks rather than a few fat
 * ellipses — stacked blobs read as a smear across the middle of the frame,
 * which is what this looked like on the first pass.
 */
export function mist(ctx, { w, h, y, band, t, alpha = 0.25, color = 'rgba(210,225,240,1)', seed = 11, speed = 8 }) {
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < 11; i++) {
    const yy = y + (r() - 0.5) * band * 1.4;
    const hh = band * (0.06 + r() * 0.22);
    const off = ((t * speed * (0.3 + r() * 1.2)) % (w * 2.2)) - w * 0.6;
    const g = ctx.createLinearGradient(0, yy - hh, 0, yy + hh);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * (0.10 + r() * 0.3);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(off + w * 0.4, yy, w * (0.28 + r() * 0.45), hh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* --------------------------------- ships ---------------------------------- */


/* ---------------------------------- fire ---------------------------------- */

/**
 * Fire, as a cluster of leaning tongues rather than one shape.
 *
 * A single symmetric triangle reads as a traffic cone the moment you scale it
 * up, which is exactly what the first pass looked like. Several narrow,
 * asymmetric, independently-leaning tongues at different heights read as
 * flame at any size.
 */
export function flame(ctx, x, y, s, t, { alpha = 1, seed = 7, tongues = 4, height = 1 } = {}) {
  const r = rng(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'screen';

  const layers = [
    ['rgba(190,55,12,0.40)', 1.0],
    ['rgba(255,125,35,0.46)', 0.66],
    ['rgba(255,230,165,0.55)', 0.33],
  ];

  for (let i = 0; i < tongues; i++) {
    const base = r();
    const ox = (base - 0.5) * 16 * s;
    const hgt = (20 + r() * 30) * s * height;
    const wid = (5.5 + r() * 5) * s;
    // Each tongue leans and flickers on its own clock.
    const lean = Math.sin(t * 3.1 + i * 2.3 + base * 6) * 0.38;
    const flick = 0.82 + Math.sin(t * (8 + i * 1.7) + i * 3) * 0.18;

    for (const [col, k] of layers) {
      const w2 = wid * k;
      const h2 = hgt * k * flick;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(ox - w2, 0);
      ctx.bezierCurveTo(
        ox - w2 * 0.95, -h2 * 0.38,
        ox - w2 * 0.45 + lean * h2 * 0.45, -h2 * 0.72,
        ox + lean * h2, -h2,
      );
      ctx.bezierCurveTo(
        ox + w2 * 0.45 + lean * h2 * 0.45, -h2 * 0.72,
        ox + w2 * 0.95, -h2 * 0.38,
        ox + w2, 0,
      );
      ctx.quadraticCurveTo(ox, h2 * 0.05, ox - w2, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  // Embers
  ctx.save();
  ctx.globalAlpha = alpha * 0.8;
  ctx.fillStyle = 'rgba(255,200,120,0.9)';
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.6 + r()) % 1;
    ctx.globalAlpha = alpha * (1 - p) * 0.7;
    ctx.beginPath();
    ctx.arc(x + (r() - 0.5) * 30 * s, y - p * 90 * s, 1.4 * s * (1 - p * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * A smoke column. Puffs are kept narrow and released in a tight vertical
 * stack, drifting only slightly as they rise — wide random scatter reads as
 * fog, not as a plume standing off a burning ship.
 */
export function smoke(ctx, x, y, s, t, { alpha = 0.4, seed = 13, color = 'rgba(40,40,45,1)', rise = 120, spread = 0.35, puffs = 11 } = {}) {
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < puffs; i++) {
    const ph = (t * 0.16 + i / puffs + r() * 0.06) % 1;
    const yy = y - ph * rise * s;
    // Narrow at the base, opening out as it climbs.
    const rr = s * (10 + ph * 46) * (0.7 + r() * 0.5);
    const a = alpha * (1 - ph) ** 1.3 * (0.5 + r() * 0.5);
    const lean = Math.sin(t * 0.35 + i * 0.7) * 18 * s * ph * spread;
    const wobble = (r() - 0.5) * 26 * s * spread;
    bleed(ctx, x + lean + wobble, yy, rr, color, a, true);
  }
  ctx.restore();
}

/* -------------------------------- figures --------------------------------- */

/** A robed figure. Stance carries the character; there is no room for a face. */
export function figure(ctx, x, y, s, { color = '#000', alpha = 1, pose = 'stand', flip = false, t = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  const sway = Math.sin(t * 1.1) * 0.8;

  // Robe
  ctx.beginPath();
  ctx.moveTo(-6, -46);
  ctx.lineTo(6, -46);
  if (pose === 'arms-raised') {
    ctx.lineTo(15, -34);
    ctx.lineTo(26, -62);
    ctx.lineTo(31, -60);
    ctx.lineTo(22, -28);
  } else {
    ctx.lineTo(13, -30);
  }
  ctx.quadraticCurveTo(17 + sway, -6, 15 + sway, 0);
  ctx.lineTo(-15 + sway, 0);
  ctx.quadraticCurveTo(-17 + sway, -6, -13, -30);
  if (pose === 'arms-raised') {
    ctx.lineTo(-22, -28);
    ctx.lineTo(-31, -60);
    ctx.lineTo(-26, -62);
    ctx.lineTo(-15, -34);
  }
  ctx.closePath();
  ctx.fill();

  // Head + headdress
  ctx.beginPath();
  ctx.arc(0, -53, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-7.5, -62, 15, 5);
  ctx.restore();
}

/** Banners — the whole plot turns on which way these point. */
export function banner(ctx, x, y, s, t, { color = '#000', alpha = 1, wind = 1, glyph = null, glyphColor = '#efe9db' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(-1.6, -84, 3.2, 84);

  const dir = Math.sign(wind) || 1;
  const strength = Math.abs(wind);
  ctx.beginPath();
  ctx.moveTo(0, -82);
  const segs = 7;
  for (let i = 0; i <= segs; i++) {
    const p = i / segs;
    const flap = Math.sin(t * 5 - p * 4) * 5 * strength * p;
    ctx.lineTo(dir * p * 46 * strength, -82 + p * 6 + flap);
  }
  for (let i = segs; i >= 0; i--) {
    const p = i / segs;
    const flap = Math.sin(t * 5 - p * 4) * 5 * strength * p;
    ctx.lineTo(dir * p * 46 * strength, -50 + p * 10 + flap);
  }
  ctx.closePath();
  ctx.fill();

  if (glyph) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = glyphColor;
    ctx.font = '22px "Songti SC", "STSong", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, dir * 20 * strength, -66);
    ctx.restore();
  }
  ctx.restore();
}

/* --------------------------------- sky ------------------------------------ */

export function moon(ctx, x, y, r, { alpha = 1, color = 'rgba(230,240,255,1)' } = {}) {
  bleed(ctx, x, y, r * 4.5, color, alpha * 0.16);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function stars(ctx, w, h, { count = 90, seed = 21, alpha = 0.7, t = 0 } = {}) {
  const r = rng(seed);
  ctx.save();
  ctx.fillStyle = '#dfeaf5';
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const y = r() * h * 0.55;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.globalAlpha = alpha * (0.25 + r() * 0.75) * tw;
    ctx.beginPath();
    ctx.arc(x, y, r() * 1.3 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Arrow volley — arcing, not straight; they read as a flock. */
export function arrows(ctx, w, h, t, { count = 40, seed = 31, color = '#0a0a0a', alpha = 0.8, dir = 1 } = {}) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i++) {
    const p = (t * 0.5 + r()) % 1;
    const x0 = dir > 0 ? -w * 0.1 : w * 1.1;
    const x = lerp(x0, dir > 0 ? w * 1.1 : -w * 0.1, p);
    const y = lerp(h * (0.3 + r() * 0.2), h * (0.55 + r() * 0.2), p) - Math.sin(p * Math.PI) * h * 0.22;
    const ang = Math.atan2(
      (h * 0.7 - h * 0.35) / 1 - Math.cos(p * Math.PI) * h * 0.7,
      dir * w,
    );
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/* ------------------------------- typography -------------------------------- */

export function seal(ctx, x, y, s, text, { color = '#a8362a', alpha = 0.9 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const r = 3 * s;
  ctx.roundRect ? ctx.roundRect(x, y, 34 * s, 34 * s, r) : ctx.rect(x, y, 34 * s, 34 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `${15 * s}px "Songti SC", "STSong", "Noto Serif SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = text.split('');
  if (chars.length === 1) {
    ctx.fillText(chars[0], x + 17 * s, y + 17 * s);
  } else {
    ctx.fillText(chars[0], x + 17 * s, y + 11 * s);
    ctx.fillText(chars[1] || '', x + 17 * s, y + 25 * s);
  }
  ctx.restore();
}

/* ==========================================================================
   Mountain war. The Northern Expeditions are fought at altitude against
   terrain and distance rather than against an army willing to give battle,
   so the vocabulary is peaks, gorges, plank roads cut into cliffs, supply
   carts, and a walled town with its gates standing open.
   ========================================================================== */

/**
 * A steep range. Unlike the low ridges used for a river valley, these need
 * hard angular faces and real height — Qishan is the antagonist of this film,
 * so the mountains have to look like something an army loses to.
 */
export function peaks(ctx, { w, h, baseY, amp, seed, color, alpha = 1, count = 6, jag = 0.55 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.25, h + 20);
  ctx.lineTo(-w * 0.25, baseY);
  let x = -w * 0.25;
  const step = (w * 1.5) / count;
  for (let i = 0; i < count; i++) {
    const px = x + step * (0.35 + r() * 0.4);
    const py = baseY - amp * (0.45 + r() * 0.85);
    // A shoulder before the summit keeps the profile from being a plain triangle.
    ctx.lineTo(px - step * jag * 0.35, py + amp * 0.28 * r());
    ctx.lineTo(px, py);
    ctx.lineTo(px + step * jag * (0.3 + r() * 0.3), py + amp * (0.2 + r() * 0.3));
    x += step;
    ctx.lineTo(x, baseY - amp * 0.1 * r());
  }
  ctx.lineTo(w * 1.25, baseY);
  ctx.lineTo(w * 1.25, h + 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Snow or bare rock catching light on the upper faces. */
export function peakLight(ctx, { w, baseY, amp, seed, color = 'rgba(255,255,255,0.5)', alpha = 0.4, count = 6 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const step = (w * 1.5) / count;
  let x = -w * 0.25;
  for (let i = 0; i < count; i++) {
    const px = x + step * (0.35 + r() * 0.4);
    const py = baseY - amp * (0.45 + r() * 0.85);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + step * 0.16, py + amp * 0.24);
    ctx.lineTo(px - step * 0.05, py + amp * 0.2);
    ctx.closePath();
    ctx.fill();
    x += step;
  }
  ctx.restore();
}

/**
 * 棧道 — a plank road pinned to a cliff face. The single most characteristic
 * image of these campaigns: the whole war depends on a walkway of boards
 * bracketed into a rock wall, and it is where the grain has to come along.
 */
export function plankRoad(ctx, { x0, y0, x1, y1, color = '#000', alpha = 1, seed = 4, deck = 9 }) {
  const r = rng(seed);
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(x0, y0);
  ctx.rotate(ang);

  ctx.fillRect(0, -deck * 0.5, len, deck * 0.42);      // decking
  const n = Math.round(len / 26);
  for (let i = 0; i <= n; i++) {                        // brackets into the rock
    const px = (len * i) / n;
    const drop = deck * (2.4 + r() * 1.8);
    ctx.save();
    ctx.translate(px, 0);
    ctx.rotate(0.5 + r() * 0.2);
    ctx.fillRect(-deck * 0.16, 0, deck * 0.3, drop);
    ctx.restore();
  }
  ctx.globalAlpha = alpha * 0.8;                        // handrail
  for (let i = 0; i <= n; i++) {
    const px = (len * i) / n;
    ctx.fillRect(px, -deck * 2.1, deck * 0.16, deck * 1.6);
  }
  ctx.fillRect(0, -deck * 2.2, len, deck * 0.2);
  ctx.restore();
}

/** A gorge wall — near-vertical, banded, and much larger than anything on it. */
export function gorgeWall(ctx, { w, h, side = 'left', width, color, alpha = 1, seed = 5 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const sgn = side === 'left' ? 1 : -1;
  const x0 = side === 'left' ? 0 : w;
  ctx.beginPath();
  ctx.moveTo(x0 - sgn * 40, -30);
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const y = (-30 + (h + 60) * i) / steps;
    // Ledges and overhangs rather than a smooth taper.
    const bulge = width * (0.5 + r() * 0.75) * (0.55 + 0.45 * Math.sin(i * 1.9 + r()));
    ctx.lineTo(x0 + sgn * bulge, y);
    if (i % 3 === 0) ctx.lineTo(x0 + sgn * bulge * 0.72, y + (h / steps) * 0.4);
  }
  ctx.lineTo(x0 - sgn * 40, h + 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 木牛流馬 — the wooden transport carts, in profile. */
export function supplyCart(ctx, x, y, s, t, { color = '#000', alpha = 1, flip = false, seed = 3 } = {}) {
  const r = rng(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  ctx.beginPath();                       // body, animal-ish as the name implies
  ctx.moveTo(-24, -20);
  ctx.quadraticCurveTo(-4, -28, 20, -22);
  ctx.lineTo(24, -12);
  ctx.quadraticCurveTo(0, -6, -24, -10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();                       // head and neck
  ctx.moveTo(20, -22);
  ctx.lineTo(32, -32);
  ctx.lineTo(38, -28);
  ctx.lineTo(26, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-20, -34, 34, 12);        // the load
  const roll = Math.sin(t * 5 + r() * 5) * 0.6;
  [[-16, 0], [12, 0]].forEach(([wx]) => {
    ctx.save();
    ctx.translate(wx, -2);
    ctx.rotate(roll);
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  });
  ctx.restore();
}

/** Town wall with a gate. Built for the Empty Fort, so the gate can stand open. */
export function cityWall(ctx, { w, h, y, height, color = '#000', alpha = 1, seed = 7, gateOpen = true, gateX = 0.5 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(-w * 0.2, y - height, w * 1.4, height + 40);

  ctx.save();                             // crenellations along the parapet
  ctx.globalCompositeOperation = 'destination-out';
  const n = Math.round(w / 34);
  for (let i = 0; i < n; i++) {
    ctx.fillRect(-w * 0.2 + i * 34 + 12, y - height - 2, 15, height * 0.13);
  }
  ctx.restore();
  ctx.fillStyle = color;

  const gx = w * gateX;
  const gw = w * 0.10, gh = height * 0.62;
  if (gateOpen) {
    ctx.save();                           // the opening itself
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(gx - gw / 2, y);
    ctx.lineTo(gx - gw / 2, y - gh * 0.62);
    ctx.quadraticCurveTo(gx, y - gh * 1.12, gx + gw / 2, y - gh * 0.62);
    ctx.lineTo(gx + gw / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = color;
    // Leaves swung back flat against the wall.
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillRect(gx - gw * 0.62, y - gh * 0.6, gw * 0.1, gh * 0.6);
    ctx.fillRect(gx + gw * 0.52, y - gh * 0.6, gw * 0.1, gh * 0.6);
  }
  ctx.restore();
}

/** A mountain stockade — timber, not earth, because there is no soil up here. */
export function stockade(ctx, { x0, x1, y, h, color = '#000', alpha = 1, seed = 11 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const n = Math.max(5, Math.round(Math.abs(x1 - x0) / 15));
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, i / (n - 1));
    const hh = h * (0.85 + r() * 0.3);
    ctx.fillRect(x - 4, y - hh, 8, hh);
    ctx.beginPath();                      // pointed tops
    ctx.moveTo(x - 4, y - hh);
    ctx.lineTo(x, y - hh - 8);
    ctx.lineTo(x + 4, y - hh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = alpha * 0.9;
  ctx.fillRect(Math.min(x0, x1), y - h * 0.62, Math.abs(x1 - x0), 4);
  ctx.restore();
}

/**
 * A star falling. The novel marks Zhuge Liang's death with one — it is the
 * single supernatural image in the whole campaign and it has to land clean.
 */
export function fallingStar(ctx, { w, h, p, seed = 9, color = 'rgba(255,240,210,1)' }) {
  if (p <= 0 || p >= 1) return;
  const r = rng(seed);
  const x0 = w * 0.62, y0 = h * 0.16;
  const x1 = w * 0.34, y1 = h * 0.72;
  const k = easeIn(p);
  const x = lerp(x0, x1, k), y = lerp(y0, y1, k);
  const fade = Math.sin(p * Math.PI) ** 0.6;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = fade;
  const g = ctx.createLinearGradient(x, y, lerp(x0, x1, Math.max(0, k - 0.22)), lerp(y0, y1, Math.max(0, k - 0.22)));
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(lerp(x0, x1, Math.max(0, k - 0.22)), lerp(y0, y1, Math.max(0, k - 0.22)));
  ctx.stroke();
  ctx.restore();

  bleed(ctx, x, y, 46, color, fade * 0.55);
  bleed(ctx, x, y, 13, 'rgba(255,255,255,1)', fade * 0.9);
}

/** Driving rain, for Shangfang Valley — where the fire trap is put out. */
export function rain(ctx, { w, h, t, alpha = 0.3, seed = 5, density = 260, slant = -0.28 }) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(210,225,240,0.85)';
  ctx.lineWidth = 1.15;
  for (let i = 0; i < density; i++) {
    const x = ((r() * w) + t * 140) % w;
    const y = ((r() * h) + t * 1100) % h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + slant * 26, y + 26);
    ctx.stroke();
  }
  ctx.restore();
}
