// Pinoy Urban Legends / Project Zero — Pure 2D Articulated Philippine Tricycle Rig
// Faithful vector implementation of Josh's supplied turnaround reference:
// Skill/pinoy-urban-legends/assets/props/references/tricycle_turnaround_ref.png
//
// Ground-center origin (0, 0), up = negative y (matches rick.js 1:1).
// Reference height: 2.25m canopy top ≈ ~640u when scale = 1 (vs rick.js ~495u ≈ 1.7m at same 1m=285u?
// Actually scale normalized so height at scale=1 is 520u canopy top; caller sets scale cleanly).
// Views: 'front' | 'side' | 'back'
// Features: TMX-blue motorcycle + stainless-steel sidecar + gold sun/scroll decals +
//           curved black vinyl canopy + sampaguita garland + tubular chrome roof rack +
//           "PROJECT ZERO" plate + spoked wheels + optional headlamp cone + rider slot.

const TAU = Math.PI * 2;
const INK = '#161a1e';

export const TRIKE_PAL = Object.freeze({
  ink: INK,
  steelHi: '#eef2f5',
  steelMid: '#aeb8c0',
  steelDk: '#6c7780',
  blueHi: '#4290cc',
  blueMid: '#2167a3',
  blueDk: '#13426d',
  gold: '#f0b83a',
  goldDk: '#bd8319',
  red: '#cf3333',
  redDk: '#8a1e1e',
  amber: '#e89624',
  vinylHi: '#4d565e',
  vinylMid: '#2b3238',
  vinylDk: '#181c20',
  tire: '#23282c',
  tireHi: '#3d454d',
  glass: 'rgba(186, 224, 240, 0.34)',
  glassHi: 'rgba(240, 252, 255, 0.62)',
  sampaguita: '#f6f3e4',
  sampaguitaDk: '#d3cbab',
  seat: '#24292e',
  seatHi: '#434b52',
});

function shape(g, d, fill, lw = 0, ink = INK) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}
function stroke(g, d, color, w) {
  g.lineWidth = w; g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d));
}
function line(g, x1, y1, x2, y2, color, w) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
}
function rbox(g, x, y, w, h, r, fill, lw = 0, ink = INK) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(); }
}
function oval(g, x, y, rx, ry, fill, lw = 0, ink = INK) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.stroke(); }
}
function steelGrad(g, x0, y0, x1, y1) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, TRIKE_PAL.steelDk);
  gr.addColorStop(0.28, TRIKE_PAL.steelHi);
  gr.addColorStop(0.55, TRIKE_PAL.steelMid);
  gr.addColorStop(0.84, '#d8e0e6');
  gr.addColorStop(1, TRIKE_PAL.steelDk);
  return gr;
}
function blueGrad(g, x0, y0, x1, y1) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, TRIKE_PAL.blueHi);
  gr.addColorStop(0.45, TRIKE_PAL.blueMid);
  gr.addColorStop(1, TRIKE_PAL.blueDk);
  return gr;
}
function vinylGrad(g, x0, y0, x1, y1) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, TRIKE_PAL.vinylHi);
  gr.addColorStop(0.48, TRIKE_PAL.vinylMid);
  gr.addColorStop(1, TRIKE_PAL.vinylDk);
  return gr;
}
function pipe(g, d, outer = 9, inner = 4.6) {
  stroke(g, d, INK, outer);
  stroke(g, d, TRIKE_PAL.steelMid, inner);
  stroke(g, d, TRIKE_PAL.steelHi, Math.max(1.2, inner * 0.35));
}

function drawContactShadow(g, rx, ry = 12, alpha = 0.48) {
  const gr = g.createRadialGradient(0, 2, 10, 0, 2, rx);
  gr.addColorStop(0, `rgba(4,8,14,${alpha})`);
  gr.addColorStop(1, 'rgba(4,8,14,0)');
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, TAU); g.fill();
}

