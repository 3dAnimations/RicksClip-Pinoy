// HYBRID Compositor for "Paano Kung Ikaw Pala Ang Emotionally Unavailable?"
// Background = rich Blender Eevee 3D rendered plates (web/bg/bg_*.jpg)
// Characters = smooth continuous JS procedural animation (rick.js + locked josh_brand.js)
// Integrated with matched ambient tint, ground contact shadows, directional rim glow,
// diegetic Lilita One phone/chat props synced to phrases.json, and unified foreground dust/bloom.
import * as T from './toon.js';
import { CAST } from '../ikaw-ang-emotionally-unavailable_cast.js';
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
const blinkAt = (f, seed) => { const per = 54 + (seed * 17) % 33, ph = (f + seed * 13) % per; return ph < 2 ? 1 : (ph === 2 ? 0.45 : 0); };

// Word-synced arrays for locked Josh Option A narrator (real Kuya Pedro timestamps)
const INTRO_WORDS = [
  {w:'Hi,',t0:0.000,t1:0.327},{w:"I'm",t0:0.635,t1:1.050},{w:'Josh.',t0:1.050,t1:1.213},
  {w:'Sabi',t0:1.803,t1:2.241},{w:'mo,',t0:2.241,t1:2.460},{w:'cold',t0:2.614,t1:3.010},
  {w:'siya.',t0:3.010,t1:3.192},{w:'Pero',t0:3.737,t1:3.980},{w:'tuwing',t0:3.980,t1:4.360},
  {w:'may',t0:4.360,t1:4.509},{w:'lumalapit',t0:4.509,t1:5.211},{w:"sa'yo...",t0:5.211,t1:5.281},
  {w:'ikaw',t0:5.794,t1:6.179},{w:'ang',t0:6.179,t1:6.430},{w:'unang',t0:6.430,t1:6.756},
  {w:'lumalayo.',t0:6.756,t1:7.334},{w:'Paano',t0:7.878,t1:8.240},{w:'kung',t0:8.240,t1:8.310},
  {w:'ikaw',t0:8.310,t1:8.550},{w:'pala',t0:8.550,t1:8.840},{w:'ang',t0:8.840,t1:9.180},
  {w:'emotionally',t0:9.180,t1:10.090},{w:'unavailable?',t0:10.090,t1:10.548},
];
const OUTRO_WORDS = [
  {w:'Ikaw',t0:59.607,t1:60.120},{w:'ba',t0:60.120,t1:60.320},{w:'ikaw',t0:60.520,t1:60.690},
  {w:'rin',t0:60.690,t1:61.110},{w:'ba',t0:61.110,t1:61.180},{w:'ang',t0:61.180,t1:61.490},
  {w:'unang',t0:61.490,t1:61.775},{w:'lumalayo?',t0:61.775,t1:62.367},{w:'Araw-araw',t0:62.805,t1:63.470},
  {w:'tayong',t0:63.470,t1:63.780},{w:'mag-usap',t0:63.780,t1:64.370},{w:'tungkol',t0:64.370,t1:64.540},
  {w:'sa',t0:64.540,t1:64.740},{w:'relasyon.',t0:64.740,t1:65.350},{w:'Follow',t0:65.815,t1:66.120},
  {w:'ka.',t0:66.120,t1:66.286},
];

