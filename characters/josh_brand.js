// =================================================================================================
// CANONICAL PERMANENT NARRATOR & BRAND CHARACTER — "JOSH" (LOCKED OPTION A · CLASSIC CASUAL)
// =================================================================================================
// Approved by Josh on 2026-12-22 from Skill/ricks-clip/characters/refs/josh-approved-option-a-ref.png
//
// EXCLUSIVE STANDING RULES (DO NOT VIOLATE):
//   1. LOCKED APPEARANCE — DO NOT alter Josh's design ("wag mo ibahin kung ano yung nakalarawan"):
//      warm peach skin, fluffy wavy charcoal hair (brows visible), thick rounded-square black glasses,
//      big dark-brown anime eyes w/ highlights, wispy mustache, ears + silver stud earring (left ear),
//      oversized warm cream tee, silver chain necklace, black crossbody sling strap w/ grey buckle &
//      hip pouch, light grey drawstring shorts, silver watch (his right wrist) + black wristband
//      (his left wrist), bare peach legs, dark charcoal sneakers w/ crisp white rubber soles.
//   2. NARRATION / BRANDING ONLY — NEVER reuse ANY part of Josh's look on any other character,
//      story lead, extra, or background person. Story casts stay 100% NEW per video (rulebook D19).
//   3. AUTO-OPEN & AUTO-NARRATE — EVERY video opens with spoken "Hi, I'm Josh." using this exact
//      character (even if omitted from the submitted script). Whenever narration begins, Josh appears
//      immediately with smooth entrance, breathing, natural blinks, lip-sync, and eased pose/expr moves.
//
// Coordinate contract matches rick.js 1:1:
//   - Standing origin (0, 0) = ground between the shoes; head crown ~y = -695 (total height ~695u).
//   - Sitting origin  (0, 0) = seat center (bottom of shorts); legs hang forward/down to y ~ +132.
//   - Up is negative y. Positive x = viewer's right (Josh's left side).
// =================================================================================================

export const JOSH_INTRO_LINE = "Hi, I'm Josh.";
export const JOSH_EXCLUSIVE = true;
export const JOSH_REF_PATH = "Skill/ricks-clip/characters/refs/josh-approved-option-a-ref.png";
export const JOSH_BRAND = Object.freeze({
  brand: "josh",
  name: "Josh",
  outfit: "josh_classic_casual",
  exclusive: true,
  ref: JOSH_REF_PATH,
});

// ---- Palette matched directly to josh-approved-option-a-ref.png ----
const JB_INK = "#291c18";
const JB_SKIN = "#f3c5a1";
const JB_SKIN_HI = "#f9dac0";
const JB_SKIN_SH = "#df9f79";
const JB_BLUSH = "rgba(232, 126, 106, 0.34)";
const JB_HAIR = "#34343a";
const JB_HAIR_DK = "#212127";
const JB_HAIR_SH = "#565664";
const JB_BROW = "#2a201d";
const JB_EYE_DK = "#231209";
const JB_EYE_MID = "#4f2c17";
const JB_EYE_WARM = "#7c4c2a";
const JB_TEE = "#f1e6d2";
const JB_TEE_SH = "#dbccb3";
const JB_TEE_HI = "#faf5ea";
const JB_TEE_RIB = "#dfd2bc";
const JB_SHORTS = "#c2c6ce";
const JB_SHORTS_SH = "#a4aab5";
const JB_SHORTS_HI = "#d6dae1";
const JB_STRAP = "#2f323a";
const JB_STRAP_HI = "#4a4e5a";
const JB_BUCKLE = "#595e6a";
const JB_CHAIN = "#c6ceda";
const JB_CHAIN_HI = "#f5f8fc";
const JB_SHOE = "#3a3c45";
const JB_SHOE_SH = "#292b32";
const JB_SOLE = "#f4f2ee";
const JB_MOUTH_IN = "#5f2029";
const JB_TONGUE = "#e66e7b";
const JB_D2R = Math.PI / 180;

// ---- Self-contained drawing & math helpers (prefixed jb* to avoid collisions) ----
const jbClamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const jbLerp = (a, b, t) => a + (b - a) * t;
const jbSmooth = (t) => { t = jbClamp(t); return t * t * (3 - 2 * t); };
const jbSmoother = (t) => { t = jbClamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const jbEaseOutBack = (t) => {
  t = jbClamp(t);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.45, c3 = c1 + 1;
  return Math.max(0, 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2));
};
const jbLerp2 = (a, b, t) => [jbLerp(a[0], b[0], t), jbLerp(a[1], b[1], t)];
const jbQc = (a, c, b, n = 14) => {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return o;
};
const jbP = (g, pts, close = true) => {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i) g.lineTo(pts[i][0], pts[i][1]);
    else g.moveTo(pts[i][0], pts[i][1]);
  }
  if (close) g.closePath();
};
const jbFillStroke = (g, fill, lw = 6, col = JB_INK) => {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
};
const jbLine = (g, pts, lw = 6, col = JB_INK) => {
  jbP(g, pts, false);
  g.lineWidth = lw;
  g.strokeStyle = col;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.stroke();
};
const jbEll = (g, x, y, rx, ry, fill, lw = 6, rot = 0, col = JB_INK) => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), rot, 0, Math.PI * 2);
  jbFillStroke(g, fill, lw, col);
};
const jbClip = (g, pts, fn) => {
  g.save();
  jbP(g, pts, true);
  g.clip();
  fn();
  g.restore();
};
const jbInkRing = (g, pts, w0 = 7, k = 0.25, ang = Math.PI * 0.5, col = JB_INK) => {
  const n = pts.length;
  let cx = 0, cy = 0;
  for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  const out = [], inn = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], q = pts[i], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - ang));
    out.push([q[0] + nx * h, q[1] + ny * h]);
    inn.push([q[0] - nx * h, q[1] - ny * h]);
  }
  g.beginPath();
  for (let i = 0; i < n; i++) { if (i) g.lineTo(out[i][0], out[i][1]); else g.moveTo(out[i][0], out[i][1]); }
  g.closePath();
  for (let i = n - 1; i >= 0; i--) { if (i < n - 1) g.lineTo(inn[i][0], inn[i][1]); else g.moveTo(inn[i][0], inn[i][1]); }
  g.closePath();
  g.fillStyle = col;
  g.fill("evenodd");
};

