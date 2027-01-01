// HYBRID Compositor v2 — "NEON MIDNIGHT MANILA" City-Pop Style
// for "Bakit Ayaw Nating Lagyan Ng Label?" (Situationship)
//
// ZERO reused Avoidant/Ikaw/Assurance/Mahal plates or pill badges!
// - 6 brand-new Pinoy Blender Eevee 3D plates (rooftop, EDSA overpass, 7-TWENTY rain store,
//   night ihawan cart alley, midnight jeepney waiting shed, Manila Bay coral-teal dawn)
// - Bold angled kinetic magazine-sticker cards w/ hard pop shadows (replaces dark pills)
// - S2 diagonal split-screen w/ pulsing heart across the divider
// - S3 frosted-glass neon Messenger UI w/ Seen crack/fade heart & live typed/deleted draft
// - Diagonal neon wipe transitions, water shimmer, ihawan smoke, puddle ripples, bokeh flares
// - 100% smooth 30fps JS procedural character animation (smoothRickOpts + breathing bob)
// - Locked Option A Josh narrator ("Hi, I'm Josh." intro + "Follow ka." thumb/wink outro)
import * as T from './toon.js';
import { CAST } from '../bakit-ayaw-lagyan-ng-label_cast.js';
import { SHOTS, TOTAL, FPS, shotAt, smooth } from './story.js';

const QS = new URLSearchParams(location.search);
const RS = Math.min(1, Math.max(0.25, parseFloat(QS.get('res') || '1')));
const W = Math.round(1080 * RS), H = QS.get('h') ? parseInt(QS.get('h')) : Math.round(1920 * RS);
const canvas = document.getElementById('c');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const charCanvas = document.createElement('canvas'); charCanvas.width = W; charCanvas.height = H;
const cctx = charCanvas.getContext('2d');
const splitCanvas = document.createElement('canvas'); splitCanvas.width = W; splitCanvas.height = H;
const sctx = splitCanvas.getContext('2d');

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => { const per = 56 + (seed * 19) % 31, ph = (f + seed * 11) % per; return ph < 2 ? 1 : (ph === 2 ? 0.45 : 0); };

// Word timings for locked Josh Option A narrator (real MP3, data/words-refined.json)
const INTRO_WORDS = [
  {w:'Hi,',t0:0.0,t1:0.41},{w:"I'm",t0:0.709,t1:1.14},{w:'Josh.',t0:1.14,t1:1.297},
  {w:'Okay',t0:1.771,t1:2.12},{w:'tayo',t0:2.12,t1:2.45},{w:'eh.',t0:2.45,t1:2.627},
  {w:'Pero',t0:3.161,t1:3.38},{w:'bakit',t0:3.38,t1:3.69},{w:'pag',t0:3.69,t1:3.84},
  {w:'tinanong',t0:3.84,t1:4.44},{w:'mo',t0:4.44,t1:4.51},{w:'kung',t0:4.51,t1:4.81},
  {w:'ano',t0:4.81,t1:5.08},{w:'kayo,',t0:5.08,t1:5.15},{w:'bigla',t0:5.437,t1:5.79},
  {w:'siyang',t0:5.79,t1:5.89},{w:'nawawala?',t0:5.89,t1:6.441},
  {w:'Bakit',t0:6.968,t1:7.28},{w:'ayaw',t0:7.28,t1:7.509},{w:'nating',t0:7.509,t1:7.77},
  {w:'lagyan',t0:7.77,t1:8.342},{w:'ng',t0:8.342,t1:8.53},{w:'label?',t0:8.53,t1:8.773},
];
const OUTRO_WORDS = [
  {w:'Ikaw',t0:62.238,t1:62.73},{w:'ba',t0:62.73,t1:62.802},{w:'may',t0:63.01,t1:63.3},
  {w:'situationship',t0:63.3,t1:63.95},{w:'ka',t0:63.95,t1:64.07},{w:'ba',t0:64.07,t1:64.425},
  {w:'ngayon',t0:64.425,t1:64.56},{w:'na',t0:64.56,t1:64.72},{w:'ayaw',t0:64.72,t1:64.88},
  {w:'mong',t0:64.88,t1:65.16},{w:'lagyan',t0:65.16,t1:65.35},{w:'ng',t0:65.35,t1:65.74},
  {w:'label?',t0:65.74,t1:66.0},
  {w:'Araw-araw',t0:66.476,t1:67.13},{w:'tayong',t0:67.13,t1:67.43},{w:'mag-usap',t0:67.43,t1:68.0},
  {w:'tungkol',t0:68.0,t1:68.18},{w:'sa',t0:68.18,t1:68.36},{w:'relasyon.',t0:68.36,t1:68.932},
  {w:'Follow',t0:69.405,t1:69.72},{w:'ka.',t0:69.72,t1:69.91},
];

