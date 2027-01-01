// Project Zero — Shared Pure 2D Monster Rig Kit (HTML5 Canvas2D, zero dependencies)
// Reusable building blocks extracted from the approved Slender Man 2D rig (slenderman.js).
// Every new monster module in assets/monsters/<slug>.js imports from ./rig_kit.js so all
// monsters share consistent ink contours, cel shading, IK bending, edge highlights, and rim glow.
//
// Coordinate contract (matches rick.js 1:1):
//   - Origin (0, 0) = ground between feet; up is negative y.
//   - Standard rick.js human height ≈ 695u; scale monsters relative to that (e.g. Slender Man ≈ 908u).

export const D2R = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const norm2 = (v) => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

// Default shared dark-horror ink/highlight palette (override per monster)
export const PAL = Object.freeze({
  ink: "#101218",
  edgeHi: "rgba(218, 226, 240, 0.52)",
  edgeSoft: "rgba(186, 198, 218, 0.28)",
  clothDk: "#14161e",
  clothMid: "#232632",
  clothHi: "#383d4e",
  clothBack: "#101219",
  boneHi: "#f4f3ee",
  boneMid: "#c9c4b8",
  boneSh: "#78746c",
  redGlow: "rgba(218, 36, 46, 0.72)",
  cyanGlow: "rgba(94, 234, 212, 0.75)",
  purpleGlow: "rgba(168, 85, 247, 0.70)",
});

// Trace a polygon path onto a Canvas2D context
export function strokePoly(g, pts, close = true) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
    else g.lineTo(pts[i][0], pts[i][1]);
  }
  if (close) g.closePath();
}

// Analytical 2-bone IK solver for crisp bent elbows & knees (bendDir: +1 or -1)
export function solveIK2(hip, target, len1, len2, bendDir = 1) {
  const dx = target[0] - hip[0];
  const dy = target[1] - hip[1];
  const rawD = Math.hypot(dx, dy) || 0.001;
  const maxD = len1 + len2 - 0.5;
  const minD = Math.abs(len1 - len2) + 0.5;
  const d = clamp(rawD, minD, maxD);
  const baseAng = Math.atan2(dy, dx);
  const cosA = clamp((len1 * len1 + d * d - len2 * len2) / (2 * len1 * d), -1, 1);
  const ang = baseAng + bendDir * Math.acos(cosA);
  const joint = [hip[0] + Math.cos(ang) * len1, hip[1] + Math.sin(ang) * len1];
  const end =
    rawD > maxD
      ? [hip[0] + (dx / rawD) * maxD, hip[1] + (dy / rawD) * maxD]
      : [target[0], target[1]];
  return [hip, joint, end];
}

// Sample a cubic Bézier curve
export function sampleCubic(p0, p1, p2, p3, n = 28) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = 1 - t;
    pts.push([
      s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
      s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return pts;
}

// Build a smooth closed ribbon polygon from a centerline polyline + start/end widths
export function buildRibbon(pts, wStart, wEnd, flareRoot = 0.25) {
  const left = [];
  const right = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const flare = u < 0.14 ? 1 + (1 - u / 0.14) * flareRoot : 1;
    const w = 0.5 * lerp(wStart, wEnd, Math.pow(u, 0.78)) * flare;
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const tan = norm2(sub2(next, prev));
    const nrm = [-tan[1], tan[0]];
    left.push([pts[i][0] + nrm[0] * w, pts[i][1] + nrm[1] * w]);
    right.push([pts[i][0] - nrm[0] * w, pts[i][1] - nrm[1] * w]);
  }
  return [...left, ...right.reverse()];
}

