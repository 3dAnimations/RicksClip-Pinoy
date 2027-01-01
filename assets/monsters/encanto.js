// Pinoy Urban Legends / Project Zero — Pure 2D Articulated Encanto ng Baclayon Rig
// Original design (Josh: "design ka ng original, go", 2026-12-30) — inspired by Boholano
// balete/dakit encanto folklore (Cecilio Putong, Bohol and Its People, 1965).
//
// Zero dependencies beyond ./rig_kit.js. Ground-center origin (0, 0), up = negative y.
// Height ~960u vs rick.js ~695u (1.38x).
// Views:  'front' | 'side' | 'back' | 'stalk'
// Poses:  'idle'  | 'stalk' | 'reach' | 'loom' | 'freeze'

import {
  clamp, lerp, solveIK2, drawLimbTube, drawWispRibbon,
  drawContactShadow, drawDustPuff, strokePoly, buildRibbon, sampleCubic,
} from './rig_kit.js';

const EPAL = Object.freeze({
  ink: '#0c1114',
  barkDk: '#13191d',
  barkMid: '#233136',
  barkHi: '#3d5558',
  barkEdge: 'rgba(153, 246, 228, 0.42)',
  cloakDk: '#10181b',
  cloakMid: '#1d2c2e',
  cloakHi: '#31494a',
  maskHi: '#edf5f2',
  maskMid: '#bfd1cb',
  maskSh: '#6d827e',
  leafDk: '#1f4e41',
  leafHi: '#4fa383',
  vineDk: '#14201f',
  vineHi: '#2f4c46',
  glow: 'rgba(94, 234, 212, 0.78)',
  glowSoft: 'rgba(94, 234, 212, 0.34)',
  eyeCore: '#b8fff3',
  eyeHalo: 'rgba(45, 212, 191, 0.85)',
});

function leaf(g, x, y, len, wid, ang, fill, ink = EPAL.ink) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  g.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = ink;
  g.stroke();
  g.beginPath();
  g.moveTo(0, -3);
  g.lineTo(0, -len * 0.82);
  g.lineWidth = 1.0;
  g.strokeStyle = 'rgba(200, 245, 225, 0.32)';
  g.stroke();
  g.restore();
}

function drawCrownBranches(g, headX, headY, view, t, rim) {
  const sway = Math.sin(t * 1.45) * 4;
  const sideMode = view === 'side';
  const dirList = sideMode ? [-0.25, 0.45, 0.95] : [-1, 1];
  g.save();
  if (rim > 0) {
    g.shadowColor = EPAL.glow;
    g.shadowBlur = 10 * rim;
  }

  // Sweeping gnarled balete root-antlers
  const specs = sideMode
    ? [
        [[headX - 8, headY - 62], [headX - 36, headY - 120], [headX - 52 + sway, headY - 178], [headX - 30 + sway, headY - 228], 20, 3.5],
        [[headX + 6, headY - 66], [headX + 24, headY - 135], [headX + 10 + sway, headY - 196], [headX - 18 + sway, headY - 246], 18, 3.0],
        [[headX + 14, headY - 58], [headX + 58, headY - 102], [headX + 76 + sway * 0.6, headY - 144], [headX + 60 + sway, headY - 184], 12, 2.2],
      ]
    : dirList.flatMap((s) => [
        // Main sweeping bough
        [[headX + s * 22, headY - 54], [headX + s * 78, headY - 118], [headX + s * 116 + sway * s, headY - 176], [headX + s * 86 + sway * s, headY - 238], 20, 3.0],
        // Outer fork
        [[headX + s * 54, headY - 96], [headX + s * 108, headY - 106], [headX + s * 150 + sway * 0.6, headY - 134], [headX + s * 172 + sway * 0.8, headY - 166], 12, 2.2],
        // Inner high prong
        [[headX + s * 16, headY - 64], [headX + s * 36, headY - 136], [headX + s * 28 + sway * 0.7, headY - 194], [headX + s * 12 + sway * 0.9, headY - 248], 13, 2.2],
      ]);

  for (const [p0, p1, p2, p3, wb, wt] of specs) {
    const pts = sampleCubic(p0, p1, p2, p3, 20);
    const poly = buildRibbon(pts, wb, wt, 0.35);
    strokePoly(g, poly, true);
    const gr = g.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
    gr.addColorStop(0, EPAL.barkDk);
    gr.addColorStop(0.55, EPAL.barkMid);
    gr.addColorStop(1, EPAL.barkHi);
    g.fillStyle = gr;
    g.fill();
    g.shadowBlur = 0;
    g.lineWidth = 2.4;
    g.strokeStyle = EPAL.ink;
    g.lineJoin = 'round';
    g.stroke();

    // Subtle bark highlight ridge
    strokePoly(g, pts.slice(0, 14).map((p) => [p[0] - 2, p[1] - 2]), false);
    g.lineWidth = 1.4;
    g.strokeStyle = EPAL.barkEdge;
    g.stroke();
  }

  // Hanging aerial vines & small balete leaves draped from crown
  const vineAnchors = sideMode
    ? [[headX - 38, headY - 150, 155, 0.4], [headX + 50, headY - 118, 128, 1.9], [headX - 18, headY - 210, 108, 3.1]]
    : [
        [headX - 96, headY - 148, 148, 0.2], [headX - 142, headY - 134, 118, 1.4],
        [headX + 96, headY - 148, 156, 2.2], [headX + 144, headY - 132, 122, 3.6],
        [headX - 58, headY - 208, 92, 0.8], [headX + 60, headY - 206, 98, 2.7],
      ];
  for (const [vx, vy, vlen, ph] of vineAnchors) {
    const sw = Math.sin(t * 1.9 + ph) * 14;
    const pts = sampleCubic([vx, vy], [vx + sw * 0.3, vy + vlen * 0.35], [vx - sw * 0.25, vy + vlen * 0.7], [vx + sw * 0.65, vy + vlen], 14);
    strokePoly(g, pts, false);
    g.lineWidth = 3.0;
    g.strokeStyle = EPAL.ink;
    g.lineCap = 'round';
    g.stroke();
    g.lineWidth = 1.6;
    g.strokeStyle = EPAL.vineHi;
    g.stroke();
    // Leaves clinging along the hanging aerial root
    leaf(g, pts[5][0], pts[5][1], 22, 7.5, 2.3 + sw * 0.01, EPAL.leafDk);
    leaf(g, pts[9][0], pts[9][1], 19, 6.8, -2.1 + sw * 0.01, EPAL.leafHi);
    leaf(g, pts[13][0], pts[13][1], 16, 5.5, Math.PI + sw * 0.015, EPAL.leafDk);
  }
  g.restore();
}

