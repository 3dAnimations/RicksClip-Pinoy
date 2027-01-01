// "Assurance vs. Reassurance: Hindi Ka Needy, Gusto Mo Lang Maramdaman Na Mahal Ka."
// Real-timed to Kuya Pedro Penduko (v4, s45/sim80, 95.32s) + 3.48s closing quote/music tail = 98.80s @ 30fps.
// Sets spaced along +x: kwartho=0, park=18, kapehan=36, terrace=54, gabi_park=72, daan=90.
// Built with half-open [a,b) intervals, clamped blends, and symmetric light crossfades (zero flashes/snaps).
import { CAST } from '../assurance-vs-reassurance_cast.js';

export const FPS = 30, TOTAL = 2964, DECK = 0; // 98.80 s
const F = (s) => Math.round(s * FPS);
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// [id, set, light, t0, t1, camA, camB]
const RAW = [
  // ---- SCENE 1: kwartho (x=0) — Josh Intro (0.00-1.75) + Mica checking phone (1.75-15.48) ----
  ['s1_josh_intro', 'kwartho', 'cozy',   0.00,  1.75, C([-1.42, 1.36, 5.55], [-1.46, 1.12, 0.2],  42, -0.5), C([-1.28, 1.34, 5.10], [-1.36, 1.12, 0.2], 41, 0.5)],
  ['s1_phone_wait', 'kwartho', 'nightB', 1.75,  5.30, C([0.12, 1.48, 5.15],  [0.10, 1.14, 0.05],  42,  0.6), C([0.08, 1.38, 4.65],  [0.10, 1.14, 0.05], 41, -0.5)],
  ['s1_phone_macro','kwartho', 'nightB', 5.30, 10.30, C([-0.02, 1.34, 4.25], [-0.02, 1.20, 0.05], 40, -0.5), C([0.10, 1.38, 4.65],  [0.08, 1.16, 0.05], 41,  0.5)],
  ['s1_needy',      'kwartho', 'nightB',10.30, 15.48, C([0.22, 1.44, 5.00],  [0.14, 1.14, 0.05],  42,  0.5), C([0.38, 1.46, 5.25],  [0.16, 1.14, 0.05], 42, -0.5)],

  // ---- SCENE 2: park (x=18) — Sunny walkway + Josh explains difference (15.48-32.12) ----
  ['s2_walk_wide',  'park',    'day',   15.48, 19.65, C([18.25, 1.72, 7.8],  [18.15, 1.22, -0.4], 45, -0.5), C([18.10, 1.66, 7.2],  [18.20, 1.20, -0.3], 44,  0.5)],
  ['s2_josh_diff',  'park',    'day',   19.65, 22.80, C([17.85, 1.56, 8.6],  [17.92, 1.22, -0.1], 46,  0.4), C([17.95, 1.58, 8.2],  [17.98, 1.22, -0.1], 46, -0.4)],
  ['s2_assurance',  'park',    'day',   22.80, 26.00, C([18.05, 1.60, 8.5],  [18.05, 1.22, -0.2], 46, -0.5), C([18.25, 1.58, 7.6],  [18.30, 1.20, -0.2], 45,  0.5)],
  ['s2_reassure',   'park',    'day',   26.00, 32.12, C([18.25, 1.60, 7.6],  [18.35, 1.22, -0.2], 45,  0.5), C([18.55, 1.70, 7.9],  [18.45, 1.22, -0.3], 45, -0.4)],

  // ---- SCENE 3: kapehan (x=36) — Phone-busy partner + quiet dialogue (32.12-54.30) ----
  ['s3_cafe_wide',  'kapehan', 'warm',  32.12, 36.35, C([36.32, 1.60, 6.85], [36.22, 1.20, -0.45],45, -0.4), C([36.12, 1.54, 6.35], [36.22, 1.18, -0.35], 44,  0.5)],
  ['s3_gift_macro', 'kapehan', 'warm',  36.35, 42.65, C([36.28, 1.48, 5.75], [36.22, 1.14, -0.15],43,  0.4), C([36.05, 1.54, 6.30], [36.22, 1.16, -0.30], 44, -0.4)],
  ['s3_ask_love',   'kapehan', 'warm',  42.65, 46.60, C([36.05, 1.48, 6.15], [36.22, 1.16, -0.30],44, -0.4), C([36.38, 1.50, 6.15], [36.22, 1.16, -0.30], 44,  0.4)],
  ['s3_answer',     'kapehan', 'warm',  46.60, 54.30, C([36.42, 1.52, 6.30], [36.22, 1.16, -0.30],44,  0.4), C([36.15, 1.60, 6.85], [36.22, 1.20, -0.45], 45, -0.4)],

  // ---- SCENE 4: terrace (x=54) — Psychology balcony + labelled 3D blocks (54.30-77.45) ----
  ['s4_balcony',    'terrace', 'twil',  54.30, 58.85, C([53.85, 1.68, 8.6],  [53.85, 1.38, -0.8], 47, -0.4), C([54.05, 1.72, 8.4],  [53.90, 1.40, -0.9], 47,  0.4)],
  ['s4_blocks',     'terrace', 'twil',  58.85, 66.90, C([53.95, 1.80, 8.7],  [53.95, 1.50, -1.1], 47,  0.4), C([53.82, 1.68, 8.3],  [53.88, 1.38, -0.85],47, -0.4)],
  ['s4_balance',    'terrace', 'twil',  66.90, 77.45, C([54.10, 1.68, 8.6],  [53.90, 1.38, -0.85],47, -0.4), C([53.75, 1.66, 8.3],  [53.85, 1.36, -0.75],47,  0.4)],

  // ---- SCENE 5: gabi_park (x=72) — Bench hold-hands realization (77.45-90.15) ----
  ['s5_bench_wide', 'gabi_park','gold', 77.45, 83.10, C([72.5, 1.56, 5.4],   [72.0, 1.12, -0.5],  42, -0.5), C([71.75, 1.48, 4.7], [72.0, 1.08, -0.45], 41,  0.5)],
  ['s5_hold_close', 'gabi_park','gold', 83.10, 90.15, C([72.25, 1.42, 4.25], [72.0, 1.06, -0.45], 40,  0.6), C([71.8, 1.52, 4.95], [72.0, 1.10, -0.45], 42, -0.6)],

  // ---- SCENE 6: daan (x=90) — Sunset promenade walk-away + 3.8s quote tail (90.15-98.80) ----
  ['s6_walk_mid',   'daan',    'sunset',90.15, 93.50, C([90.6, 1.55, 4.6],   [90.0, 1.15, -0.8],  40, -0.6), C([89.6, 1.72, 5.8], [90.0, 1.20, -1.8], 42,  0.5)],
  ['s6_pull_away',  'daan',    'sunset',93.50, 98.80, C([90.2, 1.95, 6.2],   [90.0, 1.25, -2.5],  43,  0.4), C([90.0, 2.75, 9.6], [90.0, 1.45, -3.5], 45, -0.3)],
];

