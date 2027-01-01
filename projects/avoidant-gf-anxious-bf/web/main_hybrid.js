// HYBRID Compositor for "Avoidant GF and Anxious BF"
// Background = rich Blender Eevee 3D rendered plates (web/bg/bg_s*.jpg)
// Characters = smooth continuous JS procedural animation (rick.js + locked Josh Option A narrator)
// Diegetic Lilita One phone/chat/quote UI synced to exact Kuya Pedro phrases.json timestamps.
import * as T from './toon.js';
import { CAST } from '../avoidant-gf-anxious-bf_cast.js';
import { SHOTS, TOTAL, FPS, shotAt, smooth } from './story.js';

const QS = new URLSearchParams(location.search);
const RS = Math.min(1, Math.max(0.25, parseFloat(QS.get('res') || '1')));
const W = Math.round(1080 * RS), H = QS.get('h') ? parseInt(QS.get('h')) : Math.round(1920 * RS);
const canvas = document.getElementById('c');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const charCanvas = document.createElement('canvas'); charCanvas.width = W; charCanvas.height = H;
const cctx = charCanvas.getContext('2d');

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => { const per = 56 + (seed * 19) % 31, ph = (f + seed * 11) % per; return ph < 2 ? 1 : (ph === 2 ? 0.45 : 0); };

// Exact waveform-refined word timings for locked Josh Option A narrator
const INTRO_WORDS = [
  {w:'Hi,',t0:0.0,t1:0.503},{w:"I'm",t0:0.692,t1:1.17},{w:'Josh.',t0:1.17,t1:1.351},
  {w:'Kailan',t0:1.845,t1:2.15},{w:'ba',t0:2.15,t1:2.35},{w:'naging',t0:2.35,t1:2.62},
  {w:'masama',t0:2.62,t1:3.152},{w:'ang',t0:3.152,t1:3.222},{w:'magtanong',t0:3.222,t1:3.73},
  {w:'kung',t0:3.73,t1:3.8},{w:'okay',t0:3.8,t1:4.07},{w:'pa',t0:4.07,t1:4.376},{w:'kayo?',t0:4.376,t1:4.446},
];
const OUTRO_WORDS = [
  {w:'Ikaw',t0:69.687,t1:70.061},{w:'si',t0:70.209,t1:70.4},{w:'Camille',t0:70.4,t1:70.63},
  {w:'ka',t0:70.63,t1:70.92},{w:'ba',t0:70.92,t1:70.99},{w:'na',t0:70.99,t1:71.29},
  {w:'nananahimik,',t0:71.29,t1:71.908},{w:'o',t0:72.225,t1:72.37},{w:'si',t0:72.37,t1:72.59},
  {w:'Rafael',t0:72.59,t1:72.867},{w:'na',t0:72.867,t1:73.15},{w:'naghihintay?',t0:73.15,t1:73.67},
  {w:'Follow',t0:74.161,t1:74.49},{w:'ka.',t0:74.49,t1:74.735},
];