function drawSpokedWheel(g, cx, cy, r, spin = 0) {
  g.save();
  g.translate(cx, cy);
  // Rubber tire outer
  oval(g, 0, 0, r, r, TRIKE_PAL.tire, 4.2);
  // Subtle tread inner bevel
  g.strokeStyle = TRIKE_PAL.tireHi; g.lineWidth = 4.5;
  g.beginPath(); g.arc(0, 0, r - 6, 0, TAU); g.stroke();
  // Chrome rim inner
  const ir = r * 0.72;
  oval(g, 0, 0, ir, ir, '#dce3e8', 3.4);
  oval(g, 0, 0, ir - 5, ir - 5, 'rgba(20,26,32,0.16)', 0);
  // Transparent dark interior backing hole (open wire-spoked TMX rim look!)
  oval(g, 0, 0, ir - 4, ir - 4, 'rgba(38,46,54,0.12)', 0);
  // 20 fine crossed wire spokes rotating smoothly by `spin`
  g.save();
  g.rotate(spin);
  for (let i = 0; i < 20; i++) {
    const a = (TAU * i) / 20;
    const b = a + (i % 2 ? 0.36 : -0.36);
    line(g, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(b) * (ir - 4), Math.sin(b) * (ir - 4), '#7b8792', 1.6);
    line(g, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(b) * (ir - 4), Math.sin(b) * (ir - 4), '#e6edf2', 0.9);
  }
  g.restore();
  // Hub drum + axle bolt
  oval(g, 0, 0, r * 0.28, r * 0.28, steelGrad(g, -r * 0.28, -r * 0.28, r * 0.28, r * 0.28), 3);
  oval(g, 0, 0, r * 0.10, r * 0.10, '#3a424a', 2.2);
  g.restore();
}

function drawSampaguita(g, x, y, t = 0, len = 62, swayAmp = 4) {
  // Iconic Philippine hanging white jasmine garland under driver roof canopy!
  const sw = Math.sin(t * 2.1) * swayAmp;
  g.save();
  g.translate(x, y);
  // Thin gold cord
  stroke(g, `M0 0 Q${sw * 0.3} 14 ${sw * 0.4} 24`, '#d4a644', 2);
  // Two curved open loops of white sampaguita buds + tiny green sepals
  for (let loop = 0; loop < 2; loop++) {
    const s = loop ? 1 : -1;
    const n = 10;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const bx = sw * (0.4 + u * 0.5) + s * Math.sin(u * Math.PI) * 16;
      const by = 18 + u * (len - 16);
      oval(g, bx, by, 4.6, 4.6, i % 3 === 0 ? '#e5dec6' : TRIKE_PAL.sampaguita, 1.4, '#4c5246');
    }
  }
  // Tassel drops at bottom
  for (const dx of [-5, 0, 5]) {
    oval(g, sw * 0.9 + dx, len + 5, 3.8, 4.6, TRIKE_PAL.sampaguita, 1.3, '#4c5246');
    oval(g, sw * 0.9 + dx, len + 12, 3.0, 3.8, '#e0d6b8', 1.2, '#4c5246');
  }
  g.restore();
}

function drawSunFlourish(g, x, y, flip = 1) {
  // Signature gold sun + scrollwork decals on stainless front nose panel
  g.save();
  g.translate(x, y);
  g.scale(flip, 1);
  // Starburst sun emblem
  g.fillStyle = TRIKE_PAL.gold;
  g.strokeStyle = TRIKE_PAL.goldDk;
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16;
    const rad = i % 2 === 0 ? 11.5 : 5.2;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.fill(); g.stroke();
  oval(g, 0, 0, 4.2, 4.2, '#ffe899', 1.0, TRIKE_PAL.goldDk);
  // Ornate trailing scroll flourishes
  stroke(g, 'M-10 4 Q-28 6 -36 14 Q-44 20 -36 22 M-8 10 Q-22 18 -30 32', TRIKE_PAL.gold, 2.6);
  stroke(g, 'M8 8 Q18 14 26 26 M12 -2 Q24 2 32 10', TRIKE_PAL.gold, 2.0);
  g.restore();
}