export const SHOTS = RAW.map(([id, set, light, a, b, camA, camB]) => ({ id, set, light, a: F(a), b: F(b), camA, camB }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || (f < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]);

export const LIGHTS = {
  cozy:   { sky: '#fff5e0', ground: '#8c6e56', hemi: 1.05, sun: '#ffe3b3', sunI: 1.55, az: -42, el: 34, fog: '#d7e3ee', fogNear: 40, fogFar: 320, skyTop: '#5685c2', skyHor: '#cbe0f5', sat: 1.08, vig: 0.16, shadowExt: 16 },
  nightB: { sky: '#8ab4e6', ground: '#4a556e', hemi: 0.92, sun: '#cfe2ff', sunI: 1.25, az: -50, el: 32, fog: '#5b729c', fogNear: 36, fogFar: 260, skyTop: '#243a68', skyHor: '#5678b0', sat: 1.05, vig: 0.22, shadowExt: 16 },
  day:    { sky: '#fffbf0', ground: '#8ea874', hemi: 1.12, sun: '#fff0cc', sunI: 1.75, az: -38, el: 44, fog: '#cbe3f7', fogNear: 55, fogFar: 420, skyTop: '#4a94dc', skyHor: '#cde7fa', sat: 1.10, vig: 0.12, shadowExt: 20 },
  warm:   { sky: '#fff0d6', ground: '#946d4c', hemi: 1.08, sun: '#ffdca1', sunI: 1.62, az: -35, el: 36, fog: '#ecd7bc', fogNear: 42, fogFar: 340, skyTop: '#6b9ed1', skyHor: '#f2dac0', sat: 1.12, vig: 0.16, shadowExt: 16 },
  twil:   { sky: '#9cbbe6', ground: '#62566e', hemi: 0.96, sun: '#ffcb91', sunI: 1.40, az: -55, el: 22, fog: '#6e7da8', fogNear: 42, fogFar: 300, skyTop: '#2d3f73', skyHor: '#b08aa3', sat: 1.10, vig: 0.20, shadowExt: 18 },
  gold:   { sky: '#ffdfb0', ground: '#785a4a', hemi: 1.02, sun: '#ffc980', sunI: 1.70, az: -48, el: 24, fog: '#e3b896', fogNear: 46, fogFar: 320, skyTop: '#475c8f', skyHor: '#f2b885', sat: 1.12, vig: 0.18, shadowExt: 18 },
  sunset: { sky: '#ffd6a1', ground: '#6d4e5a', hemi: 0.98, sun: '#ffb870', sunI: 1.75, az: -62, el: 16, fog: '#e6a88a', fogNear: 48, fogFar: 360, skyTop: '#3b437a', skyHor: '#f5a57a', sunDisc: '#ffe4a8', sunSize: 0.008, sat: 1.14, vig: 0.18, shadowExt: 22 },
};

const hexLerp = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const lightFor = (S, f) => {
  const i = SHOTS.indexOf(S), half = 22;
  const blend = (A, B, t) => ({
    ...A,
    sky: hexLerp(A.sky, B.sky, t), ground: hexLerp(A.ground, B.ground, t), sun: hexLerp(A.sun, B.sun, t),
    fog: hexLerp(A.fog, B.fog, t), skyTop: hexLerp(A.skyTop, B.skyTop, t), skyHor: hexLerp(A.skyHor, B.skyHor, t),
    hemi: lerp(A.hemi, B.hemi, t), sunI: lerp(A.sunI, B.sunI, t), az: lerp(A.az, B.az, t), el: lerp(A.el, B.el, t),
    sat: lerp(A.sat, B.sat, t), vig: lerp(A.vig, B.vig, t),
  });
  const L = LIGHTS[S.light];
  if (SHOTS[i + 1] && SHOTS[i + 1].light !== S.light && f >= S.b - half) return blend(L, LIGHTS[SHOTS[i + 1].light], smooth((f - (S.b - half)) / (half * 2)));
  if (SHOTS[i - 1] && SHOTS[i - 1].light !== S.light && f < S.a + half) return blend(LIGHTS[SHOTS[i - 1].light], L, smooth((f - (S.a - half)) / (half * 2)));
  return L;
};

export const camAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), prev = SHOTS[i - 1];
  const dur = Math.max(1, S.b - S.a), u = clamp01((f - S.a) / dur);
  const k = 0.35 * u + 0.65 * smooth(u);
  const drift = { pos: lerp3(S.camA.pos, S.camB.pos, k), look: lerp3(S.camA.look, S.camB.look, k), fov: lerp(S.camA.fov, S.camB.fov, k), roll: lerp(S.camA.roll, S.camB.roll, k) };
  if (prev && prev.set === S.set) {
    const bd = Math.min(28, dur * 0.45);
    if (f < S.a + bd) {
      const bt = smooth((f - S.a) / bd);
      return { pos: lerp3(prev.camB.pos, drift.pos, bt), look: lerp3(prev.camB.look, drift.look, bt), fov: lerp(prev.camB.fov, drift.fov, bt), roll: lerp(prev.camB.roll, drift.roll, bt) };
    }
  }
  drift.roll += Math.sin(f * 0.021) * 0.45;
  return drift;
};
export const dofAt = (f) => {
  const c = camAt(f);
  return { focus: Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), cinf: 0, near: 1 };
};
export const worldAt = (f) => {
  const S = shotAt(f);
  return { set: S.set, near: [S.set] };
};

