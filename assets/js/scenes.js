import * as I from './ink.js';
import * as P from './portraits.js';

/**
 * scenes.js — one composition function per scene type.
 *
 * Signature: (ctx, W, H, pal, t, p, shot) where `t` is seconds elapsed within
 * the shot and `p` is 0→1 progress through it. The camera transform is already
 * applied by the engine, so these draw in plain frame coordinates.
 *
 * The campaigns are fought against terrain rather than against an enemy who
 * will stand and fight, so the mountains are the antagonist and have to be
 * composed as one: bigger than everything, repeated, and unchanged while the
 * army in front of them wears down.
 */

const CJK = '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", serif';
const LATIN = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';

/* ------------------------------ title cards ------------------------------- */

function inkTitle(ctx, W, H, pal, t, p, shot, { big = true } = {}) {
  I.paper(ctx, W, H, pal);
  const settle = I.easeOut(Math.min(1, t / 1.6));
  const card = shot.card || {};

  if (shot.plate && P.has(shot.plate)) {
    const k = I.easeInOut(Math.min(1, t / 2.2));
    const zoom = 1 + p * 0.05;
    const bw = W * 1.02 * zoom;
    const bh = H * 1.02 * zoom;
    P.drawPortrait(ctx, shot.plate, [(W - bw) / 2, (H - bh) / 2 - p * 8, bw, bh], {
      inkColor: '#2b2c30', paperColor: pal.bg[0], alpha: 0.30 * k, feathered: true,
    });
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = pal.bg[0];
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cy = big ? H * 0.44 : H * 0.5;

  I.bleed(ctx, W / 2, cy, (big ? 210 : 150) * settle, 'rgba(30,32,36,0.10)', 0.9);

  ctx.globalAlpha = settle;
  ctx.fillStyle = pal.text;
  ctx.font = `${big ? 168 : 104}px ${CJK}`;
  ctx.fillText(card.zh || '', W / 2, cy);

  ctx.globalAlpha = settle * 0.85;
  ctx.font = `${big ? 34 : 22}px ${LATIN}`;
  ctx.letterSpacing = big ? '18px' : '10px';
  ctx.fillText(card.en || '', W / 2, cy + (big ? 132 : 84));
  ctx.letterSpacing = '0px';

  if (shot.footer) {
    ctx.globalAlpha = settle * 0.55 * Math.min(1, Math.max(0, (t - 1.2) / 1.2));
    ctx.font = `17px ${LATIN}`;
    ctx.fillText(shot.footer, W / 2, H * 0.78);
  }
  ctx.restore();

  if (big) I.seal(ctx, W * 0.5 + 150, cy - 96, 1.25, '祁山', { alpha: settle * 0.9 });
  I.grain(ctx, W, H, 0.07);
}

export function titleCard(ctx, W, H, pal, t, p, shot) { inkTitle(ctx, W, H, pal, t, p, shot, { big: true }); }
export function chapterCard(ctx, W, H, pal, t, p, shot) { inkTitle(ctx, W, H, pal, t, p, shot, { big: false }); }
export function endCard(ctx, W, H, pal, t, p, shot) { inkTitle(ctx, W, H, pal, t, p, shot, { big: true }); }

/* ---------------------------- character plate ----------------------------- */

export function characterPlate(ctx, W, H, pal, t, p, shot) {
  const key = shot.portrait;
  const entry = P.CAST[key] || {};
  I.paper(ctx, W, H, pal);

  const inA = I.easeOut(I.clamp01(t / 0.9));
  const outA = I.clamp01((shot.dur - t) / 0.5);
  const a = inA * outA;

  I.bleed(ctx, W * 0.30, H * 0.53, H * 0.42, 'rgba(40,42,48,0.10)', a);

  const boxW = W * 0.30;
  const boxH = H * 0.66;
  const bx = W * 0.13;
  const by = H * 0.19;
  const drift = (1 - inA) * 14;
  const drawn = P.drawPortrait(ctx, key, [bx, by + drift, boxW, boxH], {
    inkColor: '#191b1f', paperColor: pal.bg[0], alpha: a,
  });

  const tx = W * 0.50;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.globalAlpha = a;
  ctx.fillStyle = pal.text;
  ctx.font = `76px ${CJK}`;
  ctx.fillText(entry.zh || '', tx, H * 0.46);

  ctx.globalAlpha = a * 0.9;
  ctx.font = `24px ${LATIN}`;
  ctx.letterSpacing = '10px';
  ctx.fillText(entry.en || '', tx + 2, H * 0.545);
  ctx.letterSpacing = '0px';

  ctx.globalAlpha = a * 0.35;
  ctx.fillRect(tx + 2, H * 0.585, W * 0.20, 1);

  ctx.globalAlpha = a * 0.78;
  ctx.font = `26px ${CJK}`;
  ctx.fillText(entry.roleZh || '', tx + 2, H * 0.645);
  ctx.globalAlpha = a * 0.55;
  ctx.font = `15px ${LATIN}`;
  ctx.fillText(entry.roleEn || '', tx + 2, H * 0.685);

  const src = P.has(key) ? P.info(key).source : entry.source;
  ctx.globalAlpha = a * 0.45 * I.clamp01((t - 1.1) / 0.8);
  ctx.font = `13px ${CJK}`;
  ctx.fillText(src || '', tx + 2, H * 0.76);

  if (!drawn) {
    ctx.globalAlpha = a * 0.4;
    ctx.font = `13px ${LATIN}`;
    ctx.fillText('[ portrait loading ]', bx, by + boxH / 2);
  }
  ctx.restore();
  I.grain(ctx, W, H, 0.07);
}


/* ------------------------------ the mountains ----------------------------- */

const SEASON = {
  spring: { snow: 0.15, haze: 0.55, tint: null },
  winter: { snow: 0.85, haze: 0.7, tint: 'rgba(225,235,245,0.16)' },
  rain:   { snow: 0.1, haze: 0.9, tint: 'rgba(120,135,150,0.22)' },
  autumn: { snow: 0.2, haze: 0.5, tint: 'rgba(210,150,80,0.13)' },
};

const NUMERAL = ['', '一', '二', '三', '四', '五', '六'];

/**
 * The returning shot. Same mountains, same road, six times — the numeral and
 * the season change, the army thins, and the terrain does not move at all.
 * That contrast is the whole film in one setup.
 */
export function qishanWide(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const season = SEASON[fx.season] || SEASON.spring;
  const horizon = H * 0.72;
  I.paper(ctx, W, H, pal);

  // Four ranges. The far ones are almost sky; the near one is nearly black.
  I.peaks(ctx, { w: W, h: H, baseY: horizon - H * 0.02, amp: H * 0.46, seed: 12, color: pal.far, alpha: 0.75, count: 5 });
  I.peakLight(ctx, { w: W, baseY: horizon - H * 0.02, amp: H * 0.46, seed: 12, alpha: 0.28 * season.snow, count: 5 });

  I.peaks(ctx, { w: W, h: H, baseY: horizon + H * 0.02, amp: H * 0.36, seed: 41, color: pal.mid, alpha: 0.85, count: 7 });
  I.peakLight(ctx, { w: W, baseY: horizon + H * 0.02, amp: H * 0.36, seed: 41, alpha: 0.35 * season.snow, count: 7 });

  I.mist(ctx, { w: W, h: H, y: horizon - H * 0.06, band: H * 0.09, t, alpha: season.haze * 0.55, seed: 23, speed: 2.5, color: 'rgba(232,238,244,1)' });

  I.peaks(ctx, { w: W, h: H, baseY: horizon + H * 0.08, amp: H * 0.2, seed: 77, color: pal.near, alpha: 0.95, count: 9, jag: 0.7 });

  // The road, and whatever is left of the army on it.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = 'rgba(30,26,22,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-W * 0.1, H * 0.845);
  ctx.quadraticCurveTo(W * 0.45, H * 0.79, W * 1.1, H * 0.825);
  ctx.stroke();
  ctx.restore();

  const dir = fx.column || 0;
  if (dir !== 0) {
    const strength = fx.strength ?? 1;
    const n = Math.max(3, Math.round(16 * strength));
    for (let i = 0; i < n; i++) {
      const q = (i / n + (t * 0.012 * dir)) % 1;
      const x = W * (-0.06 + q * 1.12);
      const y = H * (0.845 - Math.sin(q * Math.PI) * 0.05);
      const s = 0.35 + Math.sin(q * Math.PI) * 0.12;
      if (i % 5 === 0) I.banner(ctx, x, y, s * 0.7, t + i, { color: pal.near, wind: dir * 0.7, alpha: 0.85 });
      I.figure(ctx, x, y, s, { color: pal.near, alpha: 0.92, flip: dir < 0, t: t + i * 0.5 });
    }
  }

  if (season.tint) {
    ctx.save();
    ctx.fillStyle = season.tint;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  if (fx.season === 'rain') I.rain(ctx, { w: W, h: H, t, alpha: 0.22, seed: 8, density: 200 });

  // The campaign count, set like a seal in the corner.
  if (fx.campaign) {
    const a = I.clamp01((t - 0.7) / 1.1) * I.clamp01((shot.dur - t) / 0.6);
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = pal.text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `40px ${CJK}`;
    ctx.fillText(`${NUMERAL[fx.campaign] || ''}出祁山`, W * 0.93, H * 0.30);
    ctx.globalAlpha = a * 0.5;
    ctx.font = `14px ${LATIN}`;
    ctx.letterSpacing = '3px';
    ctx.fillText(`EXPEDITION ${fx.campaign}`, W * 0.93, H * 0.345);
    ctx.letterSpacing = '0px';
    ctx.restore();
  }

  I.vignette(ctx, W, H, 0.4);
  I.grain(ctx, W, H, 0.05);
}

/* -------------------------------- memorial -------------------------------- */

export function memorial(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  ctx.fillStyle = '#07090c';
  ctx.fillRect(0, 0, W, H);

  const flick = 0.9 + Math.sin(t * 11) * 0.05 + Math.sin(t * 4.3) * 0.05;
  I.bleed(ctx, W * 0.62, H * 0.44, H * 0.7, 'rgba(255,182,92,0.5)', 0.5 * flick);
  I.bleed(ctx, W * 0.62, H * 0.44, H * 0.24, 'rgba(255,220,160,0.8)', 0.5 * flick);

  // The desk, and the memorial on it.
  ctx.save();
  ctx.fillStyle = 'rgba(24,18,12,0.95)';
  ctx.fillRect(W * 0.16, H * 0.72, W * 0.68, H * 0.1);
  ctx.restore();

  ctx.save();
  ctx.translate(W * 0.44, H * 0.66);
  ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(238,228,204,0.94)';
  ctx.fillRect(-150, -84, 300, 96);
  // Columns of writing, filling in as he writes.
  const written = fx.done ? 1 : I.clamp01(t / 4);
  ctx.fillStyle = 'rgba(34,28,22,0.85)';
  const cols = 13;
  for (let c = 0; c < cols; c++) {
    const q = c / cols;
    if (q > written) break;
    const partial = Math.min(1, (written - q) * cols * 0.9);
    ctx.fillRect(132 - c * 21, -74, 2.6, 76 * partial);
  }
  ctx.restore();

  I.figure(ctx, W * 0.30, H * 0.80, 1.7, { color: '#04060a', alpha: 1, t });

  // The brush hand, and then the pause after it stops.
  if (fx.done) {
    const a = I.clamp01((t - 3.2) / 1.4);
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    I.bleed(ctx, W * 0.44, H * 0.62, 120, 'rgba(255,210,150,0.6)', 0.5);
    ctx.restore();
  }

  I.vignette(ctx, W, H, 0.7);
  I.grain(ctx, W, H, 0.06);
}

/* --------------------------------- Jieting -------------------------------- */

export function jieting(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const horizon = H * 0.58;
  I.paper(ctx, W, H, pal);

  I.peaks(ctx, { w: W, h: H, baseY: horizon, amp: H * 0.3, seed: 31, color: pal.far, alpha: 0.7, count: 5 });
  I.mist(ctx, { w: W, h: H, y: horizon - 10, band: H * 0.07, t, alpha: 0.35, seed: 9, speed: 2, color: 'rgba(230,238,246,1)' });

  // The hill: isolated, rounded, and obviously waterless.
  ctx.save();
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.moveTo(W * 0.46, horizon + H * 0.20);
  ctx.quadraticCurveTo(W * 0.60, horizon - H * 0.16, W * 0.78, horizon + H * 0.20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // The road and the spring at its foot — the thing that actually mattered.
  ctx.save();
  ctx.strokeStyle = 'rgba(40,34,28,0.5)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-W * 0.1, H * 0.86);
  ctx.quadraticCurveTo(W * 0.5, H * 0.78, W * 1.1, H * 0.84);
  ctx.stroke();
  ctx.restore();
  I.bleed(ctx, W * 0.28, H * 0.83, 46, 'rgba(180,210,225,0.7)', 0.5);

  if (fx.onHill) {
    I.stockade(ctx, { x0: W * 0.52, x1: W * 0.72, y: horizon - H * 0.045, h: 16, color: pal.near, alpha: 0.95, seed: 3 });
    for (let i = 0; i < 7; i++) {
      I.figure(ctx, W * (0.53 + i * 0.03), horizon - H * 0.04, 0.34, { color: pal.near, alpha: 0.9, t: t + i });
    }
    I.banner(ctx, W * 0.62, horizon - H * 0.05, 0.5, t, { color: pal.near, wind: 0.7, alpha: 0.9, glyph: '蜀' });
  }

  const road = fx.onRoad || 0;
  if (road) {
    // 1 = Shu holding the road, 2 = Wei holding it instead.
    const col = road === 2 ? '#171310' : pal.near;
    I.armyLine(ctx, { x0: -W * 0.05, x1: W * (road === 2 ? 1.05 : 0.5), y: H * 0.88, depth: H * 0.035, color: col, alpha: 0.95, seed: 12, t, scale: 0.9 });
  }
  if (fx.encircled) {
    // A ring at the foot of the hill: nobody attacks, they only sit.
    for (let i = 0; i < 12; i++) {
      const q = i / 12;
      I.figure(ctx, W * (0.44 + q * 0.38), horizon + H * 0.19 + Math.sin(q * Math.PI) * 8, 0.5,
        { color: '#171310', alpha: 0.95, t: t + i * 0.6 });
    }
  }

  I.vignette(ctx, W, H, 0.42);
  I.grain(ctx, W, H, 0.05);
}

/* ------------------------------- empty fort ------------------------------- */

export function emptyCity(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const wallY = H * 0.74;
  I.paper(ctx, W, H, pal);

  I.peaks(ctx, { w: W, h: H, baseY: H * 0.56, amp: H * 0.34, seed: 55, color: pal.far, alpha: 0.7, count: 6 });
  I.mist(ctx, { w: W, h: H, y: H * 0.56, band: H * 0.07, t, alpha: 0.4, seed: 15, speed: 2, color: 'rgba(232,238,246,1)' });

  // The approaching army, or its dust as it leaves.
  const army = fx.army || 0;
  if (army !== 0) {
    const adv = army > 0 ? I.easeOut(p) : 1 - I.easeInOut(p);
    I.dust(ctx, W * 0.5, H * 0.63, 1.8, t, { alpha: 0.32, seed: 61, spread: 3.2, rise: 60, color: 'rgba(150,158,168,1)' });
    I.armyLine(ctx, {
      x0: -W * 0.15, x1: W * 1.15, y: H * (0.60 + adv * 0.03), depth: H * 0.03,
      color: 'rgba(38,42,48,0.9)', alpha: 0.85 * (army > 0 ? 1 : adv + 0.2), seed: 21, t, scale: 0.6,
    });
  }

  I.cityWall(ctx, { w: W, h: H, y: wallY, height: H * 0.30, color: pal.near, alpha: 1, seed: 7, gateOpen: fx.gateOpen, gateX: 0.5 });

  // Two men sweeping the road outside an open gate, unhurried.
  for (let i = 0; i < (fx.sweepers || 0); i++) {
    const x = W * (0.40 + i * 0.20) + Math.sin(t * 0.7 + i * 2) * 8;
    I.figure(ctx, x, H * 0.96, 0.8, { color: pal.near, alpha: 0.95, t: t + i * 1.4 });
  }

  if (fx.onWall) {
    // One man on the parapet, with two attendants. Kept small on purpose:
    // the joke of the stratagem is how little there is up there.
    const wx = W * 0.5;
    const wy = wallY - H * 0.30 + H * 0.035;
    I.figure(ctx, wx, wy, 0.62, { color: pal.near, alpha: 1, t });
    I.figure(ctx, wx - W * 0.045, wy, 0.42, { color: pal.near, alpha: 0.95, t: t + 1 });
    I.figure(ctx, wx + W * 0.045, wy, 0.42, { color: pal.near, alpha: 0.95, t: t + 2 });
    if (fx.qin) {
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = pal.near;
      ctx.fillRect(wx - 26, wy - 20, 52, 5);        // the zither across his knees
      ctx.restore();
      // Incense, going straight up because there is no wind and no hurry.
      I.smoke(ctx, wx + 34, wy - 6, 0.5, t, { alpha: 0.3, seed: 44, color: 'rgba(180,190,200,1)', rise: 150, spread: 0.2 });
    }
  }

  I.vignette(ctx, W, H, 0.45);
  I.grain(ctx, W, H, 0.05);
}

/* ------------------------------- execution -------------------------------- */

export function execution(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  ctx.fillStyle = '#07090c';
  ctx.fillRect(0, 0, W, H);

  const flick = 0.9 + Math.sin(t * 9) * 0.06;
  I.bleed(ctx, W * 0.5, H * 0.40, H * 0.72, 'rgba(255,170,80,0.42)', 0.45 * flick);

  ctx.save();
  ctx.fillStyle = 'rgba(8,10,14,0.9)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.2, 0); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.8, 0); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Ranks of standing officers, and the two who matter, apart from them.
  for (let i = 0; i < 8; i++) {
    I.figure(ctx, W * (0.10 + i * 0.11), H * 0.99, 0.7, { color: '#05070a', alpha: 0.85, t: t + i });
  }
  I.figure(ctx, W * 0.62, H * 0.86, 1.3, { color: '#04060a', alpha: 1, t: t + 3 });   // kneeling, low
  I.figure(ctx, W * 0.36, H * 0.84, 1.6, { color: '#04060a', alpha: 1, t });          // standing, turned away

  if (fx.weeping) {
    // He has turned his face away; nothing else in frame moves.
    const a = I.clamp01((t - 2.2) / 1.6);
    ctx.save();
    ctx.globalAlpha = a * 0.35;
    I.bleed(ctx, W * 0.36, H * 0.70, 90, 'rgba(255,220,170,0.6)', 0.5);
    ctx.restore();
  }

  I.vignette(ctx, W, H, 0.72);
  I.grain(ctx, W, H, 0.06);
}

/* ------------------------------- plank roads ------------------------------ */

export function plankRoadScene(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  I.paper(ctx, W, H, pal);

  // Depth is vertical here: sky and far peaks visible through the gorge.
  I.peaks(ctx, { w: W, h: H, baseY: H * 0.66, amp: H * 0.30, seed: 88, color: pal.far, alpha: 0.6, count: 5 });
  I.mist(ctx, { w: W, h: H, y: H * 0.70, band: H * 0.16, t, alpha: 0.5, seed: 12, speed: 2, color: 'rgba(232,238,246,1)' });

  I.gorgeWall(ctx, { w: W, h: H, side: 'left', width: W * 0.30, color: pal.near, alpha: 1, seed: 3 });
  I.gorgeWall(ctx, { w: W, h: H, side: 'right', width: W * 0.16, color: pal.mid, alpha: 0.9, seed: 9 });

  // The road itself, clinging to the left wall, with nothing under it.
  I.plankRoad(ctx, { x0: W * 0.20, y0: H * 0.52, x1: W * 0.92, y1: H * 0.62, color: '#14171b', alpha: 1, seed: 6, deck: 11 });

  const carts = fx.carts || 0;
  for (let i = 0; i < carts; i++) {
    const q = ((i / Math.max(1, carts)) + t * 0.03) % 1;
    const x = I.lerp(W * 0.24, W * 0.88, q);
    const y = I.lerp(H * 0.52, H * 0.62, q) - 12;
    I.supplyCart(ctx, x, y, 0.5, t + i, { color: '#14171b', alpha: 0.97, seed: i + 2 });
    I.figure(ctx, x - 26, y, 0.5, { color: '#14171b', alpha: 0.95, t: t + i });
  }

  // The drop, to make the height read.
  ctx.save();
  const g = ctx.createLinearGradient(0, H * 0.66, 0, H);
  g.addColorStop(0, 'rgba(20,23,27,0)');
  g.addColorStop(1, 'rgba(14,16,19,0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(0, H * 0.66, W, H * 0.34);
  ctx.restore();

  I.vignette(ctx, W, H, 0.5);
  I.grain(ctx, W, H, 0.05);
}

export function supplyTrain(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const horizon = H * 0.60;
  I.paper(ctx, W, H, pal);
  I.peaks(ctx, { w: W, h: H, baseY: horizon, amp: H * 0.32, seed: 21, color: pal.far, alpha: 0.7, count: 6 });
  I.peaks(ctx, { w: W, h: H, baseY: horizon + H * 0.09, amp: H * 0.17, seed: 44, color: pal.mid, alpha: 0.85, count: 8 });
  I.mist(ctx, { w: W, h: H, y: horizon, band: H * 0.06, t, alpha: 0.35, seed: 6, speed: 2, color: 'rgba(232,238,246,1)' });

  ctx.save();
  ctx.strokeStyle = 'rgba(38,32,26,0.45)';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(-W * 0.1, H * 0.95);
  ctx.quadraticCurveTo(W * 0.5, H * 0.78, W * 1.1, H * 0.88);
  ctx.stroke();
  ctx.restore();

  const carts = fx.carts || 4;
  const items = [];
  for (let i = 0; i < carts; i++) {
    const q = ((i / carts) + t * 0.022) % 1;
    items.push({ q, i });
  }
  items.sort((a, b) => a.q - b.q);
  for (const it of items) {
    const x = W * (-0.08 + it.q * 1.16);
    const y = H * (0.95 - Math.sin(it.q * Math.PI) * 0.10);
    const s = 0.5 + Math.sin(it.q * Math.PI) * 0.55;
    I.supplyCart(ctx, x, y, s, t + it.i, { color: pal.near, alpha: 0.97, seed: it.i + 5 });
    I.figure(ctx, x - 42 * s, y, s * 0.95, { color: pal.near, alpha: 0.95, t: t + it.i * 0.7 });
  }

  I.vignette(ctx, W, H, 0.44);
  I.grain(ctx, W, H, 0.05);
}

/* ------------------------------ Shangfang -------------------------------- */

export function valleyFire(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const k = fx.intensity ?? 0;
  const floor = H * 0.78;
  I.paper(ctx, W, H, pal);

  if (k > 0) {
    const flick = 0.86 + Math.sin(t * 9) * 0.09;
    for (let i = 0; i < 7; i++) {
      I.bleed(ctx, W * (0.1 + i * 0.14), floor - 10, H * 0.3 * flick, 'rgba(255,105,30,0.6)', 0.42 * k);
    }
  }

  // A gourd valley: steep on both sides, closing to a narrow mouth at the back.
  I.peaks(ctx, { w: W, h: H, baseY: H * 0.5, amp: H * 0.26, seed: 66, color: pal.far, alpha: 0.6, count: 4 });
  I.gorgeWall(ctx, { w: W, h: H, side: 'left', width: W * 0.26, color: k > 0.5 ? 'rgba(52,20,10,0.95)' : pal.near, alpha: 1, seed: 4 });
  I.gorgeWall(ctx, { w: W, h: H, side: 'right', width: W * 0.26, color: k > 0.5 ? 'rgba(52,20,10,0.95)' : pal.near, alpha: 1, seed: 8 });

  ctx.save();
  ctx.fillStyle = k > 0.5 ? 'rgba(70,28,12,0.9)' : pal.water;
  ctx.fillRect(-W * 0.2, floor, W * 1.4, H - floor + 20);
  ctx.restore();

  // Brushwood stacks along the floor.
  for (let i = 0; i < 6; i++) {
    const x = W * (0.16 + i * 0.14);
    I.grainHeap(ctx, x, floor + 14, 0.5, { color: k > 0.5 ? '#0d0604' : pal.near, alpha: 0.95 });
    if (k > 0) I.flame(ctx, x, floor + 14, 1.1 * k, t + i * 1.2, { alpha: 0.9 * k, seed: 90 + i, tongues: 4, height: 1.3 });
  }

  const trapped = fx.trapped || 0;
  if (trapped > 0) {
    for (let i = 0; i < 5; i++) {
      const x = W * (0.32 + i * 0.09);
      I.cavalry(ctx, x, floor + 26, 0.62, t + i, { color: '#0b0605', alpha: 0.97 * Math.max(0.4, trapped), seed: i + 3 });
    }
  }

  if (k > 0) {
    for (let i = 0; i < 5; i++) {
      I.smoke(ctx, W * (0.18 + i * 0.17), floor - 30, 1.5, t + i * 1.5,
        { alpha: 0.45 * k, seed: 130 + i, color: 'rgba(24,18,15,1)', rise: 320, spread: 0.4 });
    }
  }

  if (fx.rain) {
    // The rain that puts it out — the one thing he could not plan for.
    I.rain(ctx, { w: W, h: H, t, alpha: 0.4 * fx.rain, seed: 3, density: 320, slant: -0.22 });
    ctx.save();
    ctx.fillStyle = `rgba(110,124,138,${0.26 * fx.rain})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  I.vignette(ctx, W, H, 0.55);
  I.grain(ctx, W, H, 0.06);
}

/* ------------------------------- Wuzhang ---------------------------------- */

export function wuzhangCamp(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const ground = H * 0.80;
  I.paper(ctx, W, H, pal);

  if (pal.dark) I.stars(ctx, W, H, { t, alpha: 0.55, count: 100 });
  I.peaks(ctx, { w: W, h: H, baseY: ground - H * 0.06, amp: H * 0.28, seed: 12, color: pal.far, alpha: 0.7, count: 6 });
  I.peaks(ctx, { w: W, h: H, baseY: ground, amp: H * 0.14, seed: 41, color: pal.mid, alpha: 0.85, count: 8 });

  I.plain(ctx, { w: W, h: H, y: ground, color: pal.water, t, seed: 9, furrows: 14, alpha: 0.9 });
  I.stockade(ctx, { x0: -W * 0.1, x1: W * 1.1, y: ground + H * 0.06, h: 34, color: pal.near, alpha: 0.98, seed: 5 });

  // Autumn wind, running left to right across everything.
  const wind = fx.wind ?? 0.5;
  ctx.save();
  ctx.strokeStyle = pal.dark ? 'rgba(200,215,235,0.16)' : 'rgba(255,235,205,0.28)';
  ctx.lineWidth = 1.4;
  const r = I.rng(31);
  for (let i = 0; i < Math.round(20 * wind); i++) {
    const y = H * (0.2 + r() * 0.6);
    const off = ((t * 300 * (0.4 + r())) % (W * 1.6)) - W * 0.3;
    const len = 70 + r() * 200;
    ctx.globalAlpha = 0.3 + r() * 0.6;
    ctx.beginPath();
    ctx.moveTo(off, y);
    ctx.quadraticCurveTo(off + len / 2, y - 6, off + len, y);
    ctx.stroke();
  }
  ctx.restore();

  [0.22, 0.5, 0.78].forEach((x, i) => {
    I.banner(ctx, W * x, ground + H * 0.06, 0.85, t + i, { color: pal.near, wind: wind * 1.1, alpha: 0.95, glyph: i === 1 ? '漢' : null });
  });

  if (fx.lampLit) {
    // One lamp still burning in the command tent, very late.
    I.bleed(ctx, W * 0.5, ground - H * 0.02, H * 0.16, 'rgba(255,190,110,0.75)', 0.5 + 0.08 * Math.sin(t * 8));
  }
  if (fx.figure) {
    I.figure(ctx, W * 0.5, ground + H * 0.05, 1.15, { color: pal.near, alpha: 1, t });
  }

  I.vignette(ctx, W, H, pal.dark ? 0.6 : 0.42);
  I.grain(ctx, W, H, 0.05);
}

export function starFallScene(ctx, W, H, pal, t, p, shot) {
  const ground = H * 0.86;
  I.paper(ctx, W, H, pal);
  I.stars(ctx, W, H, { t, alpha: 0.7, count: 150 });

  I.peaks(ctx, { w: W, h: H, baseY: ground, amp: H * 0.24, seed: 12, color: 'rgba(16,19,24,0.95)', alpha: 1, count: 7 });
  I.stockade(ctx, { x0: -W * 0.1, x1: W * 1.1, y: ground + H * 0.09, h: 26, color: '#0a0c10', alpha: 1, seed: 5 });

  // The star: out of the north-east, down toward the camp, a small rise, gone.
  const fall = I.clamp01((t - 1.6) / 3.4);
  I.fallingStar(ctx, { w: W, h: H, p: fall, seed: 9 });

  // The camp lamp goes out as it lands.
  const lamp = 1 - I.clamp01((t - 4.6) / 1.2);
  if (lamp > 0) I.bleed(ctx, W * 0.34, ground + H * 0.05, H * 0.12, 'rgba(255,190,110,0.7)', 0.45 * lamp);

  I.vignette(ctx, W, H, 0.62);
  I.grain(ctx, W, H, 0.05);
}

/* -------------------------------- pursuit --------------------------------- */

export function pursuit(ctx, W, H, pal, t, p, shot) {
  const fx = shot.fx || {};
  const ground = H * 0.76;
  I.paper(ctx, W, H, pal);

  I.peaks(ctx, { w: W, h: H, baseY: ground - H * 0.04, amp: H * 0.26, seed: 51, color: pal.far, alpha: 0.65, count: 6 });
  I.plain(ctx, { w: W, h: H, y: ground, color: pal.water, t, seed: 11, furrows: 16 });

  const chase = fx.chasing || 0;
  I.dust(ctx, W * 0.8, ground + H * 0.06, 1.8, t, { alpha: 0.3, seed: 61, spread: 2.8, rise: 70 });

  // The Shu rearguard, and at the centre of it the carriage.
  const facing = fx.reveal ? -1 : 1;
  for (let i = 0; i < 9; i++) {
    const x = W * (0.06 + i * 0.075);
    I.figure(ctx, x, ground + H * (0.10 + (i % 2) * 0.05), 0.95, { color: pal.near, alpha: 0.95, flip: facing < 0, t: t + i * 0.5 });
  }

  if (fx.reveal) {
    // The carriage, and the seated figure in it that does not move at all.
    const cx = W * 0.42, cy = ground + H * 0.13;
    ctx.save();
    ctx.fillStyle = pal.near;
    ctx.fillRect(cx - 46, cy - 30, 92, 26);
    [-30, 30].forEach((wx) => {
      ctx.beginPath(); ctx.arc(cx + wx, cy - 2, 13, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(cx + wx, cy - 2, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); ctx.fillStyle = pal.near;
    });
    ctx.restore();
    I.figure(ctx, cx, cy - 30, 1.0, { color: pal.near, alpha: 1, t: 0 });   // t=0: perfectly still
    ctx.save();                                                            // the fan
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = pal.near;
    ctx.beginPath();
    ctx.ellipse(cx + 20, cy - 62, 9, 15, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Wei: coming on, or going the other way very fast.
  if (chase !== 0) {
    const adv = chase > 0 ? I.easeOut(p) : 1 - I.easeInOut(p);
    for (let i = 0; i < 7; i++) {
      const x = W * (0.72 + i * 0.06) + (chase > 0 ? -adv * W * 0.1 : adv * W * 0.22);
      I.cavalry(ctx, x, ground + H * (0.08 + (i % 3) * 0.05), 0.8, t + i, {
        color: 'rgba(26,22,18,0.95)', alpha: 0.95, flip: chase < 0, seed: i + 7,
      });
    }
    I.dust(ctx, W * 0.86, ground + H * 0.1, 2.0, t, { alpha: 0.34, seed: 71, spread: 2.4, rise: 80 });
  }

  I.vignette(ctx, W, H, 0.45);
  I.grain(ctx, W, H, 0.05);
}

export const SCENES = {
  titleCard, chapterCard, endCard, characterPlate,
  qishanWide, memorial, jieting, emptyCity, execution,
  plankRoadScene, supplyTrain, valleyFire, wuzhangCamp, starFallScene, pursuit,
};
