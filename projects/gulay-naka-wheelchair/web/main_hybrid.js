// HYBRID Compositor for "Gulay Naka-Wheelchair" (joke short)
// Background = Blender Eevee beach plate (web/bg/bg_beach_plate.jpg, fresh — not reused)
// Characters = smooth continuous JS procedural animation (rick.js + locked Josh Option A narrator)
// Pilang + wheelchair + Tupperware from the reusable wheelchair_rig.js (3/4 seated rig).
// NO music bed (Josh: SFX only) — audio is voice + Hydra SFX cues (renders/voiced-mix.wav).
import * as T from './toon.js';
import { CAST } from '../gulay-naka-wheelchair_cast.js';
import { drawPilangWheelchair, drawTupperware } from './wheelchair_rig.js';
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

// Exact waveform-refined word timings (data/words-refined.json) for locked Josh Option A narrator
const INTRO_WORDS = [
  {w:'Hi,',t0:0.0,t1:0.35},{w:"I'm",t0:0.57,t1:0.98},{w:'Josh.',t0:0.98,t1:1.13},
  {w:'Paano',t0:1.76,t1:2.13},{w:'mo',t0:2.13,t1:2.25},{w:'malalaman',t0:2.25,t1:2.92},
  {w:'kung',t0:2.92,t1:3.13},{w:'mayaman',t0:3.13,t1:3.47},{w:'ang',t0:3.47,t1:3.75},
  {w:'nasa',t0:3.75,t1:4.02},{w:'kabilang',t0:4.02,t1:4.54},{w:'cottage?',t0:4.54,t1:4.84},
];
const OUTRO_WORDS = [
  {w:'Follow',t0:9.89,t1:10.20},{w:'ka.',t0:10.20,t1:10.44},
];