// Tapered organic ribbon appendage (tentacles, tattered cloth strips, smoke wisps, chains)
export function drawWispRibbon(g, p0, p1, p2, p3, wBase = 20, wTip = 1.6, opts = {}) {
  const {
    t = 0, phase = 0, amp = 8, freq = 2.1,
    fill0 = PAL.clothMid, fill1 = "#07080d",
    ink = PAL.ink, rim = 0, glowColor = "rgba(218, 36, 46, 0.75)",
    hiColor = "rgba(130, 142, 165, 0.35)", lightDir = -1,
  } = opts;
  const raw = sampleCubic(p0, p1, p2, p3, 30);
  const pts = raw.map((p, i) => {
    const u = i / (raw.length - 1);
    const env = u * u * (1.2 - 0.2 * u);
    const wave = Math.sin(t * freq + phase - u * 4.4) * amp * env;
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(raw.length - 1, i + 1)];
    const tan = norm2(sub2(next, prev));
    const nrm = [-tan[1], tan[0]];
    return [p[0] + nrm[0] * wave, p[1] + nrm[1] * wave];
  });
  const poly = buildRibbon(pts, wBase, wTip);

  g.save();
  if (rim > 0) {
    g.shadowColor = glowColor;
    g.shadowBlur = 11 * rim;
  }
  strokePoly(g, poly, true);
  const grad = g.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
  grad.addColorStop(0, fill0);
  grad.addColorStop(1, fill1);
  g.fillStyle = grad;
  g.fill();
  g.shadowBlur = 0;

  g.lineWidth = 2.4;
  g.strokeStyle = ink;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.stroke();

  if (hiColor) {
    const hiPts = pts.slice(0, Math.floor(pts.length * 0.84)).map((p, i) => {
      const u = i / (pts.length - 1);
      const off = lerp(wBase, wTip, u) * 0.19;
      return [p[0] + lightDir * off * 0.6, p[1] - off * 0.85];
    });
    strokePoly(g, hiPts, false);
    g.lineWidth = 1.8;
    g.strokeStyle = hiColor;
    g.stroke();
  }
  g.restore();
}

// Build 2-segment tapered limb edges
export function buildLimbEdges(p0, p1, p2, w0, w1, w2) {
  const d01 = norm2(sub2(p1, p0));
  const d12 = norm2(sub2(p2, p1));
  const n0 = [-d01[1], d01[0]];
  const n2 = [-d12[1], d12[0]];
  const n1 = norm2([n0[0] + n2[0], n0[1] + n2[1]]);
  const miter = clamp(1 / Math.max(0.55, Math.abs(n1[0] * n0[0] + n1[1] * n0[1])), 1, 1.38);
  const hw0 = w0 * 0.5, hw1 = w1 * 0.5 * miter, hw2 = w2 * 0.5;
  return {
    L: [
      [p0[0] + n0[0] * hw0, p0[1] + n0[1] * hw0],
      [p1[0] + n1[0] * hw1, p1[1] + n1[1] * hw1],
      [p2[0] + n2[0] * hw2, p2[1] + n2[1] * hw2],
    ],
    R: [
      [p0[0] - n0[0] * hw0, p0[1] - n0[1] * hw0],
      [p1[0] - n1[0] * hw1, p1[1] - n1[1] * hw1],
      [p2[0] - n2[0] * hw2, p2[1] - n2[1] * hw2],
    ],
  };
}

// Articulated 2-segment tube limb with crisp rounded ink contour & cool edge highlight (no detached joint dots)
export function drawLimbTube(g, p0, p1, p2, w0, w1, w2, opts = {}) {
  const {
    dark = false, ink = PAL.ink,
    colHi = PAL.clothHi, colMid = PAL.clothMid, colDk = PAL.clothDk,
    edgeSide = -1, rim = 0, glowColor = "rgba(218, 36, 46, 0.55)",
    stripeCol = null, stripeSide = 0, stripeWidth = 3.5,
  } = opts;
  const { L, R } = buildLimbEdges(p0, p1, p2, w0, w1, w2);
  const trace = () => strokePoly(g, [L[0], L[1], L[2], R[2], R[1], R[0]], true);

  g.save();
  if (rim > 0) {
    g.shadowColor = glowColor;
    g.shadowBlur = 9 * rim;
  }
  const gMinX = Math.min(p0[0], p1[0], p2[0]) - w0 * 0.5;
  const gMaxX = Math.max(p0[0], p1[0], p2[0]) + w0 * 0.5;
  const grad = g.createLinearGradient(gMinX, p0[1], gMaxX, p2[1]);
  if (dark) {
    grad.addColorStop(0, "#090b11");
    grad.addColorStop(0.55, "#151822");
    grad.addColorStop(1, "#0b0d14");
  } else {
    grad.addColorStop(0, colHi);
    grad.addColorStop(0.32, colMid);
    grad.addColorStop(0.76, colDk);
    grad.addColorStop(1, "#0c0e14");
  }
  g.fillStyle = grad;
  g.beginPath();
  g.arc(p0[0], p0[1], w0 * 0.48, 0, Math.PI * 2);
  g.fill();
  trace();
  g.fill();
  g.shadowBlur = 0;

  g.save();
  trace();
  g.clip();
  if (stripeCol && stripeSide !== 0) {
    const edge = stripeSide < 0 ? L : R;
    const opp = stripeSide < 0 ? R : L;
    const sPts = edge.map((pt, i) => [lerp(pt[0], opp[0], 0.14), lerp(pt[1], opp[1], 0.14)]);
    strokePoly(g, sPts, false);
    g.lineWidth = stripeWidth;
    g.strokeStyle = stripeCol;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke();
  }
  if (edgeSide !== 0) {
    const edge = edgeSide < 0 ? L : R;
    const opp = edgeSide < 0 ? R : L;
    const rPts = edge.map((pt, i) => [lerp(pt[0], opp[0], 0.08), lerp(pt[1], opp[1], 0.08)]);
    strokePoly(g, rPts, false);
    g.lineWidth = 2.0;
    g.strokeStyle = dark ? PAL.edgeSoft : PAL.edgeHi;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke();
  }
  g.restore();

  trace();
  g.lineWidth = 2.8;
  g.strokeStyle = ink;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.stroke();
  g.restore();
}