function drawSideView(g, { beam = 0, exhaust = 0, t = 0, spin = 0, rider = null }) {
  drawContactShadow(g, 245, 16, 0.50);

  // Rear exhaust puff
  if (exhaust > 0.02) {
    for (let i = 0; i < 4; i++) {
      const c = (t * 1.45 + i * 0.25) % 1;
      g.fillStyle = `rgba(182,196,208,${((1 - c) * 0.34 * exhaust).toFixed(2)})`;
      g.beginPath();
      g.arc(-225 - c * 85, -80 - c * 32 + Math.sin(c * 7 + i) * 6, 11 + c * 22, 0, TAU);
      g.fill();
    }
  }

  // Headlight volumetric beam (warm tungsten halogen cone flush from glass face!)
  if (beam > 0.02) {
    g.save();
    g.translate(166, -264);
    g.globalCompositeOperation = 'screen';
    const cone = g.createLinearGradient(0, 0, 620, 45);
    cone.addColorStop(0, `rgba(255,244,186,${(0.82 * beam).toFixed(2)})`);
    cone.addColorStop(0.26, `rgba(255,212,118,${(0.32 * beam).toFixed(2)})`);
    cone.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(0, -18);
    g.lineTo(620, -165);
    g.lineTo(620, 205);
    g.lineTo(0, 18);
    g.closePath();
    g.fill();
    g.restore();
  }

  // 1. SIDE CAR BACK/SHELL (behind motorcycle in classic side view!)
  // Sidecar rear chrome rack frame rising above vinyl canopy
  pipe(g, 'M-158 -384 V-422 H26 V-384 M-158 -406 H26 M-118 -422 V-384 M-68 -422 V-384 M-22 -422 V-384', 8, 4.2);

  // Sidecar curved blue fabric hood + rounded side window cut-out
  shape(g, 'M-228 -190 L-168 -380 Q-145 -398 -108 -398 H42 Q64 -398 52 -368 L-48 -182 Z',
    blueGrad(g, -200, -390, 40, -185), 4.5);
  // Black curved vinyl roof cap over sidecar hood
  shape(g, 'M-182 -356 Q-188 -396 -138 -396 H42 Q76 -394 64 -362 Q-52 -346 -182 -356 Z',
    vinylGrad(g, -180, -398, 60, -352), 4.2);
  // Thin chrome drip-rail trim along sidecar canopy
  stroke(g, 'M-178 -362 Q-58 -350 62 -366', TRIKE_PAL.steelHi, 2.4);
  // Rounded translucent vinyl sidecar window
  shape(g, 'M-160 -238 L-126 -336 Q-120 -348 -104 -348 H-58 Q-44 -348 -52 -334 L-96 -236 Q-102 -224 -116 -224 H-148 Q-164 -224 -160 -238 Z',
    '#b8ccd6', 3.4);
  shape(g, 'M-152 -242 L-122 -330 H-64 L-100 -240 Z', 'rgba(232,246,252,0.52)', 0);

  // Slanted curved clear front sidecar windshield
  shape(g, 'M52 -372 L86 -362 L114 -248 L72 -248 Z', TRIKE_PAL.glass, 3.6);
  stroke(g, 'M64 -356 L92 -268', TRIKE_PAL.glassHi, 4.2);
  shape(g, 'M50 -374 L92 -368 L98 -356 L50 -358 Z', TRIKE_PAL.steelMid, 2.8);

  // Elevated curved black driver roof canopy (exact silhouette from Josh's reference!)
  pipe(g, 'M-182 -442 V-416 M64 -444 V-360', 8, 4);
  shape(g, 'M-228 -446 Q-240 -488 -164 -492 H40 Q94 -488 94 -454 Q92 -442 64 -442 H-202 Q-224 -442 -228 -446 Z',
    vinylGrad(g, -220, -496, 80, -440), 4.5);
  stroke(g, 'M-218 -466 Q-68 -476 84 -462', TRIKE_PAL.steelHi, 2.6);
  stroke(g, 'M-224 -450 H86', '#15191d', 2.4);
  // Small hanging driver rearview mirror under front canopy brow
  shape(g, 'M68 -442 L86 -414 L92 -420 L78 -442 Z', '#9cb4c2', 2.4);

  // 2. MOTORCYCLE REAR & FRONT SPOKED WHEELS
  drawSpokedWheel(g, -162, -82, 82, spin);
  drawSpokedWheel(g, 166, -80, 80, spin);

  // Front chrome fender hugging top of front wheel
  shape(g, 'M94 -128 Q166 -196 244 -122 L232 -114 Q166 -174 108 -118 Z',
    steelGrad(g, 100, -180, 236, -118), 3.8);
  // Rear chrome fender + downward mudflap wrapping rear tire cleanly
  shape(g, 'M-254 -116 Q-212 -186 -134 -180 L-134 -168 Q-204 -172 -240 -108 Z',
    steelGrad(g, -252, -184, -140, -112), 3.6);
  shape(g, 'M-250 -114 L-264 -82 L-250 -78 L-238 -108 Z', '#2a343d', 2.8);

  // Rear grab rack + taillight + amber blinker
  pipe(g, 'M-266 -192 L-214 -192 M-250 -192 V-166 L-198 -166', 7, 3.6);
  rbox(g, -246, -178, 22, 24, 5, TRIKE_PAL.red, 3);
  oval(g, -216, -162, 6.5, 6.5, TRIKE_PAL.amber, 2);

  // Rear suspension coil spring & tubular swingarm
  pipe(g, 'M-162 -82 L-62 -86', 11, 5);
  stroke(g, 'M-162 -82 L-134 -166', '#2b3238', 12);
  for (let i = 0; i < 6; i++) {
    const yy = -102 - i * 10;
    const xx = -156 + i * 3.8;
    line(g, xx - 7, yy, xx + 7, yy - 3, '#c8d2da', 2.8);
  }

  // Tubular cradle chassis frame & silver TMX engine block w/ cooling fins
  stroke(g, 'M-72 -184 L86 -216 L112 -162 L62 -86 L-62 -86 Z', '#1b2126', 10);
  // Engine crankcase + ribbed cylinder head
  shape(g, 'M-52 -108 Q-44 -144 -10 -144 L34 -138 Q56 -128 50 -92 Q42 -74 -12 -74 Q-48 -78 -52 -108 Z',
    steelGrad(g, -50, -142, 48, -74), 3.6);
  oval(g, -6, -104, 24, 22, '#cfd8de', 2.6);
  // Ribbed cylinder barrel
  shape(g, 'M2 -144 L22 -204 L62 -194 L46 -134 Z', steelGrad(g, 0, -204, 62, -134), 3.2);
  for (let i = 0; i < 7; i++) {
    const yy = -144 - i * 8.5;
    const xx = 6 + i * 2.8;
    line(g, xx, yy, xx + 42, yy + 9, '#39424a', 2.2);
  }
  // Curved exhaust header pipe + classic long chrome muffler!
  stroke(g, 'M48 -172 Q76 -156 54 -116 L-12 -84 L-198 -68', INK, 16);
  stroke(g, 'M48 -172 Q76 -156 54 -116 L-12 -84 L-198 -68', '#c8d4dc', 9.5);
  shape(g, 'M-48 -88 L-192 -104 L-198 -68 L-52 -66 Z', steelGrad(g, -120, -104, -120, -64), 3.4);
  oval(g, -198, -86, 6, 17, '#1a2026', 2.6);

  // Blue TMX side cover + gold badge (centered cleanly clear of rear wheel!)
  shape(g, 'M-108 -184 L-26 -184 L-38 -134 L-104 -138 Z', blueGrad(g, -108, -184, -26, -134), 3.4);
  g.save();
  g.fillStyle = TRIKE_PAL.gold; g.strokeStyle = TRIKE_PAL.ink; g.lineWidth = 1.0;
  g.font = 'italic bold 13px sans-serif';
  g.fillText('TMX', -78, -156);
  g.restore();

  // Classic sculpted TMX blue fuel tank w/ gold-white wing stripe!
  shape(g, 'M-42 -218 Q18 -258 84 -244 Q108 -234 98 -206 L74 -194 L-36 -196 Z',
    blueGrad(g, -40, -256, 98, -194), 4.0);
  shape(g, 'M-22 -212 L84 -228 L76 -216 L-18 -202 Z', TRIKE_PAL.gold, 1.4, TRIKE_PAL.ink);
  stroke(g, 'M-16 -206 L74 -219', '#ffffff', 2.0);
  stroke(g, 'M4 -238 Q40 -248 76 -238', 'rgba(200,235,255,0.58)', 2.8);
  // Chrome gas cap
  rbox(g, 28, -254, 24, 9, 4, TRIKE_PAL.steelHi, 2.4);

  // Long black ribbed driver/pillion saddle seat
  shape(g, 'M-206 -206 Q-204 -226 -178 -224 L-34 -218 Q-20 -216 -28 -196 L-204 -188 Z',
    vinylGrad(g, -120, -226, -120, -188), 4.0);
  stroke(g, 'M-194 -202 L-38 -200', '#5a6570', 2.2);

  // Front telescoping forks (slanted cleanly down to axle!)
  stroke(g, 'M108 -278 L166 -80', INK, 16);
  stroke(g, 'M108 -278 L166 -80', steelGrad(g, 108, -278, 166, -80), 9.5);
  shape(g, 'M106 -252 L144 -162 L130 -158 L94 -248 Z', blueGrad(g, 96, -250, 142, -160), 2.8);

  // Side view round chrome headlight + glowing bulb + amber blinker
  rbox(g, 128, -286, 34, 44, 10, '#2c343d', 3.4);
  shape(g, 'M158 -286 L168 -282 V-246 L158 -242 Z',
    beam > 0.05 ? `rgba(255,250,206,${0.55 + 0.45 * beam})` : '#b4c6d2', 3.0);
  oval(g, 134, -238, 6.5, 6.5, TRIKE_PAL.amber, 2);

  // Chrome handlebar + grip + wing mirror
  pipe(g, 'M94 -268 L74 -298 L56 -292', 9, 4.4);
  oval(g, 52, -290, 9, 7, '#1a2026', 2.4);
  pipe(g, 'M82 -294 L72 -328', 5, 2.2);
  oval(g, 70, -334, 12, 8, '#36404a', 2.6);

  // OPTIONAL SEATED RIDER (Jun-Jun riding the motorcycle, gripping bars under canopy!)
  if (rider) {
    g.save();
    rider(g, { seat: [-76, -214], grip: [56, -290], foot: [-14, -92] });
    g.restore();
  }
}