// Shot-level Blender plate + virtual camera + lighting match configuration.
// Coordinates are in logical 1080x1920 space (auto-scaled by RS).
const SHOT_CFG = {
  s1_josh_hook: {
    bg: './bg/bg_s1_kwartho_cozy.jpg',
    camA: { z: 1.08, ox: -14, oy: -8, rot: -0.35 },
    camB: { z: 1.18, ox: 8, oy: -28, rot: 0.45 },
    tint: 'rgba(255, 214, 160, 0.10)',
    charTint: 'rgba(255, 224, 178, 0.10)',
    rim: 'rgba(255, 220, 155, 0.20)',
    sunDir: 0.55,
    dustCol: 'rgba(255, 228, 170, ',
    vig: 0.24,
  },
  s2_krista_text: {
    bg: './bg/bg_s2_krista_desk.jpg',
    camA: { z: 1.08, ox: 18, oy: -12, rot: 0.3 },
    camB: { z: 1.17, ox: -8, oy: -22, rot: -0.35 },
    tint: 'rgba(255, 210, 155, 0.08)',
    charTint: 'rgba(255, 224, 180, 0.09)',
    rim: 'rgba(255, 212, 150, 0.18)',
    sunDir: 0.45,
    dustCol: 'rgba(255, 226, 172, ',
    vig: 0.26,
  },
  s3_paolo_seen: {
    bg: './bg/bg_s3_paolo_bed.jpg',
    camA: { z: 1.08, ox: -16, oy: -6, rot: -0.45 },
    camB: { z: 1.20, ox: 12, oy: -30, rot: 0.40 },
    tint: 'rgba(42, 74, 138, 0.18)',
    charTint: 'rgba(110, 150, 220, 0.16)',
    rim: 'rgba(255, 195, 120, 0.16)',
    sunDir: -0.45,
    dustCol: 'rgba(175, 210, 255, ',
    vig: 0.34,
  },
  s4_paolo_busy: {
    bg: './bg/bg_s4_paolo_desk.jpg',
    camA: { z: 1.07, ox: 14, oy: -10, rot: 0.35 },
    camB: { z: 1.21, ox: -10, oy: -34, rot: -0.40 },
    tint: 'rgba(38, 66, 128, 0.20)',
    charTint: 'rgba(105, 148, 225, 0.18)',
    rim: 'rgba(130, 185, 255, 0.18)',
    sunDir: -0.35,
    dustCol: 'rgba(165, 205, 255, ',
    vig: 0.36,
  },
  s5_signs_walk: {
    bg: './bg/bg_s5_daan_sunset.jpg',
    camA: { z: 1.08, ox: -22, oy: -6, rot: -0.35 },
    camB: { z: 1.22, ox: 20, oy: -18, rot: 0.45 },
    tint: 'rgba(255, 152, 92, 0.14)',
    charTint: 'rgba(255, 178, 118, 0.15)',
    rim: 'rgba(255, 205, 130, 0.24)',
    sunDir: 0.72,
    dustCol: 'rgba(255, 218, 145, ',
    vig: 0.26,
  },
  s6_payoff: {
    bg: './bg/bg_s6_park_day.jpg',
    camA: { z: 1.06, ox: -12, oy: -8, rot: -0.28 },
    camB: { z: 1.18, ox: 10, oy: -24, rot: 0.35 },
    tint: 'rgba(255, 228, 180, 0.06)',
    charTint: 'rgba(255, 232, 192, 0.08)',
    rim: 'rgba(255, 225, 168, 0.16)',
    sunDir: 0.58,
    dustCol: 'rgba(255, 236, 185, ',
    vig: 0.20,
  },
  s7_outro: {
    bg: './bg/bg_s7_park_outro.jpg',
    camA: { z: 1.07, ox: 12, oy: -10, rot: 0.3 },
    camB: { z: 1.19, ox: -8, oy: -26, rot: -0.35 },
    tint: 'rgba(255, 216, 156, 0.08)',
    charTint: 'rgba(255, 226, 182, 0.09)',
    rim: 'rgba(255, 222, 160, 0.20)',
    sunDir: 0.52,
    dustCol: 'rgba(255, 232, 175, ',
    vig: 0.22,
  },
};

// Preload Blender 3D background plates
const IMGS = {};
function loadImg(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('Failed to load BG plate: ' + src));
    im.src = src;
  });
}

// Deterministic floating dust motes (foreground layer tying 3D BG + JS characters together)
const DUST = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73.13) % 100) / 100,
  y: ((i * 41.77 + 17) % 100) / 100,
  r: 1.8 + (i % 5) * 1.15,
  sp: 0.008 + (i % 7) * 0.003,
  ph: i * 1.37,
  a: 0.14 + (i % 4) * 0.06,
}));

function camFor(S, f) {
  const cfg = SHOT_CFG[S.id];
  const dur = Math.max(1, S.b - S.a);
  const u = clamp01((f - S.a) / dur);
  const k = 0.38 * u + 0.62 * smooth(u); // velocity floor so camera never stalls
  const hx = Math.sin(f * 0.065) * 7.5 + Math.sin(f * 0.19) * 2.2;
  const hy = Math.cos(f * 0.055 + 1.1) * 6.0 + Math.sin(f * 0.16) * 1.8;
  const hr = Math.sin(f * 0.042) * 0.35;
  return {
    z: lerp(cfg.camA.z, cfg.camB.z, k),
    ox: lerp(cfg.camA.ox, cfg.camB.ox, k) + hx,
    oy: lerp(cfg.camA.oy, cfg.camB.oy, k) + hy,
    rot: lerp(cfg.camA.rot, cfg.camB.rot, k) + hr,
    k, u,
  };
}