// ---------- actors (LOCKED Josh Option A narrator + NEW Pinoy story cast) ----------
const blinkAt = (f, seed) => { const per = 52 + (seed * 17) % 35, ph = (f + seed * 13) % per; return ph < 2 ? 1 : 0; };
let CURF = 0;

// Story cast helper (rick.js locked style — NEVER Josh!)
function R(T, who, o, pos, extra = {}) {
  const sit = !!o.poseSit; const oo = { ...o }; delete oo.poseSit; if (sit) oo.pose = 'sit';
  const sitY = extra.sitY ?? 790;
  return {
    key: who + JSON.stringify(oo),
    draw: (p) => { const g = p.g; g.save(); g.translate(300, sit ? sitY : 975); if (oo.flip) g.scale(-1, 1); T.rick(g, CAST[who], oo); g.restore(); },
    x: pos[0], y: pos[1] ?? 0, z: pos[2], s: extra.s ?? 1.16, order: extra.order || 2, blob: extra.blob !== false,
    roll: extra.roll || 0, yaw: extra.yaw || 0, shadow: extra.shadow !== false, alpha: extra.alpha, tint: extra.tint,
    bobY: extra.bobY ?? Math.sin(CURF * 0.08 + who.charCodeAt(0)) * 0.007,
  };
}

