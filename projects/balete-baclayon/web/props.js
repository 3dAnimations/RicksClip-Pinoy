// Pinoy Urban Legends — Haunted Balete Tree of Baclayon
// Reusable 2D storytelling props & atmospheric layers (authentic Boholano world).
const TAU = Math.PI * 2;
const INK = '#131618';

function stroke(g, d, color, w) {
  g.lineWidth = w; g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d));
}
function shape(g, d, fill, lw = 0, ink = INK) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}

/**
 * Classic Philippine Tricycle (motorcycle + curved sidecar) — authentic Bohol provincial blue/yellow.
 * headOn: 0 = 3/4 side view (parked along Baclayon road)
 * beam: 0..1 headlight cone intensity (sputtering/dying!)
 * shake: 0..1 engine cough jitter
 */
export function drawTricycle(g, {
  x = 0, y = 0, scale = 1, flip = 1, beam = 0.8, shake = 0, t = 0, exhaust = 0, rider = null,
} = {}) {
  g.save();
  g.translate(x + shake * Math.sin(t * 58) * 3, y + shake * Math.cos(t * 47) * 2.2);
  g.scale(flip * scale, scale);

  // Ground contact shadow
  const sh = g.createRadialGradient(0, 6, 12, 0, 6, 210);
  sh.addColorStop(0, 'rgba(3,5,12,0.72)');
  sh.addColorStop(1, 'rgba(3,5,12,0)');
  g.fillStyle = sh;
  g.beginPath(); g.ellipse(0, 8, 220, 26, 0, 0, TAU); g.fill();

  // Headlight volumetric beam (warm halogen tungsten sputter)
  if (beam > 0.02) {
    g.save();
    g.translate(168, -118);
    g.globalCompositeOperation = 'screen';
    const cone = g.createLinearGradient(0, 0, 560, 40);
    cone.addColorStop(0, `rgba(255,236,162,${(0.75 * beam).toFixed(2)})`);
    cone.addColorStop(0.28, `rgba(255,204,110,${(0.28 * beam).toFixed(2)})`);
    cone.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(0, -16);
    g.lineTo(560, -145);
    g.lineTo(560, 185);
    g.lineTo(0, 16);
    g.closePath();
    g.fill();
    g.restore();
  }

  // Optional 2D rider callback (renders seated Jun-Jun cleanly behind sidecar frame & handlebars!)
  if (rider) {
    g.save();
    rider(g);
    g.restore();
  }

  // Rear exhaust puff
  if (exhaust > 0.02) {
    for (let i = 0; i < 4; i++) {
      const c = (t * 1.4 + i * 0.25) % 1;
      g.fillStyle = `rgba(180,192,202,${((1 - c) * 0.35 * exhaust).toFixed(2)})`;
      g.beginPath();
      g.arc(-185 - c * 78, -28 - c * 32 + Math.sin(c * 7 + i) * 6, 10 + c * 22, 0, TAU);
      g.fill();
    }
  }

  // Rear motorcycle wheel
  for (const [wx, wy, r] of [[-128, -42, 42], [116, -40, 40]]) {
    g.fillStyle = '#15191d';
    g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(wx, wy, r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#4c5966';
    g.beginPath(); g.arc(wx, wy, r * 0.56, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#1f262c';
    g.beginPath(); g.arc(wx, wy, r * 0.18, 0, TAU); g.fill();
  }

  // Motorcycle rear fender + frame
  shape(g, 'M-168 -52 Q-145 -96 -95 -88 L112 -90 L132 -66 L-120 -44 Z', '#212b34', 4.5);

  // Classic curved sidecar cab body (Bohol provincial cobalt blue + weathered yellow trim)
  shape(g, 'M-128 -44 L-120 -132 Q-80 -142 36 -140 L92 -98 Q128 -86 154 -66 L154 -42 Z', '#1f4e78', 5);
  // Weathered yellow horizontal stripe
  shape(g, 'M-121 -86 L112 -86 L138 -64 L-124 -64 Z', '#d49a2a', 3);
  // Subtle "BACLAYON" sidecar stencil (centered clear of rear wheel!)
  g.save();
  g.fillStyle = 'rgba(18,24,30,0.90)';
  g.font = 'bold 12px sans-serif';
  g.letterSpacing = '1px';
  g.fillText('BACLAYON · 047', -56, -70);
  g.restore();

  // Sidecar interior recess (dark)
  shape(g, 'M-74 -138 L44 -138 L66 -196 L-64 -198 Z', '#101820', 4);
  // Clear windshield glare
  shape(g, 'M44 -138 L86 -108 L66 -196 L44 -198 Z', 'rgba(165,214,230,0.30)', 3.5);
  stroke(g, 'M52 -152 L66 -184', 'rgba(220,248,255,0.45)', 3);

  // Curved galvanized yero/sheetmetal roof canopy + support posts
  stroke(g, 'M-76 -138 L-78 -226 M48 -138 L46 -226 M-118 -132 L-112 -218', '#52606c', 6);
  shape(g, 'M-142 -214 Q-12 -246 116 -212 L106 -198 Q-12 -224 -132 -200 Z', '#475765', 5);
  shape(g, 'M-136 -216 Q-12 -242 110 -214 L106 -206 Q-12 -232 -132 -208 Z', '#d49a2a', 2.4);

  // Handlebars, fork, headlight bracket & front headlight housing (solidly mounted!)
  stroke(g, 'M116 -40 L102 -138 L78 -154', '#394652', 7);
  stroke(g, 'M102 -138 L128 -152', '#394652', 6);
  stroke(g, 'M106 -118 L158 -118', '#394652', 8);
  stroke(g, 'M114 -92 L152 -116', '#2a353e', 5);
  // Round chrome headlight + glowing bulb
  g.fillStyle = '#33404c'; g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath(); g.ellipse(158, -118, 12, 18, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = beam > 0.05 ? `rgba(255,248,200,${clamp(0.4 + 0.6 * beam)})` : '#1a232b';
  g.beginPath(); g.ellipse(166, -118, 6, 14, 0, 0, TAU); g.fill();

  // Rear dim red taillight
  g.fillStyle = '#9e2828';
  g.beginPath(); g.ellipse(-154, -74, 5, 9, 0, 0, TAU); g.fill();
  if (beam > 0.05) {
    g.save();
    g.globalCompositeOperation = 'screen';
    const rg = g.createRadialGradient(-154, -74, 2, -154, -74, 34);
    rg.addColorStop(0, 'rgba(255,70,70,0.65)');
    rg.addColorStop(1, 'rgba(255,40,40,0)');
    g.fillStyle = rg;
    g.fillRect(-190, -110, 72, 72);
    g.restore();
  }

  g.restore();
}

function clamp(v) { return Math.max(0, Math.min(1, v)); }

/**
 * Dramatic close-up of Jun-Jun's hand opening to reveal the tricycle key + fresh green balete leaf (Shot #23)
 */
export function drawKeyLeafCloseup(g, { cx = 270, cy = 480, open = 1, t = 0, scale = 1 } = {}) {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);

  // Subtle dawn backlight aura behind hand
  const glow = g.createRadialGradient(0, 0, 20, 0, 0, 220);
  glow.addColorStop(0, 'rgba(255,212,140,0.45)');
  glow.addColorStop(0.5, 'rgba(130,220,175,0.22)');
  glow.addColorStop(1, 'rgba(130,220,175,0)');
  g.fillStyle = glow;
  g.fillRect(-220, -220, 440, 440);

  // Forearm sleeve entering cleanly off bottom-left edge (zero floating cut!)
  shape(g, 'M-220 295 L-70 72 L18 118 L-102 325 Z', '#e0ad86', 7);
  shape(g, 'M-305 440 L-120 148 L-30 198 L-185 455 Z', '#2e4459', 7);

  // Open palm base
  shape(g, 'M-78 78 Q-108 18 -86 -48 Q-72 -84 -36 -74 L38 -62 Q78 -44 74 28 Q64 98 18 118 Z',
    '#e0ad86', 7);
  // Palm crease shading
  stroke(g, 'M-52 14 Q-12 -8 42 18 M-24 52 Q8 42 36 52', '#a87450', 3.5);

  // Extended fingers curling gently based on `open`
  const curl = 1 - clamp(open);
  const fSpecs = [
    [-70, -60, -108, -148 + curl * 64, 24],
    [-26, -74, -44, -182 + curl * 78, 25],
    [18, -70, 28, -188 + curl * 82, 25],
    [54, -44, 96, -152 + curl * 70, 22],
  ];
  for (const [bx, by, tx, ty, w] of fSpecs) {
    g.strokeStyle = INK; g.lineWidth = w + 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
    g.strokeStyle = '#e0ad86'; g.lineWidth = w;
    g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
    g.strokeStyle = 'rgba(255,232,210,0.45)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(bx - 3, by - 4); g.lineTo(tx - 3, ty - 4); g.stroke();
  }
  // Thumb along left side
  g.strokeStyle = INK; g.lineWidth = 34; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-76, 48); g.lineTo(-142 + curl * 58, -12 + curl * 24); g.stroke();
  g.strokeStyle = '#e0ad86'; g.lineWidth = 24;
  g.beginPath(); g.moveTo(-76, 48); g.lineTo(-142 + curl * 58, -12 + curl * 24); g.stroke();

  // Tricycle brass keychain ring + metal key resting on open palm
  g.save();
  g.translate(-12, 8);
  g.rotate(-0.32);
  g.strokeStyle = INK; g.lineWidth = 11;
  g.beginPath(); g.arc(-38, 0, 24, 0, TAU); g.stroke();
  g.strokeStyle = '#d4a644'; g.lineWidth = 6;
  g.beginPath(); g.arc(-38, 0, 24, 0, TAU); g.stroke();
  // Metal key bow + blade
  shape(g, 'M-18 -20 H10 V20 H-18 Z', '#b8c4cf', 4.5);
  shape(g, 'M10 -9 H88 V9 H74 V21 H64 V9 H52 V20 H42 V9 H10 Z', '#d2dce6', 4.5);
  stroke(g, 'M12 -4 H82', '#ffffff', 2.5);
  g.restore();

  // FRESH GREEN BALETE LEAF tucked onto the key (hero payoff — gently pulsing dewdrops!)
  if (open > 0.25) {
    g.save();
    g.globalAlpha = clamp((open - 0.25) / 0.5);
    g.translate(18, -10);
    g.rotate(-0.48 + Math.sin(t * 2.2) * 0.03);
    g.shadowColor = 'rgba(94,234,170,0.65)';
    g.shadowBlur = 16;
    shape(g, 'M-18 8 Q22 -58 96 -28 Q58 46 -18 8 Z', '#3aa86b', 5);
    g.shadowBlur = 0;
    // Darker underside gradient vein
    shape(g, 'M-16 8 Q34 -18 92 -26 Q42 30 -16 8 Z', 'rgba(20,76,46,0.45)');
    stroke(g, 'M-16 8 Q34 -18 90 -24', '#c9ffe0', 3);
    for (const [x1, y1, x2, y2] of [[12, -4, 34, -22], [32, -10, 56, -24], [24, 0, 48, 8], [48, -12, 66, -2]]) {
      stroke(g, `M${x1} ${y1} L${x2} ${y2}`, 'rgba(201,255,224,0.58)', 1.8);
    }
    // Morning dewdrop glint
    g.fillStyle = '#eafff5';
    g.beginPath(); g.arc(46, -12, 4.5, 0, TAU); g.fill();
    g.restore();
  }

  g.restore();
}

/**
 * Eerie expanding harmonic sound rings emerging from inside the balete root cavity (Shots #15, #20)
 */
export function drawMusicRipples(g, cx, cy, t, intensity = 1) {
  if (intensity <= 0.02) return;
  g.save();
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.55 + i * 0.25) % 1;
    const r = 24 + p * 230;
    g.strokeStyle = `rgba(110,242,216,${((1 - p) * 0.36 * intensity).toFixed(2)})`;
    g.lineWidth = 2.6 - p * 1.4;
    g.beginPath();
    g.ellipse(cx, cy, r, r * 0.62, Math.sin(t * 0.9 + i) * 0.08, 0, TAU);
    g.stroke();
  }
  g.restore();
}