// Shot-level plate + camera flight + lighting match (all shots share the fresh beach plate)
const SHOT_CFG = {
  s1_josh_hook: {
    bg: './bg/bg_beach_plate.jpg',
    camA: { z: 1.07, ox: -12, oy: -6, rot: -0.35 }, camB: { z: 1.17, ox: 10, oy: -26, rot: 0.45 },
    tint: 'rgba(255, 196, 130, 0.07)', charTint: 'rgba(255, 220, 165, 0.09)',
    rim: 'rgba(255, 214, 140, 0.22)', sunDir: -0.5, dustCol: 'rgba(255, 228, 170, ', vig: 0.22,
  },
  s2_tupperware: {
    bg: './bg/bg_beach_plate.jpg',
    camA: { z: 1.12, ox: 14, oy: -10, rot: 0.3 }, camB: { z: 1.23, ox: -8, oy: -30, rot: -0.4 },
    tint: 'rgba(255, 196, 130, 0.08)', charTint: 'rgba(255, 220, 165, 0.10)',
    rim: 'rgba(255, 214, 140, 0.24)', sunDir: -0.45, dustCol: 'rgba(255, 228, 170, ', vig: 0.24,
  },
  s3_wheelchair: {
    bg: './bg/bg_beach_plate.jpg',
    camA: { z: 1.18, ox: -14, oy: -12, rot: -0.3 }, camB: { z: 1.08, ox: 8, oy: -20, rot: 0.35 },
    tint: 'rgba(255, 196, 130, 0.08)', charTint: 'rgba(255, 220, 165, 0.10)',
    rim: 'rgba(255, 214, 140, 0.26)', sunDir: 0.5, dustCol: 'rgba(255, 228, 170, ', vig: 0.22,
  },
  s4_josh_outro: {
    bg: './bg/bg_beach_plate.jpg',
    camA: { z: 1.11, ox: -10, oy: -8, rot: 0.28 }, camB: { z: 1.21, ox: 8, oy: -26, rot: -0.32 },
    tint: 'rgba(255, 196, 130, 0.07)', charTint: 'rgba(255, 220, 165, 0.09)',
    rim: 'rgba(255, 214, 140, 0.24)', sunDir: 0.5, dustCol: 'rgba(255, 228, 170, ', vig: 0.20,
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

// Foreground atmospheric dust motes (warm beach air)
const DUST = Array.from({ length: 44 }, (_, i) => ({
  x: ((i * 73.13) % 100) / 100,
  y: ((i * 41.77 + 17) % 100) / 100,
  r: 1.8 + (i % 5) * 1.1,
  sp: 0.010 + (i % 7) * 0.004,
  ph: i * 1.37,
  a: 0.14 + (i % 4) * 0.06,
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

// Smooth character animation (like the Josh narrator): blend pose/expression switches over
// 10 frames (@30fps), ease look/headTilt, pass exprBlend so brows morph instead of popping.
let CURF = 0, CURSHOT = "";
const SMOOTH_STATE = new Map();
const _poseKey = (p) => JSON.stringify(p ?? null);
function smoothRickOpts(key, opts) {
  const snap = { expr: opts.expr, L: opts.look ? opts.L : opts.L, R: opts.R, pose: opts.pose, look: opts.look ?? 0, headTilt: opts.headTilt ?? 0 };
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
  return pt;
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

// Berto with his labeled Tupperware raised in his left hand (sample-validated local coords)
function drawBertoTupperware(targetCtx, t, B, cam, cfg) {
  const pt = worldToScreen(330, 1515, cam);
  const expr = t < 6.31 ? 'grin' : 'laugh';
  drawContactShadow(targetCtx, pt.x, pt.y + 8 * pt.s, 150 * 1.16 * pt.s, 38 * pt.s, cfg.sunDir, 0.34);
  targetCtx.save();
  targetCtx.translate(pt.x, pt.y + Math.sin(t * 2.4 + 1) * 5 * pt.s);
  targetCtx.scale(1.16 * pt.s, 1.16 * pt.s);
  const oo = smoothRickOpts('berto', { expr, blink: B(5), L: 'holdUp', R: 'point', look: 0.55, headTilt: q(Math.sin(t * 1.4) * 3, 1) });
  T.rick(targetCtx, CAST.berto, oo);
  drawTupperware(targetCtx, -118, -448, 0.96, -0.07);
  targetCtx.fillStyle = '#2b1f1c';
  targetCtx.beginPath(); targetCtx.arc(-100, -404, 12, 0, Math.PI * 2); targetCtx.fill();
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
        spans: [[0, 4.95]],
        beats: [
          { t: 0.0, preset: 'wave', expr: 'grin' },
          { t: 1.76, preset: 'explain', expr: 'curious' },
        ],
        words: INTRO_WORDS,
      }, 540, 1555, 1.32, cam, cfg.sunDir);
      drawBadge(targetCtx, 'MAYAMAN ANG KABILANG COTTAGE?', 540, 445, cam, clamp01((t - 2.0) / 0.3), '#ffd166');
      break;
    }
    case 's2_tupperware': {
      // Berto proudly raises his gulay Tupperware on "naka-Tupperware" (6.31s)
      drawBertoTupperware(targetCtx, t, B, cam, cfg);
      drawRick(targetCtx, 'pilang', {
        expr: 'think', blink: B(3), L: 'hang', R: 'hang', look: -0.3,
        headTilt: q(Math.sin(t * 1.2) * 2, 1), bobPx: breath(2, 4),
      }, 815, 1505, 0.95, cam, cfg.sunDir);
      drawBadge(targetCtx, 'GULAY NAMIN: NAKA-TUPPERWARE', 540, 460, cam, clamp01((t - 5.4) / 0.3), '#ffd166');
      break;
    }
    case 's3_wheelchair': {
      // Punchline: Donya Pilang rolls in on her wheelchair; Berto reacts (point + laugh)
      const u = smooth(clamp01((t - 7.56) / 0.85));
      const wx = lerp(735 + 170, 735, u);
      const pt = worldToScreen(wx, 1518, cam);
      const sc = 1.06 * pt.s;
      drawContactShadow(targetCtx, pt.x + 82 * sc, pt.y + 4 * pt.s, 128 * sc, 30 * pt.s, cfg.sunDir, 0.36);
      drawContactShadow(targetCtx, pt.x + 134 * sc, pt.y - 8 * pt.s, 100 * sc, 24 * pt.s, cfg.sunDir, 0.24);
      targetCtx.save();
      targetCtx.translate(pt.x, pt.y);
      targetCtx.scale(sc, sc);
      drawPilangWheelchair(targetCtx, {
        wheelRot: (1 - u) * -2.4,
        bob: Math.sin(t * 2.2) * 2,
        headTilt: -3, blink: B(7), look: t < 8.57 ? -0.35 : -0.5, sparkle: t >= 8.57,
      });
      targetCtx.restore();
      drawRick(targetCtx, 'berto', {
        expr: t < 8.57 ? 'grin' : 'laugh', blink: B(5),
        L: 'hip', R: 'point', look: 0.7, bobPx: breath(1, 5),
      }, 245, 1505, 1.02, cam, cfg.sunDir);
      drawBadge(targetCtx, 'GULAY NILA: NAKA-WHEELCHAIR', 540, 460, cam, clamp01((t - 8.6) / 0.25), '#ff8fa3');
      break;
    }
    case 's4_josh_outro': {
      // Standing outro: "Follow ka." thumb + wink
      drawJosh(targetCtx, t, {
        spans: [[9.82, 11.2]],
        beats: [
          { t: 9.9, preset: 'wave', expr: 'grin' },
          { t: 10.05, preset: 'thumb', expr: 'wink' },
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
