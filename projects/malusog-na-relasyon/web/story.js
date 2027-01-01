// "Bakit Parang Nakababagot ang Malusog na Relasyon?" — ricks-clip shot plan.
// Timed to script.txt at an estimated 2.6 words/s (272 words -> 104.6 s). Provisional until the real
// voice + Scribe word timings land; then retime SHOTS/captions to voice-timing.json (never clip words).
// One continuous camera flight: sets spaced along +x (sala 0, toxic 16, brain 32, kusina 48, movie 64, walk 80, bench 112).
// Each shot carries its own camA/camB (start/end compositions); camAt blends in from the previous shot's
// end key over the first 0.5 s (fast eased move), then drifts A->B. Zero hard cuts by construction.
import { CAST } from '../malusog-na-relasyon_cast.js';
export const FPS = 30, TOTAL = 3647, DECK = 0;
// Retime map (2026-12-22, Josh's Kuya Pedro web-UI take, silence-aligned via tools/timing.py):
// story timeline above is in ESTIMATED seconds (2.6 w/s); ef() maps a real voice frame -> estimated frame
// piecewise per segment anchor [estSec, realSec]. Real duration 121.55s (272 words, ~2.24 w/s).
const ANCHORS = [[0,0],[10.4,13.42],[28.5,34.18],[53.5,64.74],[60.0,72.81],[66.2,78.56],[71.5,85.02],[104.6,121.55]];
const ef = (f) => { const tr = f / 30; if (tr <= 0) return 0;
  for (let i = 1; i < ANCHORS.length; i++) { const [e0, r0] = ANCHORS[i - 1], [e1, r1] = ANCHORS[i];
    if (tr <= r1) return (e0 + (tr - r0) * (e1 - e0) / (r1 - r0)) * 30; }
  return 104.6 * 30; };
