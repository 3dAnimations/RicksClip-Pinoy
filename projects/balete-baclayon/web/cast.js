// Pinoy Urban Legends — Haunted Balete Tree of Baclayon
// Cast module: Jun-Jun (brand-new early-20s Boholano tricycle driver, rick.js) + dazed victim silhouette.
// STRICT: Josh (josh_brand.js) is used ONLY in the 0–5s intro and NEVER inside story scenes.
import { rick } from '../../../../ricks-clip/characters/rick.js';
import { assertNotJoshClone } from '../../../../ricks-clip/characters/josh_brand.js';
import { D2R, clamp, solveIK2 } from '../../../assets/monsters/rig_kit.js';
import { makeStance } from './stance.js';

const INK = '#1d1514';
const TAU = Math.PI * 2;

export const JUNJUN_OUTFIT = {
  name: 'Jun-Jun',
  outfit: 'tricycle_driver',
  top: '#d49a34',        // warm mustard driver jersey/polo (distinct from Josh cream tee)
  shade: '#926119',
  sleeve: '#2e4459',     // faded slate-blue raglan sleeves
  sleeveShade: '#1d2d3d',
  pants: '#26333d',      // dark olive-navy shorts
  skin: '#e0ad86',       // warm Filipino tan limb tone
  skinShade: '#b8835e',
  hair: '#241a18',
  tsinelas: '#2b7bb9',   // classic blue rubber flip-flop strap
  tsinelasSole: '#dce6ee',
  bimpo: '#f2efe9',      // white "good morning" face towel over shoulder
  bimpoStripe: '#c43e3e',
};

// Verify zero Josh Option A clone overlap at module load.
assertNotJoshClone(
  { outfit: JUNJUN_OUTFIT.outfit, top: JUNJUN_OUTFIT.top, pants: JUNJUN_OUTFIT.pants, hair: JUNJUN_OUTFIT.hair },
  'Jun-Jun',
);

function paint(g, color, w = 0) {
  if (color) { g.fillStyle = color; g.fill(); }
  if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
}
function shape(g, d, color, w = 0) {
  const path = new Path2D(d);
  g.fillStyle = color; g.fill(path);
  if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(path); }
}
function stroke(g, d, color, w) {
  g.lineWidth = w; g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d));
}
function line(g, pts, color, w) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke();
}
function oval(g, x, y, rx, ry, c, w = 0, rot = 0) {
  g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); paint(g, c, w);
}
function box(g, x, y, w, h, r, c, lw = 0) {
  g.beginPath(); g.roundRect(x, y, w, h, r); paint(g, c, lw);
}
function screenGlow(g, x, y, r, core, edge) {
  g.save();
  g.globalCompositeOperation = 'screen';
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, core);
  gr.addColorStop(0.38, edge);
  gr.addColorStop(1, 'rgba(255,210,120,0)');
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}

function drawJunJunLegs(g, stance, barefoot = false) {
  for (const { points, ankle, near, tilt } of stance.legs) {
    // Shorts thigh cuff near hip
    const [hip, knee] = points;
    const tx = hip[0] + (knee[0] - hip[0]) * 0.58;
    const ty = hip[1] + (knee[1] - hip[1]) * 0.58;
    line(g, [hip, [tx, ty]], INK, 30);
    line(g, [hip, [tx, ty]], near ? JUNJUN_OUTFIT.pants : '#1b252e', 22);
    // Bare tan lower leg
    line(g, [[tx, ty], knee, ankle], INK, 21);
    line(g, [[tx, ty], knee, ankle], near ? JUNJUN_OUTFIT.skin : JUNJUN_OUTFIT.skinShade, 14);
    line(g, [[tx + 4, ty - 2], [knee[0] + 4, knee[1] - 2], [ankle[0] + 4, ankle[1] - 2]],
      near ? 'rgba(255,236,210,0.45)' : 'rgba(210,175,148,0.22)', 2.4);

    // Foot + rubber tsinelas (or bare foot when clutching tsinelas during sprint)
    const [ax, ay] = ankle;
    g.save();
    g.translate(ax, ay);
    g.rotate(tilt);
    shape(g, 'M-14 6 v-16 Q-2 -6 10 -12 C15 -5 30 -6 31 6 Q26 9 -14 6',
      near ? JUNJUN_OUTFIT.skin : JUNJUN_OUTFIT.skinShade, 4);
    if (!barefoot) {
      // Classic Pinoy rubber tsinelas sole + Y-strap
      box(g, -16, 4, 52, 8, 3, JUNJUN_OUTFIT.tsinelasSole, 3);
      stroke(g, 'M-14 8 H34', JUNJUN_OUTFIT.tsinelas, 3);
      stroke(g, 'M-2 5 Q8 -6 22 4', JUNJUN_OUTFIT.tsinelas, 4.5);
    } else {
      // Subtle toe crease when sprinting barefoot
      stroke(g, 'M22 4 h6', 'rgba(70,40,28,0.4)', 2);
    }
    g.restore();
  }
}