// ---- Continuous expression model (every parameter smoothly interpolates!) ----
// eyeModeL/R: "open" | "happy" | "wink" | "squeeze" | "smug"
// mouthMode: "smile" | "grin" | "neutral" | "smirk" | "frown" | "shock" | "flat" | "laugh"
export const JOSH_EXPRS = Object.freeze({
  neutral:   { browY: 0,   browIn: 1,   browOut: 1,   browArch: 8,  eyeOpen: 1.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 24, smile: 4,   mouthSkew: 0, blush: 0.28, mouthMode: "smile" },
  smile:     { browY: -3,  browIn: -1,  browOut: 0,   browArch: 11, eyeOpen: 1.0,  eyeScaleY: 1.0,  pupilScale: 1.02, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 33, smile: 15,  mouthSkew: 0, blush: 0.36, mouthMode: "smile" },
  grin:      { browY: -7,  browIn: -4,  browOut: -1,  browArch: 14, eyeOpen: 1.02, eyeScaleY: 1.04, pupilScale: 1.06, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.72, mouthW: 44, smile: 18,  mouthSkew: 0, blush: 0.44, mouthMode: "grin" },
  beam:      { browY: -8,  browIn: -5,  browOut: -2,  browArch: 15, eyeOpen: 0.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "happy",   eyeModeR: "happy",   mouthOpen: 0.75, mouthW: 46, smile: 20,  mouthSkew: 0, blush: 0.48, mouthMode: "grin" },
  happy:     { browY: -5,  browIn: -3,  browOut: -1,  browArch: 13, eyeOpen: 0.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "happy",   eyeModeR: "happy",   mouthOpen: 0.0,  mouthW: 36, smile: 18,  mouthSkew: 0, blush: 0.44, mouthMode: "smile" },
  wink:      { browY: -4,  browIn: -2,  browOut: -3,  browArch: 13, eyeOpen: 1.0,  eyeScaleY: 1.02, pupilScale: 1.04, eyeModeL: "wink",    eyeModeR: "open",    mouthOpen: 0.56, mouthW: 40, smile: 16,  mouthSkew: 4, blush: 0.42, mouthMode: "grin" },
  smirk:     { browY: -2,  browIn: 4,   browOut: -7,  browArch: 9,  eyeOpen: 0.78, eyeScaleY: 0.88, pupilScale: 0.96, eyeModeL: "smug",    eyeModeR: "smug",    mouthOpen: 0.0,  mouthW: 30, smile: 9,   mouthSkew: 10,blush: 0.30, mouthMode: "smirk" },
  sly:       { browY: -3,  browIn: 6,   browOut: -8,  browArch: 8,  eyeOpen: 0.86, eyeScaleY: 0.94, pupilScale: 0.95, eyeModeL: "smug",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 30, smile: 8,   mouthSkew: 11,blush: 0.28, mouthMode: "smirk" },
  think:     { browY: -2,  browIn: 5,   browOut: -3,  browArch: 9,  eyeOpen: 0.88, eyeScaleY: 0.95, pupilScale: 0.95, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 19, smile: -5,  mouthSkew: 5, blush: 0.22, mouthMode: "frown" },
  curious:   { browY: -6,  browIn: -5,  browOut: -2,  browArch: 15, eyeOpen: 1.06, eyeScaleY: 1.05, pupilScale: 1.04, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.22, mouthW: 18, smile: 3,   mouthSkew: 2, blush: 0.28, mouthMode: "shock" },
  bored:     { browY: 4,   browIn: 2,   browOut: 3,   browArch: 4,  eyeOpen: 0.56, eyeScaleY: 0.82, pupilScale: 0.90, eyeModeL: "smug",    eyeModeR: "smug",    mouthOpen: 0.0,  mouthW: 22, smile: -1,  mouthSkew: 0, blush: 0.16, mouthMode: "flat" },
  sleepy:    { browY: 6,   browIn: 3,   browOut: 5,   browArch: 4,  eyeOpen: 0.34, eyeScaleY: 0.78, pupilScale: 0.88, eyeModeL: "smug",    eyeModeR: "smug",    mouthOpen: 0.0,  mouthW: 15, smile: 0,   mouthSkew: 0, blush: 0.18, mouthMode: "flat" },
  stern:     { browY: 5,   browIn: 12,  browOut: -3,  browArch: 3,  eyeOpen: 0.78, eyeScaleY: 0.9,  pupilScale: 0.90, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 24, smile: -10, mouthSkew: 0, blush: 0.16, mouthMode: "frown" },
  concern:   { browY: -3,  browIn: -9,  browOut: 7,   browArch: 7,  eyeOpen: 0.96, eyeScaleY: 1.0,  pupilScale: 0.95, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 22, smile: -9,  mouthSkew: 0, blush: 0.24, mouthMode: "frown" },
  shock:     { browY: -16, browIn: -12, browOut: -9,  browArch: 16, eyeOpen: 1.18, eyeScaleY: 1.16, pupilScale: 0.74, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.96, mouthW: 24, smile: -2,  mouthSkew: 0, blush: 0.20, mouthMode: "shock" },
  nervous:   { browY: -8,  browIn: -12, browOut: 6,   browArch: 9,  eyeOpen: 1.06, eyeScaleY: 1.08, pupilScale: 0.78, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.30, mouthW: 24, smile: -4,  mouthSkew: 2, blush: 0.22, mouthMode: "frown", sweat: true },
  laugh:     { browY: -9,  browIn: -5,  browOut: -2,  browArch: 16, eyeOpen: 0.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "squeeze", eyeModeR: "squeeze", mouthOpen: 0.95, mouthW: 48, smile: 22,  mouthSkew: 0, blush: 0.50, mouthMode: "laugh" },
});

const resolveExpr = (expr) => {
  if (!expr) return JOSH_EXPRS.smile;
  if (typeof expr === "string") return JOSH_EXPRS[expr] ?? JOSH_EXPRS.smile;
  if (expr.a && expr.b) {
    const A = JOSH_EXPRS[expr.a] ?? JOSH_EXPRS.smile;
    const B = JOSH_EXPRS[expr.b] ?? JOSH_EXPRS.smile;
    const t = jbSmooth(expr.t ?? 0);
    const pick = t < 0.5 ? A : B;
    return {
      browY: jbLerp(A.browY, B.browY, t),
      browIn: jbLerp(A.browIn, B.browIn, t),
      browOut: jbLerp(A.browOut, B.browOut, t),
      browArch: jbLerp(A.browArch, B.browArch, t),
      eyeOpen: jbLerp(A.eyeOpen, B.eyeOpen, t),
      eyeScaleY: jbLerp(A.eyeScaleY, B.eyeScaleY, t),
      pupilScale: jbLerp(A.pupilScale, B.pupilScale, t),
      mouthOpen: jbLerp(A.mouthOpen, B.mouthOpen, t),
      mouthW: jbLerp(A.mouthW, B.mouthW, t),
      smile: jbLerp(A.smile, B.smile, t),
      mouthSkew: jbLerp(A.mouthSkew, B.mouthSkew, t),
      blush: jbLerp(A.blush, B.blush, t),
      eyeModeL: pick.eyeModeL,
      eyeModeR: pick.eyeModeR,
      mouthMode: pick.mouthMode,
      sweat: B.sweat && t > 0.35,
    };
  }
  return { ...JOSH_EXPRS.smile, ...expr };
};

// ---- Articulated arm poses (relative to torso coords; shoulder = [s*78, -320]) ----
// Each pose returns { elbow: [dx, dy], hand: [dx, dy], handKind, handAng, front, sleeveAng }
// s = -1 (viewer's left / Josh's right arm w/ SILVER WATCH), s = +1 (viewer's right / Josh's left arm w/ BLACK WRISTBAND)
const JB_ARMS = {
  hang:    (s) => ({ e: [s * 18, 62],   h: [s * 20, 128],  kind: "relaxed", ang: s * 0.14, front: false, slv: s * 0.18 }),
  pocket:  (s) => ({ e: [s * 24, 58],   h: [s * 10, 118],  kind: "relaxed", ang: -s * 0.18,front: false, slv: s * 0.22 }),
  hip:     (s) => ({ e: [s * 44, 48],   h: [s * 6, 92],    kind: "fist",    ang: -s * 0.5, front: true,  slv: s * 0.38 }),
  wave:    (s) => ({ e: [s * 68, -14],  h: [s * 108, -108], kind: "open",    ang: -s * 0.22,front: false, slv: -s * 0.62 }),
  up:      (s) => ({ e: [s * 48, -40],  h: [s * 58, -126],  kind: "open",    ang: -s * 0.12,front: false, slv: -s * 0.80 }),
  shrug:   (s) => ({ e: [s * 60, 38],   h: [s * 116, -10],  kind: "openUp",  ang: s * 0.56, front: false, slv: s * 0.04 }),
  point:   (s) => ({ e: [s * 58, 20],   h: [s * 118, -22],  kind: "point",   ang: -s * 0.06,front: false, slv: -s * 0.20 }),
  thumb:   (s) => ({ e: [s * 52, 34],   h: [s * 84, -26],   kind: "thumb",   ang: -s * 0.16,front: false, slv: -s * 0.10 }),
  mic:     (s) => ({ e: [s * 16, 72],   h: [-s * 70, 58],   kind: "grip",    ang: -s * 0.04,front: true,  slv: s * 0.14 }),
  holdUp:  (s) => ({ e: [s * 46, 36],   h: [s * 34, -36],   kind: "grip",    ang: -s * 0.14,front: true,  slv: -s * 0.15 }),
  chin:    (s) => ({ e: [s * 18, 46],   h: [-s * 66, -42],  kind: "chin",    ang: -s * 0.20,front: true,  slv: s * 0.14 }),
  cross:   (s) => ({ e: [s * 18, 70],   h: [-s * 124, 58],  kind: "relaxed", ang: -s * 1.35,front: true,  slv: s * 0.14 }),
  knee:    (s) => ({ e: [s * 22, 84],   h: [-s * 28, 178],  kind: "palm",    ang: -s * 0.10,front: true,  slv: s * 0.22 }),
  hold:    (s) => ({ e: [s * 32, 62],   h: [-s * 18, 66],  kind: "grip",    ang: -s * 0.4, front: true,  slv: s * 0.14 }),
  mouth:   (s) => ({ e: [s * 44, 34],   h: [-s * 26, -26], kind: "open",    ang: -s * 0.3, front: true,  slv: -s * 0.08 }),
};

// Complete named narrator presets matching the approved Option A pose kit
export const JOSH_POSES = Object.freeze({
  idle:      { pose: "stand", L: "pocket", R: "hang",   expr: "smile", headTilt: 0,    lean: 0 },
  wave:      { pose: "stand", L: "wave",   R: "hang",   expr: "grin",  headTilt: -2.2, lean: -1.2 },
  mic:       { pose: "stand", L: "hang",   R: "mic",    expr: "grin",  headTilt: 1.5,  lean: 0.5, propR: "mic" },
  explain:   { pose: "stand", L: "hang",   R: "point",  expr: "smile", headTilt: 2.0,  lean: 2.2 },
  pointLeft: { pose: "stand", L: "point",  R: "hang",   expr: "smile", headTilt: -2.0, lean: -2.2 },
  think:     { pose: "stand", L: "cross",  R: "chin",   expr: "think", headTilt: -3.2, lean: -1.0 },
  shock:     { pose: "stand", L: "shrug",  R: "shrug",  expr: "shock", headTilt: 0,    lean: 0 },
  sit:       { pose: "sit",   L: "knee",   R: "knee",   expr: "smile", headTilt: 0.8,  lean: 0 },
  thumb:     { pose: "stand", L: "hip",    R: "thumb",  expr: "wink",  headTilt: 2.2,  lean: 1.2 },
  shrug:     { pose: "stand", L: "shrug",  R: "shrug",  expr: "curious",headTilt: 2.5, lean: 0 },
  holdUp:    { pose: "stand", L: "hang",   R: "holdUp", expr: "grin",  headTilt: 1.0,  lean: 0.6, propR: "mic" },
  walk:      { pose: "stand", L: "hang",   R: "hang",   expr: "smile", headTilt: 0,    lean: 1.5 },
});