/**
 * Organic tapered bark-branch arm rendered along a smooth cubic Bézier (zero stiff 90° robot elbows!)
 * Returns { elbow, wrist, handAngle } so claw hands attach flush along the natural drooping forearm tangent.
 */
function drawOrganicArm(g, sh, ctrl1, ctrl2, wrist, wSh, wMid, wWr, opts = {}) {
  const { dark = false, rim = 0, glowColor = EPAL.glow, ink = EPAL.ink, t = 0, ph = 0 } = opts;
  const sw = Math.sin(t * 1.85 + ph) * 4.5;
  const bob = Math.cos(t * 1.45 + ph) * 3.5;
  const c1 = [ctrl1[0] + sw * 0.45, ctrl1[1] + bob * 0.65];
  const c2 = [ctrl2[0] + sw * 0.85, ctrl2[1] + Math.sin(t * 1.65 + ph) * 4.0];
  const wr = [wrist[0] + sw * 0.65, wrist[1] + bob * 0.45];
  const pts = sampleCubic(sh, c1, c2, wr, 26);
  const left = [];
  const right = [];
  for (let i = 0; i < pts.length; i++) {
    const u = i / (pts.length - 1);
    const w = u < 0.45
      ? lerp(wSh, wMid, Math.pow(u / 0.45, 0.82))
      : lerp(wMid, wWr, Math.pow((u - 0.45) / 0.55, 0.92));
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    left.push([pts[i][0] + nx * w * 0.5, pts[i][1] + ny * w * 0.5]);
    right.push([pts[i][0] - nx * w * 0.5, pts[i][1] - ny * w * 0.5]);
  }
  const poly = [...left, ...right.reverse()];

  g.save();
  if (rim > 0) {
    g.shadowColor = glowColor;
    g.shadowBlur = 5.5 * rim;
  }
  strokePoly(g, poly, true);
  const gr = g.createLinearGradient(sh[0], sh[1], wr[0], wr[1]);
  if (dark) {
    gr.addColorStop(0, '#0d1417');
    gr.addColorStop(0.55, '#152024');
    gr.addColorStop(1, '#090e10');
  } else {
    gr.addColorStop(0, EPAL.barkDk);
    gr.addColorStop(0.32, EPAL.barkMid);
    gr.addColorStop(0.76, '#182428');
    gr.addColorStop(1, '#0f1619');
  }
  g.fillStyle = gr;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.4;
  g.strokeStyle = ink;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.stroke();

  // Bark fissure striations running naturally along the limb (no bolted hinge circles!)
  strokePoly(g, pts.slice(2, 20).map((pt) => [pt[0] - 1.8, pt[1] - 1.6]), false);
  g.lineWidth = 1.4;
  g.strokeStyle = dark ? 'rgba(94, 234, 212, 0.12)' : 'rgba(153, 246, 228, 0.28)';
  g.stroke();

  // Subtle hanging bark-vine twig sprouting gently off outer elbow/forearm
  const mid = pts[12];
  const vx = mid[0] + Math.sin(t * 1.9 + ph) * 8;
  const vy = mid[1] + 58;
  const vPts = sampleCubic(mid, [mid[0] + 3, mid[1] + 24], [vx - 3, mid[1] + 44], [vx, vy], 8);
  strokePoly(g, vPts, false);
  g.lineWidth = 1.7;
  g.strokeStyle = dark ? '#11221e' : EPAL.vineHi;
  g.stroke();
  if (!dark) leaf(g, vx, vy, 13, 4.6, Math.PI + Math.sin(t * 2.0 + ph) * 0.14, EPAL.leafHi);
  g.restore();

  const pPrev = pts[pts.length - 4];
  const pEnd = pts[pts.length - 1];
  return {
    elbow: pts[12],
    wrist: pEnd,
    handAngle: Math.atan2(pEnd[1] - pPrev[1], pEnd[0] - pPrev[0]) - Math.PI / 2,
  };
}