function drawJunJunBody(g, t, windSway = 0) {
  // Mustard driver shirt w/ raglan navy shoulder panels
  shape(g, 'M-64 -396 Q-74 -448 -32 -458 H32 Q72 -450 64 -396 L68 -274 Q4 -254 -68 -274 Z',
    JUNJUN_OUTFIT.top, 6);
  // Subtle lower torso shadow
  shape(g, 'M-62 -390 Q-38 -362 -36 -312 L10 -298 L62 -316 L65 -277 Q2 -260 -65 -276 Z',
    JUNJUN_OUTFIT.shade);
  // Raglan collar trim + 2 polo buttons
  shape(g, 'M-28 -456 Q0 -430 28 -456 L22 -442 Q0 -418 -22 -442 Z', JUNJUN_OUTFIT.sleeve, 3.6);
  stroke(g, 'M0 -428 V-386', INK, 3.2);
  oval(g, 0, -414, 2.8, 2.8, '#fff4dc', 1.4);
  oval(g, 0, -396, 2.8, 2.8, '#fff4dc', 1.4);
  // Chest pocket w/ Bohol/TODA stripe accent
  shape(g, 'M18 -378 h28 v24 l-14 6 l-14 -6 Z', '#c08724', 3);
  stroke(g, 'M18 -373 h28', JUNJUN_OUTFIT.sleeve, 3);
  // Subtle shirt hem highlight
  stroke(g, 'M-56 -284 Q0 -268 58 -284', 'rgba(255,228,168,0.45)', 2.4);

  // Dark olive-navy cargo shorts waist
  box(g, -68, -280, 136, 46, 8, JUNJUN_OUTFIT.pants, 5);
  box(g, -64, -278, 128, 10, 4, '#364652', 0);
  stroke(g, 'M0 -266 V-236', INK, 3);

  // White folded "bimpo" (good-morning towel) draped over his back/left shoulder
  const sw = Math.sin(t * 2.4) * 4 + windSway * 10;
  shape(g,
    `M-52 -454 Q-70 -448 -68 -414 L${-62 + sw * 0.4} -356 Q${-42 + sw * 0.6} -348 ${-24 + sw * 0.5} -358 ` +
    `L-24 -422 Q-26 -448 -38 -456 Z`,
    JUNJUN_OUTFIT.bimpo, 4);
  // Classic red "Good Morning" hem stripes
  stroke(g, `M${-59 + sw * 0.4} -372 Q${-42 + sw * 0.55} -367 ${-25 + sw * 0.5} -374`,
    JUNJUN_OUTFIT.bimpoStripe, 4);
  stroke(g, `M${-59 + sw * 0.4} -364 Q${-42 + sw * 0.55} -359 ${-25 + sw * 0.5} -366`,
    '#2f6690', 2.4);
  stroke(g, 'M-44 -444 L-40 -366', 'rgba(130,126,118,0.35)', 2);
}