// Shot-level plate + camera flight + lighting match
const SHOT_CFG = {
  s1_josh_hook: {
    bg: './bg/bg_s1_josh_dusk.jpg',
    camA: { z: 1.07, ox: -12, oy: -6, rot: -0.35 },
    camB: { z: 1.19, ox: 10, oy: -28, rot: 0.45 },
    tint: 'rgba(255, 198, 148, 0.08)',
    charTint: 'rgba(255, 218, 174, 0.10)',
    rim: 'rgba(255, 206, 138, 0.22)',
    sunDir: -0.55,
    dustCol: 'rgba(255, 224, 165, ',
    vig: 0.24,
  },
  s2_rafael_wait: {
    bg: './bg/bg_s2_rafael_night.jpg',
    camA: { z: 1.07, ox: -18, oy: -4, rot: -0.4 },
    camB: { z: 1.18, ox: 8, oy: -24, rot: 0.35 },
    tint: 'rgba(34, 68, 136, 0.18)',
    charTint: 'rgba(108, 148, 224, 0.17)',
    rim: 'rgba(255, 188, 112, 0.18)',
    sunDir: -0.45,
    dustCol: 'rgba(165, 205, 255, ',
    vig: 0.34,
  },
  s3_rafael_send: {
    bg: './bg/bg_s2_rafael_night.jpg',
    camA: { z: 1.14, ox: 10, oy: -22, rot: 0.4 },
    camB: { z: 1.25, ox: -12, oy: -38, rot: -0.45 },
    tint: 'rgba(28, 56, 122, 0.21)',
    charTint: 'rgba(104, 144, 222, 0.19)',
    rim: 'rgba(140, 190, 255, 0.20)',
    sunDir: -0.35,
    dustCol: 'rgba(165, 205, 255, ',
    vig: 0.38,
  },
  s4_shareable_quote: {
    bg: './bg/bg_s4_cafe_dusk.jpg',
    camA: { z: 1.07, ox: 16, oy: -6, rot: 0.3 },
    camB: { z: 1.18, ox: -10, oy: -24, rot: -0.35 },
    tint: 'rgba(255, 178, 108, 0.11)',
    charTint: 'rgba(255, 208, 154, 0.13)',
    rim: 'rgba(255, 210, 132, 0.22)',
    sunDir: 0.48,
    dustCol: 'rgba(255, 222, 156, ',
    vig: 0.26,
  },
  s5_camille_quiet: {
    bg: './bg/bg_s3_camille_quiet.jpg',
    camA: { z: 1.07, ox: -14, oy: -6, rot: -0.35 },
    camB: { z: 1.19, ox: 12, oy: -26, rot: 0.4 },
    tint: 'rgba(92, 82, 148, 0.14)',
    charTint: 'rgba(176, 166, 224, 0.14)',
    rim: 'rgba(255, 194, 156, 0.18)',
    sunDir: -0.5,
    dustCol: 'rgba(205, 210, 255, ',
    vig: 0.30,
  },
  s6_chase_distance: {
    bg: './bg/bg_s5_sunset_bench.jpg',
    camA: { z: 1.06, ox: -20, oy: -4, rot: -0.3 },
    camB: { z: 1.19, ox: 16, oy: -18, rot: 0.4 },
    tint: 'rgba(255, 144, 82, 0.14)',
    charTint: 'rgba(255, 184, 126, 0.15)',
    rim: 'rgba(255, 210, 130, 0.26)',
    sunDir: 0.65,
    dustCol: 'rgba(255, 222, 148, ',
    vig: 0.24,
  },
  s7_both_afraid: {
    bg: './bg/bg_s4_cafe_dusk.jpg',
    camA: { z: 1.12, ox: -12, oy: -12, rot: 0.3 },
    camB: { z: 1.06, ox: 10, oy: -6, rot: -0.3 }, // gentle pull-back for emotional reveal!
    tint: 'rgba(255, 182, 118, 0.10)',
    charTint: 'rgba(255, 212, 164, 0.12)',
    rim: 'rgba(255, 212, 138, 0.20)',
    sunDir: 0.42,
    dustCol: 'rgba(255, 224, 162, ',
    vig: 0.24,
  },
  s8_calm_payoff: {
    bg: './bg/bg_s5_sunset_bench.jpg',
    camA: { z: 1.08, ox: 12, oy: -8, rot: -0.3 },
    camB: { z: 1.19, ox: -8, oy: -24, rot: 0.35 },
    tint: 'rgba(255, 174, 108, 0.10)',
    charTint: 'rgba(255, 204, 148, 0.12)',
    rim: 'rgba(255, 224, 148, 0.26)',
    sunDir: 0.55,
    dustCol: 'rgba(255, 232, 165, ',
    vig: 0.20,
  },
  s9_josh_outro: {
    bg: './bg/bg_s5_sunset_bench.jpg',
    camA: { z: 1.11, ox: -10, oy: -12, rot: 0.28 },
    camB: { z: 1.22, ox: 8, oy: -28, rot: -0.32 },
    tint: 'rgba(255, 170, 102, 0.08)',
    charTint: 'rgba(255, 208, 152, 0.10)',
    rim: 'rgba(255, 226, 152, 0.24)',
    sunDir: 0.50,
    dustCol: 'rgba(255, 234, 170, ',
    vig: 0.20,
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

// Foreground atmospheric dust motes
const DUST = Array.from({ length: 44 }, (_, i) => ({
  x: ((i * 73.13) % 100) / 100,
  y: ((i * 41.77 + 17) % 100) / 100,
  r: 1.8 + (i % 5) * 1.1,
  sp: 0.010 + (i % 7) * 0.004,
  ph: i * 1.37,
  a: 0.14 + (i % 4) * 0.06,
}));

// Subtle animated rain streaks for S5 rainy window
const RAIN = Array.from({ length: 34 }, (_, i) => ({
  x: 0.20 + ((i * 19.3) % 60) / 100,
  y: ((i * 31.7) % 100) / 100,
  len: 42 + (i % 5) * 16,
  sp: 0.95 + (i % 4) * 0.22,
}));

function camFor(S, f) {
  const cfg = SHOT_CFG[S.id];
  const dur = Math.max(1, S.b - S.a);
  const u = clamp01((f - S.a) / dur);
  const k = 0.42 * u + 0.58 * smooth(u);
  const hx = Math.sin(f * 0.072) * 13 + Math.sin(f * 0.21) * 3.6;
  const hy = Math.cos(f * 0.061 + 1.1) * 10.5 + Math.sin(f * 0.17) * 3.0;
  const hr = Math.sin(f * 0.048) * 0.75;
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

function drawContactShadow(targetCtx, x, y, w, h, sunDir = 0.5, alpha = 0.38) {
  targetCtx.save();
  const tailX = x + sunDir * w * 0.42;
  const gradTail = targetCtx.createRadialGradient(tailX, y + h * 0.12, w * 0.08, tailX, y + h * 0.12, w * 0.92);
  gradTail.addColorStop(0, `rgba(12, 10, 18, ${alpha * 0.55})`);
  gradTail.addColorStop(1, 'rgba(12, 10, 18, 0)');
  targetCtx.fillStyle = gradTail;
  targetCtx.beginPath(); targetCtx.ellipse(tailX, y + h * 0.14, w * 0.95, h * 0.46, 0, 0, Math.PI * 2); targetCtx.fill();
  const grad = targetCtx.createRadialGradient(x, y, w * 0.05, x, y, w * 0.58);
  grad.addColorStop(0, `rgba(10, 8, 16, ${alpha})`);
  grad.addColorStop(0.65, `rgba(10, 8, 16, ${alpha * 0.48})`);
  grad.addColorStop(1, 'rgba(10, 8, 16, 0)');
  targetCtx.fillStyle = grad;
  targetCtx.beginPath(); targetCtx.ellipse(x, y, w * 0.62, h * 0.32, 0, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.restore();
}

let CURF = 0, CURSHOT = "";
const SMOOTH_STATE = new Map();
const _poseKey = (p) => JSON.stringify(p ?? null);
// Smooth character animation (like the Josh narrator's continuous state): when a story
// character's pose/expression switches, blend arm poses over 10 frames (@30fps), ease
// look/headTilt, and pass exprBlend to face() so brows morph instead of popping.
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
  if (shadow) drawContactShadow(targetCtx, pt.x, pt.y + 4 * pt.s, 118 * scale * pt.s, 36 * scale * pt.s, sunDir, opts.shadowA ?? 0.38);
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
  drawContactShadow(targetCtx, pt.x, pt.y + 5 * pt.s, 155 * scale * pt.s, 44 * scale * pt.s, sunDir, 0.40);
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

function drawBubble(targetCtx, text, sub, x, y, cam, opts = {}) {
  const p = clamp01(opts.pop ?? 1);
  const sc = p < 1 ? (1 + Math.sin(p * Math.PI) * 0.12) * Math.min(1, p * 1.15) : 1;
  const pt = worldToScreen(x, y, cam);
  const w = (opts.w || 460) * pt.s, h = (opts.h || 126) * pt.s;
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y);
  targetCtx.scale(sc, sc);
  targetCtx.globalAlpha = clamp01((opts.alpha ?? 1) * (p * 1.4));
  targetCtx.shadowColor = 'rgba(10, 14, 24, 0.34)';
  targetCtx.shadowBlur = 18 * pt.s;
  targetCtx.shadowOffsetY = 8 * pt.s;
  targetCtx.fillStyle = opts.bg || '#f7fbff';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2, -h / 2, w, h, 28 * pt.s); targetCtx.fill();
  targetCtx.shadowColor = 'transparent';
  targetCtx.lineWidth = 6 * pt.s; targetCtx.strokeStyle = opts.stroke || '#1d2638'; targetCtx.stroke();
  if (opts.tail !== false) {
    const td = opts.tailDir || -1;
    targetCtx.fillStyle = opts.bg || '#f7fbff';
    targetCtx.beginPath();
    targetCtx.moveTo(td * 28 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.lineTo(td * 48 * pt.s, h / 2 + 26 * pt.s);
    targetCtx.lineTo(td * 6 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.closePath(); targetCtx.fill(); targetCtx.stroke();
    targetCtx.beginPath();
    targetCtx.moveTo(td * 10 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.lineTo(td * 26 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.lineWidth = 8 * pt.s; targetCtx.strokeStyle = opts.bg || '#f7fbff'; targetCtx.stroke();
  }
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle';
  targetCtx.fillStyle = opts.fg || '#161f2e';
  targetCtx.font = `400 ${Math.round((opts.fontSize || 34) * pt.s)}px "Lilita One", sans-serif`;
  targetCtx.fillText(text, 0, sub ? -14 * pt.s : 2 * pt.s);
  if (sub) {
    targetCtx.fillStyle = opts.subFg || '#4f627d';
    targetCtx.font = `400 ${Math.round((opts.subSize || 23) * pt.s)}px "Lilita One", sans-serif`;
    targetCtx.fillText(sub, 0, 26 * pt.s);
  }
  targetCtx.restore();
}

function drawBadge(targetCtx, text, x, y, cam, alpha, borderCol = '#ffd166') {
  if (alpha <= 0.01) return;
  const pt = worldToScreen(x, y, cam);
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y);
  targetCtx.scale(pt.s, pt.s);
  targetCtx.globalAlpha = alpha;
  targetCtx.font = '400 32px "Lilita One", sans-serif';
  const tw = targetCtx.measureText(text).width + 48;
  targetCtx.fillStyle = 'rgba(18, 14, 26, 0.78)';
  targetCtx.beginPath(); targetCtx.roundRect(-tw / 2, -28, tw, 56, 28); targetCtx.fill();
  targetCtx.lineWidth = 3.5; targetCtx.strokeStyle = borderCol; targetCtx.stroke();
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle';
  targetCtx.fillStyle = '#fff8eb'; targetCtx.fillText(text, 0, 1);
  targetCtx.restore();
}

// Diegetic floating phone UI for S2/S3 (Camille Online -> Seen -> typing -> sent -> regret)
function drawRafaelPhone(targetCtx, t, x, y, cam) {
  const pt = worldToScreen(x, y, cam);
  const floatY = Math.sin(t * 2.3) * 7 * pt.s;
  const pop = clamp01((t - 5.8) / 0.35);
  const sc = (0.86 + 0.14 * smooth(pop)) * pt.s;
  const w = 330, h = 470;
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + floatY);
  targetCtx.rotate(Math.sin(t * 1.2) * 0.02);
  targetCtx.scale(sc, sc);
  targetCtx.globalAlpha = pop;
  targetCtx.shadowColor = 'rgba(0, 12, 32, 0.56)';
  targetCtx.shadowBlur = 32; targetCtx.shadowOffsetY = 12;
  targetCtx.fillStyle = '#151b26';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2, -h / 2, w, h, 36); targetCtx.fill();
  targetCtx.shadowColor = 'transparent';
  targetCtx.lineWidth = 4; targetCtx.strokeStyle = '#3f5170'; targetCtx.stroke();
  // screen
  targetCtx.fillStyle = '#0f1724';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 12, -h / 2 + 18, w - 24, h - 36, 26); targetCtx.fill();
  // header with green Online dot
  targetCtx.fillStyle = '#1d2d44';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 12, -h / 2 + 18, w - 24, 66, [26, 26, 0, 0]); targetCtx.fill();
  targetCtx.fillStyle = '#9e4259';
  targetCtx.beginPath(); targetCtx.arc(-w / 2 + 48, -h / 2 + 51, 18, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.fillStyle = '#fff'; targetCtx.font = '400 22px "Lilita One", sans-serif';
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle'; targetCtx.fillText('C', -w / 2 + 48, -h / 2 + 52);
  // online dot
  targetCtx.fillStyle = '#38d36f';
  targetCtx.beginPath(); targetCtx.arc(-w / 2 + 62, -h / 2 + 64, 6.5, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.lineWidth = 2; targetCtx.strokeStyle = '#1d2d44'; targetCtx.stroke();
  targetCtx.textAlign = 'left'; targetCtx.fillStyle = '#eef4ff'; targetCtx.font = '400 24px "Lilita One", sans-serif';
  targetCtx.fillText('Camille', -w / 2 + 78, -h / 2 + 44);
  targetCtx.fillStyle = '#6fe397'; targetCtx.font = '400 16px "Lilita One", sans-serif';
  targetCtx.fillText('Active now', -w / 2 + 78, -h / 2 + 67);

  // Previous sent chat (9:00 PM)
  if (t >= 8.8) {
    const bp = smooth(clamp01((t - 8.8) / 0.3));
    targetCtx.save(); targetCtx.globalAlpha = bp;
    targetCtx.fillStyle = '#2d6fe8';
    targetCtx.beginPath(); targetCtx.roundRect(w / 2 - 236, -h / 2 + 102, 212, 82, 18); targetCtx.fill();
    targetCtx.fillStyle = '#ffffff'; targetCtx.font = '400 21px "Lilita One", sans-serif';
    targetCtx.textAlign = 'left';
    targetCtx.fillText('Kamusta ka?', w / 2 - 220, -h / 2 + 130);
    targetCtx.fillText('Kumain ka na?', w / 2 - 220, -h / 2 + 158);
    targetCtx.fillStyle = '#8aa4c9'; targetCtx.font = '400 15px "Lilita One", sans-serif';
    targetCtx.textAlign = 'right';
    targetCtx.fillText(t >= 13.3 ? 'Seen · 11:00 PM' : 'Sent · 8:00 PM', w / 2 - 28, -h / 2 + 202);
    targetCtx.restore();
  }

  // Second sent bubble ("Sorry kung makulit ako. Busy ka ba?") at t >= 19.95
  if (t >= 19.95) {
    const sp = smooth(clamp01((t - 19.95) / 0.25));
    targetCtx.save(); targetCtx.globalAlpha = sp;
    targetCtx.fillStyle = '#2d6fe8';
    targetCtx.beginPath(); targetCtx.roundRect(w / 2 - 252, -h / 2 + 226, 228, 86, 18); targetCtx.fill();
    targetCtx.fillStyle = '#ffffff'; targetCtx.font = '400 20px "Lilita One", sans-serif';
    targetCtx.textAlign = 'left';
    targetCtx.fillText('Sorry kung makulit', w / 2 - 236, -h / 2 + 256);
    targetCtx.fillText('ako. Busy ka ba?', w / 2 - 236, -h / 2 + 284);
    targetCtx.fillStyle = '#ffb3b3'; targetCtx.font = '400 16px "Lilita One", sans-serif';
    targetCtx.textAlign = 'right';
    targetCtx.fillText(t >= 21.4 ? 'Delivered' : 'Sending...', w / 2 - 28, -h / 2 + 332);
    targetCtx.restore();
  }

  // Composer box (live typing at 15.6..19.9)
  targetCtx.fillStyle = '#1b2638';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 24, h / 2 - 74, w - 48, 46, 22); targetCtx.fill();
  targetCtx.textAlign = 'left'; targetCtx.font = '400 18px "Lilita One", sans-serif';
  let draft = 'Message...', dcol = '#637693';
  if (t >= 15.6 && t < 19.95) {
    const full = 'Sorry kung makulit ako...';
    const n = Math.max(1, Math.min(full.length, Math.floor((t - 15.6) * 8)));
    draft = full.slice(0, n) + '|'; dcol = '#e8f1ff';
  }
  targetCtx.fillStyle = dcol;
  targetCtx.fillText(draft, -w / 2 + 40, h / 2 - 50);
  targetCtx.restore();
}

function drawActorsForShot(targetCtx, S, f, cam) {
  const t = f / FPS;
  const B = (seed) => blinkAt(f, seed);
  const breath = (seed, amp = 5.5) => Math.sin(t * 2.4 + seed) * amp;
  const cfg = SHOT_CFG[S.id];

  switch (S.id) {
    case 's1_josh_hook': {
      drawJosh(targetCtx, t, {
        spans: [[0, 5.1]],
        beats: [
          { t: 0.0, preset: 'wave', expr: 'grin' },
          { t: 1.84, preset: 'explain', expr: 'curious' },
          { t: 3.4, preset: 'think', expr: 'think' },
        ],
        words: INTRO_WORDS,
      }, 540, 1555, 1.32, cam, cfg.sunDir);
      break;
    }
    case 's2_rafael_wait': {
      // Rafael waiting 11pm in blue-night bedroom, staring at phone
      const rExpr = t < 13.3 ? 'nervous' : 'shock';
      const rOpts = t < 13.3
        ? { R: 'holdUp', propR: 'phone', L: 'hang', look: -0.45, headTilt: q(Math.sin(t * 1.6) * 2.5, 1) }
        : { R: 'holdUp', propR: 'phone', L: 'chin', look: -0.5, headTilt: -3.5 };
      drawRick(targetCtx, 'rafael', { expr: rExpr, blink: B(5), ...rOpts, bobPx: breath(1, 5) }, 745, 1545, 1.12, cam, cfg.sunDir);
      drawRafaelPhone(targetCtx, t, 290, 825, cam);
      if (t >= 13.4) {
        drawBadge(targetCtx, 'SEEN · WALANG REPLY', 540, 440, cam, clamp01((t - 13.4) / 0.25), '#ff8fa3');
      }
      break;
    }
    case 's3_rafael_send': {
      // Closer push-in: typing -> send -> instant regret -> overthinking
      let expr = 'think', opts = {};
      if (t < 19.95) {
        expr = 'think'; opts = { R: 'holdUp', propR: 'phone', L: 'hold', look: -0.45, headTilt: 3.5 };
      } else if (t < 23.0) {
        expr = 'shock'; opts = { R: 'hold', propR: 'phone', L: 'mouth', look: -0.35, headTilt: -3.0 };
      } else {
        expr = 'nervous'; opts = { R: 'hold', propR: 'phone', L: 'chin', look: -0.25, headTilt: q(Math.sin(t * 1.8) * 3.0, 1) };
      }
      drawRick(targetCtx, 'rafael', { expr, blink: B(5), ...opts, bobPx: breath(2, 5.5) }, 735, 1555, 1.18, cam, cfg.sunDir);
      drawRafaelPhone(targetCtx, t, 295, 820, cam);
      if (t >= 23.3) {
        drawBubble(targetCtx, '“May mali ba ako?”', 'Overthinking · 11:02 PM', 455, 450, cam, {
          pop: clamp01((t - 23.3) / 0.35), bg: '#202c44', fg: '#f4f8ff', subFg: '#90a9d4', stroke: '#7ca7f5', w: 430, h: 112, tailDir: 1, fontSize: 32,
        });
      }
      break;
    }
    case 's4_shareable_quote': {
      // Warm amber Pinoy cafe: Rafael + early shareable quote!
      const expr = t < 31.2 ? 'think' : 'nervous';
      const opts = t < 31.2
        ? { L: 'hip', R: 'hang', look: 0.25, headTilt: q(Math.sin(t * 1.3) * 2.0, 1) }
        : { L: 'hang', R: 'chin', look: -0.25, headTilt: 3.5 };
      drawRick(targetCtx, 'rafael', { expr, blink: B(5), ...opts, bobPx: breath(3, 5) }, 540, 1565, 1.16, cam, cfg.sunDir);
      drawBadge(
        targetCtx,
        t < 31.2 ? 'HINDI "CLINGY"' : 'TAKOT LANG MAPAGOD KAKAHULA',
        540, 495, cam, clamp01((t - 28.3) / 0.3), '#ffd166'
      );
      break;
    }
    case 's5_camille_quiet': {
      // Quiet rainy lavender window alcove: Camille overwhelmed & guarding herself
      const expr = t < 37.8 ? 'think' : (t < 40.6 ? 'bored' : 'think');
      const opts = t < 37.8
        ? { R: 'hold', propR: 'phone', L: 'chin', look: -0.45, headTilt: -3.5 }
        : { L: 'cross', R: 'cross', look: -0.4, headTilt: q(-2 + Math.sin(t * 1.2) * 1.8, 1) };
      drawRick(targetCtx, 'camille', { expr, blink: B(3), ...opts, bobPx: breath(4, 5) }, 540, 1555, 1.18, cam, cfg.sunDir);
      if (t >= 40.5) {
        drawBadge(targetCtx, 'MAS LIGTAS MANAHIMIK', 540, 480, cam, clamp01((t - 40.5) / 0.3), '#d4b8ff');
      }
      break;
    }
    case 's6_chase_distance': {
      // Golden sunset baywalk: chase vs distance dynamic!
      const p1 = smooth(clamp01((t - 43.45) / 8.2));
      const rafX = lerp(240, 415, p1);
      const camX = lerp(635, 815, p1);
      drawRick(targetCtx, 'rafael', {
        expr: t < 47.6 ? 'nervous' : 'shock',
        blink: B(5), walk: q((t * 1.2) % 1, 3),
        R: 'hold', propR: 'phone', L: 'hang', look: 0.45,
      }, rafX, 1550, 1.08, cam, cfg.sunDir);
      drawRick(targetCtx, 'camille', {
        expr: t < 47.6 ? 'neutral' : 'think',
        blink: B(3), walk: q(((t + 0.3) * 1.05) % 1, 3),
        L: 'cross', R: 'cross', look: -0.35, headTilt: -2,
      }, camX, 1535, 1.02, cam, cfg.sunDir);
      drawBadge(
        targetCtx,
        t < 47.6 ? 'HUMAHABOL ↔ LUMALAYO' : 'LALONG KINAKABAHAN',
        540, 455, cam, clamp01((t - 43.7) / 0.3), '#ffd166'
      );
      break;
    }
    case 's7_both_afraid': {
      // Warm cafe dusk two-shot: balanced empathy twist
      const cExpr = t < 57.2 ? 'think' : 'smile';
      const rExpr = t < 60.2 ? 'think' : 'smile';
      drawRick(targetCtx, 'camille', {
        expr: cExpr, blink: B(3),
        L: t < 57.2 ? 'cross' : 'hang',
        R: t < 57.2 ? 'cross' : 'hold', propR: t >= 57.2 ? 'phone' : null,
        look: 0.3, headTilt: q(Math.sin(t * 1.1) * 1.6, 1), bobPx: breath(5, 4.5),
      }, 355, 1565, 1.08, cam, cfg.sunDir);
      drawRick(targetCtx, 'rafael', {
        expr: rExpr, blink: B(5),
        L: t < 60.2 ? 'hip' : 'hang', R: 'hang',
        look: -0.3, headTilt: q(Math.sin(t * 1.2 + 1) * 1.6, 1), bobPx: breath(6, 4.5),
      }, 725, 1565, 1.10, cam, cfg.sunDir);
      const pill = t < 57.2 ? 'PAREHONG TAKOT MASAKTAN' : (t < 60.2 ? 'TAHIMIK ≠ HINDI NAGMAMAHAL' : 'NAGTATANONG ≠ DESPERADO');
      drawBadge(targetCtx, pill, 540, 460, cam, clamp01((t - 51.9) / 0.3), '#ffd166');
      break;
    }
    case 's8_calm_payoff': {
      // Golden sunset bench: simple reassurance text brings both calm!
      const close = smooth(clamp01((t - 63.0) / 5.5));
      drawRick(targetCtx, 'camille', {
        expr: t < 67.2 ? 'smile' : 'beam', blink: B(3),
        R: 'hold', propR: 'phone', L: 'hang', look: 0.35, bobPx: breath(7, 4.5),
      }, lerp(360, 405, close), 1560, 1.10, cam, cfg.sunDir);
      drawRick(targetCtx, 'rafael', {
        expr: t < 67.2 ? 'smile' : 'beam', blink: B(5),
        L: 'hang', R: 'hip', look: -0.35, bobPx: breath(8, 4.5),
      }, lerp(720, 675, close), 1560, 1.12, cam, cfg.sunDir);
      if (t >= 63.8) {
        drawBubble(targetCtx, '“Okay ako,”', 'bukas tayo mag-usap.', 540, 560, cam, {
          pop: (t - 63.8) / 0.35, bg: '#fff8ea', fg: '#2b1f1c', subFg: '#7d5242', stroke: '#e8a33d', w: 460, h: 128, tailDir: -1, fontSize: 38,
        });
      }
      break;
    }
    case 's9_josh_outro': {
      // Golden sunset outro: comment trigger + STANDING "Follow ka." thumb + wink rule!
      drawJosh(targetCtx, t, {
        spans: [[69.4, 75.1]],
        beats: [
          { t: 69.5, preset: 'wave', expr: 'grin' },
          { t: 70.6, preset: 'explain', expr: 'smile' },
          { t: 73.95, preset: 'thumb', expr: 'wink' },
        ],
        words: OUTRO_WORDS,
      }, 540, 1565, 1.32, cam, cfg.sunDir);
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
  if (im) drawBgPlate(targetCtx, im, cam);
  else { targetCtx.fillStyle = '#181a24'; targetCtx.fillRect(0, 0, W, H); }

  // Soft animated rain overlay inside S5 rainy alcove
  if (S.id === 's5_camille_quiet') {
    targetCtx.save();
    targetCtx.strokeStyle = 'rgba(195, 210, 255, 0.24)';
    targetCtx.lineWidth = 2.0 * RS;
    for (const r of RAIN) {
      const rx = r.x * W;
      const ry = ((r.y + t * r.sp) % 1.15 - 0.1) * H * 0.72;
      targetCtx.beginPath(); targetCtx.moveTo(rx, ry); targetCtx.lineTo(rx - 4 * RS, ry + r.len * RS); targetCtx.stroke();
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

  // Unified wash + directional rim glow
  targetCtx.save();
  targetCtx.fillStyle = cfg.tint;
  targetCtx.fillRect(0, 0, W, H);
  const rg = targetCtx.createRadialGradient(W * (cfg.sunDir > 0 ? 0.82 : 0.18), H * 0.22, W * 0.04, W * 0.5, H * 0.45, W * 0.95);
  rg.addColorStop(0, cfg.rim); rg.addColorStop(1, 'rgba(0,0,0,0)');
  targetCtx.globalCompositeOperation = 'screen';
  targetCtx.fillStyle = rg; targetCtx.fillRect(0, 0, W, H);
  targetCtx.restore();

  // Foreground drifting dust motes
  targetCtx.save();
  for (const d of DUST) {
    const x = ((d.x + Math.sin(t * 0.35 + d.ph) * 0.048 + t * d.sp * 0.55) % 1.1 - 0.05) * W;
    const y = ((d.y - t * d.sp + 2) % 1.1 - 0.05) * H;
    const pulse = 0.65 + 0.35 * Math.sin(t * 1.9 + d.ph);
    targetCtx.fillStyle = `${cfg.dustCol}${(d.a * pulse).toFixed(3)})`;
    targetCtx.beginPath(); targetCtx.arc(x, y, d.r * RS, 0, Math.PI * 2); targetCtx.fill();
  }
  targetCtx.restore();

  // Subtle cinematic vignette
  const vg = targetCtx.createRadialGradient(W * 0.5, H * 0.48, H * 0.24, W * 0.5, H * 0.5, H * 0.66);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(10, 8, 16, ${cfg.vig})`);
  targetCtx.fillStyle = vg; targetCtx.fillRect(0, 0, W, H);
}

const prevCanvas = document.createElement('canvas'); prevCanvas.width = W; prevCanvas.height = H;
const pctx = prevCanvas.getContext('2d');

window.renderFrame = (f) => {
  const S = shotAt(f), idx = SHOTS.indexOf(S), xf = 12;
  renderShotLayer(ctx, S, f);
  if (idx > 0 && f - S.a < xf) {
    const u = smooth((f - S.a) / xf);
    renderShotLayer(pctx, SHOTS[idx - 1], f);
    ctx.save(); ctx.globalAlpha = 1 - u; ctx.drawImage(prevCanvas, 0, 0); ctx.restore();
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