const evalArm = (s, poseSpec) => {
  if (poseSpec && typeof poseSpec === "object" && poseSpec.a && poseSpec.b) {
    const A = (JB_ARMS[poseSpec.a] ?? JB_ARMS.hang)(s);
    const B = (JB_ARMS[poseSpec.b] ?? JB_ARMS.hang)(s);
    const t = jbSmoother(poseSpec.t ?? 0);
    return {
      e: jbLerp2(A.e, B.e, t),
      h: jbLerp2(A.h, B.h, t),
      ang: jbLerp(A.ang, B.ang, t),
      slv: jbLerp(A.slv, B.slv, t),
      kind: t < 0.5 ? A.kind : B.kind,
      front: t < 0.5 ? A.front : B.front,
    };
  }
  return (JB_ARMS[poseSpec] ?? JB_ARMS.hang)(s);
};

// ---- Smooth state blending helper ----
export function lerpJoshState(a, b, t) {
  const e = jbSmoother(t);
  return {
    pose: e < 0.5 ? (a.pose ?? "stand") : (b.pose ?? "stand"),
    L: a.L === b.L ? a.L : { a: a.L ?? "hang", b: b.L ?? "hang", t: e },
    R: a.R === b.R ? a.R : { a: a.R ?? "hang", b: b.R ?? "hang", t: e },
    expr: a.expr === b.expr ? a.expr : { a: a.expr ?? "smile", b: b.expr ?? "smile", t: e },
    propL: e < 0.5 ? (a.propL ?? null) : (b.propL ?? null),
    propR: e < 0.5 ? (a.propR ?? null) : (b.propR ?? null),
    headTilt: jbLerp(a.headTilt ?? 0, b.headTilt ?? 0, e),
    lean: jbLerp(a.lean ?? 0, b.lean ?? 0, e),
    lookX: jbLerp(a.lookX ?? 0, b.lookX ?? 0, e),
    lookY: jbLerp(a.lookY ?? 0, b.lookY ?? 0, e),
    squash: jbLerp(a.squash ?? 0, b.squash ?? 0, e),
  };
}

// ---- Auto-narrator helper: Josh appears immediately when narration plays with smooth life! ----
// Example usage in any story.js:
//   const ns = T.narratorStateAt(t, { spans: [[0, 2.2], [8.0, 14.5]], words, beats: [
//     { t: 0, preset: 'wave' }, { t: 2.0, preset: 'mic' }, { t: 4.0, preset: 'explain' }
//   ]});
//   if (ns.visible) drawJosh(g, ns);
export function narratorStateAt(t, cfg = {}) {
  const spans = cfg.spans ?? null;
  const beats = cfg.beats ?? [{ t: 0, preset: "wave" }];
  const transDur = cfg.transitionSec ?? 0.34;

  // Immediate appearance with smooth overshoot ease-in on narration onset
  let visible = true;
  let enterT = 1;
  let exitT = 1;
  if (spans && spans.length) {
    visible = false;
    for (const [s0, s1] of spans) {
      if (t >= s0 - 0.02 && t <= s1 + 0.25) {
        visible = true;
        enterT = jbEaseOutBack(jbClamp((t - s0) / 0.32));
        exitT = t > s1 ? 1 - jbSmooth((t - s1) / 0.25) : 1;
        break;
      }
    }
  }

  // Active beat + smooth transition from previous beat
  let idx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (beats[i].t <= t) idx = i;
  }
  const cur = { ...(JOSH_POSES[beats[idx].preset] ?? JOSH_POSES.idle), ...beats[idx] };
  const prev = idx > 0 ? { ...(JOSH_POSES[beats[idx - 1].preset] ?? JOSH_POSES.idle), ...beats[idx - 1] } : cur;
  const dt = t - cur.t;
  const blended = idx > 0 && dt < transDur ? lerpJoshState(prev, cur, dt / transDur) : cur;

  // Continuous natural blink (gentle double-blink cadence + subtle blink on beat change)
  const seed = cfg.seed ?? 3;
  const cyc = (t + seed * 0.7) % 3.4;
  let blink = 0;
  if (cyc > 3.12 && cyc < 3.32) blink = Math.sin(((cyc - 3.12) / 0.20) * Math.PI);
  else if (dt > 0 && dt < 0.16 && idx > 0 && prev.expr !== cur.expr) blink = Math.sin((dt / 0.16) * Math.PI) * 0.9;

  // Word-timing lip-sync envelope + vowel viseme
  let talk = 0;
  let viseme = "rest";
  if (cfg.words && cfg.words.length) {
    for (const w of cfg.words) {
      const w0 = w.t0 ?? w.start ?? 0, w1 = w.t1 ?? w.end ?? w0;
      if (t >= w0 && t <= w1) {
        const u = (t - w0) / Math.max(0.05, w1 - w0);
        const syll = 0.5 + 0.5 * Math.sin(u * Math.PI * Math.max(2, Math.min(6, (w.w || w.word || "").length * 0.65)));
        const env = Math.sin(u * Math.PI);
        talk = jbClamp(0.28 + 0.72 * env * (0.55 + 0.45 * syll));
        const tx = (w.w || w.word || "").toLowerCase();
        if (/[ou]/.test(tx)) viseme = "oo";
        else if (/[ei]/.test(tx)) viseme = "ee";
        else viseme = "ah";
        break;
      }
    }
  } else if (typeof cfg.talk === "number") {
    talk = jbClamp(cfg.talk);
    viseme = cfg.viseme ?? "ah";
  }

  // Smooth secondary life: breathing bob, head micro-nod while speaking, subtle wave oscillation
  const breath = Math.sin(t * 2.2) * 0.5 + 0.5;
  const talkNod = talk * Math.sin(t * 9.5) * 1.1;
  const microSway = Math.sin(t * 1.15) * 0.9;
  const wavePhase = Math.sin(t * 7.8) * 0.24;

  // Micro squash & stretch on entrance + slight bounce on beat change
  const enterSq = visible ? (1 - jbClamp(enterT, 0, 1)) * 0.14 : 0;
  const beatBump = idx > 0 && dt >= 0 && dt < 0.26 ? Math.sin((dt / 0.26) * Math.PI) * 0.032 : 0;

  return {
    ...blended,
    visible,
    enterScale: visible ? enterT * exitT : 0,
    blink,
    talk,
    viseme,
    breath,
    bob: -breath * 4.5,
    headTilt: (blended.headTilt ?? 0) + microSway * 0.7 + talkNod,
    lean: (blended.lean ?? 0) + microSway * 0.45,
    lookX: (blended.lookX ?? 0) + Math.sin(t * 0.9) * 0.08,
    lookY: (blended.lookY ?? 0) + Math.cos(t * 0.65) * 0.05,
    squash: (blended.squash ?? 0) + enterSq + beatBump,
    wavePhase,
  };
}

// ---- Prop: Creator Handheld Microphone (matched to MIC HOST on the approved sheet) ----
function jbDrawMic(g, x, y, ang = -0.06) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  // Matte dark tapered handle
  jbP(g, [[-11, -30], [11, -30], [8, 44], [-8, 44]]);
  jbFillStroke(g, "#343740", 5.5, JB_INK);
  jbLine(g, [[-4.5, -20], [-3.2, 34]], 2.8, "#565a66");
  // Subtle red/gold collar accent band near neck
  jbP(g, [[-12, -32], [12, -32], [11, -24], [-11, -24]]);
  jbFillStroke(g, "#9fa7b5", 4, JB_INK);
  // Dark rounded mesh windscreen capsule
  const gr = g.createRadialGradient(-6, -64, 4, 0, -56, 30);
  gr.addColorStop(0, "#666b78");
  gr.addColorStop(0.55, "#42454f");
  gr.addColorStop(1, "#2a2c33");
  g.beginPath();
  g.ellipse(0, -56, 20, 26, 0, 0, Math.PI * 2);
  jbFillStroke(g, gr, 5.8, JB_INK);
  // Cross-hatch grille detail clipped cleanly inside capsule
  g.save();
  g.beginPath();
  g.ellipse(0, -56, 17.5, 23.5, 0, 0, Math.PI * 2);
  g.clip();
  for (let dy = -74; dy <= -38; dy += 7.5) jbLine(g, [[-20, dy], [20, dy]], 1.9, "#24262c");
  for (let dx = -14; dx <= 14; dx += 7) jbLine(g, [[dx, -82], [dx, -30]], 1.8, "#24262c");
  jbLine(g, [[-20, -56], [20, -56]], 3.6, "#9aa2b0");
  g.restore();
  // Re-stroke capsule rim so grid lines never poke out
  jbEll(g, 0, -56, 20, 26, null, 5.6, 0, JB_INK);
  g.restore();
}