function drawJunJunSleeve(g, [shoulder, elbow, hand]) {
  // Short raglan sleeve ending mid-upper-arm, bare tan forearm
  const mid = [shoulder[0] + (elbow[0] - shoulder[0]) * 0.68, shoulder[1] + (elbow[1] - shoulder[1]) * 0.68];
  line(g, [mid, elbow, hand], INK, 20);
  line(g, [mid, elbow, hand], JUNJUN_OUTFIT.skin, 13);
  line(g, [mid, elbow, hand].map(([x, y]) => [x + 2, y - 2]), 'rgba(255,235,212,0.45)', 3);
  line(g, [shoulder, mid], INK, 34);
  line(g, [shoulder, mid], JUNJUN_OUTFIT.sleeveShade, 26);
  line(g, [shoulder, [mid[0], mid[1] - 3]], JUNJUN_OUTFIT.sleeve, 18);
  // Subtle mustard cuff pip
  g.save();
  g.translate(mid[0], mid[1]);
  g.rotate(Math.atan2(mid[1] - shoulder[1], mid[0] - shoulder[0]));
  box(g, -6, -15, 8, 30, 2, JUNJUN_OUTFIT.top, 2.8);
  g.restore();
}

function drawJunJunHair(g, tilt, expr, look, lookY, blink) {
  g.save();
  g.translate(0, -452);
  g.rotate(tilt);
  g.translate(0, -90);
  // Crisp short tropical brushed-up Pinoy hair (natural crown cap, bangs just above brows!)
  shape(g,
    'M-104 -18 Q-118 -58 -102 -102 Q-82 -148 -18 -154 Q46 -158 88 -126 ' +
    'Q118 -96 106 -22 Q94 -62 66 -74 Q36 -88 12 -74 Q-16 -92 -48 -78 Q-80 -72 -104 -18 Z',
    JUNJUN_OUTFIT.hair, 6);
  // Subtle forehead hair tufts (still leaving brows 100% readable!)
  shape(g,
    'M-58 -82 Q-42 -58 -24 -76 Q-2 -56 18 -78 Q38 -62 56 -78 Q24 -98 -12 -98 Q-40 -98 -58 -82 Z',
    JUNJUN_OUTFIT.hair, 3.5);
  shape(g,
    'M-86 -82 Q-58 -134 -2 -136 Q40 -142 74 -116 Q38 -122 8 -110 Q-28 -116 -58 -90 Z',
    '#46332d');
  stroke(g, 'M-64 -114 Q-16 -140 46 -124 M18 -138 Q60 -132 88 -98', '#6f564c', 3.4);
  // Moonlight edge highlight across crown
  stroke(g, 'M-96 -84 Q-82 -134 -22 -146 Q28 -154 78 -132', 'rgba(155,215,235,0.52)', 3);

  // Subtle sideburns
  shape(g, 'M-96 -34 L-90 -2 L-82 -4 L-88 -38 Z M94 -34 L88 -2 L80 -4 L86 -38 Z', JUNJUN_OUTFIT.hair, 2.4);

  // White sclera pop when shocked/nervous for dark night legibility
  if (!blink && (expr === 'shock' || expr === 'nervous')) {
    for (const s of [-1, 1]) {
      const ex = 1.15 * (s * 27 + 8 * look);
      const ey = -10;
      const d = Math.max(1, Math.hypot(look, lookY));
      oval(g, ex, ey, 16, 16, '#fffdf9', 0);
      oval(g, ex + (7 / d) * look, ey + (7 / d) * lookY, 7.2, 7.2, '#241816', 0);
      oval(g, ex + (7 / d) * look - 2.3, ey + (7 / d) * lookY - 2.4, 2.4, 2.4, '#ffffff', 0);
    }
  }
  g.restore();
}

function drawHand(g, fistScale = 1) {
  g.save();
  if (fistScale !== 1) g.scale(fistScale, fistScale);
  box(g, -12, -13, 25, 25, 9, JUNJUN_OUTFIT.skin, 3.6);
  stroke(g, 'M-4 -9 V-1 M3 -9 V-1 M9 -8 V0', 'rgba(110,68,44,0.45)', 2.4);
  g.restore();
}