// Brand-new Neon Midnight Manila plate configs + dynamic asymmetric camera moves
const SHOT_CFG = {
  s1_josh_hook: {
    bg: './bg/bg_s1_rooftop_city.jpg',
    camA: { z: 1.07, ox: -14, oy: -4, rot: -0.4 },
    camB: { z: 1.20, ox: 12, oy: -28, rot: 0.5 },
    tint: 'rgba(60, 24, 108, 0.08)', charTint: 'rgba(255, 198, 224, 0.08)',
    rim: 'rgba(56, 232, 255, 0.28)', rim2: 'rgba(255, 77, 121, 0.20)',
    sunDir: -0.6, dustCol: 'rgba(130, 240, 255, ', vig: 0.30, wipeCol: '#38e8ff',
  },
  s2_daily_close: {
    bg: './bg/bg_s2_mrt_overpass.jpg',
    camA: { z: 1.08, ox: -16, oy: -6, rot: -0.3 },
    camB: { z: 1.18, ox: 12, oy: -22, rot: 0.35 },
    tint: 'rgba(14, 42, 88, 0.12)', charTint: 'rgba(120, 210, 255, 0.10)',
    rim: 'rgba(255, 77, 121, 0.26)', rim2: 'rgba(56, 232, 255, 0.28)',
    sunDir: 0.4, dustCol: 'rgba(255, 225, 110, ', vig: 0.32, wipeCol: '#ff4d79',
  },
  s3_seen_deleted: {
    bg: './bg/bg_s3_convenience_night.jpg',
    camA: { z: 1.12, ox: 14, oy: -18, rot: 0.55 },
    camB: { z: 1.24, ox: -10, oy: -36, rot: -0.45 },
    tint: 'rgba(10, 44, 64, 0.12)', charTint: 'rgba(138, 242, 224, 0.11)',
    rim: 'rgba(255, 148, 72, 0.24)', rim2: 'rgba(56, 232, 255, 0.26)',
    sunDir: -0.45, dustCol: 'rgba(120, 245, 235, ', vig: 0.36, wipeCol: '#ffe14d',
  },
  s4_shareable: {
    bg: './bg/bg_s4_streetfood_neon.jpg',
    camA: { z: 1.07, ox: 16, oy: -4, rot: 0.35 },
    camB: { z: 1.18, ox: -12, oy: -22, rot: -0.35 },
    tint: 'rgba(84, 18, 52, 0.10)', charTint: 'rgba(255, 198, 138, 0.12)',
    rim: 'rgba(255, 178, 66, 0.28)', rim2: 'rgba(255, 62, 132, 0.22)',
    sunDir: 0.52, dustCol: 'rgba(255, 210, 120, ', vig: 0.30, wipeCol: '#ff4d79',
  },
  s5_label_fear: {
    bg: './bg/bg_s5_jeep_stop_rain.jpg',
    camA: { z: 1.08, ox: -18, oy: -6, rot: -0.55 },
    camB: { z: 1.22, ox: 12, oy: -28, rot: 0.45 },
    tint: 'rgba(16, 28, 76, 0.14)', charTint: 'rgba(148, 212, 255, 0.14)',
    rim: 'rgba(255, 212, 86, 0.28)', rim2: 'rgba(56, 232, 255, 0.26)',
    sunDir: 0.58, dustCol: 'rgba(170, 232, 255, ', vig: 0.36, wipeCol: '#38e8ff',
  },
  s6_situationship: {
    bg: './bg/bg_s6_baywalk_dawn.jpg',
    camA: { z: 1.06, ox: -18, oy: -4, rot: -0.3 },
    camB: { z: 1.17, ox: 14, oy: -18, rot: 0.35 },
    tint: 'rgba(255, 118, 128, 0.08)', charTint: 'rgba(255, 204, 176, 0.10)',
    rim: 'rgba(255, 198, 132, 0.28)', rim2: 'rgba(110, 210, 255, 0.18)',
    sunDir: 0.0, dustCol: 'rgba(255, 238, 190, ', vig: 0.20, wipeCol: '#ffe14d',
  },
  s7_payoff: {
    bg: './bg/bg_s6_baywalk_dawn.jpg',
    camA: { z: 1.10, ox: 12, oy: -10, rot: -0.28 },
    camB: { z: 1.22, ox: -10, oy: -26, rot: 0.34 },
    tint: 'rgba(255, 146, 138, 0.06)', charTint: 'rgba(255, 224, 196, 0.09)',
    rim: 'rgba(255, 226, 152, 0.28)', rim2: 'rgba(56, 232, 255, 0.16)',
    sunDir: 0.0, dustCol: 'rgba(255, 240, 200, ', vig: 0.18, wipeCol: '#ff4d79',
  },
  s8_josh_outro: {
    bg: './bg/bg_s6_baywalk_dawn.jpg',
    camA: { z: 1.12, ox: -8, oy: -10, rot: 0.28 },
    camB: { z: 1.22, ox: 8, oy: -24, rot: -0.3 },
    tint: 'rgba(255, 156, 132, 0.05)', charTint: 'rgba(255, 232, 204, 0.07)',
    rim: 'rgba(255, 230, 160, 0.26)', rim2: 'rgba(56, 232, 255, 0.18)',
    sunDir: 0.0, dustCol: 'rgba(255, 244, 210, ', vig: 0.16, wipeCol: '#38e8ff',
  },
};

const IMGS = {};
function loadImg(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('Failed to load BG plate: ' + src));
    im.src = src;
  });
}

// Bokeh neon orbs + rain streaks + grill smoke wisps
const BOKEH = Array.from({ length: 24 }, (_, i) => ({
  x: ((i * 61.7 + 9) % 100) / 100,
  y: ((i * 37.3 + 11) % 72) / 100,
  r: 8 + (i % 5) * 9,
  sp: 0.008 + (i % 5) * 0.004,
  ph: i * 1.13,
  a: 0.07 + (i % 3) * 0.035,
  col: ['#38e8ff', '#ff4d79', '#ffe14d'][i % 3],
}));
const RAIN = Array.from({ length: 68 }, (_, i) => ({
  x: ((i * 17.9) % 110) / 100 - 0.05,
  y: ((i * 29.3) % 100) / 100,
  len: 44 + (i % 5) * 20,
  sp: 1.35 + (i % 4) * 0.28,
}));
const SMOKE = Array.from({ length: 8 }, (_, i) => ({
  ph: i / 8, xOff: ((i % 3) - 1) * 32,
}));

function camFor(S, f) {
  const cfg = SHOT_CFG[S.id];
  const dur = Math.max(1, S.b - S.a);
  const u = clamp01((f - S.a) / dur);
  const k = 0.42 * u + 0.58 * smooth(u);
  const hx = Math.sin(f * 0.076) * 14 + Math.sin(f * 0.22) * 3.8;
  const hy = Math.cos(f * 0.064 + 1.1) * 11 + Math.sin(f * 0.18) * 3.0;
  const hr = Math.sin(f * 0.050) * 0.78;
  return {
    z: lerp(cfg.camA.z, cfg.camB.z, k),
    ox: lerp(cfg.camA.ox, cfg.camB.ox, k) + hx,
    oy: lerp(cfg.camA.oy, cfg.camB.oy, k) + hy,
    rot: lerp(cfg.camA.rot, cfg.camB.rot, k) + hr,
    k, u,
  };
}

function drawBgPlate(targetCtx, im, cam) {
  const iw = im.naturalWidth, ih = im.naturalHeight;
  const scale = Math.max(W / iw, H / ih) * cam.z;
  const dw = iw * scale, dh = ih * scale;
  targetCtx.save();
  targetCtx.translate(W / 2 + cam.ox * RS, H / 2 + cam.oy * RS);
  targetCtx.rotate((cam.rot * Math.PI) / 180);
  targetCtx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
  targetCtx.restore();
}

