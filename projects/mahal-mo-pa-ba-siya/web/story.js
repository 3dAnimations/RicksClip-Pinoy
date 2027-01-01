// "Mahal Mo Pa Ba Siya o Nasanay Ka Lang na Nandiyan Siya?" — ricks-clip shot plan.
// Real-timed to Kuya Pedro web-UI take (93.73s @30fps, TOTAL 2812). Sets along +x: kwartho=0, park=18, daan=40 (moved from 90).
// Camera: velocity floor (linear+smootherstep mix), distance-proportional blends, strong handheld — Malusog R4 lessons.
import { CAST } from '../mahal-mo-pa-ba-siya_cast.js';
export const FPS = 30, TOTAL = 2812, DECK = 0; // 93.73 s
const F = (s) => Math.round(s * FPS);
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp01((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// [id, set, light, t0, t1, camA, camB] — real narration seconds
const RAW = [
  // S1 kwartho (x=0): hook phone macro -> Josh wave pullback -> scroll -> freeze on ex name
  ['s1_josh_intro', 'kwartho', 'cozy',   0.00,  1.84, C([-1.35,1.5,3.4],  [-1.15,1.2,0.4],   40),    C([-1.2,1.48,3.2],  [-1.1,1.2,0.4],   40, -1)],
  ['s1_hook_phone', 'kwartho', 'cozy',   1.84,  4.61, C([0.55,1.7,3.4],  [-0.2,1.18,0.18],  38),    C([-0.6,1.85,5.2], [0.1,1.15,0.2],   42, 1.5)],
  ['s1_scroll',     'kwartho', 'cozy',   4.61, 10.40, C([1.3,1.6,3.6],   [0.58,1.25,0.25],  38),    C([1.05,1.5,3.1],  [0.58,1.22,0.25],  38, 1)],
  ['s1_freeze',     'kwartho', 'cozy',  10.40, 16.77, C([0.95,1.5,2.7],  [0.58,1.3,0.28],   36),    C([0.85,1.48,2.5], [0.58,1.32,0.28],  36, -2)],
  // S2 park (x=18): flashback routine walk + coffee -> empty bench
  ['s2_walk_wide',  'park',    'day',   16.77, 24.23, C([18.3,1.9,7.8],  [18.2,1.2,-0.3],   45),    C([18.15,1.8,7.2], [18.25,1.2,-0.3],  45, 0.5)],
  ['s2_coffee',     'park',    'day',   24.23, 31.92, C([19.8,1.7,4.8],  [18.6,1.15,-0.6],  42),    C([19.5,1.62,4.3], [18.7,1.18,-0.6],  42, 1.5)],
  ['s2_empty',      'park',    'day',   31.92, 37.20, C([20.6,1.65,3.8], [19.9,1.1,-0.9],   40),    C([20.3,1.6,3.5],  [19.95,1.12,-0.9], 40, -1.5)],
  // S3 kwartho evening: return, typing/deleting, whisper dialogue, window
  ['s3_return',     'kwartho', 'nightB',37.20, 42.44, C([-2.2,1.9,5.4],  [0.3,1.15,-0.4],   42),    C([-1.7,1.8,5.0],  [0.4,1.18,-0.4],   42, 1)],
  ['s3_typing',     'kwartho', 'nightB',42.44, 47.37, C([1.25,1.6,3.5],  [0.58,1.25,0.25],  38),    C([1.1,1.52,3.15], [0.58,1.22,0.25],  38, -1)],
  ['s3_pananabik',  'kwartho', 'nightB',47.37, 51.90, C([0.95,1.52,2.8], [0.58,1.28,0.28],  37),    C([0.9,1.5,2.6],   [0.58,1.3,0.28],   37, -1.5)],
  ['s3_dialogue',   'kwartho', 'nightB',51.90, 55.26, C([0.95,1.5,3.1],  [0.58,1.3,0.28],   35),    C([0.9,1.48,2.9],  [0.58,1.32,0.28],  35, 1)],
  ['s3_window',     'kwartho', 'nightB',55.26, 61.03, C([-1.6,1.75,4.8], [0.2,1.3,-1.2],    42),    C([-1.2,1.7,4.5],  [0.35,1.25,-1.0],  42, -1)],
  // S4 kwartho desk (twilight): two calendars psychology
  ['s4_desk_wide',  'kwartho', 'twil',  61.03, 67.44, C([1.4,1.9,4.8],   [2.45,1.15,-2.1],  42),    C([1.7,1.85,4.5],  [2.5,1.18,-2.15],  42, 1)],
  ['s4_calendars',  'kwartho', 'twil',  67.44, 74.43, C([2.0,1.65,1.8],  [2.55,1.2,-2.3],   38),    C([2.25,1.6,1.5],  [2.6,1.22,-2.3],   38, 1.5)],
  ['s4_choice',     'kwartho', 'twil',  74.43, 82.27, C([1.6,1.7,3.2],   [2.15,1.3,-1.4],   38),    C([1.85,1.66,2.9], [2.2,1.32,-1.4],   38, -1)],
  // S5: delete + call (kwartho) -> flight -> promenade walk-away (daan x=40)
  ['s5_delete_call','kwartho', 'cozy',  82.27, 88.00, C([1.15,1.6,3.3],  [0.58,1.25,0.25],  38),    C([1.0,1.55,3.0],  [0.58,1.28,0.25],  38, 1)],
  ['s5_flight',     'kwartho', 'cozy',  88.00, 90.35, C([1.0,1.55,3.0],  [0.58,1.28,0.25],  38),    C([38.5,2.2,5.2],  [40.0,1.35,-0.6],  44, -0.5)],
  ['s5_walk_away',  'daan',    'sunset',90.35, 93.73, C([38.5,2.2,5.2],  [40.0,1.35,-0.6],  44),    C([40.0,3.1,10.5], [40.0,1.5,-2.5],   45, 0.5)],
];
export const SHOTS = RAW.map(([id, set, light, a, b, camA, camB]) => ({ id, set, light, a: F(a), b: F(b), camA, camB }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || (f < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]);

export const LIGHTS = {
  cozy:   { sky: '#fff5e0', ground: '#8c6e56', hemi: 1.05, sun: '#ffe3b3', sunI: 1.55, az: -42, el: 34, fog: '#d7e3ee', fogNear: 40, fogFar: 320, skyTop: '#5685c2', skyHor: '#cbe0f5', sat: 1.08, vig: 0.16, shadowExt: 16 },
  nightB: { sky: '#8ab4e6', ground: '#4a556e', hemi: 0.92, sun: '#cfe2ff', sunI: 1.25, az: -50, el: 32, fog: '#5b729c', fogNear: 36, fogFar: 260, skyTop: '#243a68', skyHor: '#5678b0', sat: 1.05, vig: 0.22, shadowExt: 16 },
  day:    { sky: '#fffbf0', ground: '#8ea874', hemi: 1.12, sun: '#fff0cc', sunI: 1.75, az: -38, el: 44, fog: '#cbe3f7', fogNear: 55, fogFar: 420, skyTop: '#4a94dc', skyHor: '#cde7fa', sat: 1.10, vig: 0.12, shadowExt: 20 },
  twil:   { sky: '#9cbbe6', ground: '#62566e', hemi: 0.96, sun: '#ffcb91', sunI: 1.40, az: -55, el: 22, fog: '#6e7da8', fogNear: 42, fogFar: 300, skyTop: '#2d3f73', skyHor: '#b08aa3', sat: 1.10, vig: 0.20, shadowExt: 18 },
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

// Camera: velocity floor (0.4*linear + 0.6*smootherstep), distance-proportional blends from previous
// shot end (1.2-3.0s), stronger handheld — R4 lessons from Malusog 30fps QA.
export const camAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), prev = SHOTS[i - 1];
  const dur = Math.max(1, S.b - S.a), u = clamp01((f - S.a) / dur);
  const k = 0.4 * u + 0.6 * smooth(u);
  let c = { pos: lerp3(S.camA.pos, S.camB.pos, k), look: lerp3(S.camA.look, S.camB.look, k), fov: lerp(S.camA.fov, S.camB.fov, k), roll: lerp(S.camA.roll, S.camB.roll, k) };
  if (prev) {
    const bd = Math.min(3.0, Math.max(1.2, Math.hypot(S.camA.pos[0]-prev.camB.pos[0], S.camA.pos[1]-prev.camB.pos[1], S.camA.pos[2]-prev.camB.pos[2]) / 3.5)) * FPS;
    if (f < S.a + bd) {
      const lin = clamp01((f - S.a) / bd), bt = 0.4 * lin + 0.6 * smooth(lin);
      c = { pos: lerp3(prev.camB.pos, c.pos, bt), look: lerp3(prev.camB.look, c.look, bt), fov: lerp(prev.camB.fov, c.fov, bt), roll: lerp(prev.camB.roll, c.roll, bt) };
    }
  }
  c.pos = [c.pos[0] + Math.sin(f * 0.32) * 0.025, c.pos[1] + Math.sin(f * 0.27 + 2) * 0.02, c.pos[2]];
  c.roll += Math.sin(f * 0.021) * 0.45 + Math.sin(f * 0.13) * 0.7;
  return c;
};
export const dofAt = (f) => {
  const c = camAt(f);
  return { focus: Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), cinf: 0, near: 1 };
};
export const worldAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), near = [S.set];
  if (f > S.b - 60 && SHOTS[i + 1]) near.push(SHOTS[i + 1].set);
  if (f < S.a + 60 && SHOTS[i - 1]) near.push(SHOTS[i - 1].set);
  return { set: S.set, near };
};

