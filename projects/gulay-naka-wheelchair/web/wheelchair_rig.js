// Reusable 3/4 seated Donya Pilang + Wheelchair + Pinoy Gulay Basket rig
// + detailed handheld Tupperware prop for "Gulay Naka-Wheelchair".
// Matched 1:1 to Ricks Clips ink style (#2e211d tapered brush outline, #f8f6f2/#d8d1c8 shaded head).
// Origin (0, 0) = ground contact directly under the rear/front wheels; faces LEFT by default.

const INK = '#2b1f1c';
const HEAD = '#f8f6f2';
const HEAD_SH = '#d8d1c8';
const D2R = Math.PI / 180;

function qc(a, c, b, n = 14) {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return o;
}
function sup(cx, cy, rx, ry, nT = 2.05, nB = 2.25, n = 72) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const e = 2 / (s < 0 ? nT : nB);
    o.push([cx + rx * Math.sign(c) * Math.abs(c) ** e, cy + ry * Math.sign(s) * Math.abs(s) ** e]);
  }
  return o;
}
function pathPts(g, pts, close = true) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
}
function inkRing(g, pts, w0 = 10, k = 0.35, ang = Math.PI * 0.5, col = INK) {
  const n = pts.length;
  let cx = 0, cy = 0;
  for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  const out = [], inn = [];
  pts.forEach((q, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - ang));
    out.push([q[0] + nx * h, q[1] + ny * h]);
    inn.push([q[0] - nx * h, q[1] - ny * h]);
  });
  g.beginPath();
  out.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  inn.reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = col;
  g.fill('evenodd');
}
function strokeBar(g, x1, y1, x2, y2, fill, lw = 11, inkW = 19) {
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = inkW;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.strokeStyle = fill; g.lineWidth = lw;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.restore();
}
function drawWheel(g, cx, cy, r, dim = false, rot = 0) {
  g.save();
  g.translate(cx, cy);
  const tireCol = dim ? '#1b1d26' : '#262934';
  const rimCol = dim ? '#7c8796' : '#e2e9f0';
  const spokeCol = dim ? '#5a6370' : '#96a5b5';
  // Subtle wheel drop tint inside spokes
  g.fillStyle = dim ? 'rgba(18,20,28,0.12)' : 'rgba(20,26,38,0.08)';
  g.beginPath(); g.arc(0, 0, r - 6, 0, Math.PI * 2); g.fill();
  // Spokes (10 radial spokes)
  g.strokeStyle = spokeCol; g.lineWidth = Math.max(2.6, r * 0.038);
  for (let i = 0; i < 10; i++) {
    const a = rot + (i / 10) * Math.PI * 2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12)); g.stroke();
  }
  // Outer thick rubber tire + ink ring
  g.strokeStyle = INK; g.lineWidth = r * 0.25;
  g.beginPath(); g.arc(0, 0, r - r * 0.11, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = tireCol; g.lineWidth = r * 0.16;
  g.beginPath(); g.arc(0, 0, r - r * 0.11, 0, Math.PI * 2); g.stroke();
  // Shiny chrome rim & hand-rim
  g.strokeStyle = rimCol; g.lineWidth = Math.max(4, r * 0.068);
  g.beginPath(); g.arc(0, 0, r * 0.77, 0, Math.PI * 2); g.stroke();
  if (!dim) {
    g.strokeStyle = '#ffffff'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, r * 0.77, -2.5, -1.65); g.stroke();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, r * 0.65, 0, Math.PI * 2); g.stroke();
  }
  // Center hub
  g.fillStyle = dim ? '#3c434f' : '#525f70';
  g.strokeStyle = INK; g.lineWidth = Math.max(4, r * 0.055);
  g.beginPath(); g.arc(0, 0, Math.max(9, r * 0.18), 0, Math.PI * 2); g.fill(); g.stroke();
  if (!dim) {
    g.fillStyle = '#e8eef5';
    g.beginPath(); g.arc(-3, -3, Math.max(3, r * 0.06), 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// Fresh recognizable Pinoy gulay bursting out of a woven rattan basket
export function drawGulayBasket(g, cx, cy, s = 1) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.rotate(-0.04);

  // Leafy pechay/bokchoy fanned behind
  const drawLeaf = (x, y, rx, ry, rot, fill, vein) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = vein; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, ry * 0.7); g.lineTo(0, -ry * 0.6); g.stroke();
    g.restore();
  };
  drawLeaf(-48, -42, 22, 34, -0.58, '#41a356', '#a8e6a3');
  drawLeaf(-22, -52, 20, 36, -0.22, '#55bd68', '#c6f5b8');
  drawLeaf(10, -48, 22, 34, 0.25, '#358c4b', '#9be09d');
  // Purple eggplant (talong) arching up right
  g.save(); g.translate(54, -46); g.rotate(0.42);
  g.fillStyle = '#6c3483'; g.strokeStyle = INK; g.lineWidth = 5.5;
  g.beginPath(); g.ellipse(0, 0, 17, 36, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#b480cc';
  g.beginPath(); g.ellipse(-6, -8, 4.5, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4f9e4a'; g.strokeStyle = INK; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(-12, -28); g.lineTo(0, -42); g.lineTo(12, -28); g.closePath(); g.fill(); g.stroke();
  g.restore();
  // Kalabasa (squash) chunk center-left
  g.save(); g.translate(-8, -28);
  g.fillStyle = '#f39c2b'; g.strokeStyle = INK; g.lineWidth = 5.5;
  g.beginPath(); g.arc(0, 0, 26, Math.PI, 0); g.lineTo(24, 10); g.lineTo(-24, 10); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#c46c14'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-6, -24); g.lineTo(-8, 6); g.moveTo(8, -22); g.lineTo(10, 6); g.stroke();
  g.restore();
  // Two bright red kamatis (tomatoes)
  for (const [tx, ty, tr] of [[28, -20, 17], [-36, -18, 15]]) {
    g.fillStyle = '#e74c3c'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(tx, ty, tr, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#ff9a8d';
    g.beginPath(); g.arc(tx - tr * 0.3, ty - tr * 0.3, tr * 0.25, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3b8e41'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(tx - 6, ty - tr + 1); g.lineTo(tx, ty - tr + 5); g.lineTo(tx + 6, ty - tr + 1); g.stroke();
  }
  // Long green sitaw draping slightly over rim
  g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(46, -10); g.quadraticCurveTo(72, 6, 62, 34); g.stroke();
  g.strokeStyle = '#6ec454'; g.lineWidth = 4.5;
  g.beginPath(); g.moveTo(46, -10); g.quadraticCurveTo(72, 6, 62, 34); g.stroke();

  // Woven rattan basket body (trapezoid)
  const bp = [[-72, -16], [72, -16], [56, 46], [-56, 46]];
  const bgr = g.createLinearGradient(-72, 0, 72, 0);
  bgr.addColorStop(0, '#d99e57'); bgr.addColorStop(0.65, '#c28640'); bgr.addColorStop(1, '#946129');
  pathPts(g, bp); g.fillStyle = bgr; g.fill();
  g.save(); pathPts(g, bp); g.clip();
  g.strokeStyle = '#7d4f1d'; g.lineWidth = 3.2;
  for (let y = -4; y <= 38; y += 14) {
    g.beginPath(); g.moveTo(-76, y); g.lineTo(76, y); g.stroke();
  }
  for (let x = -56; x <= 56; x += 22) {
    g.beginPath(); g.moveTo(x, -18); g.lineTo(x * 0.85, 48); g.stroke();
  }
  g.restore();
  pathPts(g, bp); g.strokeStyle = INK; g.lineWidth = 6.5; g.lineJoin = 'round'; g.stroke();
  // Basket rim lip
  g.fillStyle = '#e0a761'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-78, -24, 156, 18, 9); g.fill(); g.stroke();
  g.restore();
}

// Clear iconic Pinoy Tupperware held in Berto's hand (snap-on blue lid ajar, labeled "GULAY")
export function drawTupperware(g, cx, cy, s = 1, rot = 0.08) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  g.scale(s, s);
  // Translucent frosted tub
  g.fillStyle = 'rgba(222, 245, 250, 0.90)';
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-56, -24, 112, 68, 13); g.fill(); g.stroke();
  // Visible colorful gulay peeking inside
  g.save();
  g.beginPath(); g.roundRect(-51, -20, 102, 60, 10); g.clip();
  g.fillStyle = '#47a359'; g.beginPath(); g.ellipse(-26, -10, 26, 18, -0.25, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#60c26b'; g.beginPath(); g.ellipse(22, -8, 28, 19, 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f39c2b'; g.beginPath(); g.arc(-2, -4, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e74c3c'; g.beginPath(); g.arc(28, 2, 11, 0, Math.PI * 2); g.fill();
  // White taped label on front
  g.fillStyle = '#ffffff'; g.strokeStyle = '#c0d2db'; g.lineWidth = 2;
  g.fillRect(-34, 8, 68, 26); g.strokeRect(-34, 8, 68, 26);
  g.fillStyle = '#1f2b38'; g.font = '700 18px sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GULAY', 0, 22);
  g.restore();
  // Crisp glass reflection streak
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-44, -12); g.lineTo(-44, 30); g.stroke();
  // Slightly ajar iconic royal-blue snap-on lid!
  g.save(); g.translate(-4, -30); g.rotate(-0.14);
  g.fillStyle = '#2563c4'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-62, -13, 124, 22, 9); g.fill(); g.stroke();
  g.fillStyle = '#5c95eb';
  g.beginPath(); g.roundRect(-50, -9, 100, 5, 3); g.fill();
  g.restore();
  g.restore();
}