// ---- Hand drawing (cute rounded chibi hands with thumb & pose fingers!) ----
function jbDrawHand(g, x, y, s, kind, ang, wristWatch) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);

  if (kind === "open" || kind === "openUp") {
    // Open waving / surprise palm with 4 rounded fingers + thumb
    const up = kind === "openUp" ? -1 : 1;
    // Fingers fan
    const fSpecs = [[-13, -19, -0.34, 15], [-4.5, -24, -0.10, 18], [4.5, -24, 0.10, 17], [13, -18, 0.34, 14]];
    for (const [fx, fy, fr, fh] of fSpecs) {
      g.save(); g.translate(fx, fy * 0.65); g.rotate(fr);
      jbEll(g, 0, -fh * 0.42, 5.2, fh * 0.62, JB_SKIN, 4.8);
      g.restore();
    }
    // Thumb on inner side
    g.save(); g.translate(-s * 17, -2); g.rotate(-s * 0.85 * up);
    jbEll(g, 0, -9, 5.6, 10.5, JB_SKIN, 4.8);
    g.restore();
    // Rounded palm
    jbEll(g, 0, -2, 16, 15, JB_SKIN, 5.2);
    // Clean inner palm cover (no heavy finger base strokes inside palm)
    jbEll(g, 0, -2, 13.5, 12.2, JB_SKIN, 0);
  } else if (kind === "point") {
    // Index finger extended outward along +s direction
    g.save(); g.translate(s * 16, -2); g.rotate(s * 1.48);
    jbEll(g, 0, -13, 5.6, 14.5, JB_SKIN, 4.8);
    g.restore();
    jbEll(g, 0, 0, 14.5, 13, JB_SKIN, 5.2);
    jbEll(g, -s * 4, -9, 5.2, 8.5, JB_SKIN, 4.5, -s * 0.4);
    jbLine(g, [[s * 4, -2], [s * 11, -2]], 2.2, "#c68967");
    jbLine(g, [[s * 4, 4], [s * 10, 4]], 2.2, "#c68967");
  } else if (kind === "thumb") {
    g.save(); g.translate(-s * 3, -15); g.rotate(-s * 0.1);
    jbEll(g, 0, -9, 5.8, 12, JB_SKIN, 4.8);
    g.restore();
    jbEll(g, 0, 2, 14.5, 13.5, JB_SKIN, 5.2);
    jbLine(g, [[s * 4, -3], [s * 11, -3]], 2.2, "#c68967");
    jbLine(g, [[s * 4, 3], [s * 11, 3]], 2.2, "#c68967");
    jbLine(g, [[s * 3, 9], [s * 10, 9]], 2.2, "#c68967");
  } else if (kind === "grip") {
    // Wrapped gripping hand (curled knuckles over mic handle)
    jbEll(g, 0, 0, 16, 14.5, JB_SKIN, 5.2);
    for (const dy of [-5.5, 0.5, 6.5]) jbEll(g, -s * 11, dy, 6.4, 4.2, JB_SKIN, 3.6);
  } else if (kind === "chin") {
    // Thoughtful bent hand cradling chin (fingers grouped neatly!)
    jbEll(g, 0, 2, 14, 12.5, JB_SKIN, 5.0);
    g.save(); g.translate(-s * 3.5, -8.5); g.rotate(-s * 0.10);
    jbEll(g, 0, -7, 5.0, 10.5, JB_SKIN, 4.4);
    g.restore();
    g.save(); g.translate(s * 4.5, -8.5); g.rotate(s * 0.08);
    jbEll(g, 0, -5.5, 4.6, 8.2, JB_SKIN, 4.2);
    g.restore();
  } else if (kind === "palm") {
    // Palm resting gently on knee (sit sign-off)
    jbEll(g, 0, 0, 15.5, 12, JB_SKIN, 5.2);
    for (const dx of [-6, 0, 6]) jbLine(g, [[dx, 4], [dx, 10]], 2.2, "#c68967");
  } else if (kind === "fist") {
    jbEll(g, 0, 0, 14.5, 13.5, JB_SKIN, 5.2);
    jbLine(g, [[-5, 2], [5, 2]], 2.3, "#c68967");
  } else {
    // Relaxed friendly standing hand
    jbEll(g, 0, 2, 13.5, 15, JB_SKIN, 5.2);
    jbEll(g, -s * 9, 1, 5.2, 8.5, JB_SKIN, 4.2, -s * 0.35);
    jbLine(g, [[s * 1, 7], [s * 2, 13]], 2.1, "#c68967");
  }

  g.restore();

  // Signature wrist accessories (always locked to correct wrist!)
  if (wristWatch) wristWatch();
}

// ---- Draw one articulated arm + short cream sleeve + wrist accessory ----
function jbDrawArm(g, s, spec, prop, wavePhase = 0, isWave = false, handOnly = false) {
  const sh = [s * 72, -324];
  let e = [sh[0] + spec.e[0], sh[1] + spec.e[1]];
  let h = [sh[0] + spec.h[0], sh[1] + spec.h[1]];
  let ang = spec.ang;
  if (isWave) {
    // Smooth wrist + forearm oscillation during wave
    const dx = Math.sin(wavePhase) * 14;
    const dy = Math.cos(wavePhase * 2) * 3.5;
    h = [h[0] + dx, h[1] + dy];
    e = [e[0] + dx * 0.35, e[1]];
    ang += Math.sin(wavePhase) * 0.24;
  }

  // Wrist accessory (viewer's LEFT wrist = s === -1 = SILVER WATCH; viewer's RIGHT wrist = s === +1 = BLACK BAND)
  const wx = e[0] * 0.24 + h[0] * 0.76;
  const wy = e[1] * 0.24 + h[1] * 0.76;
  const wAng = Math.atan2(h[1] - e[1], h[0] - e[0]);
  const drawWrist = () => {
    g.save();
    g.translate(wx, wy);
    g.rotate(wAng + Math.PI * 0.5);
    if (s === -1) {
      // Silver wristwatch strap + round steel case + dial face
      g.beginPath(); g.roundRect(-16, -6, 32, 12, 4);
      jbFillStroke(g, "#8f98a6", 4.4, JB_INK);
      jbEll(g, -4, 0, 11, 11, "#cfd6e0", 4.4);
      jbEll(g, -4, 0, 7.2, 7.2, "#eef3f9", 2.2);
      jbLine(g, [[-4, 0], [-4, -4.5]], 1.9, "#3e4654");
      jbLine(g, [[-4, 0], [-0.5, 1.8]], 1.9, "#3e4654");
    } else {
      // Black wristband / hair-tie band
      g.beginPath(); g.roundRect(-14.5, -5.8, 29, 11.6, 5);
      jbFillStroke(g, "#262830", 4.2, JB_INK);
      jbLine(g, [[-8, -2], [8, -2]], 1.6, "#555966");
    }
    g.restore();
  };

  if (handOnly) {
    // Draw thinking hand cleanly OVER chin edge
    jbDrawHand(g, h[0], h[1], s, spec.kind, ang, null);
    return;
  }

  // Softly curved peach arm segment (ink border + cel-shaded fill)
  const armPts = jbQc(sh, e, h, 12);
  jbLine(g, armPts, 34, JB_INK);
  jbLine(g, armPts, 23, JB_SKIN);
  // Subtle underside warm shade on arm
  jbLine(g, armPts.slice(3).map(([x, y]) => [x + s * 2.5, y + 3.5]), 7, "rgba(210, 145, 108, 0.45)");

  // Short oversized cream tee sleeve extending seamlessly from drop-shoulder
  const slDir = Math.atan2(e[1] - sh[1], e[0] - sh[0]);
  g.save();
  g.translate(sh[0] - s * 10, sh[1] - 4);
  g.rotate(slDir - Math.PI * 0.5);
  const slPts = [[-25, -24], ...jbQc([-25, -24], [-29, 22], [-25, 54]), [25, 54], ...jbQc([25, 54], [29, 22], [25, -24])];
  jbP(g, slPts);
  jbFillStroke(g, JB_TEE, 6.2, JB_INK);
  // Sleeve cuff inner shade
  jbLine(g, [[-20, 45], [20, 45]], 3.2, JB_TEE_SH);
  g.restore();

  // Prop behind fingers when holding mic
  if (prop === "mic") {
    jbDrawMic(g, h[0] - s * 4, h[1] + 2, -s * 0.04);
  } else if (prop && typeof PROPS !== "undefined" && PROPS[prop]) {
    PROPS[prop](g, h[0], h[1]);
  }

  jbDrawHand(g, h[0], h[1], s, spec.kind, ang, drawWrist);
}

