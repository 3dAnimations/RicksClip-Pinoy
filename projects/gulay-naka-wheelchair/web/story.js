// "Gulay Naka-Wheelchair" (joke short) — Hybrid ricks-clip shot plan.
// Real-timed to Kuya Pedro Penduko v4 take (10.68s narration; TOTAL 11.13s incl. outro tail @30fps = 334f).
// Silence-aligned phrases (data/phrases.json, cost 0.20) + waveform-refined words (10/12 snapped, mean 58ms).
// Hybrid: Blender Eevee beach plate (web/bg/bg_beach_plate.jpg) + smooth JS procedural chars + wheelchair rig.
export const FPS = 30, TOTAL = 334; // 11.13 s
const F = (s) => Math.round(s * FPS);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// [id, set, t0, t1] — real narration phrase boundaries (data/phrases.json)
const RAW = [
  ['s1_josh_hook',    'beach', 0.00, 4.84],  // "Hi, I'm Josh." + "Paano mo malalaman kung mayaman ang nasa kabilang cottage?"
  ['s2_tupperware',   'beach', 4.84, 7.56],  // "Gulay namin, naka-Tupperware."
  ['s3_wheelchair',   'beach', 7.56, 9.89],  // "Gulay nila, naka-wheelchair." (punchline)
  ['s4_josh_outro',   'beach', 9.89, 11.13], // "Follow ka." thumb + wink
];

export const SHOTS = RAW.map(([id, set, a, b]) => ({ id, set, a: F(a), b: F(b) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || (f < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1]);
