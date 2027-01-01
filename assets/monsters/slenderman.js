// Project Zero — Pure 2D Articulated Slender Man Rig (HTML5 Canvas2D, zero deps)
// Combines:
//   - Josh's turnaround reference (suited faceless figure, red piping, white shirt + tie,
//     white cuffs w/ buttons, elongated porcelain oval head, 5-finger pale claws, 8 undulating tentacles)
//   - Reference video 2D rig system (ssstik.io_1798293546842.mp4): 2-bone IK tube limbs,
//     crisp cool-light edge highlights to separate dark-on-dark limbs, subtle red outer rim halo,
//     hunches/forward neck tilt, jerky stalking stride, animated Bézier tentacles, dust puffs.
//
// Origin contract matches rick.js 1:1:
//   - (0, 0) = ground between the feet; up is negative y; total standing height ~908u (~1.3x rick.js).
//   - Usage: drawSlenderMan(ctx, { view, pose, t, walkPhase, headTilt, rimGlow, redPiping, bloodTips, ... })

const INK = "#101218";
const SUIT_DK = "#14161e";
const SUIT_MID = "#232632";
const SUIT_HI = "#383d4e";
const SUIT_BACK = "#101219";
const EDGE_HI = "rgba(218, 226, 240, 0.52)";
const EDGE_SOFT = "rgba(186, 198, 218, 0.28)";
const RED_PIPE = "#9f242c";
const RED_GLOW = "rgba(215, 38, 48, 0.72)";
const RED_TIP = "rgba(162, 34, 42, 0.55)";
const SHIRT_LT = "#f4f6f9";
const SHIRT_SH = "#c4cbd6";
const PALE_HI = "#f8f9fb";
const PALE_MID = "#d6dbe3";
const PALE_SH = "#8992a3";
const SHOE_DK = "#12141b";
const SHOE_HI = "#3b4152";
const TENT_DK = "#0b0d13";
const TENT_MID = "#1d202b";
const TENT_HI = "rgba(130, 142, 165, 0.35)";

const D2R = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
const norm2 = (v) => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

// Analytical 2-bone IK solver for crisp bent elbows & knees (bendDir: +1 or -1)
export function solveIK2(hip, target, len1, len2, bendDir = 1) {
  const dx = target[0] - hip[0];
  const dy = target[1] - hip[1];
  const maxD = len1 + len2 - 0.5;
  const minD = Math.abs(len1 - len2) + 0.5;
  const d = clamp(Math.hypot(dx, dy), minD, maxD);
  const baseAng = Math.atan2(dy, dx);
  const cosA = clamp((len1 * len1 + d * d - len2 * len2) / (2 * len1 * d), -1, 1);
  const ang = baseAng + bendDir * Math.acos(cosA);
  const joint = [hip[0] + Math.cos(ang) * len1, hip[1] + Math.sin(ang) * len1];
  const end =
    Math.hypot(dx, dy) > maxD
      ? [hip[0] + (dx / Math.hypot(dx, dy)) * maxD, hip[1] + (dy / Math.hypot(dx, dy)) * maxD]
      : [target[0], target[1]];
  return [hip, joint, end];
}

// Sample a cubic Bézier curve into evenly parameterized points
function sampleCubic(p0, p1, p2, p3, n = 28) {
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

function strokePoly(g, pts, close = true) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
    else g.lineTo(pts[i][0], pts[i][1]);
  }
  if (close) g.closePath();
}

// Tapered organic tentacle ribbon from cubic Bézier points (smooth rounded root -> razor tip)
export function drawTentacle(g, p0, p1, p2, p3, wBase = 24, wTip = 1.6, opts = {}) {
  const { t = 0, phase = 0, amp = 10, fill = TENT_DK, rim = 0, lightDir = -1 } = opts;
  const raw = sampleCubic(p0, p1, p2, p3, 30);
  // Subtle sinusoidal traveling wave perpendicular to curve, anchored at p0
  const pts = raw.map((p, i) => {
    const u = i / (raw.length - 1);
    const env = u * u * (1.2 - 0.2 * u);
    const wave = Math.sin(t * 2.1 + phase - u * 4.4) * amp * env;
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(raw.length - 1, i + 1)];
    const tan = norm2(sub2(next, prev));
    const nrm = [-tan[1], tan[0]];
    return [p[0] + nrm[0] * wave, p[1] + nrm[1] * wave];
  });

  const left = [];
  const right = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    // Smooth organic taper: slightly flared socket -> slim body -> razor whip tip
    const flare = u < 0.14 ? 1 + (1 - u / 0.14) * 0.28 : 1;
    const w = 0.5 * (lerp(wBase, wTip, Math.pow(u, 0.78)) * flare);
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const tan = norm2(sub2(next, prev));
    const nrm = [-tan[1], tan[0]];
    left.push([pts[i][0] + nrm[0] * w, pts[i][1] + nrm[1] * w]);
    right.push([pts[i][0] - nrm[0] * w, pts[i][1] - nrm[1] * w]);
  }
  const poly = [...left, ...right.reverse()];

  g.save();
  if (rim > 0) {
    g.shadowColor = `rgba(218, 36, 46, ${(0.78 * rim).toFixed(2)})`;
    g.shadowBlur = 11 * rim;
  }
  strokePoly(g, poly, true);
  const grad = g.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
  grad.addColorStop(0, TENT_MID);
  grad.addColorStop(0.35, fill);
  grad.addColorStop(1, "#07080d");
  g.fillStyle = grad;
  g.fill();
  g.shadowBlur = 0;

  // Crisp outer ink outline (always razor-sharp dark ink, soft red glow stays behind via shadowBlur!)
  g.lineWidth = 2.6;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.stroke();

  // Inner specular highlight ridge along the moonlit side (makes black tentacles pop!)
  const hiPts = pts.slice(0, Math.floor(n * 0.84)).map((p, i) => {
    const u = i / (n - 1);
    const off = lerp(wBase, wTip, u) * 0.19;
    return [p[0] + lightDir * off * 0.6, p[1] - off * 0.85];
  });
  strokePoly(g, hiPts, false);
  g.lineWidth = 2.0;
  g.strokeStyle = TENT_HI;
  g.stroke();
  g.restore();
}