// Soft elliptical ground contact shadow
export function drawContactShadow(g, rx = 95, ry = 18, alpha = 0.45) {
  const sg = g.createRadialGradient(0, 6, 8, 0, 6, rx);
  sg.addColorStop(0, `rgba(8, 12, 22, ${alpha})`);
  sg.addColorStop(1, "rgba(8, 12, 22, 0)");
  g.fillStyle = sg;
  g.beginPath();
  g.ellipse(0, 6, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

// Soft ground dust puff / cold vapor burst
export function drawDustPuff(g, x, y, alpha = 0.6, scale = 1, tint = "225, 232, 248") {
  if (alpha <= 0.02) return;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  for (const [px, py, rx, ry] of [[0, 0, 22, 9], [-16, -3, 14, 7], [18, -2, 15, 7], [-6, -9, 12, 6], [10, -8, 10, 5]]) {
    const gr = g.createRadialGradient(px, py, 2, px, py, rx);
    gr.addColorStop(0, `rgba(${tint}, ${(alpha * 0.82).toFixed(2)})`);
    gr.addColorStop(1, `rgba(${tint}, 0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// Clean skeletal bony claw hand (works for skeletal monsters, ghouls, reapers)
export function drawBoneHand(g, wrist, angle = 0, opts = {}) {
  const {
    flip = 1, scale = 1, spread = 1, grip = false,
    hi = PAL.boneHi, mid = PAL.boneMid, sh = PAL.boneSh,
    ink = PAL.ink, rim = 0, glowColor = "rgba(94, 234, 212, 0.55)",
  } = opts;
  g.save();
  g.translate(wrist[0], wrist[1]);
  g.rotate(angle);
  g.scale(flip * scale, scale);
  if (rim > 0) {
    g.shadowColor = glowColor;
    g.shadowBlur = 7 * rim;
  }
  const palm = [[-7, -2], [7, -2], [11, 20], [8, 30], [-7, 29], [-10, 16]];
  strokePoly(g, palm, true);
  const pg = g.createLinearGradient(-10, 0, 12, 30);
  pg.addColorStop(0, hi);
  pg.addColorStop(0.55, mid);
  pg.addColorStop(1, sh);
  g.fillStyle = pg;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.2;
  g.strokeStyle = ink;
  g.stroke();

  const fingers = grip
    ? [[-9, 20, -14, 34, -4, 42, 4.4], [-6, 26, -7, 46, 3, 50, 4.2], [-1, 27, 1, 49, 9, 51, 4.4], [4, 26, 8, 46, 13, 48, 4.0], [8, 22, 14, 39, 17, 42, 3.6]]
    : [[-9, 22, -20 * spread, 38, -16 * spread, 56, 4.4], [-6, 28, -12 * spread, 54, -7 * spread, 78, 4.2], [-1, 30, -2 * spread, 60, 1, 86, 4.4], [4, 28, 8 * spread, 56, 8 * spread, 79, 4.0], [8, 24, 15 * spread, 48, 14 * spread, 68, 3.6]];
  for (const [kx, ky, jx, jy, tx, ty, w] of fingers) {
    const fPoly = buildRibbon([[kx, ky], [jx, jy], [tx, ty]], w, 1.0, 0.1);
    strokePoly(g, fPoly, true);
    g.fillStyle = pg;
    g.fill();
    g.lineWidth = 1.8;
    g.strokeStyle = ink;
    g.stroke();
    // Knuckle joint pip
    g.beginPath();
    g.arc(jx, jy, w * 0.44, 0, Math.PI * 2);
    g.fillStyle = hi;
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = ink;
    g.stroke();
  }
  g.restore();
}