function worldToScreen(wx, wy, cam) {
  const px = 1.0 + (cam.z - 1.0) * 1.18;
  return {
    x: W / 2 + (wx - 540) * RS * px + cam.ox * RS * 1.12,
    y: H / 2 + (wy - 960) * RS * px + cam.oy * RS * 1.12,
    s: px * RS,
  };
}

function drawContactShadow(targetCtx, x, y, w, h, sunDir = 0.5, alpha = 0.44) {
  targetCtx.save();
  const tailX = x + sunDir * w * 0.42;
  const gradTail = targetCtx.createRadialGradient(tailX, y + h * 0.12, w * 0.08, tailX, y + h * 0.12, w * 0.92);
  gradTail.addColorStop(0, `rgba(6, 8, 18, ${alpha * 0.55})`);
  gradTail.addColorStop(1, 'rgba(6, 8, 18, 0)');
  targetCtx.fillStyle = gradTail;
  targetCtx.beginPath(); targetCtx.ellipse(tailX, y + h * 0.14, w * 0.95, h * 0.46, 0, 0, Math.PI * 2); targetCtx.fill();
  const grad = targetCtx.createRadialGradient(x, y, w * 0.05, x, y, w * 0.58);
  grad.addColorStop(0, `rgba(6, 8, 18, ${alpha})`);
  grad.addColorStop(0.65, `rgba(6, 8, 18, ${alpha * 0.48})`);
  grad.addColorStop(1, 'rgba(6, 8, 18, 0)');
  targetCtx.fillStyle = grad;
  targetCtx.beginPath(); targetCtx.ellipse(x, y, w * 0.62, h * 0.32, 0, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.restore();
}

// Smooth 30fps character animation layer (standing rule: pose + expression blending like narrator)
let CURF = 0, CURSHOT = "";
const SMOOTH_STATE = new Map();
const _poseKey = (p) => JSON.stringify(p ?? null);
function smoothRickOpts(key, opts) {
  const snap = { expr: opts.expr, L: opts.L, R: opts.R, pose: opts.pose, look: opts.look ?? 0, headTilt: opts.headTilt ?? 0 };
  const id = key + "|" + CURSHOT;
  let st = SMOOTH_STATE.get(id);
  if (!st) { SMOOTH_STATE.set(id, { prev: snap, since: CURF }); return opts; }
  const changed =
    snap.expr !== st.prev.expr || snap.pose !== st.prev.pose ||
    _poseKey(snap.L) !== _poseKey(st.prev.L) || _poseKey(snap.R) !== _poseKey(st.prev.R);
  if (changed) { st.prev = snap; st.since = CURF; }
  const age = CURF - st.since;
  if (age < 0 || age >= 10) return opts;
  const u = smooth(age / 10);
  const out = { ...opts };
  const blendPose = (a, b) => (a === undefined || b === undefined || _poseKey(a) === _poseKey(b) ? b : { a, b, t: u });
  if (_poseKey(snap.L) !== _poseKey(st.prev.L)) out.L = blendPose(st.prev.L, snap.L);
  if (_poseKey(snap.R) !== _poseKey(st.prev.R)) out.R = blendPose(st.prev.R, snap.R);
  out.look = (st.prev.look || 0) + ((snap.look || 0) - (st.prev.look || 0)) * u;
  out.headTilt = (st.prev.headTilt || 0) + ((snap.headTilt || 0) - (st.prev.headTilt || 0)) * u;
  if (snap.expr && st.prev.expr && snap.expr !== st.prev.expr) out.exprBlend = { from: st.prev.expr, t: u };
  return out;
}

function drawRick(targetCtx, who, opts, wx, wy, scale, cam, sunDir = 0.5, shadow = true) {
  const spec = typeof who === 'string' ? CAST[who] : who;
  const pt = worldToScreen(wx, wy, cam);
  const whoKey = typeof who === 'string' ? who : (spec?.name || 'cast');
  const bob = opts.bobPx ?? Math.sin(CURF * 0.08 + [...whoKey].reduce((a, c) => a + c.charCodeAt(0), 0)) * 3.5;
  if (shadow) drawContactShadow(targetCtx, pt.x, pt.y + 4 * pt.s, 118 * scale * pt.s, 36 * scale * pt.s, sunDir, opts.shadowA ?? 0.44);
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + bob * pt.s);
  targetCtx.scale(scale * pt.s * (opts.flip ? -1 : 1), scale * pt.s);
  const oo = smoothRickOpts(whoKey, { ...opts });
  delete oo.bobPx; delete oo.shadowA; delete oo.flip;
  T.rick(targetCtx, spec, oo);
  targetCtx.restore();
}

function drawJosh(targetCtx, t, cfg, wx, wy, scale, cam, sunDir = 0.5) {
  const ns = T.narratorStateAt(t, cfg);
  if (!ns.visible) return;
  const pt = worldToScreen(wx, wy, cam);
  drawContactShadow(targetCtx, pt.x, pt.y + 5 * pt.s, 155 * scale * pt.s, 44 * scale * pt.s, sunDir, 0.44);
  const qns = {
    ...ns,
    bob: q(ns.bob, 2), headTilt: q(ns.headTilt, 2), lean: q(ns.lean, 2),
    lookX: q(ns.lookX, 3), lookY: q(ns.lookY, 3), blink: q(ns.blink, 2),
    talk: q(ns.talk, 2), wavePhase: q(ns.wavePhase, 3), enterScale: q(ns.enterScale, 3),
    squash: q(ns.squash, 3),
  };
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y);
  targetCtx.scale(scale * pt.s, scale * pt.s);
  T.drawJosh(targetCtx, qns);
  targetCtx.restore();
}