function drawTsinelasInHand(g) {
  g.save();
  g.rotate(-0.6);
  for (const [ox, oy, rot] of [[0, 0, 0], [10, 8, 0.22]]) {
    g.save();
    g.translate(ox, oy);
    g.rotate(rot);
    box(g, -12, -26, 24, 52, 9, JUNJUN_OUTFIT.tsinelasSole, 3);
    stroke(g, 'M0 -18 L-9 2 M0 -18 L9 2', JUNJUN_OUTFIT.tsinelas, 4.5);
    g.restore();
  }
  g.restore();
}

function drawKeyInHand(g, withLeaf = false) {
  g.save();
  g.rotate(0.25);
  // Brass ring + key blade
  oval(g, 0, -2, 10, 10, 'rgba(0,0,0,0)', 4);
  oval(g, 0, -2, 10, 10, null, 0);
  stroke(g, 'M-10 -2 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0', '#d8a645', 4);
  box(g, 10, -4, 30, 8, 2, '#c8d2dc', 2.8);
  box(g, 28, 4, 5, 7, 1, '#c8d2dc', 2.2);
  box(g, 35, 4, 4, 5, 1, '#c8d2dc', 2.2);
  if (withLeaf) {
    // Fresh bright-green balete leaf tucked on key
    g.save();
    g.translate(22, -4);
    g.rotate(-0.7);
    shape(g, 'M0 0 Q14 -16 34 -4 Q14 14 0 0 Z', '#49b87a', 3);
    stroke(g, 'M2 -1 Q16 -7 30 -3', '#b8ffd6', 1.8);
    g.restore();
  }
  g.restore();
}

// Flashlight geometry: barrel runs from x=-28 to circular lens face at x=+56.
// Beam ALWAYS emerges flush from (lensX=56, 0) along exact barrel angle!
const LENS_X = 56;
function drawFlashlight(g, beam, length) {
  if (beam > 0.01 && length > 0) {
    g.save();
    g.translate(LENS_X, 0);
    g.globalCompositeOperation = 'screen';
    g.globalAlpha *= beam;
    const cone = g.createLinearGradient(0, 0, length, 0);
    cone.addColorStop(0, 'rgba(255,250,210,0.68)');
    cone.addColorStop(0.24, 'rgba(255,232,168,0.28)');
    cone.addColorStop(0.68, 'rgba(210,235,248,0.08)');
    cone.addColorStop(1, 'rgba(180,220,245,0)');
    for (const spread of [0.27, 0.21, 0.14]) {
      const w = 15 + length * spread;
      shape(g, `M0 -14 L${length} ${-w} V${w} L0 14 Z`, cone);
    }
    g.restore();
  }
  box(g, -28, -11, 62, 22, 4, '#36414a', 3.6);
  shape(g, 'M20 -11 L38 -18 H56 V18 H38 L20 11 Z', '#5a707d', 3.6);
  stroke(g, 'M-22 -5 H18 L36 -12 H48', '#b8dce6', 3.2);
  box(g, 39, -19, 9, 38, 1.5, '#d49a3a', 2.8);
  oval(g, LENS_X, 0, 5.5, 16, beam > 0.01 ? '#fffde6' : '#1e2c35', 3.4);
  if (beam > 0.01) screenGlow(g, LENS_X, 0, 92, 'rgba(255,255,232,0.92)', 'rgba(255,212,128,0.42)');
}

/**
 * Draw Jun-Jun (Boholano tricycle driver, rick.js)
 * pose: 'stand' | 'walk' | 'run' | 'tabi' | 'reach' | 'recoil' | 'sit'
 * prop: 'none' | 'flashlight' | 'key' | 'tsinelas'
 */