function drawBgPlate(targetCtx, im, cam) {
  // Cover-fit image with overscan zoom, pan, and subtle roll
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
  // Map logical (0..1080, 0..1920) character anchor with subtle parallax (slightly faster than BG)
  const px = 1.0 + (cam.z - 1.0) * 1.18;
  const sx = W / 2 + (wx - 540) * RS * px + cam.ox * RS * 1.12;
  const sy = H / 2 + (wy - 960) * RS * px + cam.oy * RS * 1.12;
  return { x: sx, y: sy, s: px * RS };
}

function drawContactShadow(targetCtx, x, y, w, h, sunDir = 0.5, alpha = 0.38) {
  // Grounded soft shadow directly beneath character's feet + faint directional tail
  targetCtx.save();
  const tailX = x + sunDir * w * 0.42;
  const gradTail = targetCtx.createRadialGradient(tailX, y + h * 0.12, w * 0.08, tailX, y + h * 0.12, w * 0.92);
  gradTail.addColorStop(0, `rgba(12, 10, 18, ${alpha * 0.55})`);
  gradTail.addColorStop(1, 'rgba(12, 10, 18, 0)');
  targetCtx.fillStyle = gradTail;
  targetCtx.beginPath();
  targetCtx.ellipse(tailX, y + h * 0.14, w * 0.95, h * 0.46, 0, 0, Math.PI * 2);
  targetCtx.fill();

  const grad = targetCtx.createRadialGradient(x, y, w * 0.05, x, y, w * 0.58);
  grad.addColorStop(0, `rgba(10, 8, 16, ${alpha})`);
  grad.addColorStop(0.65, `rgba(10, 8, 16, ${alpha * 0.48})`);
  grad.addColorStop(1, 'rgba(10, 8, 16, 0)');
  targetCtx.fillStyle = grad;
  targetCtx.beginPath();
  targetCtx.ellipse(x, y, w * 0.62, h * 0.32, 0, 0, Math.PI * 2);
  targetCtx.fill();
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
  const pt = worldToScreen(wx, wy, cam);
  const whoKey = typeof who === 'string' ? who : (spec?.name || 'cast');
  const bob = opts.bobPx ?? Math.sin(CURF * 0.08 + [...whoKey].reduce((a, c) => a + c.charCodeAt(0), 0)) * 3.5;
  if (shadow) drawContactShadow(targetCtx, pt.x, pt.y + 4 * pt.s, 118 * scale * pt.s, 36 * scale * pt.s, sunDir, opts.shadowA ?? 0.38);
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + bob * pt.s);
  targetCtx.scale(scale * pt.s * (opts.flip ? -1 : 1), scale * pt.s);
  const oo = smoothRickOpts(whoKey, { ...opts });
  delete oo.bobPx; delete oo.shadowA; delete oo.flip;
  T.rick(targetCtx, CAST[who], oo);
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