// =========================================================================
// NEW GRAPHIC SYSTEM: Bold Angled Kinetic Magazine Sticker Cards (NO dark oval pills!)
// =========================================================================
function drawSticker(targetCtx, text, x, y, cam, pIn, opts = {}) {
  if (pIn <= 0.01) return;
  const pt = worldToScreen(x, y, cam);
  const bg = opts.bg || '#ffe14d';       // acid gold / coral pink / electric cyan / crisp white
  const fg = opts.fg || '#10121c';
  const tilt = (opts.tilt ?? -1.8) * Math.PI / 180;
  const tag = opts.tag || '';
  const ep = smooth(clamp01(pIn));
  const slideY = (1 - ep) * -42 * pt.s;
  const sc = (0.88 + 0.12 * ep) * pt.s;
  const fs = opts.fs || 34;

  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + slideY);
  targetCtx.rotate(tilt);
  targetCtx.scale(sc, sc);
  targetCtx.globalAlpha = Math.min(1, pIn * 1.6);

  targetCtx.font = `400 ${fs}px "Lilita One", sans-serif`;
  const maxW = 780;
  let actualFs = fs;
  while (targetCtx.measureText(text).width > maxW && actualFs > 22) {
    actualFs -= 2;
    targetCtx.font = `400 ${actualFs}px "Lilita One", sans-serif`;
  }
  const tw = targetCtx.measureText(text).width + 58;
  const th = actualFs + 34;

  // Hard brutalist offset drop shadow
  targetCtx.fillStyle = '#0a0b12';
  targetCtx.fillRect(-tw / 2 + 8, -th / 2 + 9, tw, th);

  // Main vivid card
  targetCtx.fillStyle = bg;
  targetCtx.fillRect(-tw / 2, -th / 2, tw, th);
  targetCtx.lineWidth = 5;
  targetCtx.strokeStyle = '#0c0d16';
  targetCtx.strokeRect(-tw / 2, -th / 2, tw, th);

  // Optional tiny tape/accent tag tab top-left
  if (tag) {
    targetCtx.font = '400 18px "Lilita One", sans-serif';
    const gw = targetCtx.measureText(tag).width + 24;
    targetCtx.fillStyle = opts.tagBg || '#10121c';
    targetCtx.fillRect(-tw / 2 + 12, -th / 2 - 22, gw, 26);
    targetCtx.fillStyle = opts.tagFg || '#fff';
    targetCtx.textAlign = 'left'; targetCtx.textBaseline = 'middle';
    targetCtx.fillText(tag, -tw / 2 + 24, -th / 2 - 8);
  }

  targetCtx.font = `400 ${actualFs}px "Lilita One", sans-serif`;
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle';
  targetCtx.fillStyle = fg;
  targetCtx.fillText(text, 0, 2);
  targetCtx.restore();
}

// =========================================================================
// NEW S3 UI: Sleek Frosted-Glass Neon Messenger Card (replaces generic phone)
// =========================================================================
function drawGlassPhone(targetCtx, t, x, y, cam) {
  const pt = worldToScreen(x, y, cam);
  const floatY = Math.sin(t * 2.4) * 7 * pt.s;
  const pop = clamp01((t - 13.55) / 0.35);
  const sc = (0.86 + 0.14 * smooth(pop)) * pt.s;
  const w = 342, h = 492, seen = t >= 15.97;

  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + floatY);
  targetCtx.rotate(-0.03 + Math.sin(t * 1.1) * 0.015);
  targetCtx.scale(sc, sc);
  targetCtx.globalAlpha = pop;

  // Hard offset neon glow + drop shadow
  targetCtx.shadowColor = seen ? 'rgba(255, 77, 121, 0.48)' : 'rgba(56, 232, 255, 0.48)';
  targetCtx.shadowBlur = 34;
  targetCtx.fillStyle = 'rgba(10, 18, 34, 0.86)';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2, -h / 2, w, h, 34); targetCtx.fill();
  targetCtx.shadowColor = 'transparent';
  targetCtx.lineWidth = 4.5;
  targetCtx.strokeStyle = seen ? '#ff4d79' : '#38e8ff';
  targetCtx.stroke();

  // Frosted header bar
  targetCtx.fillStyle = 'rgba(22, 38, 62, 0.92)';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 12, -h / 2 + 14, w - 24, 68, [24, 24, 10, 10]); targetCtx.fill();
  targetCtx.fillStyle = '#5f7d47';
  targetCtx.beginPath(); targetCtx.arc(-w / 2 + 48, -h / 2 + 48, 19, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.fillStyle = '#fff'; targetCtx.font = '400 22px "Lilita One", sans-serif';
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle'; targetCtx.fillText('M', -w / 2 + 48, -h / 2 + 49);
  targetCtx.fillStyle = seen ? '#ff4d79' : '#38f59d';
  targetCtx.beginPath(); targetCtx.arc(-w / 2 + 63, -h / 2 + 61, 6.5, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.lineWidth = 2; targetCtx.strokeStyle = '#16263e'; targetCtx.stroke();
  targetCtx.textAlign = 'left'; targetCtx.fillStyle = '#f2f7ff'; targetCtx.font = '400 24px "Lilita One", sans-serif';
  targetCtx.fillText('Miguel', -w / 2 + 78, -h / 2 + 40);
  targetCtx.fillStyle = seen ? '#ff8fa3' : '#56f5b0'; targetCtx.font = '400 16px "Lilita One", sans-serif';
  targetCtx.fillText(seen ? 'Last seen 11:42 PM' : 'Active now', -w / 2 + 78, -h / 2 + 64);

  // Earlier warm goodnight bubble
  if (t >= 13.65) {
    targetCtx.save(); targetCtx.globalAlpha = smooth(clamp01((t - 13.65) / 0.3)) * pop;
    targetCtx.fillStyle = 'rgba(42, 62, 92, 0.9)';
    targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 24, -h / 2 + 104, 218, 66, 18); targetCtx.fill();
    targetCtx.fillStyle = '#e6f0ff'; targetCtx.font = '400 20px "Lilita One", sans-serif';
    targetCtx.fillText('Goodnight. Matulog', -w / 2 + 40, -h / 2 + 128);
    targetCtx.fillText('ka na. Ingat', -w / 2 + 40, -h / 2 + 154);
    // Tiny coral heart reaction
    targetCtx.fillStyle = '#ff4d79'; targetCtx.font = '400 22px "Lilita One", sans-serif';
    targetCtx.fillText('♥', -w / 2 + 216, -h / 2 + 168);
    targetCtx.restore();
  }

  // Sent bubble "Ano na tayo?"
  if (t >= 14.85) {
    targetCtx.save(); targetCtx.globalAlpha = smooth(clamp01((t - 14.85) / 0.25)) * pop;
    targetCtx.fillStyle = '#2374ff';
    targetCtx.beginPath(); targetCtx.roundRect(w / 2 - 220, -h / 2 + 194, 196, 58, 18); targetCtx.fill();
    targetCtx.fillStyle = '#ffffff'; targetCtx.font = '400 22px "Lilita One", sans-serif';
    targetCtx.fillText('Ano na tayo?', w / 2 - 202, -h / 2 + 223);
    targetCtx.fillStyle = seen ? '#ffe14d' : '#7ea8e8'; targetCtx.font = '400 16px "Lilita One", sans-serif';
    targetCtx.textAlign = 'right';
    targetCtx.fillText(seen ? 'SEEN · 11:42 PM' : 'Delivered', w / 2 - 28, -h / 2 + 272);
    targetCtx.restore();
  }

  // Typing dots (17.00 - 18.44, disappears right on "nawala.")
  if (t >= 17.00 && t < 18.44) {
    targetCtx.save();
    targetCtx.fillStyle = 'rgba(42, 62, 92, 0.92)';
    targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 24, -h / 2 + 296, 98, 44, 22); targetCtx.fill();
    for (let i = 0; i < 3; i++) {
      const a = 0.35 + 0.65 * clamp01(0.5 + 0.5 * Math.sin(t * 6.5 + i * 1.1));
      targetCtx.fillStyle = `rgba(56,232,255,${a.toFixed(2)})`;
      targetCtx.beginPath(); targetCtx.arc(-w / 2 + 50 + i * 24, -h / 2 + 318, 6.5, 0, Math.PI * 2); targetCtx.fill();
    }
    targetCtx.restore();
  }

  // Composer: Sofia types "gusto ko ng klaro..." then deletes it on "Binura mo rin."!
  targetCtx.fillStyle = 'rgba(24, 38, 60, 0.94)';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 22, h / 2 - 76, w - 44, 48, 24); targetCtx.fill();
  targetCtx.lineWidth = 2; targetCtx.strokeStyle = t >= 19.36 && t < 21.81 ? '#38e8ff' : '#324869'; targetCtx.stroke();
  targetCtx.textAlign = 'left'; targetCtx.font = '400 18.5px "Lilita One", sans-serif';
  let draft = 'Message...', dcol = '#6f85a6';
  if (t >= 19.36 && t < 21.81) {
    const full = 'gusto ko ng klaro...';
    const n = Math.max(1, Math.min(full.length, Math.floor((t - 19.36) * 10)));
    draft = full.slice(0, n) + '|'; dcol = '#ffffff';
  }
  targetCtx.fillStyle = dcol;
  targetCtx.fillText(draft, -w / 2 + 40, h / 2 - 51);
  targetCtx.restore();
}