export function drawJunJun(g, {
  x = 0, y = 0, h = 695, dir = 1, pose = 'stand', prop = 'none',
  aim = -0.18, t = 0, phase = 0, expr, look = 0.75, lookY = 0,
  beam = 0.8, beamLength = 1280, shadow = true, blink = false,
  barefoot = false, windSway = 0, talk = 0, withLeaf = false,
} = {}) {
  const walking = pose === 'walk';
  const running = pose === 'run';
  const tabi = pose === 'tabi';
  const recoil = pose === 'recoil';
  const reaching = pose === 'reach';
  const scale = h / 695;
  const breath = Math.sin(t * 2.6) * 2.2;
  const pump = Math.cos(TAU * phase);

  const stance = makeStance({
    phase,
    walk: walking ? 1 : 0,
    run: running ? 1 : 0,
    brace: recoil ? 0.82 : 0,
    crouch: tabi ? 0.16 : 0,
    lean: running ? 0.08 : tabi ? 0.16 : recoil ? -0.06 : reaching ? 0.14 : 0,
    bob: breath,
  });
  const angle = stance.lean;
  const toCanvas = (px, py) => {
    const p = stance.localToGround(px, py);
    return { x: x + dir * scale * p.x, y: y + scale * p.y };
  };

  expr ??= running || recoil ? 'shock' : tabi ? 'nervous' : reaching ? 'nervous' : 'neutral';
  const chinAngle = recoil ? 8 : running ? -8 : tabi ? 12 : 0;
  const headTilt = chinAngle + lookY * 5 + breath * 0.4;
  const tilt = headTilt * D2R;
  const barrel = aim - angle;

  // Hand targets in local body coords (origin = hip ground projection)
  let right = [90, -296];
  let left = [-90, -298];
  if (walking) {
    right = [108 + 26 * pump, -310 - 16 * pump];
    left = [-102 - 26 * pump, -312 + 16 * pump];
  }
  if (running) {
    right = [160 + 20 * pump, -445 - 40 * pump];
    left = [-138 - 22 * pump, -356 - 20 * pump];
  }
  if (tabi) {
    // Palms pressed respectfully near chest ("Tabi-tabi po...")
    right = [42, -398];
    left = [-32, -398];
  }
  if (recoil) {
    right = [166, -488];
    left = [-154, -424];
  }
  if (reaching) {
    right = [188, -408];
    left = [-94, -304];
  }
  if (prop === 'flashlight') {
    right = [
      180 - 20 * Math.abs(Math.sin(barrel)) - (running ? pump * 16 : 0),
      -420 + 92 * Math.sin(barrel) + (running ? pump * 32 : 0),
    ];
  } else if (prop === 'key') {
    right = [148, -412];
  }

  const L = solveIK2([-58, -428], left, 76, 74, running || recoil || tabi ? -1 : 1);
  const R = solveIK2([58, -428], right, 76, 74, right[1] > -348 && right[0] < 120 ? -1 : 1);

  g.save();
  g.translate(x, y);
  g.scale(dir * scale, scale);
  g.lineJoin = g.lineCap = 'round';

  if (shadow) {
    oval(g, 0, 2, 108, 13, 'rgba(3,5,14,0.42)');
    for (const leg of stance.legs) {
      if (leg.ankle[1] > -34) oval(g, leg.ankle[0] + 6, 1, 30, 5.5, 'rgba(2,4,10,0.62)');
    }
  }

  rick(g, {
    top: JUNJUN_OUTFIT.top,
    pants: JUNJUN_OUTFIT.pants,
    hairStyle: 'short',
    hair: JUNJUN_OUTFIT.hair,
  }, {
    stance: { ...stance, drawLegs: ctx => drawJunJunLegs(ctx, stance, barefoot) },
    L: { points: L, front: true },
    R: { points: R, front: true },
    propL(ctx) {
      drawJunJunBody(ctx, t, windSway);
      drawJunJunSleeve(ctx, L);
    },
    propR(ctx) {
      drawJunJunSleeve(ctx, R);
      ctx.save();
      ctx.translate(0, -452);
      ctx.rotate(tilt);
      oval(ctx, 0, -142, 82, 54, JUNJUN_OUTFIT.hair);
      ctx.restore();
    },
    headTilt,
    expr,
    look,
    blink,
    talk,
  });

  stance.apply(g);
  drawJunJunHair(g, tilt, expr, look, lookY, blink);

  // Left hand prop (tsinelas when sprinting)
  g.save();
  g.translate(...L[2]);
  if (prop === 'tsinelas' || barefoot) drawTsinelasInHand(g);
  drawHand(g);
  g.restore();

  // Right hand prop (flashlight or tricycle key)
  g.save();
  g.translate(...R[2]);
  if (prop === 'flashlight') {
    g.rotate(barrel);
    drawFlashlight(g, clamp(beam), beamLength);
  } else if (prop === 'key') {
    g.rotate(-angle);
    drawKeyInHand(g, withLeaf);
  }
  drawHand(g);
  g.restore();

  g.restore();

  const [ru, rv] = R[2];
  return {
    hand: toCanvas(ru, rv),
    head: toCanvas(90 * Math.sin(tilt), -452 - 90 * Math.cos(tilt)),
    lens: prop === 'flashlight'
      ? toCanvas(ru + LENS_X * Math.cos(barrel), rv + LENS_X * Math.sin(barrel))
      : null,
  };
}