// Build articulated tapered suit-limb polygon (2 segments: upper -> knee/elbow -> end)
function buildLimbPoly(p0, p1, p2, w0, w1, w2) {
  const d01 = norm2(sub2(p1, p0));
  const d12 = norm2(sub2(p2, p1));
  const n0 = [-d01[1], d01[0]];
  const n2 = [-d12[1], d12[0]];
  const n1 = norm2([n0[0] + n2[0], n0[1] + n2[1]]);
  // Clamp miter factor for sharp knee/elbow bends
  const miter = clamp(1 / Math.max(0.55, Math.abs(n1[0] * n0[0] + n1[1] * n0[1])), 1, 1.38);
  const hw0 = w0 * 0.5;
  const hw1 = w1 * 0.5 * miter;
  const hw2 = w2 * 0.5;
  const L = [
    [p0[0] + n0[0] * hw0, p0[1] + n0[1] * hw0],
    [p1[0] + n1[0] * hw1, p1[1] + n1[1] * hw1],
    [p2[0] + n2[0] * hw2, p2[1] + n2[1] * hw2],
  ];
  const R = [
    [p0[0] - n0[0] * hw0, p0[1] - n0[1] * hw0],
    [p1[0] - n1[0] * hw1, p1[1] - n1[1] * hw1],
    [p2[0] - n2[0] * hw2, p2[1] - n2[1] * hw2],
  ];
  return { L, R, poly: [...L, ...R.slice().reverse()] };
}

// Draw articulated suit leg or arm with ink outline, cool inner gradient, edge highlight & optional red piping
export function drawLimbTube(g, p0, p1, p2, w0, w1, w2, opts = {}) {
  const {
    dark = false,
    pipeSide = 0, // +1 = R edge, -1 = L edge, 0 = none
    edgeSide = -1, // which edge gets cool rim highlight
    redPiping = true,
    rim = 0,
    isArm = false,
    cuff = false,
    cuffButtons = false,
  } = opts;

  const { L, R, poly } = buildLimbPoly(p0, p1, p2, w0, w1, w2);

  g.save();
  if (rim > 0) {
    g.shadowColor = `rgba(218, 36, 46, ${(0.55 * rim).toFixed(2)})`;
    g.shadowBlur = 9 * rim;
  }

  // Smooth organic limb contour: straight segments with crisp rounded joins (zero detached joint dots!)
  const traceLimb = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    ctx.lineTo(L[1][0], L[1][1]);
    ctx.lineTo(L[2][0], L[2][1]);
    ctx.lineTo(R[2][0], R[2][1]);
    ctx.lineTo(R[1][0], R[1][1]);
    ctx.lineTo(R[0][0], R[0][1]);
    ctx.closePath();
  };

  // Main tailored tube fill
  const gMinX = Math.min(p0[0], p1[0], p2[0]) - w0 * 0.5;
  const gMaxX = Math.max(p0[0], p1[0], p2[0]) + w0 * 0.5;
  const grad = g.createLinearGradient(gMinX, p0[1], gMaxX, p2[1]);
  if (dark) {
    grad.addColorStop(0, "#0b0d13");
    grad.addColorStop(0.55, "#151822");
    grad.addColorStop(1, "#0d0f15");
  } else {
    grad.addColorStop(0, SUIT_HI);
    grad.addColorStop(0.32, SUIT_MID);
    grad.addColorStop(0.76, SUIT_DK);
    grad.addColorStop(1, "#0c0e14");
  }

  // Soft shoulder cap only at p0 (hidden cleanly under jacket)
  g.fillStyle = grad;
  g.beginPath();
  g.arc(p0[0], p0[1], w0 * 0.48, 0, Math.PI * 2);
  g.fill();
  traceLimb(g);
  g.fill();
  g.shadowBlur = 0;

  // Inner edge crease / red piping clipped inside the limb
  g.save();
  traceLimb(g);
  g.clip();
  // Soft inner cloth shading along bend
  if (isArm) {
    const mc = [(L[1][0] + R[1][0]) * 0.5, (L[1][1] + R[1][1]) * 0.5];
    g.beginPath();
    g.moveTo(mc[0] - 10, mc[1]);
    g.lineTo(mc[0] + 10, mc[1] + 2);
    g.lineWidth = 2.0;
    g.strokeStyle = "rgba(0,0,0,0.45)";
    g.stroke();
  }
  // Red suit piping down outer leg/sleeve seam
  if (redPiping && pipeSide !== 0) {
    const edge = pipeSide < 0 ? L : R;
    const opp = pipeSide < 0 ? R : L;
    const pipePts = edge.map((pt, i) => [lerp(pt[0], opp[0], 0.14), lerp(pt[1], opp[1], 0.14)]);
    g.beginPath();
    g.moveTo(pipePts[0][0], pipePts[0][1]);
    g.lineTo(pipePts[1][0], pipePts[1][1]);
    g.lineTo(pipePts[2][0], pipePts[2][1]);
    g.lineWidth = isArm ? 3.2 : 3.8;
    g.strokeStyle = RED_PIPE;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke();
    const pipeHi = edge.map((pt, i) => [lerp(pt[0], opp[0], 0.08), lerp(pt[1], opp[1], 0.08)]);
    g.beginPath();
    g.moveTo(pipeHi[0][0], pipeHi[0][1]);
    g.lineTo(pipeHi[1][0], pipeHi[1][1]);
    g.lineTo(pipeHi[2][0], pipeHi[2][1]);
    g.lineWidth = 1.0;
    g.strokeStyle = "rgba(255, 130, 120, 0.35)";
    g.lineJoin = "round";
    g.stroke();
  }
  // Crisp cool-light rim stroke along leading edge (matches video style!)
  if (edgeSide !== 0) {
    const edge = edgeSide < 0 ? L : R;
    const opp = edgeSide < 0 ? R : L;
    const rimPts = edge.map((pt, i) => [lerp(pt[0], opp[0], 0.07), lerp(pt[1], opp[1], 0.07)]);
    g.beginPath();
    g.moveTo(rimPts[0][0], rimPts[0][1]);
    g.lineTo(rimPts[1][0], rimPts[1][1]);
    g.lineTo(rimPts[2][0], rimPts[2][1]);
    g.lineWidth = 2.0;
    g.strokeStyle = dark ? EDGE_SOFT : EDGE_HI;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke();
  }
  // Subtle trousers/sleeve crease line
  const creasePts = L.map((pt, i) => [lerp(pt[0], R[i][0], 0.56), lerp(pt[1], R[i][1], 0.56)]);
  g.beginPath();
  g.moveTo(creasePts[0][0], creasePts[0][1]);
  g.lineTo(creasePts[1][0], creasePts[1][1]);
  g.lineTo(creasePts[2][0], creasePts[2][1]);
  g.lineWidth = 1.2;
  g.strokeStyle = "rgba(200, 212, 232, 0.12)";
  g.lineJoin = "round";
  g.stroke();
  // Subtle trouser hem crease line near ankle
  if (!isArm) {
    g.beginPath();
    g.moveTo(L[2][0] - 4, L[2][1] - 7);
    g.lineTo(R[2][0] + 4, R[2][1] - 7);
    g.lineWidth = 1.6;
    g.strokeStyle = "rgba(210, 222, 240, 0.2)";
    g.stroke();
  }
  g.restore();

  // Outer crisp jet-black rounded ink contour (glow stays behind via shadowBlur)
  traceLimb(g);
  g.lineWidth = 3.0;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.stroke();
  void poly;

  // Optional crisp white shirt cuff peeking from sleeve wrist + tiny suit sleeve buttons
  if (cuff) {
    const d = norm2(sub2(p2, p1));
    const n = [-d[1], d[0]];
    const cuffLen = 15;
    const c0 = add2(p2, [-d[0] * 3, -d[1] * 3]);
    const c1 = add2(p2, [d[0] * cuffLen, d[1] * cuffLen]);
    const hw = w2 * 0.44;
    const cuffPoly = [
      [c0[0] + n[0] * hw, c0[1] + n[1] * hw],
      [c1[0] + n[0] * (hw * 0.9), c1[1] + n[1] * (hw * 0.9)],
      [c1[0] - n[0] * (hw * 0.9), c1[1] - n[1] * (hw * 0.9)],
      [c0[0] - n[0] * hw, c0[1] - n[1] * hw],
    ];
    strokePoly(g, cuffPoly, true);
    g.fillStyle = dark ? SHIRT_SH : SHIRT_LT;
    g.fill();
    g.lineWidth = 2.4;
    g.strokeStyle = INK;
    g.stroke();

    // 3 tiny cuff buttons on the suit sleeve edge (seen in Josh's side & back turnaround)
    if (cuffButtons) {
      for (let b = 0; b < 3; b++) {
        const bp = add2(p2, [-d[0] * (12 + b * 11), -d[1] * (12 + b * 11)]);
        g.beginPath();
        g.arc(bp[0] + n[0] * (hw * 0.2), bp[1] + n[1] * (hw * 0.2), 2.1, 0, Math.PI * 2);
        g.fillStyle = "#525a6c";
        g.fill();
        g.lineWidth = 1.0;
        g.strokeStyle = INK;
        g.stroke();
      }
    }
  }
  g.restore();
}