const F = (s) => Math.round(s * FPS);
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
// [id, set, light, t0, t1, camA, camB]
const RAW = [
  ['hook_phone','sala','day',0,2.1, C([0.95,1.8,1.9],[0.22,0.66,0.8],36), C([1.05,1.7,1.75],[0.26,0.68,0.78],36,1)],
  ['intro_wave','sala','day',2.1,4.2, C([-3.4,1.9,4.6],[-1.3,1.25,0],40), C([-3.2,1.85,4.4],[-1.1,1.25,0],40,-2)],
  ['pullback_sala','sala','day',4.2,6.3, C([-1.8,1.95,5.2],[-0.7,1.2,-0.5],42), C([2.8,2.2,6.6],[-0.3,1.18,-0.6],42,2)],
  ['ana_think','sala','day',6.3,8.4, C([0.7,1.85,4.8],[-0.3,1.38,-0.4],38), C([0.6,1.82,4.6],[-0.3,1.4,-0.4],38,-1.5)],
  ['quiet_room','sala','day',8.4,10.4, C([3.5,2.2,5.2],[6.0,1.3,-0.3],42), C([14.5,2.4,4.4],[15.6,1.1,0.35],40)],
  ['toxic_phone','toxic','cold',10.4,12.5, C([14.5,2.4,4.4],[15.6,1.1,0.35],40), C([16.9,2.55,3.3],[15.35,1.02,0.38],36,2)],
  ['reveal_couple','toxic','cold',12.5,14.6, C([18.4,2.0,5.8],[16.1,1.18,0.3],42), C([18.7,2.05,6.1],[16.15,1.2,0.3],42,-2)],
  ['rico_warm1','toxic','cold',14.6,17.5, C([14.4,1.85,5.0],[16.95,1.32,0.4],40), C([14.6,1.82,4.8],[16.9,1.35,0.4],40,1.5)],
  ['rico_cold1','toxic','cold',17.5,19.4, C([18.4,1.85,4.8],[16.95,1.3,0.35],40), C([18.2,1.82,4.6],[16.9,1.32,0.35],40,-2)],
  ['rico_warm2','toxic','cold',19.4,21.0, C([14.6,1.9,5.1],[16.95,1.32,0.35],40), C([14.8,1.87,4.9],[16.9,1.34,0.35],40,2)],
  ['rico_cold2','toxic','cold',21.0,23.1, C([16.2,1.78,5.8],[15.95,1.24,0.45],38), C([16.1,1.75,5.6],[15.95,1.27,0.45],38,-2)],
  ['waiting','toxic','cold',23.1,25.2, C([13.7,1.85,5.2],[15.95,1.3,0.45],40), C([13.8,1.82,5.0],[15.95,1.32,0.45],40,1.5)],
  ['clock_wait','toxic','cold',25.2,26.8, C([15.4,2.05,5.0],[16.3,1.75,-1.2],42), C([15.5,2.02,4.8],[16.25,1.78,-1.2],42,-2)],
  ['toxic_exit','toxic','cold',26.8,28.5, C([19.5,2.3,5.0],[21.0,1.5,-0.3],42), C([24.5,2.35,5.0],[28.5,1.5,-0.5],42)],
  ['brain_reveal','brain','lab',28.5,30.6, C([24.5,2.35,5.0],[28.5,1.5,-0.5],42), C([27.9,2.2,5.4],[31.9,1.62,-0.7],44,2)],
  ['brain_macro','brain','lab',30.6,32.7, C([31.0,2.4,3.2],[32.2,1.97,-0.8],42), C([31.1,2.35,3.0],[32.22,1.99,-0.8],42,-2)],
  ['token_machine','brain','lab',32.7,34.8, C([32.4,1.95,4.0],[34.1,1.34,-0.4],40), C([32.5,1.92,3.8],[34.1,1.37,-0.4],40,2)],
  ['ana_watch','brain','lab',34.8,36.9, C([28.7,1.85,4.7],[30.5,1.38,0.7],40), C([28.8,1.82,4.5],[30.52,1.4,0.7],40,-1.5)],
  ['orbit_brain','brain','lab',36.9,39.0, C([35.4,2.55,3.6],[32.2,1.84,-0.8],42), C([35.3,2.5,3.4],[32.2,1.87,-0.8],42,2)],
  ['dive_mech','brain','lab',39.0,41.1, C([32.3,2.3,2.6],[32.2,1.94,-0.8],38), C([32.25,2.2,2.15],[32.2,1.96,-0.8],38,-2)],
  ['token_miss','brain','lab',41.1,43.2, C([33.0,1.9,3.8],[34.05,1.3,-0.4],40), C([33.1,1.87,3.6],[34.05,1.32,-0.4],40,2)],
  ['pullback_desk','brain','lab',43.2,45.3, C([28.4,2.35,6.7],[32.2,1.52,-0.6],44), C([28.5,2.32,6.5],[32.2,1.55,-0.6],44,-2)],
  ['ana_realize','brain','lab',45.3,47.4, C([29.0,1.8,4.9],[30.55,1.38,0.6],38), C([29.1,1.78,4.7],[30.55,1.4,0.6],38,1.5)],
  ['brain_wide2','brain','lab',47.4,49.5, C([33.8,2.4,5.2],[32.1,1.7,-0.75],44), C([35.5,2.7,5.5],[32.0,1.65,-0.7],44,-2)],
  ['desk_detail','brain','lab',49.5,51.6, C([30.4,1.65,3.7],[32.3,1.34,-0.75],40), C([30.5,1.62,3.5],[32.3,1.37,-0.75],40,2)],
  ['brain_exit','brain','lab',51.6,53.5, C([30.5,1.62,3.5],[32.3,1.37,-0.75],40), C([42.8,2.05,5.4],[47.0,1.3,-0.7],44)],
  ['kusina_wide','kusina','warm',53.5,55.6, C([42.8,2.05,5.4],[47.0,1.3,-0.7],44), C([44.1,2.05,6.2],[48.0,1.3,-0.7],44,2)],
  ['ben_stir','kusina','warm',55.6,57.7, C([45.2,1.9,4.1],[47.55,1.34,-1.0],38), C([45.3,1.87,3.9],[47.55,1.37,-1.0],38,-2)],
  ['ana_laugh','kusina','warm',57.7,60.0, C([46.4,1.9,4.2],[48.9,1.34,0.1],38), C([58.2,2.25,4.8],[61.5,1.3,-0.4],44)],
  ['movie_reveal','movie','evening',60.0,62.1, C([58.2,2.25,4.8],[61.5,1.3,-0.4],44), C([60.8,2.6,4.8],[64.6,1.23,-0.8],44,2)],
  ['couple_sofa','movie','evening',62.1,64.2, C([60.9,2.35,3.6],[64.4,1.25,-0.75],38), C([60.3,1.97,2.4],[64.4,1.27,-0.7],38,-2)],
  ['pinsan_react','movie','evening',64.2,66.2, C([67.2,1.95,1.6],[65.0,1.28,-0.75],40), C([77.5,2.1,2.0],[82.5,1.25,0.2],44)],
  ['street_wide','walk','day',66.2,68.3, C([77.5,2.1,2.0],[82.5,1.25,0.2],44), C([79.4,2.1,1.6],[83.4,1.27,0.2],44,2)],
  ['walk_together','walk','day',68.3,70.4, C([81.5,1.9,1.9],[84.0,1.3,0.25],40), C([83.2,1.88,1.85],[85.3,1.32,0.3],40,-2)],
  ['react_street','walk','day',70.4,71.5, C([84.8,1.95,2.0],[86.4,1.28,0.35],40), C([91.0,3.2,3.2],[97.0,1.5,0.5],42)],
  ['bench_arrive','bench','golden',71.5,73.6, C([91.0,3.2,3.2],[97.0,1.5,0.5],42), C([106.3,2.6,6.6],[111.9,1.3,-0.5],44,2)],
  ['couple_close','bench','golden',73.6,75.7, C([109.5,1.9,5.4],[112.0,1.34,0.1],38), C([109.7,1.87,5.2],[112.0,1.36,0.1],38,-2)],
  ['orbit_left','bench','golden',75.7,77.8, C([111.0,2.0,5.6],[112.0,1.34,0.1],40), C([111.2,1.97,5.4],[112.0,1.36,0.1],40,2)],
  ['sign_frame','bench','golden',77.8,79.9, C([112.0,2.1,6.4],[112.0,1.78,-1.6],42), C([112.1,2.07,6.2],[112.0,1.8,-1.6],42,-2)],
  ['pullback_sea','bench','golden',79.9,82.0, C([112.0,2.6,9.2],[112.0,1.3,-0.5],44), C([112.0,2.55,9.0],[112.0,1.33,-0.5],44,2)],
  ['high_wide','bench','golden',82.0,84.1, C([107.6,3.9,11.2],[112.0,1.14,-1.0],46), C([107.7,3.85,11.0],[112.0,1.17,-1.0],46,-2)],
  ['react_extras','bench','golden',84.1,86.2, C([115.4,2.2,5.6],[112.2,1.34,0.1],40), C([115.3,2.17,5.4],[112.2,1.36,0.1],40,2)],
  ['couple_beam','bench','golden',86.2,88.8, C([110.9,1.9,5.2],[112.0,1.36,0.1],38), C([111.0,1.87,5.0],[112.0,1.38,0.1],38,-2)],
  ['orbit_right','bench','golden',88.8,91.0, C([113.8,2.0,5.2],[112.0,1.3,0.1],40), C([115.0,2.07,5.2],[112.0,1.34,0.1],40,2)],
  ['widest','bench','golden',91.0,93.2, C([112.0,4.5,14.2],[112.0,1.04,-2.0],46), C([112.0,4.45,14.0],[112.0,1.07,-2.0],46,-2)],
  ['settle_close','bench','golden',93.2,95.4, C([109.8,1.9,5.0],[112.0,1.34,0.1],38), C([109.9,1.87,4.8],[112.0,1.36,0.1],38,2)],
  ['final_pull','bench','golden',95.4,97.6, C([112.3,2.8,9.6],[112.0,1.4,-1.5],44), C([112.4,2.75,9.4],[112.0,1.42,-1.5],44,-2)],
  ['final_wide_a','bench','golden',97.6,99.7, C([112.0,3.4,11.6],[112.0,1.3,-1.8],46), C([112.1,3.37,11.4],[112.0,1.32,-1.8],46,1.5)],
  ['final_wide_b','bench','golden',99.7,101.8, C([111.8,3.15,10.4],[112.0,1.34,-1.8],46), C([111.85,3.12,10.2],[112.0,1.36,-1.8],46,-1.5)],
  ['final_wide_c','bench','golden',101.8,104.6, C([112.2,3.9,13.2],[112.0,1.14,-2.0],46), C([112.2,3.85,13.4],[112.0,1.1,-2.0],46)],
];
export const SHOTS = RAW.map(([id, set, light, a, b, camA, camB]) => ({ id, set, light, a: F(a), b: F(b), camA, camB }));
export const shotAt = (f) => { const fe = ef(f); return SHOTS.find((s) => fe >= s.a && fe < s.b) || (fe < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]); };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp01((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- lights ----------
export const LIGHTS = {
  day:     { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.18, sun: '#fff1dc', sunI: 2.4, fog: '#cadcf0', fogNear: 45, fogFar: 260, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, gain: '#fff6e8', lift: '#0a0805', waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.18, shadowExt: 14 },
  cold:    { az: 200, el: 38, sky: '#7a90b8', ground: '#4a5566', hemi: 0.9, sun: '#bcd6f2', sunI: 1.8, fog: '#8aa4c4', fogNear: 40, fogFar: 220, skyTop: '#3a5a8c', skyHor: '#8aa4c4', sat: 1.06, gain: '#d8e8ff', lift: '#05070d', waterDeep: '#2c4a68', waterShal: '#4a7a9c', glint: '#d8ecff', vig: 0.2, shadowExt: 14 },
  lab:     { az: 160, el: 42, sky: '#9ab8c8', ground: '#5e6e5e', hemi: 1.08, sun: '#e8f4ff', sunI: 2.1, fog: '#a8c4cc', fogNear: 42, fogFar: 240, skyTop: '#4a7aa8', skyHor: '#a8c8cc', sat: 1.08, gain: '#eef8ff', lift: '#060a08', waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 14 },
  warm:    { az: 110, el: 44, sky: '#f2d8b0', ground: '#8a6a4a', hemi: 1.15, sun: '#ffe8c0', sunI: 2.5, fog: '#f0d0a0', fogNear: 45, fogFar: 260, skyTop: '#6aa8d8', skyHor: '#f2d8a8', sat: 1.14, gain: '#fff2dc', lift: '#0d0805', waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#fff2d8', vig: 0.18, shadowExt: 14 },
  evening: { az: 230, el: 30, sky: '#8c7aa8', ground: '#5e4a5e', hemi: 1.18, sun: '#f2b8c8', sunI: 2.3, fog: '#a88ab0', fogNear: 42, fogFar: 240, skyTop: '#4a3a78', skyHor: '#c89ab0', sat: 1.1, gain: '#ffe0e8', lift: '#080510', waterDeep: '#3a4a78', waterShal: '#6a7ab0', glint: '#ffd8e8', vig: 0.22, shadowExt: 14 },
  golden:  { az: 255, el: 16, sky: '#e8b88c', ground: '#7a5c42', hemi: 1.12, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 55, fogFar: 420, skyTop: '#6f6eb0', skyHor: '#f7c88c', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.14, gain: '#fff0da', lift: '#0d0805', waterDeep: '#2c5a78', waterShal: '#e89a6c', glint: '#ffe2a8', vig: 0.2, shadowExt: 30 },
};
const hexLerp = (a, b, t) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)); const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lightFor = (S, f) => {
  const fe = ef(f), i = SHOTS.indexOf(S), A = LIGHTS[S.light], W = 20;
  const blend = (L1, L2, t) => {
    const out = { ...L1 };
    for (const k in L2) {
      if (typeof L2[k] === 'number' && typeof L1[k] === 'number') out[k] = L1[k] + (L2[k] - L1[k]) * t;
      else if (typeof L2[k] === 'string' && typeof L1[k] === 'string' && L1[k][0] === '#') out[k] = hexLerp(L1[k], L2[k], t);
      else if (t > 0.5) out[k] = L2[k];
    }
    return out;
  };
  const N = SHOTS[i + 1], P = SHOTS[i - 1];
  if (N && N.light !== S.light && fe >= S.b - W) return blend(A, LIGHTS[N.light], smooth((fe - (S.b - W)) / (2 * W)));
  if (P && P.light !== S.light && fe < S.a + W) return blend(LIGHTS[P.light], A, smooth((fe - (S.a - W)) / (2 * W)));
  return { ...A };
};

// ---------- camera: per-shot A->B drift, blended in from previous shot's B (fast move, zero cuts) ----------
export const camAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), A = S.camA, B = S.camB;
  const tlin = ramp(ef(f), S.a, S.b); const t = 0.4 * tlin + 0.6 * smooth(tlin);
  let c = { pos: lerp3(A.pos, B.pos, t), look: lerp3(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t) };
  if (i > 0) {
    const P = SHOTS[i - 1].camB, dur = Math.max(0.1, (S.b - S.a) / FPS);
    const bd = Math.min(dur, Math.min(3.0, Math.max(1.2, Math.hypot(A.pos[0]-P.pos[0], A.pos[1]-P.pos[1], A.pos[2]-P.pos[2]) / 3.5)));
    const klin = clamp01((ef(f) - S.a) / FPS / bd); const k = 0.4 * klin + 0.6 * smooth(klin);
    c = { pos: lerp3(P.pos, c.pos, k), look: lerp3(P.look, c.look, k), fov: lerp(P.fov, c.fov, k), roll: lerp(P.roll || 0, c.roll, k) };
  }
  c.pos = [c.pos[0] + Math.sin(f * 0.32) * 0.025, c.pos[1] + Math.sin(f * 0.27 + 2) * 0.02, c.pos[2]];
  c.roll += Math.sin(f * 0.021) * 0.5 + Math.sin(f * 0.13) * 0.7;
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: 0, near: 1 }; };
export const worldAt = (f) => {
  const S = shotAt(f), fe = ef(f); const near = [S.set];
  const i = SHOTS.indexOf(S);
  if (fe > S.b - 2 * FPS && SHOTS[i + 1]) near.push(SHOTS[i + 1].set);
  if (fe < S.a + 2 * FPS && SHOTS[i - 1]) near.push(SHOTS[i - 1].set);
  return { set: S.set, near };
};

