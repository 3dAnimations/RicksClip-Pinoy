// "Bakit Ayaw Nating Lagyan Ng Label?" (Situationship) — Hybrid ricks-clip shot plan.
// RETIMED to real Kuya Pedro Penduko v4 MP3 (70.11s, data/phrases.json silence-aligned).
// Hybrid: Blender Eevee 3D background plates (web/bg/bg_s*.jpg) + smooth JS procedural chars.
export const FPS = 30, TOTAL = 2104; // 70.133 s (real MP3 = 70.11s + 0.02s tail)
const F = (s) => Math.round(s * FPS);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// [id, set, t0, t1] — real silence-gap midpoints from data/phrases.json
const RAW = [
  ['s1_josh_hook',        'dusk',   0.00,  9.03],
  ['s2_daily_close',      'night',  9.03, 13.41],
  ['s3_seen_deleted',     'night', 13.41, 22.76],
  ['s4_shareable',        'cafe',  22.76, 28.68],
  ['s5_label_fear',       'rain',  28.68, 37.13],
  ['s6_situationship',    'sunset',37.13, 47.95],
  ['s7_payoff',           'sunset',47.95, 61.97],
  ['s8_josh_outro',       'sunset',61.97, 70.13],
];

export const SHOTS = RAW.map(([id, set, a, b]) => ({ id, set, a: F(a), b: F(b) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || (f < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]);