// Elongated spindly 5-finger pale claw hand (matches both turnaround sheet & video!)
export function drawClawHand(g, wrist, angle, opts = {}) {
  const { flip = 1, scale = 1, spread = 1, bloodTips = true, dark = false, rim = 0 } = opts;
  g.save();
  g.translate(wrist[0], wrist[1]);
  g.rotate(angle);
  g.scale(flip * scale, scale);

  if (rim > 0) {
    g.shadowColor = `rgba(218, 36, 46, ${(0.55 * rim).toFixed(2)})`;
    g.shadowBlur = 7 * rim;
  }

  const baseCol = dark ? "#a8b0be" : PALE_MID;
  const hiCol = dark ? "#c9d0dc" : PALE_HI;
  const shCol = dark ? "#6f7787" : PALE_SH;

  // Slender bony metacarpal palm
  const palm = [
    [-7.5, -2],
    [7.5, -2],
    [13.5, 22],
    [10, 39],
    [-2, 41],
    [-11.5, 34],
    [-12, 16],
  ];
  strokePoly(g, palm, true);
  const pg = g.createLinearGradient(-12, 0, 14, 38);
  pg.addColorStop(0, hiCol);
  pg.addColorStop(0.55, baseCol);
  pg.addColorStop(1, shCol);
  g.fillStyle = pg;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.5;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.stroke();

  // Subtle knuckle / tendon ridge lines on back of hand
  g.lineWidth = 1.2;
  g.strokeStyle = "rgba(80, 90, 108, 0.45)";
  for (const dx of [-5, -1, 3.5, 8]) {
    g.beginPath();
    g.moveTo(dx * 0.55, 6);
    g.lineTo(dx, 32);
    g.stroke();
  }

  // 5 crooked elongated fingers fanning downward & curling slightly inward
  const fingers = [
    // [kx, ky, jx, jy, tx, ty, w]
    [-10.5, 26, -21 * spread, 42, -16 * spread, 63, 5.2], // thumb-like inner claw
    [-7.5, 36, -15 * spread, 64, -7 * spread, 92, 4.9],   // index
    [-1.2, 39, -3.5 * spread, 73, 1.5, 103, 5.1],         // middle (longest)
    [4.8, 37, 8 * spread, 68, 8.5 * spread, 95, 4.6],     // ring
    [9.8, 33, 17 * spread, 58, 15.5 * spread, 80, 4.1],   // pinky
  ];

  for (const [kx, ky, jx, jy, tx, ty, w] of fingers) {
    const pts = [
      [kx, ky],
      [lerp(kx, jx, 0.5), lerp(ky, jy, 0.5)],
      [jx, jy],
      [lerp(jx, tx, 0.55), lerp(jy, ty, 0.55)],
      [tx, ty],
    ];
    // Tapered finger polygon
    const L = [];
    const R = [];
    for (let i = 0; i < pts.length; i++) {
      const u = i / (pts.length - 1);
      const hw = 0.5 * lerp(w, 1.0, u);
      const p = pts[Math.max(0, i - 1)];
      const q = pts[Math.min(pts.length - 1, i + 1)];
      const tan = norm2(sub2(q, p));
      const nrm = [-tan[1], tan[0]];
      L.push([pts[i][0] + nrm[0] * hw, pts[i][1] + nrm[1] * hw]);
      R.push([pts[i][0] - nrm[0] * hw, pts[i][1] - nrm[1] * hw]);
    }
    const fPoly = [...L, ...R.slice().reverse()];
    strokePoly(g, fPoly, true);
    const fg = g.createLinearGradient(kx, ky, tx, ty);
    fg.addColorStop(0, baseCol);
    fg.addColorStop(0.68, hiCol);
    fg.addColorStop(1, bloodTips ? "#b44348" : shCol);
    g.fillStyle = fg;
    g.fill();
    g.lineWidth = 2.0;
    g.strokeStyle = INK;
    g.lineJoin = "round";
    g.stroke();

    // Knuckle crease
    g.beginPath();
    g.moveTo(jx - 2.2, jy);
    g.lineTo(jx + 2.2, jy + 0.5);
    g.lineWidth = 1.1;
    g.strokeStyle = "rgba(50,55,68,0.5)";
    g.stroke();
  }

  g.restore();
}