// ---------- actors (LOCKED Josh Option A narrator + NEW Pinoy story cast) ----------
const blinkAt = (f, seed) => { const per = 52 + (seed * 17) % 35, ph = (f + seed * 13) % per; return ph < 2 ? 1 : 0; };
let CURF = 0;
function R(T, who, o, pos, extra = {}) {
  const sit = !!o.poseSit; const oo = { ...o }; delete oo.poseSit; if (sit) oo.pose = 'sit';
  const sitY = extra.sitY ?? 790;
  return {
    key: who + JSON.stringify(oo),
    draw: (p) => { const g = p.g; g.save(); g.translate(300, sit ? sitY : 975); if (oo.flip) g.scale(-1, 1); T.rick(g, CAST[who], oo); g.restore(); },
    x: pos[0], y: pos[1] ?? 0, z: pos[2], s: extra.s ?? 1.16, order: extra.order || 2, blob: extra.blob !== false,
    roll: extra.roll || 0, yaw: extra.yaw || 0, shadow: true,
    bobY: extra.bobY ?? Math.sin(CURF * 0.08 + who.charCodeAt(0)) * 0.007,
  };
}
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
      if (t < 4.4) {
        const j = JoshCard(T, t, {
          spans: [[0, 4.20]],
          beats: [{ t: 0, preset: 'wave', expr: 'grin' }],
          words: [{ w: 'Hi,', t0: 0.0, t1: 0.365 }, { w: "I'm", t0: 0.653, t1: 1.06 }, { w: 'Josh.', t0: 1.06, t1: 1.217 }],
        }, [-1.05, 0, 0.55], { s: 1.2 });
        if (j) out.push(j);
      }
      if (t >= 61.03 && t < 82.27) { // S4 desk standing
        const expr = t < 74.43 ? 'think' : 'smile';
        out.push(R(T, 'bea', { expr, blink: B(3), look: 0.55, L: 'hang', R: t < 74.43 ? 'chin' : 'hang', headTilt: q(Math.sin(t * 0.9) * 1.2, 1) }, [2.2, 0, -1.35], { s: 1.16 }));
      } else { // bed sitting (S1/S3/S5)
        let expr, o;
        if (t < 4.12) { expr = 'beam'; o = { R: 'holdUp', propR: 'phone', L: 'hang', look: 0.2 }; }
        else if (t < 10.40) { expr = 'think'; o = { R: 'holdUp', propR: 'phone', L: 'hold', look: 0.45 }; }
        else if (t < 15.59) { expr = 'nervous'; o = { R: 'holdUp', propR: 'phone', L: 'hold', look: 0.5, headTilt: 5 }; }
        else if (t < 37.20) { expr = 'think'; o = { R: 'holdUp', propR: 'phone', L: 'hang', look: 0.3, headTilt: 4 }; }
        else if (t < 42.44) { expr = 'nervous'; o = { R: 'hold', propR: 'phone', L: 'hold', look: 0.4 }; }
        else if (t < 51.90) { expr = 'think'; o = { R: 'hold', propR: 'phone', L: 'hold', look: 0.45 }; }
        else if (t < 55.26) { expr = 'think'; o = { R: 'chin', L: 'hang', look: 0.2, headTilt: -3 }; }
        else if (t < 61.03) { expr = 'think'; o = { R: 'hang', L: 'hang', look: -0.4 }; }
        else if (t < 85.76) { expr = 'smile'; o = { R: 'holdUp', propR: 'phone', L: 'hang', look: 0.35 }; }
        else { expr = 'beam'; o = { R: 'holdUp', propR: 'phone', L: 'hang', look: 0.25 }; }
        out.push(R(T, 'bea', { poseSit: 1, expr, blink: B(3), ...o, headTilt: o.headTilt ?? q(Math.sin(t * 1.1) * 1.2, 1) }, [0.58, 0.04, 0.28], { s: 1.16, sitY: 790, blob: false }));
      }
      break;
    }
    case 'park': {
      if (t < 31.92) {
        const u = clamp01((t - 16.77) / 15.15), wx = 18.15 + (u - 0.5) * 0.8;
        out.push(R(T, 'bea', { expr: 'smile', blink: B(3), walk: q((t * 0.9) % 1, 2), L: 'hang', R: 'hold', look: 0.25 }, [wx - 0.36, 0, 0.15], { s: 1.12 }));
        out.push(R(T, 'ram', { expr: 'grin', blink: B(6), walk: q((t * 0.9 + 0.25) % 1, 2), L: 'hold', R: 'hang', look: -0.2 }, [wx + 0.36, 0, 0.12], { s: 1.14 }));
      } else {
        out.push(R(T, 'bea', { poseSit: 1, expr: 'think', blink: B(3), L: 'hold', R: 'hold', propR: 'phone', look: -0.3, headTilt: q(Math.sin(t * 0.9) * 1.5, 1) }, [20.3, 0, -1.45], { s: 1.12, sitY: 790 }));
      }
      break;
    }
    case 'daan': {
      const dz = (t - 90.35) * 0.10;
      out.push(R(T, 'bea', { expr: 'smile', blink: B(3), walk: q((t * 0.85) % 1, 2) }, [39.65, 0, -0.6 - dz], { s: 1.12 }));
      out.push(R(T, 'rhea', { expr: 'beam', blink: B(8), walk: q((t * 0.85 + 0.5) % 1, 2) }, [40.35, 0, -0.55 - dz], { s: 1.12 }));
      break;
    }
  }
  return out;
}
export const actorsAt = (f, T) => castFor(shotAt(f).set, f, T);
export const fxAt = () => [];