function drawFrontView(g, { beam = 0, t = 0, rider = null }) {
  drawContactShadow(g, 200, 15, 0.48);

  // Volumetric front glow halo if headlight on
  if (beam > 0.02) {
    g.save();
    g.translate(82, -256);
    g.globalCompositeOperation = 'screen';
    const gr = g.createRadialGradient(0, 0, 12, 0, 0, 195);
    gr.addColorStop(0, `rgba(255,248,200,${(0.78 * beam).toFixed(2)})`);
    gr.addColorStop(0.4, `rgba(255,212,118,${(0.28 * beam).toFixed(2)})`);
    gr.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = gr;
    g.fillRect(-195, -195, 390, 390);
    g.restore();
  }

  // Connecting chrome chassis rails + iconic curved vertical arch post rising to canopy left side!
  pipe(g, 'M-18 -116 H68 M-18 -188 H62', 9, 4.4);
  pipe(g, 'M-4 -188 Q20 -256 20 -358 Q20 -428 32 -448', 10, 4.8);

  // 1. SIDE CAR (left side) — outer wheel + stainless mudguard + rubber mudflap
  rbox(g, -206, -158, 34, 156, 10, TRIKE_PAL.tire, 4);
  shape(g, 'M-212 -106 L-168 -106 L-172 -42 L-208 -42 Z', '#2a3036', 3.4);
  shape(g, 'M-210 -158 Q-189 -202 -168 -158 L-168 -96 H-210 Z', steelGrad(g, -210, -180, -168, -96), 3.8);

  // Sidecar chrome top rack
  pipe(g, 'M-156 -394 V-426 H-18 V-394 M-156 -412 H-18 M-110 -426 V-394 M-64 -426 V-394', 8, 4);

  // Blue fabric side hood edges framing stainless nose panel
  shape(g, 'M-168 -134 L-158 -368 Q-152 -398 -88 -402 Q-22 -398 -16 -368 L-6 -134 Z',
    blueGrad(g, -168, -390, -6, -134), 4.5);
  // Stainless steel outer front shell & rounded top dome
  shape(g, 'M-162 -114 L-154 -364 Q-148 -390 -88 -394 Q-28 -390 -22 -364 L-14 -114 Z',
    steelGrad(g, -162, -260, -14, -260), 4.2);
  // Rounded clear front windshield glass w/ sky gleam
  rbox(g, -136, -342, 96, 106, 20, '#8ba3b2', 3.6);
  rbox(g, -128, -334, 80, 90, 14, '#c2d8e4', 2.0);
  shape(g, 'M-120 -254 L-76 -332 L-54 -332 L-98 -254 Z', 'rgba(255,255,255,0.45)', 0);
  // Gold sun + scrollwork decals on stainless front panel!
  drawSunFlourish(g, -128, -198, -1);
  drawSunFlourish(g, -48, -198, 1);
  // Inner stainless kick panel + curved chrome lower bumper bar
  rbox(g, -146, -132, 118, 62, 10, '#8d99a2', 3.2);
  pipe(g, 'M-158 -108 H-16 M-152 -68 H-22 M-152 -108 V-68 M-22 -108 V-68', 8, 4.2);

  // 2. MOTORCYCLE (right side)
  // Front tire + mudguard + forks
  rbox(g, 64, -158, 36, 158, 12, TRIKE_PAL.tire, 4);
  shape(g, 'M58 -178 Q82 -196 106 -178 L108 -134 H56 Z', steelGrad(g, 56, -180, 108, -134), 3.6);
  stroke(g, 'M54 -258 L54 -84 M110 -258 L110 -84', INK, 12);
  stroke(g, 'M54 -258 L54 -84 M110 -258 L110 -84', steelGrad(g, 52, -200, 112, -200), 6.5);
  // Optional rider sitting on the bike behind handlebars!
  if (rider) {
    g.save();
    rider(g, { x: 82, y: -62 });
    g.restore();
  }
  // Blue headlight cowl / fork ears & gauges
  rbox(g, 48, -280, 68, 44, 10, blueGrad(g, 48, -280, 116, -236), 3.6);
  // Wide handlebars + black grips + wing mirrors
  pipe(g, 'M22 -286 L58 -266 H106 L142 -286', 9, 4.4);
  rbox(g, 8, -294, 24, 12, 4, '#1b2026', 2.4);
  rbox(g, 132, -294, 24, 12, 4, '#1b2026', 2.4);
  pipe(g, 'M28 -292 L12 -334 M136 -292 L152 -334', 5, 2.2);
  oval(g, 10, -340, 16, 12, '#3a444d', 3);
  oval(g, 154, -340, 16, 12, '#3a444d', 3);
  // Amber turn blinkers
  oval(g, 40, -250, 9, 7, TRIKE_PAL.amber, 2.4);
  oval(g, 124, -250, 9, 7, TRIKE_PAL.amber, 2.4);
  // Iconic round chrome headlight
  oval(g, 82, -256, 29, 29, steelGrad(g, 54, -284, 110, -228), 4.0);
  oval(g, 82, -256, 22, 22, beam > 0.05 ? '#fffce0' : '#d8e4ec', 2.6);
  // Chrome front crash-bar guard
  pipe(g, 'M36 -116 H128 M36 -144 V-108 M128 -144 V-108', 6.5, 3);

  // Driver elevated curved black roof canopy + HANGING SAMPAGUITA GARLAND (shortened cleanly when rider present!)
  shape(g, 'M10 -448 Q12 -492 82 -494 Q152 -492 154 -448 L142 -426 H22 Z',
    vinylGrad(g, 14, -496, 152, -426), 4.4);
  stroke(g, 'M20 -462 Q82 -470 144 -462', TRIKE_PAL.steelHi, 2.4);
  drawSampaguita(g, rider ? 132 : 82, -430, t, rider ? 42 : 64, 4.0);
}