// Sleek pointed black leather dress shoe (facing: 0=back/orthographic, 1=right, -1=left, 2/-2=3/4 front splayed)
function drawShoe(g, ankle, facing = 1, pitch = 0, dark = false) {
  g.save();
  g.translate(ankle[0], ankle[1]);
  g.rotate(pitch);

  let pts;
  if (facing === 0) {
    // Back orthographic view: sculpted heel & sole
    pts = [
      [-14, -5], [14, -5],
      [18, 12], [17, 22],
      [-17, 22], [-18, 12],
    ];
  } else if (Math.abs(facing) === 2) {
    // Front 3/4 splayed dress shoe (matches Josh's FRONT VIEW reference!)
    g.scale(Math.sign(facing), 1);
    pts = [
      [-13, -5], [14, -5],
      [34, 12], [38, 19],
      [28, 22], [-14, 22], [-16, 12],
    ];
  } else {
    g.scale(facing, 1);
    pts = [
      [-18, -4], [14, -3],
      [50, 12], [55, 19],
      [44, 22], [6, 22],
      [-3, 18], [-21, 22], [-23, 10],
    ];
  }
  strokePoly(g, pts, true);
  const sg = g.createLinearGradient(-15, -4, 48, 22);
  sg.addColorStop(0, dark ? "#14161e" : SHOE_HI);
  sg.addColorStop(0.45, SHOE_DK);
  sg.addColorStop(1, "#07080c");
  g.fillStyle = sg;
  g.fill();
  g.lineWidth = 2.6;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.stroke();

  // Crisp leather toe specular highlight
  if (facing !== 0) {
    g.beginPath();
    if (Math.abs(facing) === 2) {
      g.moveTo(4, 2);
      g.quadraticCurveTo(18, 6, 28, 14);
    } else {
      g.moveTo(10, 2);
      g.quadraticCurveTo(28, 6, 42, 13);
    }
    g.lineWidth = 1.8;
    g.strokeStyle = "rgba(218, 226, 240, 0.45)";
    g.stroke();
  } else {
    // Subtle heel counter seam on back view
    g.beginPath();
    g.moveTo(-15, 15);
    g.lineTo(15, 15);
    g.lineWidth = 1.4;
    g.strokeStyle = "rgba(180, 192, 212, 0.22)";
    g.stroke();
  }
  g.restore();
}

// Faceless elongated porcelain egg/oval head (subtle jaw taper, 3-tone cool cel shade, NO face)
function drawHeadAndNeck(g, neckBase, opts = {}) {
  const {
    view = "front",
    headTilt = 0,
    neckLean = 0,
    rim = 0,
    lightDir = -1,
  } = opts;

  const neckLen = view === "side" || view === "stalk" ? 72 : 66;
  const neckTop = [
    neckBase[0] + Math.sin(neckLean * D2R) * neckLen,
    neckBase[1] - Math.cos(neckLean * D2R) * neckLen,
  ];

  // Long slender pale neck
  const nDir = norm2(sub2(neckTop, neckBase));
  const nrm = [-nDir[1], nDir[0]];
  const hwB = view === "side" || view === "stalk" ? 13.5 : 15;
  const hwT = 12;
  const neckPoly = [
    [neckBase[0] + nrm[0] * hwB, neckBase[1] + nrm[1] * hwB],
    [neckTop[0] + nrm[0] * hwT, neckTop[1] + nrm[1] * hwT],
    [neckTop[0] - nrm[0] * hwT, neckTop[1] - nrm[1] * hwT],
    [neckBase[0] - nrm[0] * hwB, neckBase[1] - nrm[1] * hwB],
  ];

  g.save();
  if (rim > 0) {
    g.shadowColor = `rgba(218, 36, 46, ${(0.5 * rim).toFixed(2)})`;
    g.shadowBlur = 10 * rim;
  }
  strokePoly(g, neckPoly, true);
  const ng = g.createLinearGradient(neckBase[0] - 14, neckBase[1], neckBase[0] + 14, neckTop[1]);
  ng.addColorStop(0, PALE_SH);
  ng.addColorStop(0.5, PALE_MID);
  ng.addColorStop(1, PALE_HI);
  g.fillStyle = ng;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.8;
  g.strokeStyle = INK;
  g.stroke();

  // Head pivot near top of neck
  g.save();
  g.translate(neckTop[0], neckTop[1] + 6);
  g.rotate(headTilt * D2R);

  let headPoly;
  if (view === "side" || view === "stalk") {
    // Sculpted side-view elongated cranium + slight tapered jaw/chin (completely faceless)
    headPoly = [];
    const pts = [
      [-6, 12],
      [-28, -2],
      [-41, -30],
      [-39, -68],
      [-22, -96],
      [6, -104],
      [31, -92],
      [42, -62],
      [38, -24],
      [25, 2],
      [8, 16],
    ];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[(i - 1 + pts.length) % pts.length];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const p3 = pts[(i + 2) % pts.length];
      for (let s = 0; s < 5; s++) {
        const u = s / 5;
        const u2 = u * u, u3 = u2 * u;
        headPoly.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
        ]);
      }
    }
  } else {
    // Smooth tapered porcelain egg/oval (slightly narrower jaw at bottom)
    headPoly = [];
    const N = 56;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const sx = Math.cos(a);
      const sy = Math.sin(a);
      // Narrow jaw toward bottom (sy > 0)
      const taper = sy > 0 ? 1 - 0.24 * Math.pow(sy, 1.35) : 1 + 0.04 * (-sy);
      headPoly.push([sx * 41 * taper, -46 + sy * 60]);
    }
  }

  if (rim > 0) {
    g.shadowColor = `rgba(218, 36, 46, ${(0.45 * rim).toFixed(2)})`;
    g.shadowBlur = 11 * rim;
  }
  strokePoly(g, headPoly, true);
  // 3-stop smooth porcelain shading (bright moonlit side -> cool slate shadow crescent)
  const rad = g.createRadialGradient(lightDir * 15, -62, 6, 0, -44, 72);
  rad.addColorStop(0, PALE_HI);
  rad.addColorStop(0.54, PALE_MID);
  rad.addColorStop(0.88, PALE_SH);
  rad.addColorStop(1, "#6b7485");
  g.fillStyle = rad;
  g.fill();
  g.shadowBlur = 0;

  // Inner soft cel-shadow crescent on chin/side
  g.save();
  strokePoly(g, headPoly, true);
  g.clip();
  g.beginPath();
  if (view === "side" || view === "stalk") {
    g.ellipse(-28, -42, 34, 70, 0.2, 0, Math.PI * 2);
  } else {
    g.ellipse(-lightDir * 28, -32, 34, 68, lightDir * -0.15, 0, Math.PI * 2);
  }
  g.fillStyle = "rgba(92, 102, 122, 0.26)";
  g.fill();
  // Soft jawline shadow under chin on front/back
  g.beginPath();
  g.ellipse(0, 26, 48, 26, 0, 0, Math.PI * 2);
  g.fillStyle = "rgba(74, 84, 104, 0.24)";
  g.fill();
  // Soft matte porcelain highlight on forehead/temple
  g.beginPath();
  g.ellipse(lightDir * 15, -66, 15, 28, lightDir * 0.22, 0, Math.PI * 2);
  g.fillStyle = "rgba(255, 255, 255, 0.24)";
  g.fill();
  g.restore();

  // Outer crisp ink contour
  strokePoly(g, headPoly, true);
  g.lineWidth = 3.0;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.stroke();

  g.restore();
  g.restore();
}