function drawHeartPulse(targetCtx, x, y, s, col) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.scale(s, s);
  targetCtx.fillStyle = col;
  targetCtx.shadowColor = col; targetCtx.shadowBlur = 22;
  targetCtx.beginPath();
  targetCtx.moveTo(0, 14);
  targetCtx.bezierCurveTo(-24, -8, -28, -28, -10, -30);
  targetCtx.bezierCurveTo(-2, -31, 0, -22, 0, -18);
  targetCtx.bezierCurveTo(0, -22, 2, -31, 10, -30);
  targetCtx.bezierCurveTo(28, -28, 24, -8, 0, 14);
  targetCtx.fill();
  targetCtx.restore();
}

// =========================================================================
// S2: BRAND-NEW Diagonal Split-Screen Composition ("Araw-araw magkausap")
// =========================================================================
function renderS2Split(targetCtx, S, f, cam) {
  const t = f / FPS;
  const B = (seed) => blinkAt(f, seed);
  const im = IMGS[S.id];
  const cfg = SHOT_CFG[S.id];
  const breath = (seed, amp = 5) => Math.sin(t * 2.4 + seed) * amp;

  // Base overpass plate behind both sides
  if (im) drawBgPlate(targetCtx, im, cam);
  else { targetCtx.fillStyle = '#0d1528'; targetCtx.fillRect(0, 0, W, H); }

  // LEFT side (warm coral-amber tint) — Sofia smiling at her phone
  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.moveTo(0, 0); targetCtx.lineTo(W * 0.56, 0);
  targetCtx.lineTo(W * 0.44, H); targetCtx.lineTo(0, H); targetCtx.closePath();
  targetCtx.clip();
  targetCtx.fillStyle = 'rgba(255, 77, 121, 0.22)'; targetCtx.fillRect(0, 0, W, H);
  sctx.clearRect(0, 0, W, H);
  drawRick(sctx, 'sofia', {
    expr: 'smile', blink: B(3), R: 'holdUp', propR: 'phone', L: 'hang', look: 0.45, bobPx: breath(1, 5.5),
  }, 300, 1555, 1.18, cam, -0.45);
  targetCtx.drawImage(splitCanvas, 0, 0);
  targetCtx.restore();

  // RIGHT side (cool electric-cyan tint) — Miguel smirking at his phone
  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.moveTo(W * 0.56, 0); targetCtx.lineTo(W, 0);
  targetCtx.lineTo(W, H); targetCtx.lineTo(W * 0.44, H); targetCtx.closePath();
  targetCtx.clip();
  targetCtx.fillStyle = 'rgba(56, 232, 255, 0.18)'; targetCtx.fillRect(0, 0, W, H);
  sctx.clearRect(0, 0, W, H);
  drawRick(sctx, 'miguel', {
    expr: 'smirk', blink: B(5), R: 'holdUp', propR: 'phone', L: 'hang', look: -0.45, bobPx: breath(2, 5.5),
  }, 780, 1555, 1.18, cam, 0.45);
  targetCtx.drawImage(splitCanvas, 0, 0);
  targetCtx.restore();

  // Crisp glowing diagonal divider stripe + pulsing coral heart!
  targetCtx.save();
  targetCtx.lineWidth = 10 * RS;
  targetCtx.strokeStyle = '#0c0d16';
  targetCtx.beginPath(); targetCtx.moveTo(W * 0.56, 0); targetCtx.lineTo(W * 0.44, H); targetCtx.stroke();
  targetCtx.lineWidth = 4.5 * RS;
  targetCtx.strokeStyle = '#ffe14d';
  targetCtx.beginPath(); targetCtx.moveTo(W * 0.56, 0); targetCtx.lineTo(W * 0.44, H); targetCtx.stroke();
  targetCtx.restore();

  const pulse = 1.0 + 0.14 * Math.sin(t * 5.2);
  drawHeartPulse(targetCtx, W * 0.50, H * 0.50, 1.45 * RS * pulse, '#ff4d79');
  drawSticker(targetCtx, 'ARAW-ARAW NA GOODNIGHT', 540, 420, cam, clamp01((t - 9.29) / 0.35), {
    bg: '#ffe14d', fg: '#10121c', tilt: -2.0, tag: 'ROUTINE', tagBg: '#ff4d79',
  });
}