/**
 * Drifting Boholano night fireflies ("alitaptap") + atmospheric mist veil
 */
export function drawFireflies(g, t, count = 16, warm = false) {
  g.save();
  for (let i = 0; i < count; i++) {
    const seed = (i * 197.3) % 100;
    const x = ((seed * 5.7 + Math.sin(t * (0.4 + (i % 4) * 0.12) + i) * 46) % 560 + 560) % 560 - 10;
    const y = 120 + ((seed * 7.9 + Math.cos(t * 0.35 + i * 1.7) * 38) % 690 + 690) % 690;
    const pulse = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * (1.8 + (i % 5) * 0.35) + i * 2.1)), 2);
    const r = 2.2 + (i % 3) * 0.9;
    g.fillStyle = warm
      ? `rgba(255,224,132,${(pulse * 0.78).toFixed(2)})`
      : `rgba(148,255,228,${(pulse * 0.72).toFixed(2)})`;
    g.shadowColor = warm ? '#ffc957' : '#5eead4';
    g.shadowBlur = 10;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  g.restore();
}

/**
 * Swaying foreground aerial balete roots parallax layer (depth cue + motion layer!)
 */
export function drawForegroundRoots(g, t, windBoost = 1, alpha = 0.72) {
  g.save();
  g.globalAlpha = alpha;
  const roots = [
    [22, 0, 14, 960, 0.2],
    [48, 0, 8, 720, 1.3],
    [496, 0, 9, 780, 2.1],
    [522, 0, 15, 960, 0.8],
  ];
  for (const [rx, ry, rw, len, ph] of roots) {
    const sw = Math.sin(t * 1.35 * windBoost + ph) * 12 * windBoost;
    g.strokeStyle = '#091112';
    g.lineWidth = rw;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(rx, ry - 20);
    g.quadraticCurveTo(rx + sw, len * 0.45, rx - sw * 0.5, len);
    g.stroke();
    g.strokeStyle = 'rgba(72,135,126,0.22)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(rx + rw * 0.22, ry - 20);
    g.quadraticCurveTo(rx + rw * 0.22 + sw, len * 0.45, rx + rw * 0.22 - sw * 0.5, len);
    g.stroke();
  }
  g.restore();
}

/**
 * Subtle rule stamp card for Rules 1, 2, 3 (clean Pinoy horror look — NO SCP EUCLID dossier!)
 */
export function drawRuleCard(g, num, title, sub, alpha = 1) {
  if (alpha <= 0.02) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(270, 140);
  g.fillStyle = 'rgba(7,16,22,0.88)';
  g.strokeStyle = '#5eead4';
  g.lineWidth = 3;
  g.beginPath(); g.roundRect(-220, -48, 440, 98, 14); g.fill(); g.stroke();
  // Accent side bar
  g.fillStyle = '#f5b041';
  g.beginPath(); g.roundRect(-208, -36, 7, 74, 4); g.fill();
  g.textAlign = 'left';
  g.fillStyle = '#5eead4';
  g.font = 'bold 18px monospace';
  g.fillText(`RULE ${num} OF 3`, -186, -14);
  g.fillStyle = '#fff9ec';
  g.font = 'bold 28px "Lilita One", sans-serif';
  g.fillText(title, -186, 18, 385);
  if (sub) {
    g.fillStyle = '#bcd4d8';
    g.font = '600 15px sans-serif';
    g.fillText(sub, -186, 38, 385);
  }
  g.restore();
}