// Tailored suit torso (front / back / side / stalk)
function drawTorso(g, opts = {}) {
  const { view = "front", redPiping = true, rim = 0, lean = 0, lightDir = -1 } = opts;

  g.save();
  g.translate(0, -485);
  g.rotate(lean * D2R);
  g.translate(0, 485);

  if (rim > 0) {
    g.shadowColor = `rgba(218, 36, 46, ${(0.55 * rim).toFixed(2)})`;
    g.shadowBlur = 10 * rim;
  }

  if (view === "side" || view === "stalk") {
    const isStalk = view === "stalk";
    const chestW = isStalk ? 46 : 49;
    const bodyPoly = [
      [-34, -736],   // back collar
      [18, -740],    // front collar
      [chestW, -714],// front chest
      [42, -622],    // lower chest
      [34, -552],    // nipped waist
      [44, -440],    // front jacket hem
      [-38, -440],   // back jacket hem
      [-40, -548],   // lower back
      [-48, -660],   // shoulder blade
      [-44, -718],   // upper back
    ];
    strokePoly(g, bodyPoly, true);
    const tg = g.createLinearGradient(-48, -730, 50, -440);
    tg.addColorStop(0, SUIT_BACK);
    tg.addColorStop(0.55, SUIT_MID);
    tg.addColorStop(1, SUIT_DK);
    g.fillStyle = tg;
    g.fill();
    g.shadowBlur = 0;

    g.save();
    strokePoly(g, bodyPoly, true);
    g.clip();
    // Crisp white shirt collar & peeking black tie at chest edge
    if (!isStalk) {
      strokePoly(g, [[10, -742], [28, -736], [42, -690], [28, -688]], true);
      g.fillStyle = SHIRT_LT;
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = INK;
      g.stroke();
      strokePoly(g, [[28, -716], [39, -680], [45, -625], [37, -625], [27, -698]], true);
      g.fillStyle = "#08090d";
      g.fill();
    } else {
      // Narrow 3/4 white V-shirt + black tie (matches video frame crawl_07!)
      strokePoly(g, [[6, -739], [36, -728], [26, -650], [16, -650]], true);
      g.fillStyle = SHIRT_LT;
      g.fill();
      g.lineWidth = 2.0;
      g.strokeStyle = INK;
      g.stroke();
      strokePoly(g, [[18, -732], [25, -730], [24, -654], [20, -642], [17, -654]], true);
      g.fillStyle = "#090b10";
      g.fill();
    }
    // Red piping along jacket side seam
    if (redPiping) {
      strokePoly(g, [[4, -710], [8, -565], [14, -440]], false);
      g.lineWidth = 3.6;
      g.strokeStyle = RED_PIPE;
      g.stroke();
    }
    // Jacket flap pocket
    strokePoly(g, [[2, -526], [36, -526], [36, -514], [2, -514]], true);
    g.fillStyle = "#181b24";
    g.fill();
    g.lineWidth = 1.8;
    g.strokeStyle = "rgba(180,192,212,0.28)";
    g.stroke();
    // Crisp cool rim highlight on front & back edges (readability like video!)
    strokePoly(g, [[18, -738], [chestW - 2, -712], [38, -552], [41, -444]], false);
    g.lineWidth = 2.2;
    g.strokeStyle = EDGE_HI;
    g.stroke();
    strokePoly(g, [[-43, -714], [-46, -655], [-37, -444]], false);
    g.lineWidth = 1.8;
    g.strokeStyle = EDGE_SOFT;
    g.stroke();
    g.restore();

    strokePoly(g, bodyPoly, true);
    g.lineWidth = 3.0;
    g.strokeStyle = INK;
    g.lineJoin = "round";
    g.stroke();
    g.restore();
    return;
  }

  // Front or Back orthographic tailored jacket
  const isBack = view === "back";
  const bodyPoly = isBack
    ? [
        [-28, -742], [28, -742],
        [76, -722], [80, -692],
        [52, -566], [58, -440],
        [3, -440], [0, -478], [-3, -440],
        [-58, -440], [-52, -566],
        [-80, -692], [-76, -722],
      ]
    : [
        [-28, -742], [28, -742],
        [76, -722], [80, -692],
        [52, -566], [58, -438],
        [14, -444], [0, -482], [-14, -444],
        [-58, -438], [-52, -566],
        [-80, -692], [-76, -722],
      ];

  strokePoly(g, bodyPoly, true);
  const grad = g.createLinearGradient(-80, -720, 80, -440);
  grad.addColorStop(0, lightDir < 0 ? SUIT_HI : SUIT_BACK);
  grad.addColorStop(0.28, SUIT_MID);
  grad.addColorStop(0.68, SUIT_DK);
  grad.addColorStop(1, lightDir > 0 ? SUIT_HI : "#0c0e14");
  g.fillStyle = grad;
  g.fill();
  g.shadowBlur = 0;

  g.save();
  strokePoly(g, bodyPoly, true);
  g.clip();

  // Outer crimson piping down jacket sides (Josh's ref sheet!)
  if (redPiping) {
    for (const s of [-1, 1]) {
      strokePoly(g, [[s * 68, -718], [s * 47, -566], [s * 52, -440]], false);
      g.lineWidth = 4.0;
      g.strokeStyle = RED_PIPE;
      g.stroke();
      strokePoly(g, [[s * 65, -718], [s * 44, -566], [s * 49, -440]], false);
      g.lineWidth = 1.0;
      g.strokeStyle = "rgba(255, 130, 120, 0.34)";
      g.stroke();
    }
  }

  // Crisp outer edge highlights
  for (const s of [-1, 1]) {
    strokePoly(g, [[s * 74, -719], [s * 50, -566], [s * 56, -440]], false);
    g.lineWidth = 1.8;
    g.strokeStyle = s === lightDir ? EDGE_HI : EDGE_SOFT;
    g.stroke();
  }

  if (isBack) {
    // Center back tailored seam & subtle shoulder yoke
    g.beginPath();
    g.moveTo(0, -740);
    g.lineTo(0, -478);
    g.lineWidth = 2.0;
    g.strokeStyle = "rgba(200, 212, 232, 0.16)";
    g.stroke();
    // Red back collar piping peek
    if (redPiping) {
      g.beginPath();
      g.moveTo(-26, -737);
      g.lineTo(26, -737);
      g.lineWidth = 3.0;
      g.strokeStyle = RED_PIPE;
      g.stroke();
    }
    // Lower back vent flap shadow
    g.beginPath();
    g.moveTo(-1, -545);
    g.lineTo(-1, -478);
    g.lineWidth = 2.4;
    g.strokeStyle = INK;
    g.stroke();
  } else {
    // White collared shirt V-placket
    strokePoly(g, [[-24, -744], [24, -744], [0, -610]], true);
    const shg = g.createLinearGradient(-22, -740, 22, -620);
    shg.addColorStop(0, SHIRT_LT);
    shg.addColorStop(1, SHIRT_SH);
    g.fillStyle = shg;
    g.fill();
    g.lineWidth = 2.2;
    g.strokeStyle = INK;
    g.stroke();

    // Crisp shirt collar points
    for (const s of [-1, 1]) {
      strokePoly(g, [[s * 18, -744], [s * 4, -722], [s * 20, -714]], true);
      g.fillStyle = SHIRT_LT;
      g.fill();
      g.lineWidth = 2.0;
      g.strokeStyle = INK;
      g.stroke();
    }

    // Slim black necktie
    strokePoly(g, [[-7, -726], [7, -726], [4, -708], [-4, -708]], true);
    g.fillStyle = "#0b0d13";
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = INK;
    g.stroke();
    strokePoly(g, [[-4.5, -708], [4.5, -708], [10, -628], [0, -606], [-10, -628]], true);
    g.fillStyle = "#08090e";
    g.fill();
    g.lineWidth = 1.8;
    g.strokeStyle = "rgba(180,192,212,0.22)";
    g.stroke();

    // Notched tailored suit lapels (crisp silver edge stroke!)
    for (const s of [-1, 1]) {
      const lapel = [
        [s * 24, -742],
        [s * 44, -718],
        [s * 32, -692],
        [s * 42, -686],
        [s * 3, -596],
        [s * 2, -616],
        [s * 22, -686],
      ];
      strokePoly(g, lapel, true);
      g.fillStyle = "#191d27";
      g.fill();
      g.lineWidth = 2.0;
      g.strokeStyle = EDGE_HI;
      g.lineJoin = "round";
      g.stroke();
    }

    // Center closure line & 2 suit buttons
    g.beginPath();
    g.moveTo(0, -600);
    g.lineTo(0, -482);
    g.lineWidth = 2.0;
    g.strokeStyle = INK;
    g.stroke();
    for (const by of [-578, -534]) {
      g.beginPath();
      g.arc(0, by, 4.4, 0, Math.PI * 2);
      g.fillStyle = "#0a0c12";
      g.fill();
      g.lineWidth = 1.4;
      g.strokeStyle = "rgba(210, 220, 238, 0.4)";
      g.stroke();
    }

    // Breast welt pocket + waist flap pockets
    strokePoly(g, [[20, -650], [45, -648]], false);
    g.lineWidth = 2.4;
    g.strokeStyle = EDGE_SOFT;
    g.stroke();
    for (const s of [-1, 1]) {
      strokePoly(g, [[s * 16, -514], [s * 46, -510], [s * 46, -498], [s * 16, -502]], true);
      g.fillStyle = "#151822";
      g.fill();
      g.lineWidth = 1.8;
      g.strokeStyle = "rgba(180,192,212,0.28)";
      g.stroke();
    }
  }
  g.restore();

  strokePoly(g, bodyPoly, true);
  g.lineWidth = 3.0;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.stroke();

  g.restore();
}