// Diegetic speech/chat bubble (Lilita One brand font, clean pop-in animation)
function drawBubble(targetCtx, text, sub, x, y, cam, opts = {}) {
  const p = clamp01(opts.pop ?? 1);
  // elastic pop overshoot
  const sc = p < 1 ? (1 + Math.sin(p * Math.PI) * 0.12) * Math.min(1, p * 1.15) : 1;
  const pt = worldToScreen(x, y, cam);
  const w = (opts.w || 430) * pt.s, h = (opts.h || 128) * pt.s;
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y);
  targetCtx.scale(sc, sc);
  targetCtx.globalAlpha = clamp01((opts.alpha ?? 1) * (p * 1.4));
  // soft drop shadow
  targetCtx.shadowColor = 'rgba(10, 14, 24, 0.32)';
  targetCtx.shadowBlur = 18 * pt.s;
  targetCtx.shadowOffsetY = 8 * pt.s;
  targetCtx.fillStyle = opts.bg || '#f7fbff';
  targetCtx.beginPath();
  targetCtx.roundRect(-w / 2, -h / 2, w, h, 28 * pt.s);
  targetCtx.fill();
  targetCtx.shadowColor = 'transparent';
  targetCtx.lineWidth = 6 * pt.s;
  targetCtx.strokeStyle = opts.stroke || '#1d2638';
  targetCtx.stroke();
  if (opts.tail !== false) {
    const td = opts.tailDir || -1;
    targetCtx.fillStyle = opts.bg || '#f7fbff';
    targetCtx.beginPath();
    targetCtx.moveTo(td * 28 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.lineTo(td * 48 * pt.s, h / 2 + 26 * pt.s);
    targetCtx.lineTo(td * 6 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.stroke();
    targetCtx.beginPath();
    targetCtx.moveTo(td * 10 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.lineTo(td * 26 * pt.s, h / 2 - 4 * pt.s);
    targetCtx.lineWidth = 8 * pt.s;
    targetCtx.strokeStyle = opts.bg || '#f7fbff';
    targetCtx.stroke();
  }
  targetCtx.textAlign = 'center';
  targetCtx.textBaseline = 'middle';
  targetCtx.fillStyle = opts.fg || '#161f2e';
  targetCtx.font = `400 ${Math.round((opts.fontSize || 38) * pt.s)}px "Lilita One", sans-serif`;
  targetCtx.fillText(text, 0, sub ? -14 * pt.s : 2 * pt.s);
  if (sub) {
    targetCtx.fillStyle = opts.subFg || '#4f627d';
    targetCtx.font = `400 ${Math.round((opts.subSize || 24) * pt.s)}px "Lilita One", sans-serif`;
    targetCtx.fillText(sub, 0, 26 * pt.s);
  }
  targetCtx.restore();
}

// Diegetic floating phone UI card for S3 seen -> typing -> delete -> "Busy lang."
function drawPhoneCard(targetCtx, t, x, y, cam) {
  const pt = worldToScreen(x, y, cam);
  const floatY = Math.sin(t * 2.4) * 8 * pt.s;
  const pop = clamp01((t - 14.7) / 0.35);
  const sc = (0.85 + 0.15 * smooth(pop)) * pt.s;
  const w = 310, h = 430;
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + floatY);
  targetCtx.rotate(Math.sin(t * 1.3) * 0.025);
  targetCtx.scale(sc, sc);
  targetCtx.shadowColor = 'rgba(0, 12, 32, 0.55)';
  targetCtx.shadowBlur = 32;
  targetCtx.shadowOffsetY = 12;
  // phone body
  targetCtx.fillStyle = '#151b26';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2, -h / 2, w, h, 36); targetCtx.fill();
  targetCtx.shadowColor = 'transparent';
  targetCtx.lineWidth = 4; targetCtx.strokeStyle = '#3c4a63'; targetCtx.stroke();
  // screen
  targetCtx.fillStyle = '#0f1724';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 12, -h / 2 + 18, w - 24, h - 36, 26); targetCtx.fill();
  // header
  targetCtx.fillStyle = '#1e2c42';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 12, -h / 2 + 18, w - 24, 62, [26, 26, 0, 0]); targetCtx.fill();
  targetCtx.fillStyle = '#3ca89a';
  targetCtx.beginPath(); targetCtx.arc(-w / 2 + 48, -h / 2 + 49, 18, 0, Math.PI * 2); targetCtx.fill();
  targetCtx.fillStyle = '#fff'; targetCtx.font = '400 22px "Lilita One", sans-serif';
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle'; targetCtx.fillText('K', -w / 2 + 48, -h / 2 + 50);
  targetCtx.textAlign = 'left'; targetCtx.fillStyle = '#eef4ff'; targetCtx.font = '400 26px "Lilita One", sans-serif';
  targetCtx.fillText('Krista', -w / 2 + 78, -h / 2 + 50);

  // incoming message
  targetCtx.fillStyle = '#25354f';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 26, -h / 2 + 100, 232, 86, 18); targetCtx.fill();
  targetCtx.fillStyle = '#f2f6ff'; targetCtx.font = '400 23px "Lilita One", sans-serif';
  targetCtx.fillText('Kamusta ka?', -w / 2 + 44, -h / 2 + 130);
  targetCtx.fillText('Miss na kita.', -w / 2 + 44, -h / 2 + 160);

  // "Seen" receipt
  targetCtx.textAlign = 'right'; targetCtx.fillStyle = '#7ba2d4'; targetCtx.font = '400 18px "Lilita One", sans-serif';
  targetCtx.fillText(t < 15.6 ? 'Seen 10:42 PM' : 'Seen', w / 2 - 28, -h / 2 + 206);

  // Sent "Busy lang." bubble at t >= 19.3
  if (t >= 19.3) {
    const sp = smooth(clamp01((t - 19.3) / 0.25));
    targetCtx.save();
    targetCtx.globalAlpha = sp;
    targetCtx.fillStyle = '#2d7ff9';
    targetCtx.beginPath(); targetCtx.roundRect(w / 2 - 188, -h / 2 + 230, 162, 58, 18); targetCtx.fill();
    targetCtx.textAlign = 'center'; targetCtx.fillStyle = '#fff'; targetCtx.font = '400 26px "Lilita One", sans-serif';
    targetCtx.fillText('Busy lang.', w / 2 - 107, -h / 2 + 260);
    targetCtx.restore();
  }

  // Composer box: typing -> backspace/delete -> sent
  targetCtx.fillStyle = '#1b2638';
  targetCtx.beginPath(); targetCtx.roundRect(-w / 2 + 24, h / 2 - 78, w - 48, 46, 22); targetCtx.fill();
  targetCtx.textAlign = 'left'; targetCtx.font = '400 20px "Lilita One", sans-serif';
  let draft = 'Message...';
  let dcol = '#637693';
  if (t >= 15.6 && t < 16.8) {
    const full = 'Miss na rin ki';
    const n = Math.max(1, Math.min(full.length, Math.floor((t - 15.6) * 14)));
    draft = full.slice(0, n) + '|'; dcol = '#e8f1ff';
  } else if (t >= 16.8 && t < 18.2) {
    const full = 'Miss na rin ki';
    const n = Math.max(0, full.length - Math.floor((t - 16.8) * 13));
    draft = n > 0 ? full.slice(0, n) + '|' : 'Message...';
    dcol = n > 0 ? '#ff9aa2' : '#637693';
  } else if (t >= 18.2 && t < 19.3) {
    draft = 'Busy lang.|'; dcol = '#e8f1ff';
  }
  targetCtx.fillStyle = dcol;
  targetCtx.fillText(draft, -w / 2 + 42, h / 2 - 54);
  targetCtx.restore();
}