function drawEncantoClawHand(g, wrist, angle, opts = {}) {
  const { flip = 1, scale = 1, spread = 1, rim = 0, t = 0, ph = 0 } = opts;
  const curl = Math.sin(t * 2.6 + ph) * 0.16;
  g.save();
  g.translate(wrist[0], wrist[1]);
  g.rotate(angle);
  g.scale(flip * scale, scale);
  if (rim > 0) {
    g.shadowColor = EPAL.glow;
    g.shadowBlur = 8 * rim;
  }
  const pg = g.createLinearGradient(-10, 0, 12, 34);
  pg.addColorStop(0, EPAL.maskHi);
  pg.addColorStop(0.55, EPAL.maskMid);
  pg.addColorStop(1, EPAL.barkHi);

  const palm = [[-7, -5], [7, -5], [11, 20], [8, 32], [-8, 31], [-10, 16]];
  strokePoly(g, palm, true);
  g.fillStyle = pg;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.2;
  g.strokeStyle = EPAL.ink;
  g.stroke();

  const fingers = [
    [-9, 22, -20 * spread, 42, -17 * spread, 66, 4.4],
    [-6, 27, -12 * spread, 58, -8 * spread, 88, 4.3],
    [-1, 29, -1 * spread, 64, 1 * spread, 96, 4.5],
    [4, 27, 9 * spread, 58, 10 * spread, 86, 4.0],
    [8, 22, 16 * spread, 48, 16 * spread, 72, 3.6],
  ];
  for (let i = 0; i < fingers.length; i++) {
    const [kx, ky, jx, jy, tx, ty, w] = fingers[i];
    const fc = curl * (i - 2) * 14;
    const fy = Math.abs(curl) * 8;
    const fPoly = buildRibbon([[kx, ky], [jx + fc * 0.45, jy - fy * 0.4], [tx + fc, ty - fy]], w, 0.9, 0.12);
    strokePoly(g, fPoly, true);
    g.fillStyle = pg;
    g.fill();
    g.lineWidth = 1.8;
    g.strokeStyle = EPAL.ink;
    g.stroke();
    g.beginPath();
    g.arc(jx + fc * 0.45, jy - fy * 0.4, w * 0.36, 0, Math.PI * 2);
    g.fillStyle = EPAL.barkDk;
    g.fill();
  }
  g.restore();
}