function drawActorsForShot(targetCtx, S, f, cam) {
  const t = f / FPS;
  const B = (seed) => blinkAt(f, seed);
  const breath = (seed, amp = 5.5) => Math.sin(t * 2.4 + seed) * amp;
  const cfg = SHOT_CFG[S.id];

  switch (S.id) {
    case 's1_josh_hook': {
      // Asymmetric hero framing over Manila rooftop skyline!
      drawJosh(targetCtx, t, {
        spans: [[0, 9.6]],
        beats: [
          { t: 0.0, preset: 'wave', expr: 'grin' },
          { t: 1.77, preset: 'explain', expr: 'curious' },
          { t: 4.81, preset: 'think', expr: 'think' },
          { t: 6.97, preset: 'explain', expr: 'curious' },
        ],
        words: INTRO_WORDS,
      }, 540, 1565, 1.32, cam, cfg.sunDir);
      drawSticker(
        targetCtx,
        t < 6.97 ? 'OKAY TAYO EH' : 'BAKIT WALANG LABEL?',
        540, 415, cam, clamp01((t - (t < 6.97 ? 1.77 : 6.97)) / 0.32),
        t < 6.97
          ? { bg: '#ffe14d', fg: '#10121c', tilt: -2.2, tag: 'HOOK', tagBg: '#10121c' }
          : { bg: '#ff4d79', fg: '#ffffff', tilt: 1.8, tag: 'TANONG', tagBg: '#10121c' }
      );
      break;
    }
    case 's3_seen_deleted': {
      let expr = 'nervous', opts = { R: 'holdUp', propR: 'phone', L: 'hang', look: -0.45, headTilt: q(Math.sin(t * 1.6) * 2.5, 1) };
      if (t >= 15.97 && t < 19.36) { expr = 'shock'; opts = { R: 'holdUp', propR: 'phone', L: 'chin', look: -0.5, headTilt: -3.5 }; }
      else if (t >= 19.36 && t < 21.81) { expr = 'think'; opts = { R: 'holdUp', propR: 'phone', L: 'hold', look: -0.45, headTilt: 3.5 }; }
      else if (t >= 21.81) { expr = 'nervous'; opts = { R: 'hold', propR: 'phone', L: 'chin', look: -0.25, headTilt: q(Math.sin(t * 1.8) * 3.0, 1) }; }
      drawRick(targetCtx, 'sofia', { expr, blink: B(3), ...opts, bobPx: breath(2, 5.5) }, 750, 1575, 1.18, cam, cfg.sunDir);
      drawGlassPhone(targetCtx, t, 295, 920, cam);
      const isDel = t >= 21.81;
      drawSticker(
        targetCtx,
        isDel ? 'BINURA MO RIN' : 'SEEN · WALANG REPLY',
        540, 410, cam, clamp01((t - (isDel ? 21.81 : 15.97)) / 0.30),
        isDel
          ? { bg: '#38e8ff', fg: '#0c1220', tilt: 1.6, tag: 'DRAFT', tagBg: '#10121c' }
          : { bg: '#ff4d79', fg: '#ffffff', tilt: -2.0, tag: '11:42 PM', tagBg: '#10121c' }
      );
      break;
    }
    case 's4_shareable': {
      // Night street-food / ihawan alley! Vendor + customer extras + leads
      const expr = t < 25.07 ? 'think' : 'nervous';
      const opts = t < 25.07
        ? { L: 'hip', R: 'hold', propR: 'phone', look: 0.3, headTilt: q(Math.sin(t * 1.3) * 2.0, 1) }
        : { L: 'hang', R: 'chin', look: -0.25, headTilt: 3.5 };
      drawRick(targetCtx, T.WALK_CAST.barista, {
        expr: 'smile', blink: B(7), R: 'hold', propR: 'coffee', L: 'hang', look: 0.3, bobPx: breath(9, 4),
      }, 168, 1562, 0.88, cam, cfg.sunDir);
      drawRick(targetCtx, 'sofia', { expr, blink: B(3), ...opts, bobPx: breath(3, 5) }, 405, 1575, 1.14, cam, cfg.sunDir);
      drawRick(targetCtx, 'miguel', {
        expr: t < 25.07 ? 'sly' : 'think', blink: B(5),
        L: 'cross', R: 'cross', look: -0.35, headTilt: 3, bobPx: breath(4, 4.5),
      }, 695, 1575, 1.12, cam, cfg.sunDir);
      drawRick(targetCtx, T.WALK_CAST.student, {
        expr: 'think', blink: B(11), R: 'hold', propR: 'phone', L: 'hang', look: -0.3, bobPx: breath(10, 4),
      }, 912, 1562, 0.86, cam, cfg.sunDir);
      drawSticker(
        targetCtx,
        t < 25.07 ? 'HINDI MASAKIT ANG WALANG LABEL' : 'MASAKIT ANG UMAASANG MAGKAKAROON',
        540, 415, cam, clamp01((t - (t < 25.07 ? 23.03 : 25.07)) / 0.30),
        t < 25.07
          ? { bg: '#ffe14d', fg: '#10121c', tilt: -1.6, fs: 32, tag: 'REAL TALK', tagBg: '#ff4d79' }
          : { bg: '#ff4d79', fg: '#ffffff', tilt: 1.5, fs: 30, tag: 'REAL TALK', tagBg: '#10121c' }
      );
      break;
    }
    case 's5_label_fear': {
      // Rainy Manila jeepney stop close-up on Miguel
      let expr = 'think', opts = { R: 'hold', propR: 'phone', L: 'hang', look: -0.4, headTilt: -3 };
      if (t >= 35.65) { expr = 'bored'; opts = { L: 'cross', R: 'cross', look: -0.4, headTilt: q(-2 + Math.sin(t * 1.2) * 1.8, 1) }; }
      drawRick(targetCtx, 'miguel', { expr, blink: B(5), ...opts, bobPx: breath(4, 5) }, 540, 1575, 1.22, cam, cfg.sunDir);
      drawSticker(
        targetCtx,
        t < 35.65 ? 'LABEL = BAKA MAWALA ANG ARAW-ARAW' : 'BIGLANG TAHIMIK ANG CHAT',
        540, 560, cam, clamp01((t - (t < 35.65 ? 28.92 : 35.65)) / 0.30),
        t < 35.65
          ? { bg: '#ffe14d', fg: '#10121c', tilt: 1.6, fs: 30, tag: 'FEAR', tagBg: '#10121c' }
          : { bg: '#38e8ff', fg: '#0c1220', tilt: -1.8, fs: 33, tag: 'SILENCE', tagBg: '#10121c' }
      );
      break;
    }
    case 's6_situationship': {
      // Fresh Manila Bay coral-teal dawn seawall! Walking passerby behind
      const tourX = lerp(40, 1040, smooth(clamp01((t - 37.13) / 10.82)));
      drawRick(targetCtx, T.WALK_CAST.tourist, {
        expr: 'smile', blink: B(13), walk: q((t * 1.1) % 1, 3),
        L: 'hang', R: 'hang', look: 0.2, bobPx: breath(12, 3),
      }, tourX, 1500, 0.78, cam, cfg.sunDir);
      drawRick(targetCtx, 'sofia', {
        expr: 'think', blink: B(3), R: 'hold', propR: 'phone', L: 'hang', look: -0.3, bobPx: breath(5, 4.5),
      }, 300, 1570, 1.09, cam, cfg.sunDir);
      drawRick(targetCtx, 'miguel', {
        expr: 'sly', blink: B(5), L: 'cross', R: 'cross', look: 0.3, headTilt: 3, bobPx: breath(6, 4.5),
      }, 780, 1570, 1.10, cam, cfg.sunDir);
      drawSticker(
        targetCtx,
        t < 44.08 ? 'MALAPIT — MALIBAN SA PANGALAN' : 'WALANG LABEL, WALANG PANGAKO',
        540, 420, cam, clamp01((t - (t < 44.08 ? 37.39 : 44.08)) / 0.30),
        t < 44.08
          ? { bg: '#ffffff', fg: '#10121c', tilt: -1.6, fs: 32, tag: 'SITUATIONSHIP', tagBg: '#ff4d79' }
          : { bg: '#ffe14d', fg: '#10121c', tilt: 1.5, fs: 32, tag: 'NO PROMISE', tagBg: '#10121c' }
      );
      break;
    }
    case 's7_payoff': {
      // Dawn seawall close-in: self-question -> Sofia reassurance!
      const close = smooth(clamp01((t - 47.95) / 8.5));
      const soft = t >= 56.63;
      drawRick(targetCtx, 'sofia', {
        expr: soft ? 'smile' : 'think', blink: B(3),
        R: 'hold', propR: 'phone', L: soft ? 'hang' : 'chin', look: 0.3,
        headTilt: q(Math.sin(t * 1.1) * 1.6, 1), bobPx: breath(7, 4.5),
      }, lerp(360, 425, close), 1575, 1.12, cam, cfg.sunDir);
      drawRick(targetCtx, 'miguel', {
        expr: soft ? 'smile' : 'think', blink: B(5),
        L: 'hang', R: 'hip', look: -0.3,
        headTilt: q(Math.sin(t * 1.2 + 1) * 1.6, 1), bobPx: breath(8, 4.5),
      }, lerp(720, 655, close), 1575, 1.14, cam, cfg.sunDir);
      const pill = t < 53.53 ? 'GUSTO MO BA TALAGA NG LABEL?' : (t < 56.63 ? 'O GUSTO MO LANG NG KATIYAKAN?' : 'HINDI MO KAILANGANG HABULIN ANG "TAYO"');
      drawSticker(targetCtx, pill, 540, 420, cam, clamp01((t - (t < 53.53 ? 48.19 : (t < 56.63 ? 53.53 : 56.63))) / 0.30), {
        bg: soft ? '#38e8ff' : '#ffe14d', fg: '#10121c', tilt: soft ? 1.4 : -1.5, fs: soft ? 28 : 31,
        tag: soft ? 'REFRAME' : 'ASK YOURSELF', tagBg: '#10121c',
      });
      break;
    }
    case 's8_josh_outro': {
      // Manila Bay dawn outro: comment trigger + STANDING "Follow ka." thumb + wink rule!
      drawJosh(targetCtx, t, {
        spans: [[61.97, 70.6]],
        beats: [
          { t: 62.24, preset: 'wave', expr: 'grin' },
          { t: 63.30, preset: 'explain', expr: 'smile' },
          { t: 69.40, preset: 'thumb', expr: 'wink' },
        ],
        words: OUTRO_WORDS,
      }, 540, 1580, 1.32, cam, cfg.sunDir);
      drawSticker(targetCtx, 'MAY SITUATIONSHIP KA BA NGAYON?', 540, 415, cam, clamp01((t - 62.24) / 0.30), {
        bg: '#ff4d79', fg: '#ffffff', tilt: -1.8, fs: 32, tag: 'COMMENT BELOW', tagBg: '#10121c',
      });
      break;
    }
  }
}