// Render subtle sign-label pills in S5 sunset walk-away (synced to exact 3 signs)
function drawSignBadge(targetCtx, text, x, y, cam, alpha) {
  if (alpha <= 0.01) return;
  const pt = worldToScreen(x, y, cam);
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y);
  targetCtx.scale(pt.s, pt.s);
  targetCtx.globalAlpha = alpha;
  targetCtx.font = '400 32px "Lilita One", sans-serif';
  const tw = targetCtx.measureText(text).width + 44;
  targetCtx.fillStyle = 'rgba(20, 14, 24, 0.72)';
  targetCtx.beginPath(); targetCtx.roundRect(-tw / 2, -26, tw, 52, 26); targetCtx.fill();
  targetCtx.lineWidth = 3.5; targetCtx.strokeStyle = '#ffd166'; targetCtx.stroke();
  targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle';
  targetCtx.fillStyle = '#fff8e8';
  targetCtx.fillText(text, 0, 1);
  targetCtx.restore();
}

function drawActorsForShot(targetCtx, S, f, cam) {
  const t = f / FPS;
  const B = (seed) => blinkAt(f, seed);
  const breath = (seed, amp = 5.5) => Math.sin(t * 2.5 + seed) * amp;
  const cfg = SHOT_CFG[S.id];

  switch (S.id) {
    case 's1_josh_hook': {
      drawJosh(targetCtx, t, {
        spans: [[0, 11.2]],
        beats: [
          { t: 0.0, preset: 'wave', expr: 'grin' },
          { t: 2.3, preset: 'think', expr: 'think' },
          { t: 5.5, preset: 'explain', expr: 'sus' },
          { t: 7.8, preset: 'mic', expr: 'grin' },
        ],
        words: INTRO_WORDS,
      }, 540, 1565, 1.32, cam, cfg.sunDir);
      break;
    }
    case 's2_krista_text': {
      // Krista standing beside the cozy desk with laptop + mug visible behind her
      drawRick(targetCtx, 'krista', {
        expr: t < 12.6 ? 'smile' : 'beam',
        blink: B(3),
        R: 'holdUp', propR: 'phone',
        L: t < 12.2 ? 'hang' : 'hold',
        look: 0.25,
        headTilt: q(Math.sin(t * 1.9) * 3.5, 1),
        bobPx: breath(1, 5),
      }, 675, 1555, 1.14, cam, cfg.sunDir);
      if (t >= 12.2) {
        drawBubble(targetCtx, '“Kamusta ka?”', 'Miss na kita.', 510, 650, cam, {
          pop: (t - 12.2) / 0.35, tailDir: 1, w: 430, h: 128,
        });
      }
      break;
    }
    case 's3_paolo_seen': {
      // Paolo sitting ON the moody blue-night bed mattress edge (seat origin = mattress top y≈1245)
      let expr = 'shock', opts = {};
      if (t < 15.5) {
        expr = 'shock';
        opts = { R: 'holdUp', propR: 'phone', L: 'hang', look: -0.35, headTilt: -3 };
      } else if (t < 16.8) {
        expr = 'think';
        opts = { R: 'holdUp', propR: 'phone', L: 'hold', look: -0.4, headTilt: q(3 + Math.sin(t * 2.2) * 2, 1) };
      } else if (t < 18.4) {
        expr = 'sus';
        opts = { R: 'hold', propR: 'phone', L: 'hang', look: -0.3, headTilt: -2 };
      } else {
        expr = 'deadpan';
        opts = { R: 'hold', propR: 'phone', L: 'hip', look: 0.15, headTilt: q(Math.sin(t * 1.5) * 1.5, 1) };
      }
      drawRick(targetCtx, 'paolo', {
        pose: 'sit', expr, blink: B(5), ...opts,
        bobPx: breath(2, 4.5), shadowA: 0.32,
      }, 675, 1255, 1.16, cam, cfg.sunDir, false);
      drawPhoneCard(targetCtx, t, 285, 810, cam);
      break;
    }
    case 's4_paolo_busy': {
      // Paolo beside moody night desk (glowing laptop visible left): defensive hip -> guilty cheek
      let expr = 'smug', opts = {};
      if (t < 22.0) {
        expr = 'smug'; opts = { L: 'hip', R: 'hip', look: 0.35, headTilt: q(Math.sin(t * 1.6) * 2.5, 1) };
      } else if (t < 24.6) {
        expr = 'deadpan'; opts = { L: 'hip', R: 'hang', look: 0.2, headTilt: q(Math.sin(t * 1.2) * 1.5, 1) };
      } else if (t < 28.0) {
        expr = 'sus'; opts = { L: 'hip', R: 'chin', look: -0.3, headTilt: 3.5 };
      } else {
        expr = 'think'; opts = { L: 'hang', R: 'chin', look: -0.4, headTilt: q(4 + Math.sin(t * 1.4) * 2, 1) };
      }
      drawRick(targetCtx, 'paolo', {
        expr, blink: B(5), ...opts, bobPx: breath(3, 5),
      }, 665, 1555, 1.16, cam, cfg.sunDir);
      // Echo of his sent excuse fading above
      const bAlpha = t < 24.2 ? clamp01((t - 20.4) / 0.3) : clamp01(1 - (t - 24.2) / 1.5);
      if (bAlpha > 0.02) {
        drawBubble(targetCtx, '“Busy lang.”', 'Sent · 10:44 PM', 455, 650, cam, {
          pop: clamp01((t - 20.4) / 0.35), alpha: bAlpha, bg: '#2c76e8', fg: '#ffffff', subFg: '#d8e7ff', stroke: '#102242', w: 380, h: 118, tailDir: 1,
        });
      }
      break;
    }
    case 's5_signs_walk': {
      // Sunset promenade: Paolo smoothly walks AWAY down the stone path, staying BELOW the arch sign!
      const wp = clamp01((t - 31.9) / (45.0 - 31.9));
      const pScale = lerp(0.98, 0.62, smooth(wp));
      const pY = lerp(1520, 1345, smooth(wp));
      const pX = lerp(420, 485, smooth(wp));
      const pExpr = t < 36.2 ? 'grin' : (t < 39.9 ? 'deadpan' : 'sus');
      drawRick(targetCtx, 'paolo', {
        expr: pExpr,
        blink: B(5),
        walk: q((t * 1.15) % 1, 3),
        L: t >= 35.8 && t < 37.5 ? 'up' : 'hang',
        R: 'hang',
        look: 0.25,
        headTilt: q(Math.sin(t * 2.1) * 2.5, 1),
      }, pX, pY, pScale, cam, cfg.sunDir);
      // Krista foreground-right, watching him pull away
      const kExpr = t < 35.5 ? 'deadpan' : (t < 41.0 ? 'think' : 'nervous');
      drawRick(targetCtx, 'krista', {
        expr: kExpr,
        blink: B(3),
        L: 'hold', R: 'hang',
        look: -0.4,
        headTilt: q(-2 + Math.sin(t * 1.2) * 1.8, 1),
        bobPx: breath(4, 4.5),
      }, 725, 1585, 1.08, cam, cfg.sunDir);

      // Subtle sign pills matching exact narration beats
      const s1a = clamp01((t - 34.8) / 0.3) * clamp01((37.7 - t) / 0.35);
      const s2a = clamp01((t - 37.9) / 0.3) * clamp01((41.2 - t) / 0.35);
      const s3a = clamp01((t - 41.5) / 0.3) * clamp01((44.9 - t) / 0.35);
      drawSignBadge(targetCtx, '1 · BIGLANG NAGJO-JOKE', 540, 480, cam, s1a);
      drawSignBadge(targetCtx, '2 · BIGLANG TAHIMIK', 540, 480, cam, s2a);
      drawSignBadge(targetCtx, '3 · LALONG MAWAWALA', 540, 480, cam, s3a);
      break;
    }
    case 's6_payoff': {
      // Luneta-style grand park payoff two-shot
      let pExpr = 'deadpan', pOpts = {}, kExpr = 'smile', kOpts = {};
      if (t < 47.6) {
        pExpr = 'deadpan'; pOpts = { L: 'hip', R: 'hip', look: 0.35 };
        kExpr = 'smile'; kOpts = { L: 'hang', R: 'hold', look: -0.3 };
      } else if (t < 52.6) {
        pExpr = 'think'; pOpts = { L: 'hang', R: 'chin', look: 0.25, headTilt: 3.5 };
        kExpr = 'think'; kOpts = { L: 'hold', R: 'hold', look: -0.35, headTilt: -2 };
      } else if (t < 56.0) {
        pExpr = 'sus'; pOpts = { L: 'hip', R: 'hang', look: 0.4, headTilt: -2.5 };
        kExpr = 'nervous'; kOpts = { L: 'hold', R: 'hang', look: -0.25 };
      } else {
        pExpr = 'shock'; pOpts = { L: 'hip', R: 'hang', look: 0.0, headTilt: q(Math.sin(t * 2.0) * 2, 1) };
        kExpr = 'smile'; kOpts = { L: 'hang', R: 'hold', look: -0.3 };
      }
      drawRick(targetCtx, 'paolo', {
        expr: pExpr, blink: B(5), ...pOpts, bobPx: breath(5, 5),
      }, 360, 1545, 1.10, cam, cfg.sunDir);
      drawRick(targetCtx, 'krista', {
        expr: kExpr, blink: B(3), ...kOpts, bobPx: breath(6, 5),
        headTilt: kOpts.headTilt ?? q(Math.sin(t * 1.3) * 1.8, 1),
      }, 720, 1545, 1.08, cam, cfg.sunDir);
      break;
    }
    case 's7_outro': {
      // Golden-hour Luneta park outro with locked Josh Option A narrator
      drawJosh(targetCtx, t, {
        spans: [[59.5, 66.7]],
        beats: [
          { t: 59.6, preset: 'wave', expr: 'grin' },
          { t: 62.7, preset: 'mic', expr: 'grin' },
          { t: 65.5, preset: 'thumb', expr: 'wink' },
        ],
        words: OUTRO_WORDS,
      }, 540, 1585, 1.30, cam, cfg.sunDir);
      break;
    }
  }
}