function drawBackView(g, { plateText = 'PROJECT ZERO', beam = 0, t = 0, rider = null }) {
  drawContactShadow(g, 200, 15, 0.48);

  // Connecting chrome frame rails + curved vertical arch post rising to canopy right side!
  pipe(g, 'M-64 -116 H20 M-60 -186 H20', 9, 4.4);
  pipe(g, 'M-4 -186 Q-20 -258 -20 -358 Q-20 -428 -32 -448', 10, 4.8);

  // 1. SIDE CAR BACK (right side in back view!)
  rbox(g, 172, -158, 34, 156, 10, TRIKE_PAL.tire, 4);
  shape(g, 'M168 -106 L212 -106 L208 -42 L172 -42 Z', '#2a3036', 3.4);
  shape(g, 'M168 -158 Q189 -202 210 -158 L210 -96 H168 Z', steelGrad(g, 168, -180, 210, -96), 3.8);

  pipe(g, 'M22 -394 V-426 H158 V-394 M22 -412 H158 M68 -426 V-394 M114 -426 V-394', 8, 4);
  shape(g, 'M12 -136 L22 -368 Q28 -398 90 -402 Q152 -398 158 -368 L168 -136 Z',
    blueGrad(g, 12, -398, 168, -136), 4.4);
  // Rear rounded clear vinyl window
  rbox(g, 42, -342, 96, 86, 18, '#a6bfcc', 3.4);
  rbox(g, 50, -334, 80, 70, 12, '#cde0e8', 1.8);
  // Lower stainless steel trunk/bumper panel + red/amber rear lights!
  shape(g, 'M12 -64 L16 -166 Q90 -174 164 -166 L168 -64 Z', steelGrad(g, 12, -168, 168, -64), 4.0);
  pipe(g, 'M30 -168 V-202 H150 V-168 M30 -184 H150 M72 -202 V-168 M108 -202 V-168', 7, 3.6);
  for (const [lx, ly, col] of [[38, -148, TRIKE_PAL.amber], [118, -148, TRIKE_PAL.amber], [38, -124, TRIKE_PAL.red], [118, -124, TRIKE_PAL.red]]) {
    rbox(g, lx, ly, 24, 14, 3, col, 2.2);
  }
  rbox(g, 20, -86, 52, 16, 4, TRIKE_PAL.red, 2.4);
  rbox(g, 108, -86, 52, 16, 4, TRIKE_PAL.red, 2.4);
  rbox(g, 44, -84, 24, 12, 2, TRIKE_PAL.amber, 1.4);
  rbox(g, 112, -84, 24, 12, 2, TRIKE_PAL.amber, 1.4);
  pipe(g, 'M22 -64 H158', 8, 4);

  // 2. MOTORCYCLE BACK (left side!)
  rbox(g, -100, -158, 36, 158, 12, TRIKE_PAL.tire, 4);
  // Exhaust pipe poking out bottom right of bike
  oval(g, -46, -86, 12, 18, '#363e45', 3);
  oval(g, -46, -86, 6, 10, '#121518', 1.6);
  if (rider) {
    g.save();
    rider(g, { x: -82, y: -62 });
    g.restore();
  }
  // Motorcycle rear body silhouette connecting wheel -> seat -> tank -> handlebars SOLIDLY!
  shape(g, 'M-108 -144 L-114 -218 Q-114 -244 -82 -246 Q-50 -244 -50 -218 L-56 -144 Z',
    blueGrad(g, -112, -244, -52, -144), 3.6);
  // Dark rear saddle / tank top core bridging taillight up to handlebars!
  rbox(g, -112, -268, 60, 42, 12, '#22282e', 3.4);
  rbox(g, -96, -278, 28, 18, 4, '#36404a', 2.4);
  // Lower rear suspension/mudflap flanks connecting tire cleanly
  shape(g, 'M-106 -142 L-112 -86 L-98 -86 L-96 -142 Z M-58 -142 L-52 -86 L-66 -86 L-68 -142 Z',
    '#2a3238', 2.8);
  // Rear chrome fender top arch
  rbox(g, -102, -158, 40, 26, 8, steelGrad(g, -102, -158, -62, -132), 2.8);
  // Blue rear seat cowl + red brake taillight + blinkers + license plate
  rbox(g, -110, -234, 56, 48, 12, blueGrad(g, -110, -234, -54, -186), 3.6);
  rbox(g, -100, -210, 36, 26, 5, beam > 0.05 ? '#ff3a3a' : TRIKE_PAL.red, 3);
  oval(g, -124, -184, 8, 7, TRIKE_PAL.amber, 2.2);
  oval(g, -40, -184, 8, 7, TRIKE_PAL.amber, 2.2);
  // Crisp white plate ("PROJECT ZERO" / "BACLAYON")
  rbox(g, -110, -172, 56, 36, 3, '#f2f4f6', 2.6);
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#14191f'; g.font = 'bold 10px sans-serif';
  const words = plateText.split(/\s+/);
  if (words.length >= 2) {
    g.fillText(words[0], -82, -160, 48);
    g.fillText(words.slice(1).join(' '), -82, -147, 48);
  } else {
    g.fillText(plateText, -82, -154, 48);
  }
  g.restore();
  // Handlebars & mirrors seen from behind
  pipe(g, 'M-142 -286 L-106 -266 H-58 L-22 -286', 9, 4.4);
  pipe(g, 'M-136 -292 L-152 -334 M-28 -292 L-12 -334', 5, 2.2);
  oval(g, -154, -340, 16, 12, '#3a444d', 3);
  oval(g, -10, -340, 16, 12, '#3a444d', 3);

  // Driver elevated curved black roof canopy + hanging sampaguita (offset clear of rider head!)
  shape(g, 'M-154 -448 Q-152 -492 -82 -494 Q-12 -492 -10 -448 L-22 -426 H-142 Z',
    vinylGrad(g, -152, -496, -12, -426), 4.4);
  stroke(g, 'M-144 -462 Q-82 -470 -20 -462', TRIKE_PAL.steelHi, 2.4);
  drawSampaguita(g, rider ? -132 : -82, -430, t, rider ? 42 : 64, 4.0);
}

/**
 * Draw the reusable Project Zero Philippine Tricycle.
 * Ground-center origin (x, y), up = -y. Height at scale=1 is ~496u (canopy top).
 */
export function drawTricycle(g, {
  x = 0, y = 0, scale = 1, flip = 1, view = 'side',
  beam = 0.8, shake = 0, t = 0, spin = 0, exhaust = 0,
  plateText = 'BACLAYON', rider = null,
} = {}) {
  g.save();
  g.translate(x + shake * Math.sin(t * 58) * 3, y + shake * Math.cos(t * 47) * 2.2);
  g.scale(flip * scale, scale);
  if (view === 'front') drawFrontView(g, { beam, t, rider });
  else if (view === 'back') drawBackView(g, { plateText, beam, t, rider });
  else drawSideView(g, { beam, exhaust, t, spin, rider });
  g.restore();
}
