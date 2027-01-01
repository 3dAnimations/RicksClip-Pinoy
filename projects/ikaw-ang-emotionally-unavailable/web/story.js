// "Paano Kung Ikaw Pala Ang Emotionally Unavailable?" — ricks-clip (JS engine) shot plan.
// Real-timed to Kuya Pedro take (66.51s @30fps, TOTAL 1996). Animation direction per Josh
// 2026-12-24: OLD JS procedural animation (smooth rick.js poses/expressions/walk) — Blender
// part-swap rigs rejected as steppy. Sets along +x: kwartho=0, park=18, daan=40.
import { CAST } from '../ikaw-ang-emotionally-unavailable_cast.js';
export const FPS = 30, TOTAL = 1996, DECK = 0; // 66.53 s
const F = (s) => Math.round(s * FPS);
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// [id, set, light, t0, t1, camA, camB] — real narration seconds (phrases.json anchors)
const RAW = [
  // S1 kwartho: Josh wave -> mic hook question (push-in)
  ['s1_josh_hook',   'kwartho', 'cozy',    0.00, 11.10, C([-1.55,1.55,3.6], [-1.1,1.2,0.5],   40),    C([-0.95,1.45,2.85],[-1.05,1.2,0.5],  44, 1.5)],
  // S2 Krista desk text (chat moment)
  ['s2_krista_text', 'kwartho', 'cozy',   11.10, 14.70, C([1.15,1.7,3.2],   [2.2,1.25,-1.3],  38),    C([1.55,1.6,2.9],  [2.2,1.22,-1.3],  40, 1)],
  // S3 Paolo bed: seen -> type/delete -> "Busy lang."
  ['s3_paolo_seen',  'kwartho', 'nightB', 14.70, 20.40, C([0.95,1.5,2.7],   [0.58,1.3,0.28],   36),    C([0.85,1.48,2.5], [0.58,1.32,0.28], 36, -2)],
  // S4 Paolo desk: defensive hip -> cheek shareable line (push-in)
  ['s4_paolo_busy',  'kwartho', 'nightB', 20.40, 31.90, C([1.15,1.6,3.4],   [2.2,1.3,-1.35],   38),    C([1.15,1.52,2.7], [2.2,1.28,-1.3],  44, 1)],
  // S5 daan: signs of avoidance — Paolo walks away, Krista left behind
  ['s5_signs_walk',  'daan',    'sunset', 31.90, 45.00, C([38.5,2.2,5.2],   [40.0,1.35,-0.6],  44),    C([40.0,2.7,8.8],  [40.0,1.45,-2.2], 45, 0.5)],
  // S6 park payoff two-shot
  ['s6_payoff',      'park',    'day',    45.00, 59.60, C([18.2,1.9,7.4],   [18.2,1.2,-0.3],   45),    C([18.3,1.75,6.2], [18.2,1.2,-0.3],  42, 1)],
  // S7 park outro: Josh wave -> mic (comment question + follow)
  ['s7_outro',       'park',    'day',    59.60, 66.53, C([18.2,1.8,5.6],   [18.2,1.25,0.4],   40),    C([18.2,1.6,4.4],  [18.2,1.22,0.4],  43, 1.5)],
];
export const SHOTS = RAW.map(([id, set, light, a, b, camA, camB]) => ({ id, set, light, a: F(a), b: F(b), camA, camB }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || (f < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]);

export const LIGHTS = {
  cozy:   { sky: '#fff5e0', ground: '#8c6e56', hemi: 1.05, sun: '#ffe3b3', sunI: 1.55, az: -42, el: 34, fog: '#d7e3ee', fogNear: 40, fogFar: 320, skyTop: '#5685c2', skyHor: '#cbe0f5', sat: 1.08, vig: 0.16, shadowExt: 16 },
  nightB: { sky: '#8ab4e6', ground: '#4a556e', hemi: 0.92, sun: '#cfe2ff', sunI: 1.25, az: -50, el: 32, fog: '#5b729c', fogNear: 36, fogFar: 260, skyTop: '#243a68', skyHor: '#5678b0', sat: 1.05, vig: 0.22, shadowExt: 16 },
  day:    { sky: '#fffbf0', ground: '#8ea874', hemi: 1.12, sun: '#fff0cc', sunI: 1.75, az: -38, el: 44, fog: '#cbe3f7', fogNear: 55, fogFar: 420, skyTop: '#4a94dc', skyHor: '#cde7fa', sat: 1.10, vig: 0.12, shadowExt: 20 },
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

// ---------- actors (LOCKED Josh Option A narrator + NEW cast Paolo/Krista) ----------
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
const INTRO_WORDS = [{w:'Hi,',t0:0.000,t1:0.327}, {w:"I'm",t0:0.635,t1:1.050}, {w:'Josh.',t0:1.050,t1:1.213}, {w:'Sabi',t0:1.803,t1:2.241}, {w:'mo,',t0:2.241,t1:2.460}, {w:'cold',t0:2.614,t1:3.010}, {w:'siya.',t0:3.010,t1:3.192}, {w:'Pero',t0:3.737,t1:3.980}, {w:'tuwing',t0:3.980,t1:4.360}, {w:'may',t0:4.360,t1:4.509}, {w:'lumalapit',t0:4.509,t1:5.211}, {w:"sa'yo...",t0:5.211,t1:5.281}, {w:'ikaw',t0:5.794,t1:6.179}, {w:'ang',t0:6.179,t1:6.430}, {w:'unang',t0:6.430,t1:6.756}, {w:'lumalayo.',t0:6.756,t1:7.334}, {w:'Paano',t0:7.878,t1:8.240}, {w:'kung',t0:8.240,t1:8.310}, {w:'ikaw',t0:8.310,t1:8.550}, {w:'pala',t0:8.550,t1:8.840}, {w:'ang',t0:8.840,t1:9.180}, {w:'emotionally',t0:9.180,t1:10.090}, {w:'unavailable?',t0:10.090,t1:10.548}];
const OUTRO_WORDS = [{w:'Ikaw',t0:59.607,t1:60.120}, {w:'ba',t0:60.120,t1:60.320}, {w:'ikaw',t0:60.520,t1:60.690}, {w:'rin',t0:60.690,t1:61.110}, {w:'ba',t0:61.110,t1:61.180}, {w:'ang',t0:61.180,t1:61.490}, {w:'unang',t0:61.490,t1:61.775}, {w:'lumalayo?',t0:61.775,t1:62.367}, {w:'Araw-araw',t0:62.805,t1:63.470}, {w:'tayong',t0:63.470,t1:63.780}, {w:'mag-usap',t0:63.780,t1:64.370}, {w:'tungkol',t0:64.370,t1:64.540}, {w:'sa',t0:64.540,t1:64.740}, {w:'relasyon.',t0:64.740,t1:65.350}, {w:'Follow',t0:65.815,t1:66.120}, {w:'ka.',t0:66.120,t1:66.286}];

function castFor(set, f, T) {
  CURF = f;
  const t = f / FPS, out = [], B = (seed) => blinkAt(f, seed);
  switch (set) {
    case 'kwartho': {
      if (t < 11.1) {
        const j = JoshCard(T, t, {
          spans: [[0, 11.3]],
          beats: [{ t: 0, preset: 'wave', expr: 'grin' }, { t: 7.9, preset: 'mic', expr: 'grin' }],
          words: INTRO_WORDS,
        }, [-1.05, 0, 0.55], { s: 1.2 });
        if (j) out.push(j);
      }
      if (t >= 11.1 && t < 14.7) { // Krista at desk, reaching out on her phone
        out.push(R(T, 'krista', { expr: 'beam', blink: B(3), R: 'holdUp', propR: 'phone', L: 'hang', look: 0.3, headTilt: q(Math.sin(t * 1.1) * 1.5, 1) }, [2.2, 0, -1.35], { s: 1.16 }));
      } else if (t >= 14.7 && t < 20.4) { // Paolo on bed edge: seen -> type/delete -> sent "Busy lang."
        let expr, o;
        if (t < 15.4) { expr = 'shock'; o = { R: 'holdUp', propR: 'phone', L: 'hang', look: 0.5 }; }
        else if (t < 19.6) { expr = 'think'; o = { R: 'holdUp', propR: 'phone', L: 'hold', look: 0.45, headTilt: 4 }; }
        else { expr = 'grin'; o = { R: 'hold', propR: 'phone', L: 'hang', look: 0.2 }; }
        out.push(R(T, 'paolo', { poseSit: 1, expr, blink: B(5), ...o }, [0.58, 0.04, 0.28], { s: 1.16, sitY: 790, blob: false }));
      } else if (t >= 20.4) { // Paolo at desk: defensive hip -> cheek on the shareable line
        let expr, o;
        if (t < 24.6) { expr = 'smirk'; o = { L: 'hip', R: 'hip', look: 0.4 }; }
        else if (t < 26.3) { expr = 'neutral'; o = { L: 'hip', R: 'hang', look: 0.3 }; }
        else { expr = 'think'; o = { L: 'hang', R: 'chin', look: 0.45, headTilt: 3 }; }
        out.push(R(T, 'paolo', { expr, blink: B(5), ...o, headTilt: o.headTilt ?? q(Math.sin(t * 0.9) * 1.2, 1) }, [2.2, 0, -1.35], { s: 1.16 }));
      }
      break;
    }
    case 'daan': {
      const dz = (t - 31.9) * 0.10;
      const expr = t < 37.2 ? 'smirk' : 'neutral';
      out.push(R(T, 'paolo', { expr, blink: B(5), walk: q((t * 0.85) % 1, 2), L: 'hang', R: 'hang', look: 0.2 }, [39.7, 0, -0.6 - dz], { s: 1.12 }));
      out.push(R(T, 'krista', { expr: 'think', blink: B(3), L: 'hold', R: 'hold', look: -0.35, headTilt: 4 }, [40.45, 0, -0.25], { s: 1.12 }));
      break;
    }
    case 'park': {
      if (t < 59.6) {
        let pExpr, pO, kExpr;
        if (t < 47.2) { pExpr = 'neutral'; pO = { L: 'hip', R: 'hip', look: 0.3 }; kExpr = 'smile'; }
        else if (t < 53.0) { pExpr = 'sly'; pO = { L: 'hang', R: 'chin', look: 0.45, headTilt: 3 }; kExpr = 'smile'; }
        else { pExpr = 'shock'; pO = { L: 'hip', R: 'hang', look: 0.4, headTilt: -2 }; kExpr = 'nervous'; }
        out.push(R(T, 'paolo', { expr: pExpr, blink: B(5), ...pO }, [17.65, 0, 0.3], { s: 1.14 }));
        out.push(R(T, 'krista', { expr: kExpr, blink: B(3), L: 'hang', R: 'hold', look: -0.25, headTilt: q(Math.sin(t * 0.9) * 1.2, 1) }, [18.55, 0, 0.25], { s: 1.12 }));
      } else {
        const j = JoshCard(T, t, {
          spans: [[59.6, 66.6]],
          beats: [{ t: 59.6, preset: 'wave', expr: 'grin' }, { t: 65.8, preset: 'mic', expr: 'grin' }],
          words: OUTRO_WORDS,
        }, [18.2, 0, 0.4], { s: 1.18 });
        if (j) out.push(j);
      }
      break;
    }
  }
  return out;
}
export const actorsAt = (f, T) => castFor(shotAt(f).set, f, T);
export const fxAt = () => [];