function renderShotLayer(targetCtx, S, f) {
  CURF = f; CURSHOT = S.id;
  const cfg = SHOT_CFG[S.id];
  const cam = camFor(S, f);
  const im = IMGS[S.id];

  // 1) Blender 3D rendered background plate
  targetCtx.clearRect(0, 0, W, H);
  if (im) drawBgPlate(targetCtx, im, cam);
  else { targetCtx.fillStyle = '#1b1d26'; targetCtx.fillRect(0, 0, W, H); }

  // 2) Smooth JS procedural characters on clean offscreen buffer so ambient tint applies ONLY to them
  cctx.clearRect(0, 0, W, H);
  drawActorsForShot(cctx, S, f, cam);

  // subtle light-match tint inside character alpha mask (keeps characters feeling bathed in the 3D lighting)
  cctx.save();
  cctx.globalCompositeOperation = 'source-atop';
  cctx.fillStyle = cfg.charTint;
  cctx.fillRect(0, 0, W, H);
  cctx.restore();

  targetCtx.drawImage(charCanvas, 0, 0);

  // 3) Subtle atmospheric color wash + soft edge rim light tying BG & characters together
  targetCtx.save();
  targetCtx.fillStyle = cfg.tint;
  targetCtx.fillRect(0, 0, W, H);
  const rg = targetCtx.createRadialGradient(
    W * (cfg.sunDir > 0 ? 0.18 : 0.82), H * 0.22, W * 0.04,
    W * 0.5, H * 0.45, W * 0.95
  );
  rg.addColorStop(0, cfg.rim);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  targetCtx.globalCompositeOperation = 'screen';
  targetCtx.fillStyle = rg;
  targetCtx.fillRect(0, 0, W, H);
  targetCtx.restore();

  // 4) Unified foreground floating dust motes (move across BOTH 3D BG and JS characters)
  const t = f / FPS;
  targetCtx.save();
  for (const d of DUST) {
    const x = ((d.x + Math.sin(t * 0.35 + d.ph) * 0.045 + t * d.sp * 0.35) % 1.1 - 0.05) * W;
    const y = ((d.y - t * d.sp + 2) % 1.1 - 0.05) * H;
    const pulse = 0.65 + 0.35 * Math.sin(t * 1.8 + d.ph);
    targetCtx.fillStyle = `${cfg.dustCol}${(d.a * pulse).toFixed(3)})`;
    targetCtx.beginPath();
    targetCtx.arc(x, y, d.r * RS, 0, Math.PI * 2);
    targetCtx.fill();
  }
  targetCtx.restore();

  // 5) Soft cinematic vignette
  const vg = targetCtx.createRadialGradient(W * 0.5, H * 0.48, H * 0.24, W * 0.5, H * 0.5, H * 0.66);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(10, 8, 16, ${cfg.vig})`);
  targetCtx.fillStyle = vg;
  targetCtx.fillRect(0, 0, W, H);
}

// Secondary buffer for smooth crossfades between shots
const prevCanvas = document.createElement('canvas'); prevCanvas.width = W; prevCanvas.height = H;
const pctx = prevCanvas.getContext('2d');

window.renderFrame = (f) => {
  const S = shotAt(f);
  const idx = SHOTS.indexOf(S);
  const xf = 12; // 0.4s smooth crossfade between Blender 3D sets
  renderShotLayer(ctx, S, f);
  if (idx > 0 && f - S.a < xf) {
    const u = smooth((f - S.a) / xf);
    renderShotLayer(pctx, SHOTS[idx - 1], f);
    ctx.save();
    ctx.globalAlpha = 1 - u;
    ctx.drawImage(prevCanvas, 0, 0);
    ctx.restore();
  }
  return true;
};

// Boot: load fonts + all 7 Blender 3D background plates before signaling ready
async function boot() {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  try {
    const f = new FontFace('Lilita One', 'url(./fonts/LilitaOne.ttf)');
    await f.load();
    document.fonts.add(f);
  } catch (e) { console.log('font load warn:', e.message); }

  const entries = Object.entries(SHOT_CFG);
  await Promise.all(entries.map(async ([id, cfg]) => { IMGS[id] = await loadImg(cfg.bg); }));

  window.TOTAL = TOTAL;
  window.FPS = FPS;
  window.SHOTS = SHOTS;
  window.ready = true;
}

boot().catch((e) => {
  window.err = String(e.message || e);
  console.error('HYBRID BOOT ERROR:', e);
});