// Permanent narrator helper — ALWAYS uses LOCKED Option A Josh via T.narratorStateAt()!
function JoshCard(T, t, cfg, pos, extra = {}) {
  const ns = T.narratorStateAt(t, cfg);
  if (!ns.visible) return null;
  const qns = {
    ...ns,
    bob: q(ns.bob, 1), headTilt: q(ns.headTilt, 1), lean: q(ns.lean, 1),
    lookX: q(ns.lookX, 2), lookY: q(ns.lookY, 2), blink: q(ns.blink, 2),
    talk: q(ns.talk, 2), wavePhase: q(ns.wavePhase, 2), enterScale: q(ns.enterScale, 2),
    squash: q(ns.squash, 3),
  };
  const sitY = extra.sitY ?? 790;
  return {
    key: 'JOSH' + JSON.stringify(qns),
    draw: (p) => { const g = p.g; g.save(); g.translate(300, qns.pose === 'sit' ? sitY : 975); T.drawJosh(g, qns); g.restore(); },
    x: pos[0], y: pos[1] ?? 0, z: pos[2], s: extra.s ?? 1.18, order: extra.order || 3, blob: extra.blob !== false,
    roll: extra.roll || 0, yaw: extra.yaw || 0, shadow: true, bobY: 0,
  };
}