// Complete 3/4 side-profile Donya Pilang properly seated in a glossy chrome wheelchair (faces LEFT)
export function drawPilangWheelchair(g, opts = {}) {
  const { wheelRot = 0, bob = 0, headTilt = -3, blink = 0, look = -0.35, sparkle = true } = opts;
  const CHROME = '#cfd9e3';
  const PAD = '#2d4060';
  const PAD_HI = '#425b85';
  const DRESS = '#7a4a8b';
  const DRESS_SH = '#543061';

  g.save();

  // --- 1. FAR side (gives crisp 3D depth) ---
  drawWheel(g, 134, -126, 98, true, wheelRot);
  drawWheel(g, -74, -38, 25, true, wheelRot * 2.5);
  strokeBar(g, 148, -196, 178, -420, '#8d9bab', 9, 16); // far back post
  strokeBar(g, 178, -420, 228, -426, '#8d9bab', 9, 16); // far push handle
  strokeBar(g, 20, -206, -74, -38, '#7b8b9c', 8, 14);   // far front leg

  // --- 2. Backrest & Seat Cushion (3/4 perspective!) ---
  const backPts = [[116, -200], [160, -214], [186, -422], [136, -412]];
  pathPts(g, backPts); g.fillStyle = '#243550'; g.fill();
  g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke();
  const seatPts = [[-82, -196], [84, -196], [148, -220], [-22, -220]];
  const sgr = g.createLinearGradient(-82, -220, 148, -196);
  sgr.addColorStop(0, PAD_HI); sgr.addColorStop(1, PAD);
  pathPts(g, seatPts); g.fillStyle = sgr; g.fill();
  g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke();

  // --- 3. Far armrest ---
  strokeBar(g, 128, -308, 22, -308, '#3b5073', 12, 20);

  // --- 4. Donya Pilang's FAR leg (bent 90° down to footrest) ---
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#1d1412'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(-48, -210); g.lineTo(-98, -94); g.stroke();
  // far shoe on footrest
  g.fillStyle = '#1d1412';
  g.beginPath(); g.ellipse(-116, -92, 22, 10, 0.08, 0, Math.PI * 2); g.fill();
  g.restore();

  // --- 5. Footrest hanger + tilted chrome footrest plate ---
  strokeBar(g, -66, -192, -138, -76, CHROME, 10, 18);
  g.save();
  g.fillStyle = '#9aa8b8'; g.strokeStyle = INK; g.lineWidth = 6.5;
  g.beginPath(); g.roundRect(-190, -84, 104, 18, 7); g.fill(); g.stroke();
  g.restore();

  // --- 6. Donya Pilang's SEATED LOWER BODY (bent thighs resting ON seat cushion!) ---
  const skirtPts = [
    ...qc([96, -206], [108, -258], [62, -264]),
    ...qc([62, -264], [-40, -262], [-86, -238]),
    ...qc([-86, -238], [-102, -202], [-72, -194]),
    [82, -194],
  ];
  const dgr = g.createLinearGradient(-90, -265, 108, -194);
  dgr.addColorStop(0, DRESS); dgr.addColorStop(0.7, DRESS); dgr.addColorStop(1, DRESS_SH);
  pathPts(g, skirtPts); g.fillStyle = dgr; g.fill();
  // Subtle pleated fold lines on seated skirt
  g.save(); pathPts(g, skirtPts); g.clip();
  g.strokeStyle = DRESS_SH; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-40, -258); g.lineTo(-48, -194);
  g.moveTo(8, -262); g.lineTo(2, -194);
  g.moveTo(52, -260); g.lineTo(44, -194); g.stroke();
  g.restore();
  inkRing(g, skirtPts, 10, 0.3, Math.PI * 0.5, INK);

  // Near leg dropping cleanly from bent knee to footrest pedal!
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 15;
  g.beginPath(); g.moveTo(-78, -202); g.lineTo(-132, -84); g.stroke();
  // Cute dark flat shoe planted squarely ON the footrest pedal!
  g.fillStyle = INK;
  g.beginPath(); g.ellipse(-152, -82, 24, 11, 0.05, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#5a4d54';
  g.beginPath(); g.ellipse(-158, -86, 8, 3, -0.1, 0, Math.PI * 2); g.fill();
  g.restore();

  // --- 7. Donya Pilang's UPPER BODY + Pearl Necklace (subtle proud breathing bob) ---
  g.save();
  g.translate(0, bob);

  // Far arm curving behind basket
  g.save(); g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round';
  g.beginPath(); g.moveTo(30, -356); g.quadraticCurveTo(-24, -330, -56, -296); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-58, -296, 11, 0, Math.PI * 2); g.fill();
  g.restore();

  // Torso (royal plum dress angled slightly back along backrest)
  const torsoPts = sup(58, -310, 58, 86, 2.2, 2.4);
  g.save();
  g.translate(58, -220); g.rotate(0.09); g.translate(-58, 220);
  const tgr = g.createLinearGradient(0, -396, 118, -220);
  tgr.addColorStop(0, '#8d5ca0'); tgr.addColorStop(0.6, DRESS); tgr.addColorStop(1, DRESS_SH);
  pathPts(g, torsoPts); g.fillStyle = tgr; g.fill();
  // Subtle waist sash + gold buttons
  g.save(); pathPts(g, torsoPts); g.clip();
  g.fillStyle = '#532e61'; g.fillRect(-10, -278, 140, 18);
  for (const by of [-342, -312]) {
    g.fillStyle = '#f6e7c1'; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); g.arc(38, by, 5.5, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();
  inkRing(g, torsoPts, 10.5, 0.35, Math.PI * 0.5, INK);

  // Pearl necklace (sits cleanly below chin on neckline)!
  for (let i = 0; i < 7; i++) {
    const t = i / 6, px = 16 + t * 68, py = -368 + Math.sin(t * Math.PI) * 18;
    g.fillStyle = '#fff9ee'; g.strokeStyle = INK; g.lineWidth = 2.8;
    g.beginPath(); g.arc(px, py, 7.2, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();

  // --- 8. Overflowing Rattan Gulay Basket resting firmly on her lap! ---
  drawGulayBasket(g, -22, -268, 0.96);

  // --- 9. Donya Pilang's HEAD (exact Ricks Clips style + silver bun + round GOLD glasses!) ---
  const hcx = 64, hcy = -478;
  g.save();
  g.translate(hcx, hcy + 88); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 88));

  // Silver bun behind head (upper right) + gold hairpin
  g.fillStyle = '#9a958c'; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.ellipse(hcx + 58, hcy - 92, 42, 36, 0.35, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#d4a644'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(hcx + 34, hcy - 64); g.lineTo(hcx + 96, hcy - 122); g.stroke();
  g.fillStyle = '#ffe173'; g.strokeStyle = INK; g.lineWidth = 3;
  g.beginPath(); g.arc(hcx + 98, hcy - 124, 9, 0, Math.PI * 2); g.fill(); g.stroke();

  // White round head w/ soft warm shade & heavy bottom ink ring
  const hp = sup(hcx, hcy, 102, 94, 2.05, 2.25, 80);
  const hgr = g.createRadialGradient(hcx - 35, hcy - 40, 10, hcx, hcy, 128);
  hgr.addColorStop(0, HEAD); hgr.addColorStop(0.62, HEAD); hgr.addColorStop(1, HEAD_SH);
  pathPts(g, hp); g.fillStyle = hgr; g.fill();
  inkRing(g, hp, 12, 0.35, Math.PI * 0.5, INK);

  // Cute rosy cheeks
  g.fillStyle = 'rgba(242, 130, 146, 0.28)';
  g.beginPath(); g.ellipse(hcx - 64, hcy + 14, 15, 9, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(hcx + 36, hcy + 14, 15, 9, 0, 0, Math.PI * 2); g.fill();

  // Expressive smug eyes looking left at Berto + raised brows + proud smile!
  const lx = look * 12;
  for (const s of [-1, 1]) {
    const ex = hcx - 12 + s * 32 + lx, ey = hcy - 10;
    if (blink) {
      g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - 14, ey + 2); g.lineTo(ex + 14, ey + 2); g.stroke();
    } else {
      // Smug happy crescent eyes
      g.strokeStyle = INK; g.lineWidth = 7.5; g.lineCap = 'round';
      g.beginPath();
      qc([ex - 16, ey + 6], [ex, ey - 13], [ex + 16, ey + 6]).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
    }
    // Arched brows
    g.strokeStyle = '#6f6a63'; g.lineWidth = 7; g.lineCap = 'round';
    const by = ey - 38;
    g.beginPath();
    qc([ex - 15, by + (s > 0 ? -4 : 0)], [ex, by - 12], [ex + 15, by + (s > 0 ? 0 : -4)]).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.stroke();
  }
  // Proud smirk smile
  g.strokeStyle = INK; g.lineWidth = 7.5; g.lineCap = 'round';
  g.beginPath();
  qc([hcx - 42, hcy + 26], [hcx - 10, hcy + 52], [hcx + 22, hcy + 24]).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.stroke();

  // ACTUAL ROUND GOLD-RIMMED GLASSES (rich Donya signature!)
  const gy = hcy - 8;
  g.strokeStyle = '#d4a644'; g.lineWidth = 6.5;
  for (const s of [-1, 1]) {
    const gx = hcx - 12 + s * 32 + lx * 0.45;
    g.fillStyle = 'rgba(215, 240, 255, 0.24)';
    g.beginPath(); g.arc(gx, gy, 27, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2b1f1c'; g.lineWidth = 9.5; g.stroke();
    g.strokeStyle = '#e5b94c'; g.lineWidth = 5; g.stroke();
    // Crisp glass shine arc
    g.strokeStyle = 'rgba(255,255,255,0.72)'; g.lineWidth = 3.2;
    g.beginPath(); g.arc(gx, gy, 18, -2.5, -1.75); g.stroke();
  }
  // Bridge + temple bar
  g.strokeStyle = '#e5b94c'; g.lineWidth = 5.5;
  g.beginPath(); g.moveTo(hcx - 17 + lx * 0.45, gy - 2); g.lineTo(hcx - 7 + lx * 0.45, gy - 2); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.moveTo(hcx + 46 + lx * 0.45, gy - 2); g.lineTo(hcx + 96, gy - 10); g.stroke();

  // Swept silver-grey hair cap (sits HIGH so brows always show!)
  const hairPts = [
    ...qc([hcx - 98, hcy - 22], [hcx - 108, hcy - 126], [hcx + 2, hcy - 120]),
    ...qc([hcx + 2, hcy - 120], [hcx + 112, hcy - 118], [hcx + 102, hcy - 12]),
    ...qc([hcx + 102, hcy - 12], [hcx + 76, hcy - 68], [hcx + 20, hcy - 76]),
    ...qc([hcx + 20, hcy - 76], [hcx - 40, hcy - 62], [hcx - 64, hcy - 84]),
    ...qc([hcx - 64, hcy - 84], [hcx - 84, hcy - 52], [hcx - 98, hcy - 22]),
  ];
  const hg = g.createLinearGradient(hcx, hcy - 120, hcx, hcy - 20);
  hg.addColorStop(0, '#b3aea5'); hg.addColorStop(1, '#7c7770');
  pathPts(g, hairPts); g.fillStyle = hg; g.fill();
  g.strokeStyle = INK; g.lineWidth = 7.5; g.lineJoin = 'round'; g.stroke();
  g.strokeStyle = '#d9d5cd'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath();
  qc([hcx - 32, hcy - 98], [hcx + 18, hcy - 108], [hcx + 58, hcy - 90]).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.stroke();

  g.restore(); // head
  g.restore(); // upper body bob

  // --- 10. NEAR CHROME FRAME + PUSH HANDLE + ARMREST + FRONT CASTER + BIG WHEEL ---
  strokeBar(g, 82, -196, 134, -412, CHROME, 10, 18);     // near backrest upright
  strokeBar(g, 134, -412, 198, -420, CHROME, 10, 18);    // near push handle tube
  // black rubber push-grip behind her back (zero head overlap!)
  g.save(); g.strokeStyle = '#222530'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(176, -417); g.lineTo(206, -421); g.stroke(); g.restore();

  strokeBar(g, 82, -196, -66, -192, CHROME, 10, 18);     // near seat rail
  strokeBar(g, -66, -192, -130, -30, CHROME, 10, 18);    // near caster fork strut
  strokeBar(g, 82, -196, 82, -112, CHROME, 10, 18);      // rear axle drop

  // Near armrest support post + padded armrest + elbow/hand proudly resting beside basket!
  strokeBar(g, 92, -196, 92, -296, CHROME, 8, 15);
  strokeBar(g, 114, -296, 6, -296, '#22314a', 14, 22);
  g.save(); g.translate(0, bob);
  g.strokeStyle = INK; g.lineWidth = 13.5; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(86, -356); g.quadraticCurveTo(96, -296, 36, -294); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(32, -294, 12, 0, Math.PI * 2); g.fill();
  g.restore();

  // Near big rear wheel (round circle!) & front caster wheel
  drawWheel(g, 82, -112, 112, false, wheelRot);
  drawWheel(g, -130, -30, 30, false, wheelRot * 2.5);

  // Subtle comic gold sparkles accentuating the fancy wheelchair!
  if (sparkle) {
    const drawSpark = (sx, sy, sr, col = '#ffe14d') => {
      g.save(); g.translate(sx, sy); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, r = i % 2 ? sr * 0.30 : sr;
        if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath(); g.fill(); g.stroke(); g.restore();
    };
    drawSpark(196, -196, 20);
    drawSpark(-158, -190, 15, '#ffffff');
    drawSpark(-42, -372, 18);
  }

  g.restore();
}