function renderShotLayer(targetCtx, S, f) {
  CURF = f; CURSHOT = S.id;
  const cfg = SHOT_CFG[S.id];
  const cam = camFor(S, f);
  const im = IMGS[S.id];
  const t = f / FPS;

  targetCtx.clearRect(0, 0, W, H);

  if (S.id === 's2_daily_close') {
    renderS2Split(targetCtx, S, f, cam);
  } else {
    if (im) drawBgPlate(targetCtx, im, cam);
    else { targetCtx.fillStyle = '#0d111c'; targetCtx.fillRect(0, 0, W, H); }

    // Street-food grill smoke wisps behind characters (s4)
    if (S.id === 's4_shareable') {
      targetCtx.save();
      for (const sm of SMOKE) {
        const ph = (t * 0.35 + sm.ph) % 1;
        const x = (540 + 135 + sm.xOff + Math.sin(ph * 6 + sm.ph * 8) * 18) * RS;
        const y = (1220 - ph * 340) * RS;
        const r = (24 + ph * 58) * RS;
        targetCtx.fillStyle = `rgba(255, 224, 198, ${(0.18 * (1 - ph)).toFixed(3)})`;
        targetCtx.beginPath(); targetCtx.arc(x, y, r, 0, Math.PI * 2); targetCtx.fill();
      }
      targetCtx.restore();
    }

    // Rain streaks (s3 convenience store light rain + s5 jeepney stop heavier rain)
    if (S.id === 's3_seen_deleted' || S.id === 's5_label_fear') {
      const cnt = S.id === 's5_label_fear' ? RAIN.length : 30;
      targetCtx.save();
      targetCtx.strokeStyle = S.id === 's5_label_fear' ? 'rgba(175, 232, 255, 0.34)' : 'rgba(140, 235, 240, 0.22)';
      targetCtx.lineWidth = (S.id === 's5_label_fear' ? 2.4 : 1.7) * RS;
      for (let i = 0; i < cnt; i++) {
        const r = RAIN[i];
        const rx = r.x * W - ((t * r.sp * 110) % 140) * RS;
        const ry = ((r.y + t * r.sp) % 1.15 - 0.08) * H;
        targetCtx.beginPath(); targetCtx.moveTo(rx, ry); targetCtx.lineTo(rx - 10 * RS, ry + r.len * RS); targetCtx.stroke();
      }
      targetCtx.restore();
    }

    // Animated water shimmer glints on Manila Bay dawn (s6/s7/s8)
    if (S.id === 's6_situationship' || S.id === 's7_payoff' || S.id === 's8_josh_outro') {
      targetCtx.save();
      for (let i = 0; i < 16; i++) {
        const sy = (940 + i * 24) * RS;
        const sw = (26 + Math.sin(t * 2.8 + i * 1.3) * 18) * RS;
        const sx = (540 + Math.sin(t * 0.9 + i * 2.1) * (18 + i * 5)) * RS;
        const a = 0.22 + 0.16 * Math.sin(t * 3.4 + i);
        targetCtx.fillStyle = `rgba(255, 234, 178, ${a.toFixed(3)})`;
        targetCtx.fillRect(sx - sw / 2, sy, sw, 3.2 * RS);
      }
      targetCtx.restore();
    }

    cctx.clearRect(0, 0, W, H);
    drawActorsForShot(cctx, S, f, cam);
    cctx.save();
    cctx.globalCompositeOperation = 'source-atop';
    cctx.fillStyle = cfg.charTint;
    cctx.fillRect(0, 0, W, H);
    cctx.restore();
    targetCtx.drawImage(charCanvas, 0, 0);
  }

  // Dual complementary rim glows (city-pop cyan + coral!)
  targetCtx.save();
  targetCtx.fillStyle = cfg.tint;
  targetCtx.fillRect(0, 0, W, H);
  targetCtx.globalCompositeOperation = 'screen';
  const rg1 = targetCtx.createRadialGradient(W * 0.12, H * 0.22, W * 0.04, W * 0.35, H * 0.42, W * 0.85);
  rg1.addColorStop(0, cfg.rim); rg1.addColorStop(1, 'rgba(0,0,0,0)');
  targetCtx.fillStyle = rg1; targetCtx.fillRect(0, 0, W, H);
  const rg2 = targetCtx.createRadialGradient(W * 0.90, H * 0.28, W * 0.03, W * 0.72, H * 0.48, W * 0.80);
  rg2.addColorStop(0, cfg.rim2); rg2.addColorStop(1, 'rgba(0,0,0,0)');
  targetCtx.fillStyle = rg2; targetCtx.fillRect(0, 0, W, H);
  targetCtx.restore();

  // Floating neon bokeh light orbs
  targetCtx.save();
  for (const b of BOKEH) {
    const x = ((b.x + Math.sin(t * 0.32 + b.ph) * 0.045) % 1.05) * W;
    const y = ((b.y - t * b.sp + 2) % 0.95) * H;
    const pulse = 0.65 + 0.35 * Math.sin(t * 1.8 + b.ph);
    targetCtx.globalAlpha = b.a * pulse;
    targetCtx.fillStyle = b.col;
    targetCtx.beginPath(); targetCtx.arc(x, y, b.r * RS, 0, Math.PI * 2); targetCtx.fill();
  }
  targetCtx.restore();

  // Crisp subtle framing border vignette
  const vg = targetCtx.createRadialGradient(W * 0.5, H * 0.48, H * 0.26, W * 0.5, H * 0.5, H * 0.70);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(6, 6, 18, ${cfg.vig})`);
  targetCtx.fillStyle = vg; targetCtx.fillRect(0, 0, W, H);
}

const prevCanvas = document.createElement('canvas'); prevCanvas.width = W; prevCanvas.height = H;
const pctx = prevCanvas.getContext('2d');

// BRAND-NEW diagonal kinetic neon wipe transition between shots!
window.renderFrame = (f) => {
  const S = shotAt(f), idx = SHOTS.indexOf(S), xf = 12;
  renderShotLayer(ctx, S, f);
  if (idx > 0 && f - S.a < xf) {
    const u = smooth((f - S.a) / xf);
    renderShotLayer(pctx, SHOTS[idx - 1], f);
    const slant = W * 0.22;
    const cutX = lerp(-slant, W + slant, u);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cutX, 0); ctx.lineTo(W + slant, 0);
    ctx.lineTo(W + slant, H); ctx.lineTo(cutX - slant, H); ctx.closePath();
    ctx.clip();
    ctx.drawImage(prevCanvas, 0, 0);
    ctx.restore();
    // Glowing neon accent wipe bar
    ctx.save();
    ctx.strokeStyle = SHOT_CFG[S.id].wipeCol || '#38e8ff';
    ctx.lineWidth = 10 * RS;
    ctx.beginPath(); ctx.moveTo(cutX, 0); ctx.lineTo(cutX - slant, H); ctx.stroke();
    ctx.restore();
  }
  return true;
};

async function boot() {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  try {
    const f = new FontFace('Lilita One', 'url(./fonts/LilitaOne.ttf)');
    await f.load(); document.fonts.add(f);
  } catch (e) { console.log('font load warn:', e.message); }
  await Promise.all(Object.entries(SHOT_CFG).map(async ([id, cfg]) => { IMGS[id] = await loadImg(cfg.bg); }));
  window.TOTAL = TOTAL; window.FPS = FPS; window.SHOTS = SHOTS; window.ready = true;
}

boot().catch((e) => { window.err = String(e.message || e); console.error('HYBRID BOOT ERROR:', e); });