// ---- Warm Wooden Bench Helper (for sit previews when no 3D bench is present) ----
export function drawJoshBench(g, y = 0) {
  // Back legs
  for (const s of [-1, 1]) {
    g.beginPath(); g.roundRect(s * 96 - 10, y + 18, 20, 126, 4);
    jbFillStroke(g, "#6b4728", 5.5, JB_INK);
  }
  // Cross brace
  g.beginPath(); g.roundRect(-92, y + 76, 184, 16, 4);
  jbFillStroke(g, "#764f2c", 5.5, JB_INK);
  // Front legs
  for (const s of [-1, 1]) {
    g.beginPath(); g.roundRect(s * 108 - 11, y + 14, 22, 134, 4);
    jbFillStroke(g, "#8c6139", 5.5, JB_INK);
  }
  // Seat plank with warm top bevel
  g.beginPath(); g.roundRect(-132, y - 8, 264, 30, 8);
  jbFillStroke(g, "#a97748", 6, JB_INK);
  jbLine(g, [[-118, y + 1], [118, y + 1]], 3, "#c6925e");
  jbLine(g, [[-110, y + 12], [110, y + 12]], 2.2, "#7f5430");
}

// ---- Sneaker drawing (dark charcoal upper + crisp white midsole & toe bumper) ----
function jbDrawShoe(g, cx, cy, s, rot = 0) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  // Upper dark charcoal rounded shoe body
  const up = [
    [-25, -4],
    ...jbQc([-25, -4], [-28, -32], [-6, -34]),
    ...jbQc([-6, -34], [14, -36], [26, -18]),
    ...jbQc([26, -18], [32, -8], [28, -2]),
    [-25, -4],
  ];
  jbP(g, up);
  jbFillStroke(g, JB_SHOE, 6, JB_INK);
  // Soft darker heel/side shading
  jbClip(g, up, () => {
    jbEll(g, -s * 14, -14, 20, 18, JB_SHOE_SH, 0);
    // White subtle curved collar/toe accent
    jbEll(g, s * 18, -10, 15, 10, "#ecebe7", 3.2);
  });
  jbP(g, up);
  jbFillStroke(g, null, 5.8, JB_INK);
  // Two crisp shoe lace ticks
  jbLine(g, [[-4 + s * 2, -26], [8 + s * 2, -22]], 3.2, "#e5e4df");
  jbLine(g, [[0 + s * 3, -20], [12 + s * 3, -16]], 3.2, "#e5e4df");
  // Crisp white rounded rubber sole
  g.beginPath(); g.roundRect(-27, -11, 57, 13, 6);
  jbFillStroke(g, JB_SOLE, 5.5, JB_INK);
  jbLine(g, [[-21, -2.5], [22, -2.5]], 2.2, "#c8c5be");
  g.restore();
}

// ---- Big expressive warm dark-brown anime eye (supports smooth blink + special modes) ----
function jbDrawEye(g, cx, cy, s, ex, blink, lookX, lookY) {
  const mode = s < 0 ? ex.eyeModeL : ex.eyeModeR;
  const openAmt = jbClamp(ex.eyeOpen * (1 - jbClamp(blink)), 0, 1.25);

  // Cute special modes (check squeeze/happy/wink BEFORE openAmt threshold!)
  if (mode === "squeeze") {
    // Happy laughing "><" chevron eyes
    jbLine(g, [[cx + 18 * s, cy - 16], [cx - 18 * s, cy], [cx + 18 * s, cy + 16]], 7.8, JB_INK);
    return;
  }
  if (mode === "happy" || (mode === "wink" && s < 0)) {
    jbLine(g, jbQc([cx - 26, cy + 8], [cx, cy - 18], [cx + 26, cy + 8]), 7.4, JB_INK);
    jbLine(g, jbQc([cx - 23, cy + 3], [cx, cy - 22], [cx + 23, cy + 3]), 2.6, JB_INK);
    return;
  }
  if (openAmt < 0.08) {
    // Natural closed blink lash curve
    jbLine(g, jbQc([cx - 27, cy + 2], [cx, cy + 12], [cx + 27, cy + 2]), 6.8, JB_INK);
    return;
  }

  const rx = 29;
  const ryFull = 27 * ex.eyeScaleY;
  const ry = Math.max(4, ryFull * Math.min(1.08, openAmt));
  const smugCut = mode === "smug" ? 0.30 : 0;

  // Eye socket rounded sclera
  const eyePts = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    let y = cy + Math.sin(a) * ry;
    if (smugCut && Math.sin(a) < -0.15) y = Math.max(y, cy - ry * (1 - smugCut * 1.4));
    eyePts.push([x, y]);
  }
  jbP(g, eyePts);
  jbFillStroke(g, "#fbfbfa", 0);

  // Inside eye clip: upper lid shadow, warm brown iris, dark pupil, dual sparkles
  jbClip(g, eyePts, () => {
    const lx = cx + lookX * 7.5;
    const ly = cy + 2 + lookY * 5.0;
    const ir = 21.5 * Math.max(0.76, ex.pupilScale);
    // Warm multi-stop brown iris
    const ig = g.createLinearGradient(lx, ly - ir, lx, ly + ir);
    ig.addColorStop(0, JB_EYE_DK);
    ig.addColorStop(0.55, JB_EYE_MID);
    ig.addColorStop(1, JB_EYE_WARM);
    jbEll(g, lx, ly, ir * 0.94, ir * 1.03, ig, 0);
    // Warm lower iris crescent glow
    jbEll(g, lx, ly + ir * 0.42, ir * 0.62, ir * 0.34, "rgba(182, 118, 66, 0.55)", 0);
    // Deep crisp pupil
    jbEll(g, lx, ly, ir * 0.46, ir * 0.52, "#190c06", 0);
    // Crisp dual white sparkles (iconic friendly Josh look!)
    jbEll(g, lx - 7.5, ly - 8.5, 6.2, 6.8, "#ffffff", 0, -0.2);
    jbEll(g, lx + 7.2, ly + 6.5, 3.0, 3.2, "#ffffff", 0);
    // Soft upper sclera shadow directly beneath lash line
    g.fillStyle = "rgba(130, 108, 102, 0.22)";
    g.fillRect(cx - rx - 6, cy - ry - 6, rx * 2 + 12, ry * 0.42 + 6);
  });

  // Lower subtle thin lid arc + thick expressive upper lash rim
  jbLine(g, jbQc([cx - rx + 4, cy + ry * 0.68], [cx, cy + ry + 1], [cx + rx - 4, cy + ry * 0.68]), 2.6, "#7b5a4b");
  const topY = cy - ry * (smugCut ? 0.55 : 0.96);
  jbLine(g, jbQc([cx - rx - 1, cy - ry * 0.12], [cx, topY - 4], [cx + rx + 1, cy - ry * 0.12]), 6.8, JB_INK);
  // Subtle wing lash flick at outer edge
  jbLine(g, [[cx + s * (rx - 2), cy - ry * 0.34], [cx + s * (rx + 4.5), cy - ry * 0.54]], 4.4, JB_INK);
}

