// "Avoidant GF and Anxious BF" — Hybrid ricks-clip shot plan.
// Real-timed to Kuya Pedro Penduko v4 take (74.92s @30fps, TOTAL 2248).
// Hybrid: Blender Eevee 3D background plates (web/bg/bg_s*.jpg) + smooth JS procedural chars.
export const FPS = 30, TOTAL = 2248; // 74.93 s
const F = (s) => Math.round(s * FPS);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// [id, bg, t0, t1] — real narration phrase boundaries (data/phrases.json)
const RAW = [
  ['s1_josh_hook',      'dusk',   0.00,  5.00],
  ['s2_rafael_wait',    'night',  5.00, 15.50],
  ['s3_rafael_send',    'night', 15.50, 28.20],
  ['s4_shareable_quote','cafe',  28.20, 34.45],
  ['s5_camille_quiet',  'rain',  34.45, 43.45],
  ['s6_chase_distance', 'sunset',43.45, 51.65],
  ['s7_both_afraid',    'cafe',  51.65, 63.00],
  ['s8_calm_payoff',    'sunset',63.00, 69.50],
  ['s9_josh_outro',     'sunset',69.50, 74.93],
];

export const SHOTS = RAW.map(([id, set, a, b]) => ({ id, set, a: F(a), b: F(b) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || (f < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]);