/**
 * Distant dazed previous victim sitting slumped beside the coral-stone wall (Stakes shot #11)
 */
export function drawDazedVictim(g, { x = 0, y = 0, scale = 0.55, t = 0 } = {}) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const breathe = Math.sin(t * 1.4) * 2;
  // Shadow pool
  oval(g, 0, 8, 92, 16, 'rgba(0,0,0,0.62)');
  // Bent knees tucked in
  line(g, [[-26, -34], [-46, -92], [-18, -6]], '#10141c', 26);
  line(g, [[22, -32], [44, -88], [20, -4]], '#161b25', 26);
  // Slumped dark jacket torso
  shape(g, `M-52 ${-26 + breathe} Q-58 -155 -28 -188 H24 Q58 -152 50 ${-24 + breathe} Z`, '#1b222c', 6);
  // Arms hugging knees loosely
  line(g, [[-44, -158], [-58, -96], [-18, -76]], '#141922', 20);
  line(g, [[44, -156], [56, -94], [18, -76]], '#1a202c', 20);
  // Drooped pale round head staring blankly down
  oval(g, 0, -242 + breathe * 1.2, 58, 56, '#c8d0d6', 6);
  shape(g, 'M-56 -250 Q-58 -304 0 -308 Q58 -304 56 -248 Q30 -278 -28 -276 Z', '#171b22', 4);
  // Blank tiny stunned eyes
  oval(g, -16, -234 + breathe * 1.2, 8, 8, '#ffffff', 2.4);
  oval(g, -16, -234 + breathe * 1.2, 2.2, 2.2, '#0d1016');
  oval(g, 16, -234 + breathe * 1.2, 8, 8, '#ffffff', 2.4);
  oval(g, 16, -234 + breathe * 1.2, 2.2, 2.2, '#0d1016');
  stroke(g, `M-8 ${-214 + breathe * 1.2} h16`, '#1e2430', 3.5);
  g.restore();
}

/**
 * Seated 2D rider callback for drawTricycle({ view: 'side', rider: makeJunJunRider(...) }).
 * Draws Jun-Jun physically sitting on the TMX saddle, bent knees beside tank, hands on handlebar grip!
 * Coordinates match tricycle.js local units (saddle ~ [-76,-214], grip ~ [56,-290], peg ~ [-14,-92]).
 */