function castFor(set, f, T) {
  CURF = f;
  const t = f / FPS, out = [], B = (seed) => blinkAt(f, seed);
  switch (set) {
    case 'kwartho': {
      // Josh opens EVERY video with "Hi, I'm Josh." — exact real audio word timings!
      if (t < 2.2) {
        const j = JoshCard(T, t, {
          spans: [[0, 1.70]],
          beats: [{ t: 0, preset: 'wave', expr: 'grin' }],
          words: [{ w: 'Hi,', t0: 0.0, t1: 0.38 }, { w: "I'm", t0: 0.64, t1: 0.93 }, { w: 'Josh.', t0: 0.93, t1: 1.22 }],
        }, [-1.25, 0, 0.55], { s: 1.2 });
        if (j) out.push(j);
      }
      // Mica sitting on cozy bed edge waiting for Rafael's reply on phone (legs visible over bed front!)
      const mExpr = t < 5.3 ? 'think' : (t < 10.3 ? 'nervous' : 'stern');
      out.push(R(T, 'mica', { poseSit: 1, expr: mExpr, blink: B(3), look: -0.35, L: 'holdUp', propL: 'phone', R: 'chin', headTilt: q(Math.sin(t * 1.1) * 1.4, 1) }, [0.58, 0.04, 0.28], { s: 1.16, sitY: 790, blob: false }));
      break;
    }
    case 'park': {
      // Couple walking happily along barangay plaza walkway (tightly composed beside narrator Josh)
      const u = clamp01((t - 15.48) / 16.64);
      const wx = 18.28 + (u - 0.5) * 0.7;
      out.push(R(T, 'mica',   { expr: 'smile', blink: B(4), walk: q((t * 0.9) % 1, 2), L: 'hang', R: 'hold' }, [wx - 0.36, 0, 0.15], { s: 1.12 }));
      out.push(R(T, 'rafael', { expr: 'grin',  blink: B(6), walk: q((t * 0.9 + 0.25) % 1, 2), L: 'hold', R: 'hang' }, [wx + 0.36, 0, 0.12], { s: 1.14 }));
      // Extras for D21 (4+ chars on screen!)
      out.push(R(T, 'tess', { expr: 'smile', blink: B(8), R: 'wave', L: 'hip' }, [14.7, 0, -1.55], { s: 1.12 }));
      out.push(R(T, 'jun',  { expr: 'smile', blink: B(9), L: 'cross', R: 'hang' }, [15.55, 0, -1.6], { s: 1.13 }));
      out.push(R(T, 'nika', { expr: 'smugsmile', blink: B(11), walk: q((t * 0.7) % 1, 2) }, [21.1 - u * 1.6, 0, -1.1], { s: 1.1, flip: 1 }));
      // Narrator Josh cleanly on left side (all 3 chars stay fully inside the frame!)
      if (t >= 19.55 && t <= 26.8) {
        const j = JoshCard(T, t, {
          spans: [[19.65, 26.0]],
          beats: [
            { t: 19.65, preset: 'mic', expr: 'smile' },
            { t: 22.80, preset: 'explain', expr: 'grin' },
          ],
          talk: 0.55 * (0.5 + 0.5 * Math.sin(t * 7.8)),
        }, [16.92, 0, 0.55], { s: 1.12 });
        if (j) out.push(j);
      }
      break;
    }
    case 'kapehan': {
      // Ate Tess behind lower counter cleanly BETWEEN Mica and Rafael (blouse + apron visible!)
      out.push(R(T, 'tess', { expr: 'smile', blink: B(2), L: 'hold', R: 'holdUp', propR: 'coffee' }, [36.25, 0.24, -1.55], { s: 1.06, blob: false }));
      // Extras Kuya Jun & Nika at far right
      out.push(R(T, 'jun',  { expr: 'neutral', blink: B(5), R: 'hold', propR: 'coffee' }, [38.6, 0, -1.1], { s: 1.08 }));
      out.push(R(T, 'nika', { expr: 'smile', blink: B(7), L: 'wave' }, [39.4, 0, -1.15], { s: 1.06 }));
      // Mica & Rafael seated cleanly on the backless stools!
      const relief = t >= 46.6;
      out.push(R(T, 'mica', { poseSit: 1, expr: relief ? 'beam' : 'think', blink: B(3), look: 0.65, R: relief ? 'hold' : 'chin', L: 'hang' }, [35.35, 0, -0.25], { s: 1.16, sitY: 790 }));
      const putsDown = t >= 44.3;
      out.push(R(T, 'rafael', { poseSit: 1, expr: putsDown ? 'grin' : 'bored', blink: B(6), look: putsDown ? -0.65 : 0.2, L: putsDown ? 'hold' : 'holdUp', propL: putsDown ? null : 'phone', R: putsDown ? 'thumb' : 'hang' }, [37.15, 0, -0.25], { s: 1.17, sitY: 790 }));
      break;
    }
    case 'terrace': {
      // Mica sitting alone reflecting
      out.push(R(T, 'mica', { poseSit: 1, expr: t < 66.9 ? 'think' : 'smile', blink: B(3), look: -0.2, R: 'chin', L: 'hang', headTilt: q(Math.sin(t * 0.8) * 1.6, 1) }, [53.68, 0, -0.58], { s: 1.13, sitY: 790 }));
      // Rafael appears as soft warm memory beside her mid-scene (clear of bench post!)
      if (t >= 58.85 && t <= 72.5) {
        out.push(R(T, 'rafael', { expr: 'smile', blink: B(6), L: 'wave', R: 'hang' }, [55.08, 0, -1.05], { s: 1.06, alpha: 0.56, tint: '#ffe8c2', shadow: false, blob: false }));
      }
      // Narrator Josh explains emotional security & attachment (fully inside left frame!)
      const j = JoshCard(T, t, {
        spans: [[54.30, 77.20]],
        beats: [
          { t: 54.30, preset: 'explain', expr: 'smile' },
          { t: 58.85, preset: 'think',   expr: 'curious' },
          { t: 66.90, preset: 'mic',     expr: 'smile' },
        ],
        talk: 0.5 * (0.5 + 0.5 * Math.sin(t * 7.2)),
      }, [52.88, 0, 0.25], { s: 1.10 });
      if (j) out.push(j);
      break;
    }
    case 'gabi_park': {
      // Couple sitting close on warm bench holding hands!
      out.push(R(T, 'mica',   { poseSit: 1, expr: 'smugsmile', blink: B(4), look: 0.5, R: 'hold', L: 'hang' }, [71.72, 0, -0.45], { s: 1.16, sitY: 790 }));
      out.push(R(T, 'rafael', { poseSit: 1, expr: 'smile',     blink: B(6), look: -0.5, L: 'hold', R: 'hang' }, [72.28, 0, -0.45], { s: 1.17, sitY: 790 }));
      // Warm background passersby far from bench center
      out.push(R(T, 'tess', { expr: 'smile', blink: B(8), walk: q((t * 0.5) % 1, 2) }, [68.8 + (t - 77.45) * 0.08, 0, -2.5], { s: 1.02 }));
      out.push(R(T, 'jun',  { expr: 'smile', blink: B(9), walk: q((t * 0.5 + 0.3) % 1, 2) }, [75.0 - (t - 77.45) * 0.08, 0, -2.6], { s: 1.02 }));
      break;
    }
    case 'daan': {
      // Walk-away sunset finale!
      const u = clamp01((t - 90.15) / 8.5);
      const wz = -0.3 - u * 4.2;
      out.push(R(T, 'mica',   { expr: 'beam', blink: B(4), walk: q((t * 0.85) % 1, 2), R: 'hold', L: 'hang' }, [89.62, 0, wz], { s: 1.15 }));
      out.push(R(T, 'rafael', { expr: 'grin', blink: B(6), walk: q((t * 0.85 + 0.25) % 1, 2), L: 'hold', R: 'hang' }, [90.38, 0, wz], { s: 1.17 }));
      break;
    }
  }
  return out;
}

export const actorsAt = (f, T) => castFor(shotAt(f).set, f, T);
export const fxAt = () => [];