// Subtle organic tentacle root collars emerging from upper back
function drawTentacleSockets(g, roots) {
  for (const [rx, ry, r] of roots) {
    g.beginPath();
    g.ellipse(rx, ry, r * 0.92, r * 0.78, 0, 0, Math.PI * 2);
    g.fillStyle = "#090b10";
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = "rgba(155, 168, 192, 0.22)";
    g.stroke();
  }
}

// Optional ground dust puff on footsteps (matches reference video stride!)
function drawDustPuff(g, x, y, alpha = 0.6, scale = 1) {
  if (alpha <= 0.02) return;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const puffs = [
    [0, 0, 22, 9],
    [-16, -3, 14, 7],
    [18, -2, 15, 7],
    [-6, -9, 12, 6],
    [10, -8, 10, 5],
  ];
  for (const [px, py, rx, ry] of puffs) {
    const gr = g.createRadialGradient(px, py, 2, px, py, rx);
    gr.addColorStop(0, `rgba(225, 232, 248, ${(alpha * 0.85).toFixed(2)})`);
    gr.addColorStop(1, "rgba(180, 194, 224, 0)");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// Tentacle fan definitions
function drawAllTentacles(g, view, t, opts = {}) {
  const { rim = 0, tentacleAmp = 9, count = 8, lightDir = -1 } = opts;

  if (view === "side" || view === "stalk") {
    const isStalk = view === "stalk";
    // Sweep organically backward (-x) from upper spine/shoulder blades
    const defs = isStalk
      ? [
          // Video-style sparse erratic whip cluster (5-6 dramatic tentacles)
          [[-24, -688], [-82, -792], [-34, -892], [-42, -962], 19, 0.0],
          [[-28, -680], [-115, -720], [-192, -805], [-260, -838], 18, 1.3],
          [[-28, -670], [-118, -680], [-198, -690], [-290, -752], 17, 2.4],
          [[-26, -660], [-112, -620], [-190, -560], [-252, -490], 15, 3.6],
          [[-20, -648], [-90, -585], [-152, -525], [-200, -455], 13, 4.7],
        ]
      : [
          // Josh turnaround SIDE VIEW: all 8 fanning backward in graceful organic S-curves
          [[-24, -686], [-80, -760], [-74, -878], [-164, -938], 19, 0.0],
          [[-26, -674], [-110, -724], [-152, -836], [-276, -826], 20, 0.8],
          [[-28, -662], [-114, -662], [-182, -748], [-258, -736], 17, 1.7],
          [[-30, -648], [-112, -620], [-166, -668], [-244, -610], 18, 2.5],
          [[-28, -636], [-108, -568], [-192, -592], [-238, -512], 17, 3.2],
          [[-26, -624], [-88, -544], [-158, -508], [-178, -432], 16, 4.0],
          [[-24, -616], [-72, -516], [-112, -430], [-164, -366], 15, 4.9],
          [[-22, -608], [-56, -496], [-96, -408], [-118, -330], 13, 5.7],
        ];
    for (const [p0, p1, p2, p3, wb, ph] of defs.slice(0, count)) {
      drawTentacle(g, p0, p1, p2, p3, wb, 1.4, { t, phase: ph, amp: tentacleAmp, rim, lightDir });
    }
    return [];
  }

  // Front & Back symmetric organic S-curve fan (exact silhouette of Josh's reference sheet!)
  const sockets = [];
  const halfDefs = [
    // [p0, p1, p2, p3, baseWidth, phase]
    [[24, -688], [76, -772], [58, -878], [156, -934], 20, 0.2],
    [[34, -672], [116, -736], [134, -844], [284, -818], 22, 1.1],
    [[36, -648], [128, -632], [176, -722], [254, -692], 19, 2.2],
    [[28, -620], [112, -590], [138, -496], [218, -432], 18, 3.4],
  ];
  for (const s of [-1, 1]) {
    for (const [p0, p1, p2, p3, wb, ph] of halfDefs) {
      const m = (p) => [p[0] * s, p[1]];
      drawTentacle(g, m(p0), m(p1), m(p2), m(p3), wb, 1.5, {
        t,
        phase: ph + (s < 0 ? 1.5 : 0),
        amp: tentacleAmp,
        rim,
        lightDir,
      });
      sockets.push([p0[0] * s, p0[1], wb * 0.56]);
    }
  }
  return sockets;
}

// =========================================================================
// MAIN CHARACTER DRAWER
// =========================================================================
export function drawSlenderMan(g, opts = {}) {
  const {
    view = "front",        // "front" | "side" | "back" | "stalk"
    pose = "idle",         // "idle" | "stalk" | "reach" | "loom" | "freeze"
    t = 0,
    scale = 1,
    flip = 1,              // -1 mirrors horizontally
    walkPhase = null,      // 0..1 continuous cycle; if null, derived from t when stalking
    headTilt = null,       // override head tilt in degrees
    rimGlow = 0,           // 0 = clean turnaround, 0.6-1.0 = haunting crimson night glow
    redPiping = true,
    bloodTips = true,
    shadow = true,
    dust = false,
    tentacleAmp = 8,
    tentacles = 8,
    lightDir = -1,
  } = opts;

  g.save();
  g.scale(flip * scale, scale);

  const ph = walkPhase != null ? walkPhase : view === "stalk" || pose === "stalk" ? (t * 0.85) % 1 : 0;
  const s1 = Math.sin(ph * Math.PI * 2);
  const c1 = Math.cos(ph * Math.PI * 2);

  // Subtle idle breathing / unsettling sway
  const breath = pose === "freeze" ? 0 : Math.sin(t * 1.4) * 3.5;

  // Ground contact shadow
  if (shadow) {
    const shRx = view === "side" || view === "stalk" ? 98 : 88;
    const sg = g.createRadialGradient(0, 6, 8, 0, 6, shRx);
    sg.addColorStop(0, "rgba(10, 14, 24, 0.42)");
    sg.addColorStop(1, "rgba(10, 14, 24, 0)");
    g.fillStyle = sg;
    g.beginPath();
    g.ellipse(0, 6, shRx, 18, 0, 0, Math.PI * 2);
    g.fill();
  }

  // ---- FRONT & BACK VIEWS (Josh turnaround sheet) ----
  if (view === "front" || view === "back") {
    const isBack = view === "back";
    // 1. Tentacles behind body (for front view; for back view we draw body first, then tentacles!)
    if (!isBack) {
      drawAllTentacles(g, view, t, { rim: rimGlow, tentacleAmp, count: tentacles, lightDir });
    }

    // 2. Legs (slightly splayed natural stance, red outer piping)
    for (const s of [-1, 1]) {
      const hip = [s * 30, -478];
      const foot = [s * 54, -22];
      const knee = [s * 42, -252];
      drawLimbTube(g, hip, knee, foot, 46, 35, 25, {
        pipeSide: s,
        edgeSide: s === lightDir ? s : 0,
        redPiping,
        rim: rimGlow,
      });
      drawShoe(g, foot, isBack ? 0 : s * 2, 0);
    }

    // 3. Arms hanging long past hips -> spindly claw hands near knees
    const armReach = pose === "loom" ? -18 : 0;
    for (const s of [-1, 1]) {
      const sh = [s * 68, -708 + breath * 0.4];
      const elb = [s * (92 + Math.sin(t * 1.1 + s) * 3), -524 + armReach * 0.4];
      const wr = [s * (104 + Math.sin(t * 1.1 + s) * 5), -352 + armReach];
      drawLimbTube(g, sh, elb, wr, 34, 27, 21, {
        isArm: true,
        pipeSide: s,
        edgeSide: s === lightDir ? s : 0,
        redPiping,
        rim: rimGlow,
        cuff: true,
        cuffButtons: isBack,
      });
      drawClawHand(g, wr, s * -0.14, {
        flip: s,
        scale: 1.14,
        spread: pose === "loom" ? 1.18 : 1.0,
        bloodTips,
        rim: rimGlow,
      });
    }

    // 4. Tailored suit torso
    drawTorso(g, { view, redPiping, rim: rimGlow, lightDir });

    // 5. Elongated neck + faceless porcelain head
    const tilt = headTilt != null ? headTilt : pose === "loom" ? -7 : Math.sin(t * 0.8) * 2.2;
    drawHeadAndNeck(g, [0, -736], { view, headTilt: tilt, rim: rimGlow, lightDir });

    // 6. Back view draws sockets + tentacles erupting over the jacket!
    if (isBack) {
      const sockets = drawAllTentacles(g, view, t, { rim: rimGlow, tentacleAmp, count: tentacles, lightDir });
      drawTentacleSockets(g, sockets);
    }

    g.restore();
    return;
  }

  // ---- SIDE VIEW (Josh turnaround reference — facing RIGHT +x) ----
  if (view === "side") {
    // 1. All 8 tentacles sweeping organically behind (-x)
    drawAllTentacles(g, "side", t, { rim: rimGlow, tentacleAmp, count: tentacles, lightDir });

    // 2. Far leg & far shoe (slightly offset & darker)
    const hipB = [-4, -478];
    const kneeB = [4, -252];
    const footB = [6, -22];
    drawLimbTube(g, hipB, kneeB, footB, 42, 32, 23, { dark: true, redPiping: false, edgeSide: 0, rim: rimGlow });
    drawShoe(g, footB, 1, 0, true);

    // 3. Near leg (clean red side piping)
    const hipF = [0, -478];
    const kneeF = [12, -252];
    const footF = [14, -22];
    drawLimbTube(g, hipF, kneeF, footF, 44, 34, 24, {
      pipeSide: 1,
      edgeSide: -1,
      redPiping,
      rim: rimGlow,
    });
    drawShoe(g, footF, 1, 0);

    // 4. Tailored hunched side torso
    drawTorso(g, { view: "side", redPiping, rim: rimGlow, lean: 3.5, lightDir });

    // 5. Elongated forward-tilted neck + sculpted faceless side head
    const tilt = headTilt != null ? headTilt : 6;
    drawHeadAndNeck(g, [14, -732], { view: "side", neckLean: 18, headTilt: tilt, rim: rimGlow, lightDir });

    // 6. Long hanging near arm with white cuff + 3 buttons + pale 5-finger claw hand
    const sh = [6, -708];
    const elb = [-4, -526];
    const wr = [6, -348];
    drawLimbTube(g, sh, elb, wr, 34, 27, 21, {
      isArm: true,
      pipeSide: 1,
      edgeSide: -1,
      redPiping,
      rim: rimGlow,
      cuff: true,
      cuffButtons: true,
    });
    drawClawHand(g, wr, -0.1, { flip: 1, scale: 1.14, spread: 1.0, bloodTips, rim: rimGlow });

    g.restore();
    return;
  }

  // ---- STALK / ACTION VIEW (Exact 2D animation rig from ssstik.io_1798293546842.mp4!) ----
  const isReach = pose === "reach";
  const isLoom = pose === "loom";
  const bob = isReach ? 22 : Math.abs(c1) * 18;
  const hipBase = [-8, -465 + bob];
  const leanDeg = isReach ? 16 : isLoom ? 4 : 11 + s1 * 4;
  const leanR = leanDeg * D2R;
  const torsoLen = 252;
  const shCenter = [hipBase[0] + Math.sin(leanR) * torsoLen, hipBase[1] - Math.cos(leanR) * torsoLen];

  // Foot targets (2-bone IK creates that creepy sharp-angled stalking knee bend!)
  let footBack, footFront;
  if (isReach) {
    footBack = [-165, -18];
    footFront = [105, -20];
  } else if (isLoom) {
    footBack = [-110, -18];
    footFront = [125, -20];
  } else {
    // Dynamic wide stalking stride matching crawl_06 -> crawl_07 -> crawl_08
    footBack = [-125 - s1 * 55, -20 - Math.max(0, -c1) * 28];
    footFront = [115 + s1 * 62, -20 - Math.max(0, c1) * 26];
  }

  // Natural anatomical knee/elbow bend directions matching ssstik.io_1798293546842.mp4!
  const legBack = solveIK2([hipBase[0] - 8, hipBase[1] - 4], footBack, 248, 252, -1);
  const legFront = solveIK2([hipBase[0] + 10, hipBase[1] - 2], footFront, 248, 252, -1);

  // Arm targets (insanely long swinging arms — smooth natural elbows, matching crawl_06, 07, 08!)
  let handBack, handFront;
  let armBackBend = 1, armFrontBend = 1;
  if (isReach) {
    handBack = [-165, -340];
    handFront = [265, -525];
    armBackBend = -1;
    armFrontBend = 1;
  } else if (isLoom) {
    // Dramatic raised claw arm sweeping high (like crawl_08!)
    handBack = [-285, -625];
    handFront = [295, -885];
    armBackBend = 1;
    armFrontBend = 1;
  } else {
    // Sweeping low menacing stride (like crawl_06 & crawl_07!)
    handBack = [-135 - s1 * 75, -295 + c1 * 65];
    handFront = [215 + s1 * 70, -300 - c1 * 100];
    armBackBend = 1;
    armFrontBend = 1;
  }

  const armBack = solveIK2([shCenter[0] - 18, shCenter[1] + 12], handBack, 232, 236, armBackBend);
  const armFront = solveIK2([shCenter[0] + 18, shCenter[1] + 14], handFront, 232, 236, armFrontBend);

  // Optional foot dust puff under planted trailing foot
  if (dust) {
    drawDustPuff(g, footBack[0] + 45, 4, 0.72, 1.45);
  }

  // 1. Back tentacles (erupt behind torso with crimson rim aura)
  g.save();
  g.translate(hipBase[0], hipBase[1] + 485);
  drawAllTentacles(g, "stalk", t, { rim: rimGlow, tentacleAmp: tentacleAmp * 1.35, count: Math.min(tentacles, 5), lightDir });
  g.restore();

  // 2. Far arm + far claw hand
  drawLimbTube(g, armBack[0], armBack[1], armBack[2], 26, 20, 16, {
    dark: true,
    isArm: true,
    redPiping: false,
    edgeSide: -1,
    rim: rimGlow,
    cuff: true,
  });
  const abAng = Math.atan2(armBack[2][1] - armBack[1][1], armBack[2][0] - armBack[1][0]) - Math.PI * 0.5;
  drawClawHand(g, armBack[2], abAng, { dark: true, scale: 0.9, spread: 1.15, bloodTips, rim: rimGlow });

  // 3. Far leg + shoe (BEHIND jacket hem!)
  drawLimbTube(g, legBack[0], legBack[1], legBack[2], 34, 24, 18, {
    dark: true,
    redPiping: false,
    edgeSide: 1,
    rim: rimGlow,
  });
  drawShoe(g, legBack[2], 1, footBack[1] < -26 ? -0.35 : 0.08, true);

  // 4. Near leg + shoe (ALSO under jacket hem for clean tailored coat silhouette!)
  drawLimbTube(g, legFront[0], legFront[1], legFront[2], 36, 26, 19, {
    pipeSide: -1,
    edgeSide: 1,
    redPiping,
    rim: rimGlow,
  });
  drawShoe(g, legFront[2], 1, footFront[1] < -26 ? -0.25 : 0.0, false);

  // 5. Smooth pelvis joint bridge + narrow hunched suit torso covering leg tops cleanly
  g.save();
  g.translate(hipBase[0], hipBase[1] + 485);
  drawTorso(g, { view: "stalk", redPiping, rim: rimGlow, lean: leanDeg, lightDir });
  g.restore();

  // 6. Elongated forward-jutting pale neck + tilted faceless oval head
  const neckLean = isReach ? 54 : isLoom ? 36 : 44 + s1 * 5;
  const hTilt = headTilt != null ? headTilt : isLoom ? 26 : 32;
  drawHeadAndNeck(g, [shCenter[0] + 10, shCenter[1] - 4], {
    view: "stalk",
    neckLean,
    headTilt: hTilt,
    rim: rimGlow,
    lightDir,
  });

  // 7. Near elongated arm + white cuff + spindly pale claw hand
  drawLimbTube(g, armFront[0], armFront[1], armFront[2], 28, 22, 17, {
    isArm: true,
    pipeSide: -1,
    edgeSide: 1,
    redPiping,
    rim: rimGlow,
    cuff: true,
  });
  const afAng = Math.atan2(armFront[2][1] - armFront[1][1], armFront[2][0] - armFront[1][0]) - Math.PI * 0.5;
  drawClawHand(g, armFront[2], afAng, { scale: 0.96, spread: isLoom ? 1.25 : 1.08, bloodTips, rim: rimGlow });

  g.restore();
}