export function makeJunJunRider({ view = 'side', expr = 'focus', t = 0, look = 0.85, lookY = 0, breeze = 1 } = {}) {
  return (g, anchors = {}) => {
    if (view === 'front' || view === 'back') {
      const cx = anchors.x ?? (view === 'front' ? 82 : -82);
      const baseY = -126;
      g.save();
      g.translate(cx, baseY);
      g.scale(0.82, 0.82);
      const sway = Math.sin(t * 2.5) * 3 * breeze;
      // Legs straddling bike slightly hidden behind forks/tank
      line(g, [[-34, -108], [-44, -46]], INK, 22);
      line(g, [[-34, -108], [-44, -46]], JUNJUN_OUTFIT.pants, 15);
      line(g, [[34, -108], [44, -46]], INK, 22);
      line(g, [[34, -108], [44, -46]], JUNJUN_OUTFIT.pants, 15);
      // Mustard driver torso + raglan navy shoulders
      shape(g, 'M-44 -198 Q-48 -232 -18 -236 H18 Q48 -232 44 -198 L42 -118 Q0 -106 -42 -118 Z',
        JUNJUN_OUTFIT.top, 4.5);
      shape(g, 'M-42 -198 Q-46 -228 -22 -234 L-16 -198 Z M42 -198 Q46 -228 22 -234 L16 -198 Z',
        JUNJUN_OUTFIT.sleeve, 3);
      // White bimpo towel fluttering over left shoulder
      shape(g, `M-32 -232 L${-38 + sway} -156 Q-24 -150 ${-16 + sway * 0.6} -158 L-16 -228 Z`,
        JUNJUN_OUTFIT.bimpo, 3.2);
      stroke(g, `M${-35 + sway} -168 Q-24 -165 ${-17 + sway * 0.6} -169`, JUNJUN_OUTFIT.bimpoStripe, 2.8);
      // Outstretched arms holding wide handlebars
      line(g, [[-36, -214], [-58, -196], [-62, -184]], INK, 16);
      line(g, [[-36, -214], [-58, -196], [-62, -184]], JUNJUN_OUTFIT.skin, 10);
      line(g, [[36, -214], [58, -196], [62, -184]], INK, 16);
      line(g, [[36, -214], [58, -196], [62, -184]], JUNJUN_OUTFIT.skin, 10);
      // Crisp round head (back hair cap in back view, expressive white Ricks face in front view!)
      oval(g, 0, -280, 52, 48, view === 'back' ? JUNJUN_OUTFIT.hair : '#fffdf9', 4.5);
      if (view === 'front') {
        shape(g, 'M-51 -288 Q-54 -332 0 -336 Q54 -332 51 -286 Q28 -308 4 -304 Q-20 -312 -51 -288 Z',
          JUNJUN_OUTFIT.hair, 4);
        for (const s of [-1, 1]) {
          oval(g, s * 16, -276, 11, 11, '#fffdf9', 2.6);
          oval(g, s * 16, -276, 4.2, 4.2, '#1d1514');
        }
        stroke(g, 'M-26 -296 Q-14 -302 -6 -294 M6 -294 Q14 -302 26 -296', '#1d1514', 3);
        stroke(g, 'M-8 -258 Q0 -262 8 -258', '#1d1514', 2.6);
      } else {
        stroke(g, 'M-30 -272 Q0 -258 30 -272', 'rgba(140,205,230,0.45)', 2.4);
      }
      g.restore();
      return;
    }

    // SIDE VIEW seated driver! (Pelvis squarely on TMX saddle, feet on peg, hands on handlebar grip!)
    const [sx, sy] = anchors.seat ?? [-76, -214];
    const [gx, gy] = anchors.grip ?? [56, -290];
    const [fx, fy] = anchors.foot ?? [-14, -92];
    const bob = Math.sin(t * 14) * 1.6 * breeze;
    const flap = Math.sin(t * 16) * 8 * breeze;

    g.save();
    g.translate(0, bob);

    // 1. Far arm reaching forward to chrome handlebar
    line(g, [[sx + 26, sy - 86], [sx + 78, sy - 70], [gx + 4, gy + 2]], INK, 17);
    line(g, [[sx + 26, sy - 86], [sx + 78, sy - 70], [gx + 4, gy + 2]], JUNJUN_OUTFIT.skinShade, 11);

    // 2. Seated shorts thigh -> bent knee -> bare tan shin -> blue rubber tsinelas resting on footpeg!
    const knee = [sx + 68, sy + 14];
    line(g, [[sx + 4, sy - 4], knee], INK, 26);
    line(g, [[sx + 4, sy - 4], knee], JUNJUN_OUTFIT.pants, 18);
    line(g, [knee, [fx, fy - 4]], INK, 18);
    line(g, [knee, [fx, fy - 4]], JUNJUN_OUTFIT.skin, 12);
    // Rubber tsinelas on footpeg
    box(g, fx - 12, fy - 8, 36, 9, 3, JUNJUN_OUTFIT.tsinelasSole, 2.8);
    stroke(g, `M${fx - 6} ${fy - 7} Q${fx + 8} ${fy - 14} ${fx + 18} ${fy - 7}`, JUNJUN_OUTFIT.tsinelas, 3.6);

    // 3. Leaning driver torso (mustard shirt + faded slate raglan shoulder, tucked cleanly under canopy!)
    g.save();
    g.translate(sx + 18, sy + 2);
    g.scale(0.76, 0.76);
    g.rotate(0.22);
    shape(g, 'M-34 -88 Q-36 -110 -8 -114 H20 Q42 -110 38 -84 L32 2 Q0 14 -30 4 Z',
      JUNJUN_OUTFIT.top, 4.5);
    shape(g, 'M-22 -112 Q8 -116 32 -104 L28 -68 L-16 -72 Z', JUNJUN_OUTFIT.sleeve, 3);
    // Trailing white bimpo towel flapping in Bohol night breeze behind his shoulder!
    shape(g,
      `M-22 -106 Q${-46 - flap * 0.4} -94 ${-68 - flap} -74 L${-56 - flap} -58 ` +
      `Q${-34 - flap * 0.4} -74 -12 -88 Z`,
      JUNJUN_OUTFIT.bimpo, 3.4);
    stroke(g, `M${-58 - flap} -70 L${-48 - flap} -61`, JUNJUN_OUTFIT.bimpoStripe, 3.2);
    // Crisp round Ricks Clips white head + dark hair cap + eyes staring ahead down road!
    g.translate(18, -144);
    g.rotate(-0.18);
    oval(g, 0, 0, 48, 44, '#fffdf9', 4.6);
    shape(g,
      'M-48 -6 Q-54 -48 -4 -52 Q44 -54 50 -14 Q28 -30 8 -26 Q-14 -34 -34 -22 Q-42 -16 -48 -6 Z',
      JUNJUN_OUTFIT.hair, 4.2);
    stroke(g, 'M-34 -34 Q0 -48 34 -34', 'rgba(155,215,235,0.52)', 2.4);
    // Expressive eyes looking forward (shock/nervous/focus)
    const shock = expr === 'shock';
    oval(g, 14 + look * 4, -2 + lookY * 4, shock ? 11.5 : 9.5, shock ? 11.5 : 9.5, '#fffdf9', 2.4);
    oval(g, 18 + look * 4, -2 + lookY * 4, shock ? 4.4 : 3.8, shock ? 4.4 : 3.8, '#1d1514');
    oval(g, 33 + look * 3, -2 + lookY * 4, shock ? 10.5 : 8.5, shock ? 10.5 : 8.5, '#fffdf9', 2.4);
    oval(g, 36 + look * 3, -2 + lookY * 4, shock ? 4.0 : 3.4, shock ? 4.0 : 3.4, '#1d1514');
    if (shock) {
      oval(g, 26, 20, 7.5, 9.5, '#1d1514', 2);
      stroke(g, 'M4 -20 Q16 -28 24 -20 M28 -20 Q36 -26 42 -18', '#1d1514', 3);
    } else {
      stroke(g, 'M16 18 Q24 14 32 19', '#1d1514', 2.8);
      stroke(g, 'M6 -18 Q16 -22 24 -16 M28 -16 Q35 -20 42 -15', '#1d1514', 2.8);
    }
    g.restore();

    // 4. Near arm gripping handlebar cleanly (drawn on top of torso!)
    const sh = [sx + 18, sy - 86];
    const el = [sx + 50, sy - 58];
    line(g, [sh, el, [gx, gy]], INK, 18);
    line(g, [sh, el, [gx, gy]], JUNJUN_OUTFIT.skin, 11.5);
    line(g, [sh, [sh[0] + (el[0] - sh[0]) * 0.7, sh[1] + (el[1] - sh[1]) * 0.7]], INK, 24);
    line(g, [sh, [sh[0] + (el[0] - sh[0]) * 0.7, sh[1] + (el[1] - sh[1]) * 0.7]], JUNJUN_OUTFIT.sleeve, 17);
    oval(g, gx, gy, 8.5, 8.5, JUNJUN_OUTFIT.skin, 2.8);

    g.restore();
  };
}