// ---- Expressive mouth (continuous blend + audio-driven lip-sync!) ----
function jbDrawMouth(g, cx, cy, ex, talk = 0, viseme = "rest") {
  const open = jbClamp(Math.max(ex.mouthOpen, talk * 0.88), 0, 1);
  const wBase = viseme === "oo" && talk > 0.2 ? 19 : viseme === "ee" && talk > 0.2 ? 36 : ex.mouthW;
  const w = jbLerp(ex.mouthW, wBase, talk > 0.15 ? 0.55 : 0);
  const sk = ex.mouthSkew || 0;

  if (open < 0.14) {
    // Closed expressive curves (smile, smirk, flat, frown)
    const sm = ex.smile;
    jbLine(g, jbQc([cx - w, cy - sm * 0.35 + sk * 0.25], [cx, cy + sm * 1.1], [cx + w, cy - sm * 0.35 - sk * 0.55]), 5.6, JB_INK);
    // Tiny friendly corner creases on wider smiles
    if (sm > 10) {
      jbLine(g, [[cx - w - 3, cy - sm * 0.35 - 2], [cx - w + 1, cy - sm * 0.35 + 4]], 2.6, "#8c5743");
      jbLine(g, [[cx + w + 3, cy - sm * 0.35 - sk * 0.55 - 2], [cx + w - 1, cy - sm * 0.35 - sk * 0.55 + 4]], 2.6, "#8c5743");
    }
    return;
  }

  // Open mouth: D-grin / laugh / talk vowel / shock O
  const isO = ex.mouthMode === "shock" || (viseme === "oo" && talk > 0.35 && ex.mouthMode !== "grin" && ex.mouthMode !== "laugh");
  if (isO) {
    const rw = jbLerp(12, Math.min(24, w * 0.88), open);
    const rh = jbLerp(8, 25, open);
    jbEll(g, cx, cy + 4, rw, rh, JB_MOUTH_IN, 5.2, 0, JB_INK);
    g.save();
    g.beginPath(); g.ellipse(cx, cy + 4, rw - 1.5, rh - 1.5, 0, 0, Math.PI * 2); g.clip();
    // Subtle upper teeth hint & tongue
    g.fillStyle = "#ffffff";
    g.fillRect(cx - rw, cy + 4 - rh, rw * 2, rh * 0.42);
    jbEll(g, cx, cy + 4 + rh * 0.7, rw * 0.72, rh * 0.45, JB_TONGUE, 0);
    g.restore();
    jbEll(g, cx, cy + 4, rw, rh, null, 5.2, 0, JB_INK);
    return;
  }

  const h = jbLerp(10, ex.mouthMode === "laugh" ? 44 : 35, open);
  const top = jbQc([cx - w, cy - 6 + sk * 0.2], [cx, cy + 3], [cx + w, cy - 6 - sk * 0.25], 16);
  const bot = jbQc([cx + w, cy - 6 - sk * 0.25], [cx, cy + h], [cx - w, cy - 6 + sk * 0.2], 16);
  const poly = [...top, ...bot];
  jbP(g, poly);
  jbFillStroke(g, JB_MOUTH_IN, 0);
  jbClip(g, poly, () => {
    // Clean upper tooth strip
    g.fillStyle = "#ffffff";
    g.beginPath(); g.roundRect(cx - w + 1, cy - 10, w * 2 - 2, 16, 4); g.fill();
    jbLine(g, [[cx - w, cy + 6], [cx + w, cy + 6]], 1.8, "#d4d0cc");
    // Soft pink tongue rounded at bottom
    jbEll(g, cx + 2, cy + h * 0.62, w * 0.56, h * 0.34, JB_TONGUE, 0);
  });
  jbP(g, poly);
  jbFillStroke(g, null, 5.4, JB_INK);
}

// ---- Fluffy wavy charcoal hair (EXACT silhouette from approved Option A sheet!) ----
function jbDrawHairFront(g, hcx, hcy) {
  // Sculpted fluffy wavy messy top + tapered silky curls + high fringe locks (brows stay 100% visible!)
  const pts = [
    [hcx - 122, hcy - 34],
    ...jbQc([hcx - 122, hcy - 34], [hcx - 154, hcy - 44], [hcx - 134, hcy - 70]),
    ...jbQc([hcx - 134, hcy - 70], [hcx - 160, hcy - 98], [hcx - 122, hcy - 110]),
    ...jbQc([hcx - 122, hcy - 110], [hcx - 136, hcy - 150], [hcx - 94, hcy - 144]),
    ...jbQc([hcx - 94, hcy - 144], [hcx - 82, hcy - 184], [hcx - 46, hcy - 162]),
    ...jbQc([hcx - 46, hcy - 162], [hcx - 18, hcy - 196], [hcx + 12, hcy - 168]),
    ...jbQc([hcx + 12, hcy - 168], [hcx + 46, hcy - 190], [hcx + 68, hcy - 156]),
    ...jbQc([hcx + 68, hcy - 156], [hcx + 108, hcy - 172], [hcx + 108, hcy - 132]),
    ...jbQc([hcx + 108, hcy - 132], [hcx + 150, hcy - 122], [hcx + 128, hcy - 90]),
    ...jbQc([hcx + 128, hcy - 90], [hcx + 156, hcy - 62], [hcx + 126, hcy - 42]),
    [hcx + 122, hcy - 34],
    // Soft downward-swept wavy fringe locks framing right above eyebrow zone (brows sit around hcy - 54)
    ...jbQc([hcx + 122, hcy - 34], [hcx + 114, hcy - 68], [hcx + 92, hcy - 84]),
    ...jbQc([hcx + 92, hcy - 84], [hcx + 76, hcy - 62], [hcx + 58, hcy - 88]),
    ...jbQc([hcx + 58, hcy - 88], [hcx + 38, hcy - 60], [hcx + 16, hcy - 86]),
    ...jbQc([hcx + 16, hcy - 86], [hcx - 8, hcy - 54], [hcx - 26, hcy - 86]),
    ...jbQc([hcx - 26, hcy - 86], [hcx - 48, hcy - 60], [hcx - 66, hcy - 88]),
    ...jbQc([hcx - 66, hcy - 88], [hcx - 88, hcy - 62], [hcx - 102, hcy - 82]),
    ...jbQc([hcx - 102, hcy - 82], [hcx - 114, hcy - 56], [hcx - 122, hcy - 34]),
  ];

  // Radial soft shade
  const hg = g.createRadialGradient(hcx - 26, hcy - 142, 16, hcx, hcy - 112, 168);
  hg.addColorStop(0, "#46464f");
  hg.addColorStop(0.58, JB_HAIR);
  hg.addColorStop(1, JB_HAIR_DK);
  jbP(g, pts);
  g.fillStyle = hg;
  g.fill();

  // Subtle wavy curl highlights & depth strands inside clip
  jbClip(g, pts, () => {
    const hi = [
      [[-76, -112], [-50, -138], [-22, -116]],
      [[-24, -142], [6, -168], [34, -138]],
      [[30, -124], [58, -148], [84, -118]],
      [[-92, -88], [-70, -104], [-50, -90]],
      [[2, -106], [28, -120], [52, -98]],
    ];
    for (const [a, c, b] of hi) {
      jbLine(g, jbQc([hcx + a[0], hcy + a[1]], [hcx + c[0], hcy + c[1]], [hcx + b[0], hcy + b[1]]), 5.2, JB_HAIR_SH);
    }
    const dk = [
      [[-42, -104], [-18, -120], [0, -102]],
      [[18, -118], [44, -132], [62, -110]],
      [[-8, -136], [10, -150], [26, -134]],
    ];
    for (const [a, c, b] of dk) {
      jbLine(g, jbQc([hcx + a[0], hcy + a[1]], [hcx + c[0], hcy + c[1]], [hcx + b[0], hcy + b[1]]), 3.8, "#1b1b21");
    }
  });

  jbInkRing(g, pts, 7.6, 0.22, Math.PI * 0.5, JB_INK);
}