function drawRootFoot(g, ankle, facing = 0, rim = 0) {
  g.save();
  g.translate(ankle[0], ankle[1]);
  if (rim > 0) {
    g.shadowColor = EPAL.glowSoft;
    g.shadowBlur = 6 * rim;
  }
  const pts = facing > 0
    ? [[-10, -8], [10, -8], [32, 6], [42, 10], [-14, 10]]
    : facing < 0
    ? [[-10, -8], [10, -8], [14, 10], [-42, 10], [-32, 6]]
    : [[-10, -8], [10, -8], [18, 8], [0, 12], [-18, 8]];
  strokePoly(g, pts, true);
  g.fillStyle = EPAL.barkDk;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.4;
  g.strokeStyle = EPAL.ink;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

function drawBackRootRibbons(g, shoulderY, view, t, rim, swayBoost = 1) {
  const sideMode = view === 'side';
  // Flowing drooping aerial balete roots (organic drape, not stiff spider legs)
  const ribbons = sideMode
    ? [
        [[-18, shoulderY + 14], [-68, shoulderY + 34], [-102, shoulderY + 178], [-118, shoulderY + 382], 22, 2.2, 0.0],
        [[-14, shoulderY + 42], [-88, shoulderY + 86], [-134, shoulderY + 236], [-146, shoulderY + 455], 19, 1.8, 1.5],
        [[-12, shoulderY + 70], [-52, shoulderY + 140], [-82, shoulderY + 292], [-78, shoulderY + 485], 16, 1.6, 2.7],
        [[-16, shoulderY + 10], [-104, shoulderY - 12], [-156, shoulderY + 102], [-174, shoulderY + 298], 18, 1.5, 3.9],
      ]
    : [
        [[-34, shoulderY + 12], [-102, shoulderY + 24], [-132, shoulderY + 188], [-142, shoulderY + 388], 21, 2.0, 0.2],
        [[-30, shoulderY + 44], [-86, shoulderY + 108], [-114, shoulderY + 264], [-106, shoulderY + 462], 18, 1.7, 1.4],
        [[-22, shoulderY + 76], [-62, shoulderY + 162], [-76, shoulderY + 324], [-68, shoulderY + 498], 15, 1.4, 2.6],
        [[34, shoulderY + 14], [108, shoulderY + 12], [142, shoulderY + 176], [156, shoulderY + 372], 21, 2.0, 1.1],
        [[30, shoulderY + 46], [92, shoulderY + 114], [122, shoulderY + 278], [114, shoulderY + 478], 18, 1.7, 2.3],
        [[22, shoulderY + 78], [68, shoulderY + 172], [84, shoulderY + 336], [74, shoulderY + 512], 15, 1.4, 3.5],
      ];
  for (const [p0, p1, p2, p3, wb, wt, ph] of ribbons) {
    drawWispRibbon(g, p0, p1, p2, p3, wb, wt, {
      t, phase: ph, amp: 14 * swayBoost, freq: 1.55,
      fill0: EPAL.barkMid, fill1: '#080e10',
      ink: EPAL.ink, rim, glowColor: EPAL.glowSoft,
      hiColor: 'rgba(153, 246, 228, 0.26)', lightDir: -1,
    });
    // Occasional hanging balete leaf mid-tendril
    const lx = (p1[0] + p2[0]) * 0.5 + Math.sin(t * 1.55 + ph) * 6;
    const ly = (p1[1] + p2[1]) * 0.5;
    leaf(g, lx, ly, 20, 6.8, p0[0] < 0 ? 2.6 : -2.6, ph > 2 ? EPAL.leafHi : EPAL.leafDk);
  }
}

function drawTorsoAndShroud(g, hipY, shY, lean, view, t, rim) {
  const sideMode = view === 'side';
  const backMode = view === 'back';
  const sway = Math.sin(t * 1.6) * 8;
  const hw = sideMode ? 42 : 76;
  const waistW = sideMode ? 28 : 42;
  const skirtBottom = hipY + 298;

  g.save();
  if (rim > 0) {
    g.shadowColor = EPAL.glow;
    g.shadowBlur = 13 * rim;
  }

  // Flowing organic tattered bark-shroud descending smoothly into wisps
  g.beginPath();
  if (sideMode) {
    g.moveTo(lean - waistW, hipY - 12);
    g.lineTo(lean + waistW, hipY - 12);
    g.bezierCurveTo(lean + 48, hipY + 95, 76 + sway * 0.5, hipY + 215, 74 + sway * 0.9, skirtBottom - 8);
    g.quadraticCurveTo(48 + sway * 0.7, skirtBottom - 44, 24 + sway * 0.5, skirtBottom + 12);
    g.quadraticCurveTo(0 + sway * 0.4, skirtBottom - 54, -28 + sway * 0.7, skirtBottom + 4);
    g.quadraticCurveTo(-52 + sway * 0.8, skirtBottom - 48, -74 + sway * 0.9, skirtBottom - 10);
    g.bezierCurveTo(-68 + sway * 0.4, hipY + 195, lean - 46, hipY + 90, lean - waistW, hipY - 12);
  } else {
    g.moveTo(lean - waistW, hipY - 12);
    g.lineTo(lean + waistW, hipY - 12);
    g.bezierCurveTo(lean + 66, hipY + 86, 114 + sway * 0.6, hipY + 204, 116 + sway * 0.85, skirtBottom - 6);
    g.quadraticCurveTo(86 + sway * 0.7, skirtBottom - 56, 62 + sway * 0.55, skirtBottom + 14);
    g.quadraticCurveTo(36 + sway * 0.45, skirtBottom - 48, 8 + sway * 0.4, skirtBottom + 22);
    g.quadraticCurveTo(-22 + sway * 0.55, skirtBottom - 52, -52 + sway * 0.65, skirtBottom + 8);
    g.quadraticCurveTo(-84 + sway * 0.75, skirtBottom - 58, -118 + sway * 0.9, skirtBottom - 4);
    g.bezierCurveTo(-110 + sway * 0.5, hipY + 198, lean - 64, hipY + 88, lean - waistW, hipY - 12);
  }
  g.closePath();
  const sg = g.createLinearGradient(-110, hipY, 110, skirtBottom + 20);
  sg.addColorStop(0, EPAL.cloakDk);
  sg.addColorStop(0.45, EPAL.cloakMid);
  sg.addColorStop(0.78, EPAL.barkDk);
  sg.addColorStop(1, 'rgba(6, 11, 13, 0.42)');
  g.fillStyle = sg;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.6;
  g.strokeStyle = EPAL.ink;
  g.lineJoin = 'round';
  g.stroke();

  // Subtle vertical root-rib folds on shroud
  g.save();
  g.clip();
  for (const fx of (sideMode ? [-20, 16] : [-58, -18, 22, 60])) {
    g.beginPath();
    g.moveTo(lean + fx * 0.45, hipY);
    g.quadraticCurveTo(fx + sway * 0.4, hipY + 165, fx * 1.1 + sway * 0.7, skirtBottom + 18);
    g.lineWidth = 2.0;
    g.strokeStyle = 'rgba(8, 12, 14, 0.62)';
    g.stroke();
    g.beginPath();
    g.moveTo(lean + fx * 0.45 + 3, hipY);
    g.quadraticCurveTo(fx + 3 + sway * 0.4, hipY + 165, fx * 1.1 + 3 + sway * 0.7, skirtBottom + 18);
    g.lineWidth = 1.2;
    g.strokeStyle = 'rgba(153, 246, 228, 0.14)';
    g.stroke();
  }
  // Small glowing spirit moss cracks on lower hem
  if (rim > 0.15) {
    g.strokeStyle = `rgba(94, 234, 212, ${(0.24 * rim).toFixed(2)})`;
    g.lineWidth = 1.7;
    for (const mx of (sideMode ? [-10, 32] : [-68, 8, 66])) {
      g.beginPath();
      g.moveTo(mx + sway * 0.6, skirtBottom - 98);
      g.lineTo(mx + 6 + sway * 0.7, skirtBottom - 46);
      g.stroke();
    }
  }
  g.restore();

  // Upper bark torso (broad arched shoulders tapering to narrow waist)
  const torso = sideMode
    ? [
        [lean - 32, shY - 8], [lean + 26, shY - 4],
        [lean + 38, shY + 72], [lean + 28, hipY + 6],
        [lean - 26, hipY + 6], [lean - 42, shY + 86],
      ]
    : [
        [lean - hw, shY + 2], [lean - 32, shY - 14],
        [lean + 32, shY - 14], [lean + hw, shY + 2],
        [lean + 54, shY + 98], [lean + waistW, hipY + 6],
        [lean - waistW, hipY + 6], [lean - 54, shY + 98],
      ];
  strokePoly(g, torso, true);
  const tg = g.createLinearGradient(lean - hw, shY, lean + hw, hipY);
  tg.addColorStop(0, EPAL.barkHi);
  tg.addColorStop(0.28, EPAL.barkMid);
  tg.addColorStop(0.75, EPAL.barkDk);
  tg.addColorStop(1, '#0d1316');
  g.fillStyle = tg;
  g.fill();
  g.lineWidth = 2.8;
  g.strokeStyle = EPAL.ink;
  g.lineJoin = 'round';
  g.stroke();

  // Ancestral root collar / V-fissure on chest (or knotted spine from behind)
  if (!backMode) {
    const collar = sideMode
      ? [[lean - 22, shY - 4], [lean + 26, shY], [lean + 16, shY + 78], [lean - 10, shY + 48]]
      : [[lean - 48, shY - 4], [lean, shY + 122], [lean + 48, shY - 4], [lean + 24, shY - 12], [lean, shY + 62], [lean - 24, shY - 12]];
    strokePoly(g, collar, true);
    g.fillStyle = '#0e1517';
    g.fill();
    g.lineWidth = 2.0;
    g.strokeStyle = EPAL.barkEdge;
    g.stroke();

    // Subtle heart-root ember slit inside chest hollow
    const pulse = 0.55 + 0.35 * Math.sin(t * 2.8);
    g.save();
    g.beginPath();
    g.ellipse(lean + (sideMode ? 12 : 0), shY + 48, sideMode ? 5 : 7, 16, 0, 0, Math.PI * 2);
    g.fillStyle = `rgba(94, 234, 212, ${(0.28 + 0.45 * pulse).toFixed(2)})`;
    g.shadowColor = EPAL.glow;
    g.shadowBlur = 12 * pulse;
    g.fill();
    g.restore();

    // Organic draped mossy-bark shoulder mantle (soft jagged drape instead of flat strap!)
    g.beginPath();
    if (sideMode) {
      g.moveTo(lean - 36, shY - 2);
      g.quadraticCurveTo(lean - 6, shY - 18, lean + 34, shY - 4);
      g.quadraticCurveTo(lean + 44, shY + 34, lean + 26, shY + 56);
      g.quadraticCurveTo(lean + 4, shY + 32, lean - 16, shY + 52);
      g.quadraticCurveTo(lean - 42, shY + 34, lean - 36, shY - 2);
    } else {
      g.moveTo(lean - 90, shY + 26);
      g.quadraticCurveTo(lean - 84, shY - 16, lean - 32, shY - 16);
      g.quadraticCurveTo(lean, shY + 2, lean + 32, shY - 16);
      g.quadraticCurveTo(lean + 84, shY - 16, lean + 90, shY + 26);
      g.quadraticCurveTo(lean + 54, shY + 58, lean + 24, shY + 36);
      g.quadraticCurveTo(lean, shY + 76, lean - 24, shY + 36);
      g.quadraticCurveTo(lean - 54, shY + 58, lean - 90, shY + 26);
    }
    g.closePath();
    const mg = g.createLinearGradient(lean - 70, shY - 14, lean + 70, shY + 62);
    mg.addColorStop(0, '#204a3d');
    mg.addColorStop(0.55, '#152e27');
    mg.addColorStop(1, '#0e1d1a');
    g.fillStyle = mg;
    g.fill();
    g.lineWidth = 2.1;
    g.strokeStyle = EPAL.ink;
    g.stroke();
    // Layered balete leaves resting seamlessly over shoulders
    leaf(g, lean - (sideMode ? 14 : 62), shY + 12, 30, 10, -0.92, EPAL.leafHi);
    leaf(g, lean - (sideMode ? 24 : 44), shY + 24, 24, 8, -0.45, EPAL.leafDk);
    if (!sideMode) {
      leaf(g, lean + 62, shY + 12, 30, 10, 0.92, EPAL.leafDk);
      leaf(g, lean + 44, shY + 24, 24, 8, 0.45, EPAL.leafHi);
    }
  } else {
    // Knotted balete root-spine sockets on back view
    for (let i = 0; i < 4; i++) {
      const sy = shY + 22 + i * 38;
      g.beginPath();
      g.ellipse(lean, sy, 14 - i * 1.4, 9, 0, 0, Math.PI * 2);
      g.fillStyle = '#090e10';
      g.fill();
      g.lineWidth = 1.8;
      g.strokeStyle = EPAL.barkEdge;
      g.stroke();
    }
    leaf(g, lean - 54, shY + 10, 26, 9, -0.9, EPAL.leafDk);
    leaf(g, lean + 54, shY + 10, 26, 9, 0.9, EPAL.leafHi);
  }

  g.restore();
}

function drawHead(g, hx, hy, headTilt, view, pose, t, rim) {
  const sideMode = view === 'side';
  const backMode = view === 'back';
  const showEyes = !backMode && (pose === 'loom' || pose === 'reach' || pose === 'stalk' || pose === 'freeze');

  g.save();
  g.translate(hx, hy);
  g.rotate(headTilt);

  // Slender forward-leaning bark neck anchored deep into torso & head (zero seam)
  const neck = sideMode ? [[-18, 42], [14, 38], [22, -40], [-14, -38]] : [[-22, 48], [22, 48], [16, -42], [-16, -42]];
  strokePoly(g, neck, true);
  g.fillStyle = EPAL.barkDk;
  g.fill();
  g.lineWidth = 2.4;
  g.strokeStyle = EPAL.ink;
  g.stroke();

  if (rim > 0) {
    g.shadowColor = EPAL.glow;
    g.shadowBlur = 12 * rim;
  }

  // Smooth elongated porcelain-bark mask oval
  const headPts = sideMode
    ? [[-28, -24], [-38, -76], [-14, -126], [26, -120], [42, -78], [32, -26], [10, -8]]
    : [[0, -132], [38, -118], [50, -76], [40, -32], [0, -6], [-40, -32], [-50, -76], [-38, -118]];

  g.beginPath();
  if (sideMode) {
    g.moveTo(-26, -24);
    g.bezierCurveTo(-48, -68, -26, -134, 10, -130);
    g.bezierCurveTo(44, -126, 48, -74, 34, -30);
    g.quadraticCurveTo(22, -4, 4, -8);
    g.quadraticCurveTo(-18, -12, -26, -24);
  } else {
    g.moveTo(0, -134);
    g.bezierCurveTo(42, -134, 54, -92, 42, -42);
    g.bezierCurveTo(32, -10, 14, -4, 0, -4);
    g.bezierCurveTo(-14, -4, -32, -10, -42, -42);
    g.bezierCurveTo(-54, -92, -42, -134, 0, -134);
  }
  g.closePath();

  const hg = g.createLinearGradient(-44, -128, 44, -10);
  if (backMode) {
    hg.addColorStop(0, EPAL.barkHi);
    hg.addColorStop(0.5, EPAL.barkMid);
    hg.addColorStop(1, EPAL.barkDk);
  } else {
    hg.addColorStop(0, EPAL.maskHi);
    hg.addColorStop(0.45, EPAL.maskMid);
    hg.addColorStop(1, EPAL.maskSh);
  }
  g.fillStyle = hg;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.9;
  g.strokeStyle = EPAL.ink;
  g.stroke();

  if (!backMode) {
    // Subtle vertical forehead root-crack / carved talisman groove (uncanny, zero mouth/nose!)
    g.beginPath();
    if (sideMode) {
      g.moveTo(16, -122);
      g.lineTo(19, -92);
      g.lineTo(25, -72);
    } else {
      g.moveTo(0, -128);
      g.lineTo(-3, -102);
      g.lineTo(2, -82);
      g.lineTo(0, -64);
      g.moveTo(-3, -102);
      g.lineTo(-14, -90);
      g.moveTo(2, -88);
      g.lineTo(13, -78);
    }
    g.lineWidth = 1.9;
    g.strokeStyle = 'rgba(20, 32, 34, 0.55)';
    g.stroke();

    // Recessed brow-shadow hollows (keep hollow & uncanny in idle; pinprick mint glow in horror poses)
    g.fillStyle = 'rgba(10, 18, 21, 0.80)';
    if (sideMode) {
      g.beginPath();
      g.ellipse(24, -74, 10, 5.2, -0.18, 0, Math.PI * 2);
      g.fill();
    } else {
      for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(s * 19, -74, 12, 5.8, s * -0.18, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Tiny pinprick cyan-mint spirit eyes in active horror poses
    if (showEyes) {
      const flicker = 0.72 + 0.28 * Math.sin(t * 7.2);
      g.save();
      g.shadowColor = EPAL.eyeHalo;
      g.shadowBlur = 11 * flicker;
      g.fillStyle = EPAL.eyeCore;
      const es = sideMode ? [[25, -74]] : [[-19, -74], [19, -74]];
      for (const [ex, ey] of es) {
        g.beginPath();
        g.ellipse(ex, ey, 3.6, 2.0, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
  } else {
    // Bark texture lines across back of head
    g.strokeStyle = EPAL.barkEdge;
    g.lineWidth = 1.5;
    for (const bx of [-16, 0, 16]) {
      g.beginPath();
      g.moveTo(bx, -118);
      g.quadraticCurveTo(bx * 0.6, -68, bx * 0.5, -22);
      g.stroke();
    }
  }
  g.restore();
}

export function drawEncanto(g, opts = {}) {
  const {
    view = 'front',
    pose = 'idle',
    t = 0,
    walkPhase = 0,
    rimGlow = 0.85,
    headTilt: extraTilt = 0,
    scale = 1,
    flip = 1,
  } = opts;

  const sideMode = view === 'side';
  const stalkMode = view === 'stalk';
  const backMode = view === 'back';

  // Pose-driven posture offsets (smooth predatory gliding & organic horror weight!)
  const breath = Math.sin(t * 1.9) * 6;
  const hover = Math.sin(t * 1.35) * 4;
  const stride = pose === 'stalk' ? Math.sin(walkPhase * Math.PI * 2) : Math.sin(t * 1.1) * 0.12;
  const lift = pose === 'stalk' ? Math.abs(Math.cos(walkPhase * Math.PI * 2)) : 0;
  const swayArm = Math.sin(t * 1.65);

  let lean = sideMode ? 24 : stalkMode ? 22 : Math.sin(t * 1.1) * 5;
  let hipY = -438 + breath + hover + (pose === 'stalk' ? -lift * 14 : pose === 'loom' ? -18 + Math.sin(t * 1.2) * 8 : 0);
  if (pose === 'reach') lean += sideMode ? 36 : 16;
  if (pose === 'loom') hipY -= 12;
  const shY = hipY - 224 + (pose === 'loom' ? Math.sin(t * 1.8) * 5 : 0);
  const headX = lean + (sideMode ? 28 : stalkMode ? 20 : Math.sin(t * 1.2) * 7);
  const headY = shY - 28;
  // Uncanny slow predatory head-tilt + subtle nervous twitch!
  const twitch = Math.pow(Math.max(0, Math.sin(t * 2.9) * Math.sin(t * 7.3)), 6) * 0.14;
  const headTilt = extraTilt + twitch + (
    pose === 'freeze' ? -0.12 + Math.sin(t * 0.9) * 0.04
      : pose === 'loom' ? 0.14 * Math.sin(t * 1.15) + 0.06
        : pose === 'reach' ? 0.22 + Math.sin(t * 1.5) * 0.05
          : pose === 'stalk' ? 0.16 + stride * 0.05
            : 0.07 * Math.sin(t * 1.2)
  );

  g.save();
  g.scale(flip * scale, scale);

  // Soft spirit-mist contact shadow (pulses softly as Encanto floats/creeps!)
  drawContactShadow(g, (sideMode ? 76 : 114) * (1 + lift * 0.08), 18, 0.48 - lift * 0.08);
  if (pose === 'stalk' && lift > 0.65) {
    drawDustPuff(g, -stride * 42, -2, 0.36, 1.0, '153, 246, 228');
  }

  // 1. Back undulating aerial-root ribbons
  drawBackRootRibbons(g, shY, view, t, rimGlow, pose === 'loom' || pose === 'reach' ? 1.55 : pose === 'stalk' ? 1.35 : 1.05);

  // 2. Crown branches behind head (for front/stalk) or in front of back view
  if (!backMode) drawCrownBranches(g, headX, headY - 40, view, t, rimGlow);

  // 3. Long gaunt fluid IK legs emerging cleanly beneath tattered shroud
  const strideMode = sideMode || stalkMode;
  const legSpread = sideMode ? 16 : stalkMode ? 36 : 54;
  const lFoot = strideMode
    ? [stride * 76 - 10, -Math.max(0, stride) * 26 - 8]
    : [-legSpread + (pose === 'stalk' ? stride * 20 : 0), -8 - (pose === 'stalk' ? Math.max(0, stride) * 14 : 0)];
  const rFoot = strideMode
    ? [-stride * 76 + 14, -Math.max(0, -stride) * 26 - 8]
    : [legSpread - (pose === 'stalk' ? stride * 20 : 0), -8 - (pose === 'stalk' ? Math.max(0, -stride) * 14 : 0)];
  const lHip = [lean - (sideMode ? 10 : 38), hipY + 26];
  const rHip = [lean + (sideMode ? 10 : 38), hipY + 26];
  const lLeg = solveIK2(lHip, lFoot, 212, 210, strideMode ? -1 : 1);
  const rLeg = solveIK2(rHip, rFoot, 212, 210, strideMode ? -1 : -1);

  drawLimbTube(g, lLeg[0], lLeg[1], lLeg[2], 32, 22, 13, {
    dark: true, ink: EPAL.ink, rim: rimGlow * 0.4, glowColor: EPAL.glowSoft,
  });
  drawRootFoot(g, lLeg[2], strideMode ? 1 : -1, rimGlow * 0.4);
  drawLimbTube(g, rLeg[0], rLeg[1], rLeg[2], 32, 22, 13, {
    dark: false, colHi: EPAL.barkHi, colMid: EPAL.barkMid, colDk: EPAL.barkDk,
    ink: EPAL.ink, rim: rimGlow * 0.5, glowColor: EPAL.glowSoft,
  });
  drawRootFoot(g, rLeg[2], strideMode ? 1 : 1, rimGlow * 0.5);

  // 4. Organic weeping-balete arms (tucked seamlessly under shoulder mantle, ZERO bolted ball-joints or rubber arches!)
  const lSh = [lean - (sideMode ? 6 : stalkMode ? 44 : 64), shY + 12];
  const rSh = [lean + (sideMode ? 6 : stalkMode ? 48 : 64), shY + 12];
  let lSpec, rSpec;
  if (sideMode || stalkMode) {
    if (pose === 'reach') {
      // Menacing forward-and-downward curving reach (never a stiff horizontal beam!)
      lSpec = [lSh, [lSh[0] + 34, lSh[1] + 92], [lSh[0] + 92, lSh[1] + 158 + swayArm * 8], [lSh[0] + 158, lSh[1] + 196 + swayArm * 12]];
      rSpec = [rSh, [rSh[0] + 46, rSh[1] + 74], [rSh[0] + 118, rSh[1] + 128 + swayArm * 10], [rSh[0] + 192, rSh[1] + 148 + swayArm * 14]];
    } else if (pose === 'loom') {
      // Heavy eerie drooping drape curving forward below victim head-line (no pipe across face!)
      lSpec = [lSh, [lSh[0] + 18, lSh[1] + 108], [lSh[0] + 58, lSh[1] + 206 + swayArm * 8], [lSh[0] + 102, lSh[1] + 278 + swayArm * 12]];
      rSpec = [rSh, [rSh[0] + 32, rSh[1] + 96], [rSh[0] + 84, rSh[1] + 188 - swayArm * 8], [rSh[0] + 132, rSh[1] + 244 + swayArm * 12]];
    } else if (pose === 'stalk') {
      const sw = stride * 66;
      lSpec = [lSh, [lSh[0] - 24 - sw * 0.4, lSh[1] + 126], [lSh[0] - 12 - sw * 0.8, lSh[1] + 240], [lSh[0] + 14 - sw, lSh[1] + 324]];
      rSpec = [rSh, [rSh[0] + 36 + sw * 0.45, rSh[1] + 112], [rSh[0] + 70 + sw * 0.85, lSh[1] + 218], [rSh[0] + 108 + sw * 1.0, rSh[1] + 292]];
    } else {
      lSpec = [lSh, [lSh[0] - 22, lSh[1] + 122], [lSh[0] - 16 + swayArm * 8, lSh[1] + 234], [lSh[0] + 10 + swayArm * 14, lSh[1] + 334]];
      rSpec = [rSh, [rSh[0] + 28, rSh[1] + 118], [rSh[0] + 46 - swayArm * 6, rSh[1] + 228], [rSh[0] + 68 + swayArm * 12, rSh[1] + 320]];
    }
  } else {
    if (pose === 'loom') {
      // Towering weeping-balete menace: draped gracefully OUT & DOWN with long splayed pale talons!
      lSpec = [lSh, [lSh[0] - 58, lSh[1] + 68 + swayArm * 6], [lSh[0] - 96, lSh[1] + 178 + swayArm * 10], [lSh[0] - 84, lSh[1] + 296 + swayArm * 14]];
      rSpec = [rSh, [rSh[0] + 58, rSh[1] + 68 - swayArm * 6], [rSh[0] + 96, rSh[1] + 178 - swayArm * 10], [rSh[0] + 84, rSh[1] + 296 - swayArm * 14]];
    } else if (pose === 'reach') {
      // Asymmetrical creeping reach: left hangs heavy, right reaches diagonally forward-and-downward!
      lSpec = [lSh, [lSh[0] - 46, lSh[1] + 120], [lSh[0] - 62 + swayArm * 6, lSh[1] + 236], [lSh[0] - 48 + swayArm * 10, lSh[1] + 330]];
      rSpec = [rSh, [rSh[0] + 48, rSh[1] + 74], [rSh[0] + 94, rSh[1] + 148 + swayArm * 10], [rSh[0] + 126, rSh[1] + 118 + swayArm * 12]];
    } else if (pose === 'stalk') {
      lSpec = [lSh, [lSh[0] - 50 - stride * 12, lSh[1] + 122], [lSh[0] - 72 - stride * 18, lSh[1] + 234], [lSh[0] - 56 - stride * 14, lSh[1] + 328 + stride * 14]];
      rSpec = [rSh, [rSh[0] + 52 + stride * 14, rSh[1] + 114], [rSh[0] + 80 + stride * 20, rSh[1] + 220], [rSh[0] + 68 + stride * 16, rSh[1] + 306 - stride * 16]];
    } else {
      lSpec = [lSh, [lSh[0] - 40, lSh[1] + 120], [lSh[0] - 50 + swayArm * 6, lSh[1] + 232], [lSh[0] - 36 + swayArm * 10, lSh[1] + 328]];
      rSpec = [rSh, [rSh[0] + 40, rSh[1] + 120], [rSh[0] + 50 - swayArm * 6, rSh[1] + 232], [rSh[0] + 36 - swayArm * 10, rSh[1] + 328]];
    }
  }

  // Draw ALL arms cleanly BEHIND the mossy shoulder mantle / bark torso (zero pasted shoulder-joint circles!)
  let laFront = null;
  if (sideMode || stalkMode) {
    const la = drawOrganicArm(g, lSpec[0], lSpec[1], lSpec[2], lSpec[3], 25, 17, 12, {
      dark: true, rim: rimGlow * 0.45, glowColor: EPAL.glowSoft, t, ph: 0.4,
    });
    drawEncantoClawHand(g, la.wrist, la.handAngle, {
      flip: 1, scale: 0.96, spread: pose === 'reach' || pose === 'loom' ? 1.24 : 0.92, rim: rimGlow * 0.45, t, ph: 0.4,
    });
  } else {
    laFront = drawOrganicArm(g, lSpec[0], lSpec[1], lSpec[2], lSpec[3], 27, 19, 13, {
      dark: false, rim: rimGlow * 0.65, glowColor: EPAL.glow, t, ph: 1.1,
    });
  }
  const ra = drawOrganicArm(g, rSpec[0], rSpec[1], rSpec[2], rSpec[3], 28, 20, 13, {
    dark: false, rim: rimGlow * 0.78, glowColor: EPAL.glow, t, ph: 2.3,
  });

  // 5. Bark torso + tattered shroud skirt + draped mossy shoulder mantle (covers arm roots cleanly!)
  drawTorsoAndShroud(g, hipY, shY, lean, view, t, rimGlow);

  // 6. Front left claw hand (in front of shroud edge so talons dangle menacingly!)
  if (laFront) {
    drawEncantoClawHand(g, laFront.wrist, laFront.handAngle, {
      flip: 1, scale: 1.0, spread: pose === 'loom' || pose === 'reach' ? 1.22 : 0.94, rim: rimGlow * 0.65, t, ph: 1.1,
    });
  }

  // 7. Porcelain-bark faceless head
  drawHead(g, headX, headY, headTilt, view, pose, t, rimGlow);
  if (backMode) drawCrownBranches(g, headX, headY - 40, view, t, rimGlow);

  // 8. Near right claw hand (always crisp in front!)
  drawEncantoClawHand(g, ra.wrist, ra.handAngle, {
    flip: 1, scale: pose === 'reach' ? 1.12 : 1.04, spread: pose === 'reach' || pose === 'loom' ? 1.28 : 0.96, rim: rimGlow * 0.78, t, ph: 2.3,
  });

  // 9. Floating firefly / spirit-motes drifting softly around the encanto
  if (rimGlow > 0.2) {
    g.save();
    for (let i = 0; i < 6; i++) {
      const a = t * 0.85 + i * 1.15;
      const mx = Math.sin(a * 1.2 + i) * (95 + i * 14);
      const my = -680 + Math.cos(a * 0.9) * 140 + i * 52;
      const r = 2.6 + 1.4 * Math.sin(t * 4.5 + i * 2.1);
      g.fillStyle = `rgba(184, 255, 243, ${(0.5 + 0.4 * Math.sin(t * 5 + i)).toFixed(2)})`;
      g.shadowColor = EPAL.glow;
      g.shadowBlur = 10;
      g.beginPath();
      g.arc(mx, my, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  g.restore();
}

export const ENCANTO_HEIGHT_UNITS = 960;
export const ENCANTO_PALETTE = EPAL;