// ---------- actors (2D cards, rick.js locked look) ----------
const blinkAt = (f, seed) => { const per = 42 + (seed * 17) % 37, ph = (f + seed * 13) % per; return ph < 2 ? 1 : 0; };
let CURF = 0;
function R(T, who, o, pos, extra = {}) {
  const sit = !!o.poseSit; const oo = { ...o }; delete oo.poseSit; if (sit) oo.pose = 'sit';
  const sitY = extra.sitY ?? 778;
  return {
    key: who + JSON.stringify(oo),
    draw: (p) => { const g = p.g; g.save(); g.translate(300, sit ? sitY : 975); if (oo.flip) g.scale(-1, 1); T.rick(g, CAST[who], oo); g.restore(); },
    x: pos[0], y: pos[1] ?? 0, z: pos[2], s: extra.s ?? 1.18, order: extra.order || 2, blob: extra.blob !== false,
    roll: extra.roll || 0, yaw: extra.yaw || 0, shadow: true, bobY: extra.bobY ?? Math.sin(CURF * 0.09 + who.split('').reduce((x, c) => x + c.charCodeAt(0), 0)) * 0.008,
  };
}
const sway = (f, seed, amp = 1.1) => q(Math.sin(f * 0.045 + seed * 1.7) * amp, 1);
function castFor(set, f, T) {
  CURF = f;
  const t = f / FPS, out = [], B = (seed) => blinkAt(f, seed);
  switch (set) {
    case 'sala': {
      const anaExpr = f < F(8.4) ? 'smile' : 'think';
      out.push(R(T, 'ana', { poseSit: 1, expr: anaExpr, blink: B(3), look: f < F(6.3) ? 0.5 : 0.2, R: f < F(4.2) ? 'holdUp' : 'hold', propR: f < F(4.2) ? 'phone' : null, headTilt: q(sway(f, 5, 0.6), 1) }, [-0.3, 0, -0.34], { s: 1.16, sitY: 736, roll: sway(f, 3) * 0.01 }));
      if (f < F(5.8)) {
        const exitT = Math.max(0, (f - F(4.2)) / FPS);
        const jx = -1.75 - exitT * 2.2;
        const walking = exitT > 0;
        out.push(R(T, 'josh', walking
          ? { expr: 'grin', blink: B(7), walk: q((exitT * 1.1) % 1, 2), R: 'hang', L: 'hang', flip: 1, look: 0.4 }
          : { expr: 'grin', blink: B(7), R: 'wave', L: 'hang', look: 0 },
          [jx, walking ? q(Math.abs(Math.sin(exitT * 6.9)) * 0.03, 2) : 0, 0.25], { s: 1.22, roll: sway(f, 7) * 0.01 }));
      }
      break;
    }
    case 'toxic': {
      const warm = (f >= F(14.6) && f < F(17.5)) || (f >= F(19.4) && f < F(21.0));
      const cold = f >= F(17.5);
      const paceX = f < F(14.6) ? 16.35 + Math.sin((f - F(10.4)) / FPS * 0.45) * 0.45 : 16.55;
      out.push(R(T, 'ana', { poseSit: 1, expr: 'nervous', blink: B(3), look: 0.65, R: 'holdUp', propR: 'phone', headTilt: 6 }, [14.9, 0, 0.62], { s: 1.16, sitY: 770, roll: sway(f, 4) * 0.012 }));
      if (f < F(14.6)) out.push(R(T, 'rico', { expr: 'stern', blink: B(11), walk: q((Math.max(0, t - 10.4) * 0.35) % 1, 2), L: 'hang', R: 'hang', look: -0.4 }, [paceX, 0, 0.35], { s: 1.24, roll: sway(f, 11) * 0.008 }));
      else out.push(R(T, 'rico', warm
        ? { expr: 'smile', blink: B(11), L: 'hang', R: 'up', look: 0.3, headTilt: -3 }
        : { expr: 'stern', blink: B(11), L: 'cross', R: 'cross', look: -0.7, headTilt: 4 },
        [16.55, 0, 0.55], { s: 1.24, yaw: cold && !warm ? 0.45 : 0, roll: sway(f, 11) * 0.008 }));
      break;
    }
    case 'brain': {
      const anaExpr = (f >= F(41.1) && f < F(43.2)) ? 'nervous' : (f > F(45.3) ? 'think' : 'neutral');
      out.push(R(T, 'ana', { expr: anaExpr, blink: B(3), look: 0.8, R: 'holdUp', propR: 'phone', L: 'chin', headTilt: q(sway(f, 6, 2), 1) }, [30.5, 0, 0.7], { s: 1.16, roll: sway(f, 3) * 0.01 }));
      if (f >= F(28.5) && f < F(49.5)) out.push(R(T, 'kaibigan', { expr: 'smile', blink: B(21), R: 'point', look: -0.5 }, [34.7, 0, 0.5], { s: 1.2, roll: sway(f, 21) * 0.01 }));
      break;
    }
    case 'kusina': {
      const stir = q(Math.sin(t * 2.2) * 0.5 + 0.5, 1);
      out.push(R(T, 'ben', { expr: 'smile', blink: B(13), R: { a: 'hold', b: 'holdUp', t: stir }, L: 'hip', look: 0.3 }, [47.3, 0, -1.05], { s: 1.22, roll: sway(f, 13) * 0.01 }));
      out.push(R(T, 'ana', { expr: (f >= F(57.7) && f < F(60)) ? 'laugh' : 'beam', blink: B(3), R: 'wave', L: 'hang', look: -0.4, headTilt: q(sway(f, 8, 2), 1) }, [48.9, 0, 0.15], { s: 1.16 }));
      out.push(R(T, 'pinsan', { expr: 'grin', blink: B(17), R: 'up', L: 'hang', look: 0.2 }, [46.55, 0, 0.35], { s: 1.14, roll: sway(f, 17) * 0.01 }));
      out.push(R(T, 'kaibigan', { expr: 'beam', blink: B(21), R: 'thumb', L: 'hip', look: -0.3 }, [49.7, 0, 0.45], { s: 1.2 }));
      break;
    }
    case 'movie': {
      out.push(R(T, 'ana', { poseSit: 1, expr: 'smile', blink: B(3), R: 'hold', look: 0.15 }, [63.55, 0, -0.54], { s: 1.16, sitY: 736, roll: sway(f, 3) * 0.008 }));
      out.push(R(T, 'ben', { poseSit: 1, expr: 'beam', blink: B(13), R: 'hold', L: 'hang', look: -0.15 }, [64.45, 0, -0.54], { s: 1.22, sitY: 749 }));
      out.push(R(T, 'pinsan', { poseSit: 1, expr: (f >= F(64.2)) ? 'laugh' : 'smile', blink: B(17), R: 'hold', look: -0.3, headTilt: q(sway(f, 9, 2), 1) }, [65.3, 0, -0.54], { s: 1.14, sitY: 732 }));
      break;
    }
    case 'walk': {
      const segT = Math.max(0, t - 66.2);
      const ax = 82.6 + segT * 0.55, ph1 = q((ax * 0.9) % 1, 2), ph2 = q((ax * 0.9 + 0.5) % 1, 2);
      out.push(R(T, 'ana', { expr: 'smile', blink: B(3), walk: ph1, L: 'hang', R: 'hang', look: 0.3 }, [ax, q(Math.abs(Math.sin(ax * 5.65)) * 0.035, 2), 0.35], { s: 1.16 }));
      out.push(R(T, 'ben', { expr: 'grin', blink: B(13), walk: ph2, R: 'hang', L: 'hang', look: 0.3 }, [ax + 0.85, q(Math.abs(Math.sin(ax * 5.65 + 3)) * 0.035, 2), -0.3], { s: 1.22 }));
      out.push(R(T, 'kaibigan', { expr: 'laugh', blink: B(21), R: 'point', look: -0.6, headTilt: -4 }, [ax + 2.6, 0, 0.75], { s: 1.2, yaw: -0.5 }));
      break;
    }
    case 'bench': {
      const beam = f >= F(86.2);
      out.push(R(T, 'ana', { poseSit: 1, expr: beam ? 'beam' : 'smile', blink: B(3), R: 'hold', L: 'hang', look: 0.2, headTilt: q(sway(f, 6, 1.5), 1) }, [111.6, 0, 0.34], { s: 1.16, sitY: 801, roll: sway(f, 3) * 0.008 }));
      out.push(R(T, 'ben', { poseSit: 1, expr: 'smile', blink: B(13), R: 'hang', L: 'hang', look: -0.2 }, [112.45, 0, 0.34], { s: 1.22, sitY: 811 }));
      out.push(R(T, 'pinsan', { expr: 'smile', blink: B(17), R: 'hang', L: 'hip', look: -0.3 }, [110.9, 0, -1.0], { s: 1.14 }));
      out.push(R(T, 'kaibigan', { expr: 'grin', blink: B(21), R: 'wave', L: 'hang', look: 0.3 }, [113.1, 0, -1.0], { s: 1.2 }));
      break;
    }
  }
  return out;
}
const FLIGHT_NEXT = { quiet_room: 'toxic', toxic_exit: 'brain', brain_exit: 'kusina', ana_laugh: 'movie', pinsan_react: 'walk', react_street: 'bench' };
export const actorsAt = (f, T) => {
  const S = shotAt(f), fe = ef(f), out = castFor(S.set, fe, T);
  if (FLIGHT_NEXT[S.id]) out.push(...castFor(FLIGHT_NEXT[S.id], fe, T));
  return out;
};
export const fxAt = () => [];