// =================================================================================================
// MAIN RENDERER: drawJosh(ctx, opts)
// =================================================================================================
export function drawJosh(g, opts = {}) {
  const {
    pose = "stand",
    L = pose === "sit" ? "knee" : "hang",
    R = pose === "sit" ? "knee" : "hang",
    propL = null,
    propR = null,
    expr = "smile",
    blink = 0,
    talk = 0,
    viseme = "rest",
    look = 0,
    lookX = look,
    lookY = 0,
    headTilt = 0,
    lean = 0,
    squash = 0,
    bob = 0,
    walk = null,
    wavePhase = 0,
    flip = false,
    bench = false,
    enterScale = 1,
  } = opts;

  if (enterScale <= 0.005) return;

  const isSit = pose === "sit";
  const ex = resolveExpr(expr);
  const bAmt = blink === true ? 1 : Number(blink) || 0;

  // Compute arm specs
  const specL = evalArm(-1, L);
  const specR = evalArm(1, R);
  const isWaveL = (typeof L === "string" ? L : L?.b) === "wave" && !(typeof L === "object" && L.t < 0.5);
  const isWaveR = (typeof R === "string" ? R : R?.b) === "wave" && !(typeof R === "object" && R.t < 0.5);

  g.save();
  if (flip) g.scale(-1, 1);
  if (enterScale !== 1) g.scale(enterScale, enterScale);
  if (squash) g.scale(1 + squash, 1 - squash);

  // Subtle sit bench (optional; used on design sheets & solo sign-off cards)
  if (isSit && bench) drawJoshBench(g, 0);

  // Walk kinematics (smooth sinusoidal hip bob, knee lift, heel-toe shoe tilt)
  const walking = !isSit && walk != null;
  const wSinL = walking ? Math.sin(2 * Math.PI * walk) : 0;
  const wSinR = walking ? Math.sin(2 * Math.PI * (walk + 0.5)) : 0;
  const wHipBob = walking ? -Math.abs(Math.sin(2 * Math.PI * walk)) * 12 : 0;

  // ---- 1. LEGS & SNEAKERS ----
  if (isSit) {
    // Seated bare peach thighs/calves dangling naturally over bench edge
    for (const s of [-1, 1]) {
      const kx = s * 40, ky = 22, fx = s * 36, fy = 114;
      const legPts = jbQc([s * 34, 4], [kx, ky], [fx, fy], 10);
      jbLine(g, legPts, 36, JB_INK);
      jbLine(g, legPts, 24.5, JB_SKIN);
      jbLine(g, legPts.map(([x, y]) => [x + s * 3, y + 2]), 7, "rgba(210,145,108,0.38)");
      jbDrawShoe(g, fx + s * 6, fy + 16, s, s * 0.14);
    }
  } else {
    for (const [s, ph] of [[-1, wSinL], [1, wSinR]]) {
      const lift = walking ? Math.max(0, ph) * 28 : 0;
      const strideX = walking ? ph * 14 : 0;
      const hipX = s * 38, hipY = -124 + wHipBob;
      const footX = s * 40 + strideX;
      const footY = -20 - lift;
      const kneeX = (hipX + footX) * 0.5 + s * 3;
      const kneeY = (hipY + footY) * 0.5 - lift * 0.25;
      const legPts = jbQc([hipX, hipY], [kneeX, kneeY], [footX, footY], 10);
      jbLine(g, legPts, 36, JB_INK);
      jbLine(g, legPts, 24.5, JB_SKIN);
      // Soft calf shading
      jbLine(g, [[kneeX + s * 3, kneeY + 4], [footX + s * 3, footY - 2]], 7, "rgba(210, 145, 108, 0.35)");
      // Subtle knee contour dimple
      jbLine(g, [[kneeX - 5, kneeY], [kneeX + 5, kneeY + 1]], 2.2, "rgba(182, 118, 86, 0.55)");
      // Grounded dark charcoal sneaker w/ crisp white rubber sole
      jbDrawShoe(g, footX + s * 6, -lift, s, walking ? ph * 0.10 : s * 0.05);
    }
  }

  // ---- Upper body pivot (hips / waistband) for smooth lean & breathing bob ----
  const torsoShiftY = isSit ? 148 + bob : wHipBob + bob;
  g.save();
  g.translate(0, torsoShiftY - 196);
  if (lean) g.rotate(lean * JB_D2R);
  g.translate(0, 196);

  // ---- 2. BLACK CROSSBODY SLING POUCH (peeks behind viewer's right hip!) ----
  g.save();
  g.translate(80, -196);
  g.rotate(0.16);
  g.beginPath(); g.roundRect(-2, -15, 24, 42, 9);
  jbFillStroke(g, "#2a2c34", 5.6, JB_INK);
  jbLine(g, [[10, -8], [10, 20]], 2.5, "#464956");
  g.restore();

  // ---- 3. LIGHT GREY DRAWSTRING SHORTS ----
  const shortsTop = -212;
  const shortsBot = isSit ? -150 : -112;
  const shortsPts = [
    [-70, shortsTop],
    [70, shortsTop],
    ...jbQc([70, shortsTop], [78, (shortsTop + shortsBot) * 0.5], [76, shortsBot]),
    [12, shortsBot],
    [5, shortsBot - (isSit ? 20 : 34)],
    [-5, shortsBot - (isSit ? 20 : 34)],
    [-12, shortsBot],
    [-76, shortsBot],
    ...jbQc([-76, shortsBot], [-78, (shortsTop + shortsBot) * 0.5], [-70, shortsTop]),
  ];
  const sg = g.createLinearGradient(-76, 0, 76, 0);
  sg.addColorStop(0, JB_SHORTS_HI);
  sg.addColorStop(0.58, JB_SHORTS);
  sg.addColorStop(1, JB_SHORTS_SH);
  jbP(g, shortsPts);
  g.fillStyle = sg;
  g.fill();
  jbClip(g, shortsPts, () => {
    // Waistband seam & pocket curves
    jbLine(g, [[-78, shortsTop + 20], [78, shortsTop + 20]], 3.0, "#8f95a1");
    jbLine(g, [[0, shortsTop + 20], [0, shortsBot - 24]], 2.4, "#8f95a1");
    for (const s of [-1, 1]) {
      jbLine(g, jbQc([s * 68, shortsTop + 26], [s * 54, shortsTop + 48], [s * 66, shortsTop + 66]), 2.4, "#8f95a1");
      // Hem stitch crease
      jbLine(g, [[s * 14, shortsBot - 10], [s * 72, shortsBot - 10]], 2.4, "#969ca8");
    }
  });
  jbInkRing(g, shortsPts, 6.2, 0.2, Math.PI * 0.5, JB_INK);

  // Two dangling white/cream drawstrings at center waistband
  const dsSwing = walking ? Math.sin(2 * Math.PI * walk) * 5 : Math.sin(bob * 0.35) * 1.5;
  for (const s of [-1, 1]) {
    const dx0 = s * 9, dy0 = shortsTop + 14;
    const dpts = jbQc([dx0, dy0], [dx0 + s * 4 + dsSwing * 0.5, dy0 + 22], [dx0 + s * 5 + dsSwing, dy0 + 44], 6);
    jbLine(g, dpts, 6.8, JB_INK);
    jbLine(g, dpts, 3.6, "#f4f0e7");
  }

  // ---- 4. REAR ARMS (behind torso) ----
  const walkArmL = walking ? { e: [-18, 60 - wSinR * 8], h: [-24 - wSinR * 12, 126 - Math.max(0, wSinR) * 12], kind: "relaxed", ang: -0.14 - wSinR * 0.22, front: false, slv: -0.18 } : specL;
  const walkArmR = walking ? { e: [18, 60 - wSinL * 8], h: [24 + wSinL * 12, 126 - Math.max(0, wSinL) * 12], kind: "relaxed", ang: 0.14 + wSinL * 0.22, front: false, slv: 0.18 } : specR;
  const finalL = walking && L === "hang" ? walkArmL : specL;
  const finalR = walking && R === "hang" ? walkArmR : specR;

  if (!finalL.front) jbDrawArm(g, -1, finalL, propL, wavePhase, isWaveL);
  if (!finalR.front) jbDrawArm(g, 1, finalR, propR, wavePhase, isWaveR);

  // ---- 5. OVERSIZED WARM CREAM T-SHIRT ----
  const teePts = [
    [-74, -346],
    ...jbQc([-74, -346], [0, -356], [74, -346]),
    ...jbQc([74, -346], [96, -334], [86, -290]),
    ...jbQc([86, -290], [82, -242], [83, -198]),
    ...jbQc([83, -198], [0, -188], [-83, -198]),
    ...jbQc([-83, -198], [-82, -242], [-86, -290]),
    ...jbQc([-86, -290], [-96, -334], [-74, -346]),
  ];
  const tg = g.createLinearGradient(-84, -340, 84, -210);
  tg.addColorStop(0, JB_TEE_HI);
  tg.addColorStop(0.55, JB_TEE);
  tg.addColorStop(1, JB_TEE_SH);
  jbP(g, teePts);
  g.fillStyle = tg;
  g.fill();

  jbClip(g, teePts, () => {
    // Soft draped fabric folds matching the approved sheet
    jbLine(g, jbQc([-44, -258], [-32, -230], [-40, -198]), 3.2, "#d8c9b0");
    jbLine(g, jbQc([38, -248], [26, -222], [36, -196]), 3.2, "#d8c9b0");
    jbLine(g, jbQc([-68, -278], [-58, -242], [-66, -206]), 2.4, "#e0d2ba");
    // Bottom hem double stitch subtle line
    jbLine(g, jbQc([-84, -206], [0, -197], [84, -206]), 2.4, "#d3c3a8");
    // Crewneck ribbed collar
    jbLine(g, jbQc([-36, -348], [0, -318], [36, -348]), 9.5, JB_TEE_RIB);
    jbLine(g, jbQc([-36, -348], [0, -318], [36, -348]), 4.0, JB_INK);
    // Silver chain necklace draped cleanly over collar/upper chest
    jbLine(g, jbQc([-30, -344], [0, -278], [30, -344]), 9.5, JB_INK);
    jbLine(g, jbQc([-30, -344], [0, -278], [30, -344]), 5.2, JB_CHAIN);
    jbLine(g, jbQc([-21, -320], [0, -284], [21, -320]), 2.0, JB_CHAIN_HI);
    // Diagonal BLACK CROSSBODY SLING STRAP (viewer's left shoulder -> right hip)
    const s0 = [-56, -344], s1 = [86, -196];
    jbLine(g, [s0, s1], 20, JB_INK);
    jbLine(g, [s0, s1], 13, JB_STRAP);
    jbLine(g, [[-48, -336], [78, -204]], 2.8, JB_STRAP_HI);
    // Metallic dark-grey rectangular strap buckle
    const bx = jbLerp(s0[0], s1[0], 0.56), by = jbLerp(s0[1], s1[1], 0.56);
    const bAng = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]);
    g.save();
    g.translate(bx, by);
    g.rotate(bAng);
    g.beginPath(); g.roundRect(-11.5, -11.5, 23, 23, 4);
    jbFillStroke(g, JB_BUCKLE, 4.2, JB_INK);
    g.beginPath(); g.roundRect(-5, -5.5, 10, 11, 2);
    jbFillStroke(g, "#262830", 2.4, JB_INK);
    jbLine(g, [[-7.5, -8.5], [4, -8.5]], 1.8, "#8c92a0");
    g.restore();
  });
  jbInkRing(g, teePts, 6.6, 0.22, Math.PI * 0.5, JB_INK);

  // ---- 6. NECK & CHIN SHADOW ----
  const neckPts = [[-20, -372], [20, -372], [20, -342], ...jbQc([20, -342], [0, -327], [-20, -342])];
  jbP(g, neckPts);
  jbFillStroke(g, JB_SKIN, 5.8, JB_INK);
  // Soft shadow crescent directly under chin
  jbClip(g, neckPts, () => {
    jbEll(g, 0, -366, 26, 14, JB_SKIN_SH, 0);
  });

  // ---- 7. FOREGROUND ARMS (mic, chin, cross, knee, hold, mouth, hip) ----
  if (finalL.front) jbDrawArm(g, -1, finalL, propL, wavePhase, isWaveL);
  if (finalR.front) jbDrawArm(g, 1, finalR, propR, wavePhase, isWaveR);

  // ---- 8. HEAD GROUP (pivots smoothly at neck top with headTilt + speech micro-nod) ----
  const hcx = 0, hcy = -478;
  g.save();
  g.translate(hcx, -362);
  if (headTilt) g.rotate(headTilt * JB_D2R);
  g.translate(-hcx, 362);

  // Back hair depth behind temples/ears
  jbEll(g, hcx, hcy - 52, 130, 108, JB_HAIR_DK, 5.8);

  // Ears (warm peach rounded ears w/ inner shell curve)
  for (const s of [-1, 1]) {
    jbEll(g, hcx + s * 124, hcy + 10, 26, 30, JB_SKIN, 6.2);
    jbEll(g, hcx + s * 123, hcy + 12, 15, 18, "#dc9e79", 0);
    jbLine(g, jbQc([hcx + s * 116, hcy - 4], [hcx + s * 131, hcy + 11], [hcx + s * 116, hcy + 25]), 3.5, "#9c6248");
  }

  // Silver stud earring on his LEFT ear (viewer's RIGHT)
  jbEll(g, hcx + 137, hcy + 28, 7.6, 7.6, "#dde5f0", 3.6, 0, JB_INK);
  jbEll(g, hcx + 135, hcy + 26, 2.5, 2.5, "#ffffff", 0);

  // Tapered dark side hair fades hugging temples cleanly above ears
  for (const s of [-1, 1]) {
    const fade = [[hcx + s * 108, hcy - 76], [hcx + s * 126, hcy - 62], [hcx + s * 128, hcy - 18], [hcx + s * 119, hcy - 8], [hcx + s * 113, hcy - 34]];
    jbP(g, fade);
    jbFillStroke(g, JB_HAIR_DK, 4.5, JB_INK);
  }

  // Face oval (warm peach rounded chibi head!)
  const facePts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const c = Math.cos(a), sn = Math.sin(a);
    const e = 2 / (sn < 0 ? 2.15 : 2.02);
    const rx = 123 * (sn > 0 ? 1 + 0.04 * sn : 1);
    const ry = 109;
    facePts.push([hcx + Math.sign(c) * Math.abs(c) ** e * rx, hcy + Math.sign(sn) * Math.abs(sn) ** e * ry]);
  }
  const fg = g.createRadialGradient(hcx - 28, hcy - 38, 12, hcx, hcy + 6, 148);
  fg.addColorStop(0, JB_SKIN_HI);
  fg.addColorStop(0.62, JB_SKIN);
  fg.addColorStop(1, JB_SKIN_SH);
  jbP(g, facePts);
  g.fillStyle = fg;
  g.fill();

  // Warm soft rosy cheek blushes inside face clip
  jbClip(g, facePts, () => {
    for (const s of [-1, 1]) {
      const bg = g.createRadialGradient(hcx + s * 68, hcy + 30, 4, hcx + s * 68, hcy + 30, 32);
      bg.addColorStop(0, `rgba(232, 126, 106, ${ex.blush})`);
      bg.addColorStop(1, "rgba(232, 126, 106, 0)");
      g.fillStyle = bg;
      g.beginPath(); g.ellipse(hcx + s * 68, hcy + 30, 32, 19, 0, 0, Math.PI * 2); g.fill();
    }
    // Optional nervous sweat drop
    if (ex.sweat) {
      jbP(g, [[hcx + 96, hcy - 34], [hcx + 87, hcy - 14], [hcx + 96, hcy - 4], [hcx + 105, hcy - 14]]);
      jbFillStroke(g, "#8ad1f7", 3.6, JB_INK);
    }
  });
  jbInkRing(g, facePts, 7.6, 0.25, Math.PI * 0.5, JB_INK);

  // Big warm expressive brown anime eyes (drawn under glasses!)
  jbDrawEye(g, hcx - 48, hcy - 2, -1, ex, bAmt, lookX, lookY);
  jbDrawEye(g, hcx + 48, hcy - 2, 1, ex, bAmt, lookX, lookY);

  // Cute small rounded nose
  jbLine(g, jbQc([hcx - 5, hcy + 26], [hcx, hcy + 30], [hcx + 6, hcy + 25]), 3.6, "#b87958");
  jbEll(g, hcx + 2, hcy + 21, 3.2, 2.0, "rgba(255,244,230,0.65)", 0);

  // Light wispy mustache (signature detail between nose & mouth!)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x0 = hcx + s * (7 + i * 6.8);
      const y0 = hcy + 38 + i * 1.4;
      jbLine(g, [[x0, y0], [x0 + s * 5.8, y0 + 7.2 + (i % 2) * 1.5]], 2.6, "#2d2421");
    }
  }

  // Expressive mouth (with continuous audio lip-sync & morphing!)
  jbDrawMouth(g, hcx, hcy + 58, ex, talk, viseme);

  // Thick rounded-square black eyeglasses (with temples + subtle lens sheen!)
  const gy = hcy - 2;
  for (const s of [-1, 1]) {
    // Temple arms extending cleanly back toward ears
    jbLine(g, [[hcx + s * 94, gy - 12], [hcx + s * 124, gy - 18]], 7.2, "#232329");
    // Rounded-square lens frame
    const lx = hcx + s * 49;
    g.beginPath(); g.roundRect(lx - 44, gy - 34, 88, 68, 20);
    g.fillStyle = "rgba(255, 255, 255, 0.08)";
    g.fill();
    g.lineWidth = 9.0; g.strokeStyle = "#222228"; g.stroke();
    // Crisp subtle top-left glass reflection glint
    jbLine(g, [[lx - 26, gy - 21], [lx - 8, gy - 21]], 3.0, "rgba(255, 255, 255, 0.45)");
  }
  // Curved nose bridge
  jbLine(g, jbQc([hcx - 7, gy - 12], [hcx, gy - 20], [hcx + 7, gy - 12]), 9.0, "#222228");

  // Thick arched dark eyebrows (100% VISIBLE above glasses top edge!)
  const by = hcy - 54 + ex.browY;
  for (const s of [-1, 1]) {
    const pIn = [hcx + s * 18, by + ex.browIn];
    const pOut = [hcx + s * 78, by + ex.browOut];
    const mid = [(pIn[0] + pOut[0]) * 0.5, (pIn[1] + pOut[1]) * 0.5 - ex.browArch];
    jbLine(g, jbQc(pIn, mid, pOut), 11.5, JB_BROW);
  }

  // Fluffy wavy charcoal hair (crown + lifted forehead curls so brows stay crystal clear!)
  jbDrawHairFront(g, hcx, hcy);

  g.restore(); // end head

  // Draw thinking chin hand cleanly on top of chin contour!
  if (finalL.front && finalL.kind === "chin") jbDrawArm(g, -1, finalL, null, wavePhase, false, true);
  if (finalR.front && finalR.kind === "chin") jbDrawArm(g, 1, finalR, null, wavePhase, false, true);

  g.restore(); // end upper body lean/bob
  g.restore(); // end root transform
}

// Guard helper for story casts — warns if anyone mistakenly reuses Josh's exclusive look
export function assertNotJoshClone(o, name = "character") {
  if (!o || o.brand === "josh") return;
  const bad = ["josh_tee", "josh_classic_casual", "josh_hair", "josh_square", "wispyStache", "joshEars", "joshWrist"];
  for (const k of bad) {
    if (o[k] || o.outfit === k || o.hairStyle === k || o.glasses === k) {
      console.warn(`[JOSH_EXCLUSIVE] ${name} tried to reuse permanent narrator trait "${k}" — Josh is strictly for narration ONLY.`);
    }
  }
}
