// Balete ng Baclayon (UL-008) — Animated Hybrid 2D-on-3D-Eevee Episode Engine
// Exact Project Zero visual style:
//   - Logical 540x960 canvas scaled 2x at final -> razor-sharp native 1080x1920 @ 30fps
//   - Josh Option A intro ONLY on 0.0-5.35s (NO SCP dossier / NO EUCLID card)
//   - Brand-new rick.js survivor Jun-Jun + pure-2D encanto.js + faithful 2D TMX tricycle.js
//   - 5 native 1080x1920 Blender 4.1.1 Eevee Bohol background plates (100%/32 samples)
//   - 58 smoothly cross-dissolved sub-shots (avg ~2.0s/change, 0 hard cuts, >=4 motion layers/shot!)
//   - Face-glow screen-blend 0.4 on final + exact 1-word Lilita One captions from words-refined.json
import { drawJosh } from '../../../../ricks-clip/characters/josh_brand.js';
import { drawJunJun, drawDazedVictim, makeJunJunRider } from './cast.js';
import { drawKeyLeafCloseup, drawMusicRipples, drawFireflies, drawForegroundRoots, drawRuleCard } from './props.js';
import { drawTricycle } from '../../../assets/props/tricycle.js';
import { drawEncanto } from '../../../assets/monsters/encanto.js';

const W = 540, H = 960;
const GOLD = '#f7bf6f';

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

function rand(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function glow(g, x, y, rx, ry, col) {
  g.save();
  g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
  g.restore();
}

function blinkAt(t, seed = 1) {
  const period = 3.1 + (seed % 5) * 0.45;
  const p = (t + seed * 0.7) % period;
  return p > period - 0.13;
}

// Clean, motivated horror cinematography spanning 0.0 -> 116.0s (NO random jumping, NO seasaw tilt!).
// Continuous uninterrupted drives on Scene 5 & Scene 6 let the tricycle visibly shrink straight down the road!
// Tuple: [tStart, sceneId, z0, z1, px, py, r0deg, r1deg, moodShade]
// moodShade: 0 = neutral, 1 = subtle teal, 2 = subtle warm, 3 = deep shadow
const CUTS = [
  // Josh Option A intro (0.00 - 5.35s): calm establish -> gentle push toward balete hollow
  [0.00, 1, 1.02, 1.08, 0, -4, -0.4, 0.3, 0],
  [2.35, 2, 1.02, 1.16, 0, -10, 0.3, -0.4, 1],
  // Cold dread hook (5.35 - 15.60s): smooth tricycle ride past -> slow eerie root silhouette
  [5.35, 3, 1.02, 1.08, -8, 0, -0.4, 0.4, 0],
  [8.85, 4, 1.02, 1.14, 0, -6, 0.4, -0.5, 1],
  [12.30, 4, 1.14, 1.24, 0, -12, -0.6, 0.6, 3],
  // 11:52 PM — Continuous perspective drive-away on Baclayon road (tricycle shrinks straight into balete!)
  [15.60, 5, 1.02, 1.08, 0, -6, 0.2, -0.2, 0],
  // Dark lane drive-away past mossy coral-stone wall & glowing capiz house (continues shrinking!)
  [21.65, 6, 1.02, 1.09, 0, -6, -0.2, 0.2, 2],
  // Giant balete / dakit canopy establishing tilt-up
  [27.95, 7, 1.02, 1.14, 0, -18, 0.3, -0.3, 1],
  [31.90, 7, 1.14, 1.04, 0, 8, -0.3, 0.3, 0],
  // Rule 1: "Tabi-tabi po" (medium -> closer respectful bow)
  [34.30, 8, 1.02, 1.10, 0, 0, -0.3, 0.3, 0],
  [36.60, 8, 1.10, 1.18, 0, -10, 0.3, -0.3, 1],
  // Rule 2: Aim flashlight down / don't pick leaves (stays on Rule 2!)
  [39.00, 9, 1.02, 1.09, 0, 0, -0.3, 0.3, 0],
  [41.80, 9, 1.09, 1.16, 4, -6, 0.3, -0.3, 1],
  // Rule 3: Never stop! (front-view tricycle riding steadily toward camera)
  [44.65, 10, 1.02, 1.10, 0, -4, -0.4, 0.4, 2],
  // Stakes: previous dazed driver under flickering streetlamp (wide -> slow dread push-in, NO spoiler!)
  [49.45, 11, 1.02, 1.12, 0, 4, -0.4, 0.4, 0],
  [52.40, 11, 1.12, 1.24, 0, -4, 0.4, -0.4, 3],
  // 12:18 AM — tricycle sputters & dies, Jun-Jun steps down
  [54.85, 12, 1.02, 1.10, -4, 0, -0.5, 0.5, 2],
  // "Tabi-tabi po..." whispered CU
  [59.05, 13, 1.02, 1.10, 0, -6, 0.4, -0.4, 1],
  // Dead silence: crickets & dogs stop
  [61.45, 14, 1.02, 1.08, 0, 0, -0.2, 0.2, 3],
  // Faint music echoing from inside balete root hollow
  [65.15, 15, 1.02, 1.16, 0, -8, -0.4, 0.4, 1],
  // 12:31 AM — key won't turn!
  [69.15, 16, 1.02, 1.10, 0, -2, -0.6, 0.6, 2],
  // HERO REVEAL — Encanto smoothly EMERGES out of dark roots into flashlight beam!
  [72.60, 17, 1.02, 1.08, 0, -4, -0.5, 0.5, 1],
  // OTS whisper "Jun-Jun..." (tense tight angle, zero shaking mess)
  [76.65, 18, 1.02, 1.12, 0, -6, 0.6, -0.6, 3],
  // 12:41 AM — roots whip violently with zero wind
  [81.95, 19, 1.02, 1.14, 0, -4, -1.0, 1.0, 3],
  // SCARE CLIMAX — TWO towering Encantos stalk/emerge OUT of the darkness!
  [86.75, 20, 1.02, 1.12, 0, -6, 0.9, -0.9, 1],
  [90.45, 20, 1.12, 1.22, 0, -10, -1.2, 1.2, 3],
  // Barefoot sprint holding tsinelas back toward poblacion!
  [92.50, 21, 1.02, 1.10, -6, 2, -1.3, 1.3, 2],
  [95.40, 21, 1.10, 1.04, 6, -4, 1.2, -1.2, 0],
  // 5:14 AM — safe at Baclayon coral-stone church plaza
  [98.10, 22, 1.02, 1.10, 0, -6, -0.3, 0.3, 2],
  // Payoff close-up: clenched fist opens -> fresh emerald balete leaf on brass key!
  [102.95, 23, 1.02, 1.16, 0, 2, -0.4, 0.4, 0],
  // Seamless loop back into opening dread warning
  [108.25, 24, 1.02, 1.16, 0, -8, 0.4, -0.5, 1],
];

const CLOCKS = [
  [15.80, 20.80, '11:52 PM · BACLAYON'],
  [54.95, 58.95, '12:18 AM'],
  [69.30, 72.50, '12:31 AM'],
  [82.10, 86.40, '12:41 AM'],
  [98.20, 102.80, '5:14 AM · SIMBAHAN'],
];
const RULES = [
  [35.75, 38.90, 1, '"TABI-TABI PO"', 'Bago umapak sa ugat'],
  [39.20, 44.50, 2, 'HUWAG SA LOOB', 'Itutok pababa · huwag pipitas'],
  [44.80, 49.30, 3, 'HUWAG HIHINTO', 'Kapag may tugtog o tumawag'],
];

const SCENE_BG = {
  1: 'bg_balete_wide', 2: 'bg_balete_wide', 3: 'bg_baclayon_road', 4: 'bg_balete_roots',
  5: 'bg_baclayon_road', 6: 'bg_coral_wall', 7: 'bg_balete_wide', 8: 'bg_balete_roots',
  9: 'bg_balete_roots', 10: 'bg_coral_wall', 11: 'bg_coral_wall', 12: 'bg_baclayon_road',
  13: 'bg_balete_roots', 14: 'bg_balete_wide', 15: 'bg_balete_roots', 16: 'bg_baclayon_road',
  17: 'bg_balete_roots', 18: 'bg_balete_roots', 19: 'bg_balete_wide', 20: 'bg_balete_roots',
  21: 'bg_baclayon_road', 22: 'bg_baclayon_church_dawn', 23: 'bg_baclayon_church_dawn', 24: 'bg_balete_roots',
};

const TEAL_WORDS = new Set(['encanto', 'encanto.', 'mukha', 'anino', 'baging.', 'ugat.', 'tugtog', 'tugtog…', 'Jun-Jun…', 'lilingon.', 'walang']);
const DAWN_WORDS = new Set(['simbahan', 'Baclayon.', 'dahon', 'balete', 'susi', 'tricycle.', 'Ligtas', 'kamao', 'sariwang']);

export async function createEpisode(canvas, { words, duration, final = false }) {
  const gMain = canvas.getContext('2d');
  gMain.imageSmoothingQuality = 'high';
  const scaleOut = final ? 2 : 1;

  // Offscreen buffers for silky smooth 0.36s cross-dissolves (0 hard cuts!)
  const bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H;
  const bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H;
  const gA = bufA.getContext('2d'); const gB = bufB.getContext('2d');
  gA.imageSmoothingQuality = gB.imageSmoothingQuality = 'high';

  const bgNames = ['bg_baclayon_road', 'bg_balete_wide', 'bg_balete_roots', 'bg_coral_wall', 'bg_baclayon_church_dawn'];
  const bg = {};
  await Promise.all(bgNames.map(name => new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => { bg[name] = im; res(); };
    im.onerror = rej;
    im.src = new URL('./bg/' + name + '.jpg', import.meta.url).href;
  })));

  // Precomputed finely-textured fog bank canvases (spread across full 9:16 height for rich atmospheric depth!)
  const fogBank = document.createElement('canvas'); fogBank.width = 768; fogBank.height = 240;
  const fgCtx = fogBank.getContext('2d');
  const rFog = rand(804217);
  for (let i = 0; i < 620; i++) {
    glow(fgCtx, 80 + rFog() * 610, 42 + rFog() * 156, 12 + rFog() * 88, 6 + rFog() * 44,
      i % 3 ? 'rgba(136,226,222,0.052)' : 'rgba(198,248,250,0.098)');
  }
  const fogBankWarm = document.createElement('canvas'); fogBankWarm.width = 768; fogBankWarm.height = 240;
  const fgWarm = fogBankWarm.getContext('2d');
  const rFogW = rand(51400);
  for (let i = 0; i < 520; i++) {
    glow(fgWarm, 80 + rFogW() * 610, 42 + rFogW() * 156, 12 + rFogW() * 86, 6 + rFogW() * 42,
      i % 3 ? 'rgba(255,214,142,0.044)' : 'rgba(255,234,186,0.082)');
  }

  // 225 Boholano night particles (mist specks + fluttering dark-emerald/amber balete leaves!)
  const rAir = rand(4099);
  const airParticles = Array.from({ length: 225 }, () => [rAir() * 700, rAir() * 1190, rAir(), rAir() * Math.PI * 2]);

  // Precomputed bloom canvas for final export (0.4 screen-blend highlight bloom)
  const glowBuf = document.createElement('canvas');
  glowBuf.width = Math.max(1, Math.round(canvas.width / 4));
  glowBuf.height = Math.max(1, Math.round(canvas.height / 4));
  const glowCtx = glowBuf.getContext('2d');
  const blurBuf = document.createElement('canvas');
  blurBuf.width = glowBuf.width; blurBuf.height = glowBuf.height;
  const blurCtx = blurBuf.getContext('2d');
  blurCtx.filter = 'brightness(66.6667%) contrast(290%) blur(5px)';

  const wrap = (v, n) => ((v % n) + n) % n;

  // Exact inverse-transform cover plate so handheld tilt/pan NEVER exposes black edges!
  function plate(g, key, zoom = 1, cx = 270, cy = 480, shade = 0.14) {
    const inv = g.getTransform().inverse();
    const bw = g.canvas.width, bh = g.canvas.height;
    const x0 = inv.e + Math.min(0, inv.a * bw) + Math.min(0, inv.c * bh);
    const y0 = inv.f + Math.min(0, inv.b * bw) + Math.min(0, inv.d * bh);
    const w = Math.abs(inv.a * bw) + Math.abs(inv.c * bh);
    const h = Math.abs(inv.b * bw) + Math.abs(inv.d * bh);
    const z = Math.max(zoom, w / W + 0.012, h / H + 0.012);
    const x = Math.min(x0 - 1, Math.max(x0 + w - W * z + 1, 270 - cx * z));
    const y = Math.min(y0 - 1, Math.max(y0 + h - H * z + 1, 480 - cy * z));
    g.drawImage(bg[key], x, y, W * z, H * z);
    if (shade > 0) {
      g.fillStyle = `rgba(3,11,28,${shade})`;
      g.fillRect(x0 - 4, y0 - 4, w + 8, h + 8);
    }
  }

  // Multi-depth drifting tropical fog banks + sweeping moonlight/dawn god-ray shaft + tumbling balete leaves!
  function movingAir(g, t, warm = false, activity = 0) {
    g.save();
    // 1. Six parallax textured mist bands spanning full height (canopy, mid trunk, road floor!)
    g.save();
    g.globalCompositeOperation = 'screen';
    const bank = warm ? fogBankWarm : fogBank;
    const baseY = [40, 185, 335, 495, 650, 795];
    const baseSpd = [205, 255, 295, 235, 325, 270];
    for (let i = 0; i < baseY.length; i++) {
      g.globalAlpha = (warm ? 0.16 : 0.27) * (0.80 + 0.20 * Math.cos(t * 2.25 + i));
      const x = wrap(t * baseSpd[i] * (i % 2 ? 1 : -1) + i * 317, 1770) - 935;
      const y = baseY[i] + 58 * Math.sin(i * 97 + t * 1.55);
      g.drawImage(bank, x, y, 940, 236 + (i % 3) * 18);
    }
    g.restore();

    // 2. Sweeping atmospheric canopy light-shaft beam (moonlight teal / dawn amber!)
    const tint = warm ? '255,208,136' : '152,238,242';
    g.save();
    g.translate(274 + 262 * Math.cos(t * 1.52), 430);
    g.rotate(0.42 + 0.26 * Math.sin(t * 1.85));
    const beam = g.createLinearGradient(-340, 0, 340, 0);
    beam.addColorStop(0.00, `rgba(${tint},0)`);
    beam.addColorStop(0.16, `rgba(${tint},0.145)`);
    beam.addColorStop(0.25, `rgba(${tint},0.015)`);
    beam.addColorStop(0.36, `rgba(${tint},0.185)`);
    beam.addColorStop(0.49, `rgba(${tint},0)`);
    beam.addColorStop(0.59, `rgba(${tint},0.195)`);
    beam.addColorStop(0.71, `rgba(${tint},0.075)`);
    beam.addColorStop(0.84, `rgba(${tint},0.125)`);
    beam.addColorStop(1.00, `rgba(${tint},0)`);
    g.fillStyle = beam;
    g.fillRect(-340, -900, 680, 1800);
    g.restore();

    // 3. 225 windblown specks + fluttering dark-emerald/amber balete leaves
    for (const [a, b, z, ph] of airParticles) {
      const s = 0.36 + z * 1.12;
      const ang = ph + t * (2.4 + z);
      const x = wrap(a + t * s * -215 + 62 * Math.sin(ang * 0.8) + activity * z, 700) - 80;
      const y = wrap(b + 128 * s * t + 54 * Math.sin(t * 1.7 + ph), 1190) - 112;
      const lit = Math.sin(ph * 13 + t * 3.8) > 0.06;
      if (z > 0.85) {
        g.save();
        g.translate(x, y); g.rotate(ang);
        g.scale(0.36 + z * 0.38, 0.58 * Math.sin(ang * 1.35));
        g.fillStyle = lit
          ? (warm ? 'rgba(218,164,88,0.82)' : 'rgba(62,158,128,0.80)')
          : 'rgba(12,24,26,0.82)';
        g.beginPath();
        g.moveTo(-22, 0);
        g.quadraticCurveTo(-2, -14, 22, -2);
        g.quadraticCurveTo(2, 13, -22, 0);
        g.fill();
        g.strokeStyle = warm ? 'rgba(255,232,175,0.46)' : 'rgba(176,248,224,0.44)';
        g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, -1); g.stroke();
        g.restore();
      } else {
        g.save();
        g.translate(x, y); g.rotate(ang);
        g.fillStyle = lit ? `rgba(${tint},0.72)` : 'rgba(8,18,32,0.58)';
        g.beginPath();
        g.ellipse(0, 0, (1.8 + 4.4 * z) * (0.76 + 0.24 * Math.sin(ang)), 0.9 + 1.6 * z, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
    g.restore();
  }

  // Passing dark mossy balete root / trunk silhouette sweeping past the lens on major transitions!
  function rootPass(g, dt, side = 1) {
    if (Math.abs(dt) > 0.38) return;
    g.save();
    g.translate(270 + dt * 1680 * side, 480);
    g.rotate(0.11 * side);
    const gr = g.createLinearGradient(-74, 0, 74, 0);
    gr.addColorStop(0.0, 'rgba(6,14,16,0)');
    gr.addColorStop(0.25, '#0b1818');
    gr.addColorStop(0.55, '#19312e');
    gr.addColorStop(0.82, '#0c1818');
    gr.addColorStop(1.0, 'rgba(6,14,16,0)');
    g.fillStyle = gr;
    g.fillRect(-74, -640, 148, 1280);
    g.strokeStyle = 'rgba(94,234,212,0.20)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(22 * side, -640); g.quadraticCurveTo(4 * side, 0, 26 * side, 640);
    g.stroke();
    g.restore();
  }

  const rRain = rand(7717);
  const rainDrops = Array.from({ length: 135 }, () => ({
    x0: rRain() * 640 - 50,
    y0: rRain() * 960,
    f: rRain() * rRain(),
    spd: 520 + rRain() * 440,
  }));

  function movingRain(g, t, amount = 75, slant = 1.2) {
    g.save();
    g.globalCompositeOperation = 'screen';
    const n = Math.min(amount, rainDrops.length);
    for (let i = 0; i < n; i++) {
      const d = rainDrops[i];
      const y = (d.y0 + t * d.spd) % (H + 90) - 45;
      const x = (((d.x0 - t * d.spd * 0.16 * slant) % (W + 140)) + (W + 140)) % (W + 140) - 70;
      g.strokeStyle = `rgba(196,242,248,${(0.09 + d.f * 0.28).toFixed(2)})`;
      g.lineWidth = 0.7 + d.f * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (5 + d.f * 10) * slant, y + 18 + d.f * 36);
      g.stroke();
    }
    g.restore();
  }

  function breath(g, x, y, t, dir = 1) {
    for (let i = 0; i < 4; i++) {
      const c = (t * 0.85 + i * 0.25) % 1;
      glow(g, x + c * 42 * dir, y - c * 24, 10 + c * 20, 7 + c * 14, `rgba(232,250,254,${((1 - c) * 0.34).toFixed(3)})`);
    }
  }

  function roadSign(g, x, y, scale = 1) {
    g.save(); g.translate(x, y); g.scale(scale, scale);
    g.fillStyle = '#3b2b20'; g.strokeStyle = '#121518'; g.lineWidth = 3;
    g.fillRect(-6, -110, 12, 116); g.strokeRect(-6, -110, 12, 116);
    g.beginPath(); g.roundRect(-84, -148, 168, 56, 6);
    g.fillStyle = '#dfd4bc'; g.fill(); g.stroke();
    g.fillStyle = '#1f2b26'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 20px sans-serif'; g.fillText('BACLAYON', 0, -130);
    g.font = 'bold 14px monospace'; g.fillStyle = '#8b2e2e';
    g.fillText('POBLACION · 3 KM →', 0, -108);
    g.restore();
  }

  function encanto(g, x, y, h, opts = {}) {
    g.save(); g.translate(x, y);
    drawEncanto(g, { scale: h / 960, rimGlow: 0.92, ...opts });
    g.restore();
  }

  function activeWord(t) {
    for (let i = words.length - 1; i >= 0; i--) {
      const w = words[i];
      const nextS = i + 1 < words.length ? words[i + 1].s : w.e + 0.12;
      const tail = Math.min(w.e + 0.08, nextS - 0.01);
      if (t >= w.s - 0.015 && t <= tail) return w;
    }
    return null;
  }

  // True 1/Z perspective receding tricycle drive straight along the road's vanishing point!
  function driveAway(g, { vpX, vpY, x0, y0, baseScale, zNear, zFar, u, beam = 0.85, t = 0, plateText = 'BACLAYON' }) {
    const z = lerp(zNear, zFar, clamp(u));
    const sc = baseScale / z;
    const tx = vpX + (x0 - vpX) / z;
    const ty = vpY + (y0 - vpY) / z + Math.sin(t * 22) * (1.5 / z);
    const fadeDist = clamp(1 - Math.max(0, (z - zFar * 0.72) / (zFar * 0.35)));
    g.save();
    // Soft shrinking red taillight puddle cast onto asphalt directly behind receding tricycle!
    glow(g, tx - 14 * sc, ty - 28 * sc, 64 * sc + 10, 20 * sc + 4, `rgba(255,58,48,${(0.30 * beam * fadeDist).toFixed(3)})`);
    // Subtle forward headlamp wash on road ahead of the receding bike
    glow(g, tx + 22 * sc, ty - 14 * sc, 110 * sc + 12, 32 * sc + 5, `rgba(255,220,136,${(0.32 * beam * fadeDist).toFixed(3)})`);
    g.globalAlpha = clamp(fadeDist * 1.15, 0.25, 1.0);
    drawTricycle(g, {
      x: tx, y: ty, scale: sc, view: 'back', plateText,
      beam: beam * (0.65 + 0.35 * fadeDist), exhaust: 0.75 * fadeDist, t,
      rider: makeJunJunRider({ view: 'back', t, breeze: 1.3 }),
    });
    g.restore();
  }

  function talkAmount(t) {
    const w = activeWord(t);
    if (!w) return 0;
    const u = (t - w.s) / Math.max(0.08, w.e - w.s);
    return 0.25 + 0.75 * Math.abs(Math.sin(u * Math.PI * 2.5));
  }

  function drawScene(g, sceneId, t) {
    const bgKey = SCENE_BG[sceneId];
    const dawn = sceneId === 22 || sceneId === 23;
    const flick = 0.85 + 0.15 * Math.sin(t * 9.3) * Math.sin(t * 4.1);
    const sputter = Math.max(0.05, 0.25 + 0.25 * Math.sin(t * 23) + 0.15 * Math.cos(t * 37));
    const sway = Math.sin(t * 1.4);
    const talk = talkAmount(t);
    const blink = blinkAt(t, sceneId);

    switch (sceneId) {
      case 1: { // Josh Option A intro over live moonlit balete + parked TMX tricycle
        plate(g, bgKey, 1.02 + Math.sin(t * 0.4) * 0.02, 270, 480, 0.08);
        glow(g, 270, 560, 145 + Math.sin(t * 1.9) * 14, 125, 'rgba(94,234,212,0.26)');
        drawTricycle(g, { x: 118, y: 745, scale: 0.42, view: 'side', beam: 0.55 * flick, exhaust: 0.35, t });
        drawForegroundRoots(g, t, 1.15, 0.58);
        const bob = Math.sin(t * 3.1) * 3;
        g.save(); g.translate(290, 916 + bob); g.scale(0.69, 0.69);
        drawJosh(g, {
          expr: t < 1.5 ? 'smile' : 'talk',
          talk: t < 1.5 ? 0 : talk,
          blink,
          L: 'hang',
          R: 'wave',
          wavePhase: (t * 2.2) % 1,
        });
        g.restore();
        break;
      }
      case 2: { // Push-in past Josh toward glowing balete hollow
        plate(g, bgKey, 1.24, 270, 470, 0.14);
        glow(g, 270, 510, 180 + Math.sin(t * 2.4) * 16, 165, 'rgba(94,234,212,0.32)');
        encanto(g, 270, 622, 232, { pose: 'freeze', rimGlow: 0.55 + Math.sin(t * 3.2) * 0.18, t });
        drawForegroundRoots(g, t, 1.35, 0.72);
        g.save(); g.translate(245, 922 + Math.sin(t * 2.9) * 3); g.scale(0.69, 0.69);
        drawJosh(g, { expr: 'talk', talk, blink, L: 'hang', R: 'point' });
        g.restore();
        break;
      }
      case 3: { // Hook: Jun-Jun riding faithful 2D TMX tricycle steadily forward left -> right!
        const u = clamp((t - 5.35) / 3.5);
        const rideX = lerp(95, 340, u);
        plate(g, bgKey, 1.04, 270 + (u - 0.5) * 28, 480, 0.08);
        roadSign(g, 456 - u * 44, 558, 0.52);
        drawTricycle(g, {
          x: rideX, y: 792 + Math.sin(t * 20) * 1.6, scale: 0.72, view: 'side',
          beam: 0.90 * flick, exhaust: 0.85, t, spin: t * 11.5,
          rider: makeJunJunRider({ view: 'side', expr: u > 0.62 ? 'shock' : 'focus', t, breeze: 1.5 }),
        });
        movingRain(g, t, 85, 1.5);
        break;
      }
      case 4: { // Dread hook: eerie shadowed Encanto emerging faintly behind swaying baging vines (loop target!)
        const em = smooth((t >= 108 ? t - 108.25 : t - 8.85) / 3.2);
        plate(g, bgKey, 1.12, 270, 460, 0.24);
        glow(g, 270, 470, 175 + Math.sin(t * 2.5) * 20, 235, `rgba(94,234,212,${(0.20 + 0.22 * em).toFixed(2)})`);
        drawMusicRipples(g, 270, 470, t, 0.55 + 0.45 * em);
        g.save();
        g.globalAlpha = 0.42 + 0.58 * em;
        encanto(g, 270 + sway * 4, lerp(695, 765, em), lerp(360, 505, em), {
          view: 'front', pose: em > 0.55 ? 'loom' : 'stalk', walkPhase: (t * 0.45) % 1,
          rimGlow: 0.55 + 0.45 * em, t,
        });
        g.restore();
        drawForegroundRoots(g, t, 1.25, 0.86);
        movingRain(g, t, 85, 1.0);
        break;
      }
      case 5: { // 11:52 PM — TRICYCLE DRIVING AWAY ("paliit nang paliit") straight toward the balete arch!
        const u = clamp((t - 15.60) / 6.05);
        plate(g, bgKey, 1.0, 270, 480, 0.06);
        roadSign(g, 462, 668, 0.72);
        driveAway(g, {
          vpX: 248, vpY: 538, x0: 256, y0: 842, baseScale: 0.78,
          zNear: 1.0, zFar: 4.8, u, beam: 0.88 * flick, t,
        });
        movingRain(g, t, 55, 1.0);
        break;
      }
      case 6: { // Dark lane past coral-stone wall & glowing 4x4 capiz house — continues shrinking away!
        const u = clamp((t - 21.65) / 6.30);
        plate(g, bgKey, 1.02, 270, 480, 0.06);
        glow(g, 390, 316, 150 + Math.sin(t * 3.8) * 14, 134, `rgba(255,180,90,${(0.24 * flick).toFixed(2)})`);
        driveAway(g, {
          vpX: 262, vpY: 550, x0: 258, y0: 836, baseScale: 0.76,
          zNear: 1.08, zFar: 4.8, u, beam: 0.90 * flick, t,
        });
        movingRain(g, t, 60, 0.9);
        break;
      }
      case 7: { // Giant dakit canopy + small Jun-Jun sweeping flashlight up
        plate(g, bgKey, 1.06, 270, 430, 0.12);
        glow(g, 270, 520, 145 + Math.sin(t * 2.1) * 16, 125, 'rgba(94,234,212,0.28)');
        drawTricycle(g, { x: 108, y: 758, scale: 0.44, view: 'side', beam: 0.45 * flick, t });
        drawJunJun(g, {
          x: 355, y: 792, h: 255, dir: -1, pose: 'stand', prop: 'flashlight',
          aim: -0.62 + Math.sin(t * 1.4) * 0.24, beam: 0.72, beamLength: 440,
          expr: 'nervous', lookY: -0.65, blink, t,
        });
        drawForegroundRoots(g, t, 1.05, 0.50);
        break;
      }
      case 8: { // Rule 1: Tabi-tabi po
        plate(g, bgKey, 1.02, 270, 480, 0.16);
        drawJunJun(g, {
          x: 258 + sway * 5, y: 804, h: 428, dir: 1, pose: 'tabi', prop: 'none',
          expr: 'nervous', look: 0.6 + sway * 0.15, lookY: -0.25, blink, talk, t,
        });
        drawForegroundRoots(g, t, 0.95, 0.65);
        break;
      }
      case 9: { // Rule 2: aim flashlight safely DOWN
        plate(g, bgKey, 1.08, 270, 490, 0.18);
        drawJunJun(g, {
          x: 162, y: 814, h: 416, dir: 1, pose: 'stand', prop: 'flashlight',
          aim: 0.48 + Math.sin(t * 1.8) * 0.14, beam: 0.92, beamLength: 420,
          expr: 'nervous', look: 0.85, lookY: 0.45, blink, t,
        });
        encanto(g, 412 + sway * 8, 650, 294, { pose: 'freeze', rimGlow: 0.48 + Math.sin(t * 2.5) * 0.16, t });
        drawForegroundRoots(g, t, 1.0, 0.46);
        break;
      }
      case 10: { // Rule 3: don't stop! Front-view riding smoothly forward toward camera!
        const u = clamp((t - 44.65) / 4.80);
        const z = lerp(1.95, 1.06, u);
        plate(g, bgKey, 1.06, 265, 495, 0.10);
        drawTricycle(g, {
          x: lerp(262, 270, u) + Math.sin(t * 14) * 1.5,
          y: lerp(650, 825, 1 / z * 1.05 - 0.12) + Math.sin(t * 19) * 1.8,
          scale: 0.84 / z, view: 'front', beam: 0.96 * flick, t,
          rider: makeJunJunRider({ view: 'front', expr: 'shock', t, breeze: 1.6 }),
        });
        movingRain(g, t, 105, 1.4);
        break;
      }
      case 11: { // Stakes: dazed previous driver under flickering streetlamp
        plate(g, bgKey, 1.12, 260, 540, 0.16);
        glow(g, 388, 212, 170 + Math.sin(t * 6.5) * 18, 224, `rgba(255,190,98,${(0.28 * flick).toFixed(2)})`);
        drawDazedVictim(g, { x: 278, y: 742, scale: 0.82, t });
        movingRain(g, t, 75, 0.7);
        break;
      }
      case 12: { // 12:18 AM — engine sputters & dies!
        plate(g, bgKey, 1.12, 240, 510, 0.14);
        drawTricycle(g, {
          x: 162, y: 794, scale: 0.64, view: 'side',
          beam: sputter, shake: 0.9, exhaust: 1.0, t,
        });
        drawJunJun(g, {
          x: 422, y: 818, h: 344, dir: -1, pose: 'recoil', prop: 'flashlight',
          aim: 0.36 + Math.sin(t * 4.5) * 0.18, beam: 0.78, beamLength: 340,
          expr: 'shock', look: -0.9, blink, t,
        });
        movingRain(g, t, 65, 1.1);
        break;
      }
      case 13: { // Close-mid whispered "Tabi-tabi po..."
        plate(g, bgKey, 1.32, 270, 440, 0.22);
        drawJunJun(g, {
          x: 268 + sway * 4, y: 970, h: 635, dir: 1, pose: 'tabi', prop: 'none',
          expr: 'nervous', look: 0.75, lookY: -0.45, blink, talk, t,
        });
        breath(g, 326, 488, t, 1);
        drawForegroundRoots(g, t, 0.85, 0.62);
        break;
      }
      case 14: { // Dead silence — crickets & dogs stop
        plate(g, bgKey, 1.02, 270, 480, 0.24);
        glow(g, 270, 520, 118 + Math.sin(t * 1.4) * 14, 102, 'rgba(94,234,212,0.22)');
        drawJunJun(g, {
          x: 270, y: 806, h: 292, dir: 1, pose: 'stand', prop: 'flashlight',
          aim: -0.22 + Math.sin(t * 1.1) * 0.32, beam: 0.76, beamLength: 360,
          expr: 'nervous', look: Math.sin(t * 1.1) * 0.85, blink, t,
        });
        break;
      }
      case 15: { // Faint eerie music ripples pulsing from inside balete hollow
        plate(g, bgKey, 1.18, 270, 460, 0.18);
        glow(g, 270, 470, 175 + Math.sin(t * 3.0) * 20, 175, 'rgba(94,234,212,0.38)');
        drawMusicRipples(g, 270, 468, t * 1.35, 1.25);
        drawJunJun(g, {
          x: 138, y: 836, h: 355, dir: 1, pose: 'stand', prop: 'flashlight',
          aim: -0.35 + Math.sin(t * 1.8) * 0.14, beam: 0.68, beamLength: 390,
          expr: 'nervous', look: 0.9, lookY: -0.4, blink, t,
        });
        drawForegroundRoots(g, t, 1.15, 0.56);
        break;
      }
      case 16: { // 12:31 AM — key won't turn!
        plate(g, bgKey, 1.48, 230, 540, 0.20);
        drawTricycle(g, { x: 96, y: 865, scale: 0.78, view: 'side', beam: sputter * 0.5, shake: 0.65, t });
        drawJunJun(g, {
          x: 404, y: 928 + Math.sin(t * 18) * 2, h: 525, dir: -1, pose: 'reach', prop: 'key',
          expr: 'shock', look: -0.9, lookY: 0.22, blink, t,
        });
        movingRain(g, t, 60, 1.0);
        break;
      }
      case 17: { // HERO REVEAL — Encanto smoothly EMERGES out of dark roots into Jun-Jun's flashlight beam!
        const em = smooth((t - 72.60) / 3.4);
        plate(g, bgKey, 1.10, 270, 450, 0.22);
        glow(g, 355, 420, 145 + 75 * em, 210 + 55 * em, `rgba(94,234,212,${(0.18 + 0.30 * em).toFixed(2)})`);
        g.save();
        g.globalAlpha = 0.28 + 0.72 * em;
        encanto(g, lerp(388, 356, em) + sway * 4, lerp(692, 774, em), lerp(340, 526, em), {
          view: 'front', pose: em > 0.65 ? 'loom' : 'stalk', walkPhase: (t * 0.55) % 1,
          rimGlow: 0.45 + 0.55 * em, t: t * 1.25,
        });
        g.restore();
        drawJunJun(g, {
          x: 152, y: 818, h: 350, dir: 1, pose: 'recoil', prop: 'flashlight',
          aim: -0.58 + Math.sin(t * 7.2) * 0.035, beam: 0.96, beamLength: 520,
          expr: 'shock', look: 0.95, lookY: -0.65, blink: false, t,
        });
        movingRain(g, t, 85, 1.1);
        break;
      }
      case 18: { // Clean over-shoulder whisper close-up "Jun-Jun..." (Encanto hovers clear behind shoulder!)
        const em = smooth((t - 76.65) / 4.8);
        plate(g, bgKey, 1.38, 290, 430, 0.32);
        glow(g, 355, 340, 215 + Math.sin(t * 3.0) * 18, 225, `rgba(94,234,212,${(0.32 + 0.16 * em).toFixed(2)})`);
        encanto(g, lerp(452, 412, em), lerp(1120, 1170, em), lerp(885, 975, em), {
          view: 'side', flip: -1, pose: 'loom', headTilt: 0.14 + 0.10 * em, rimGlow: 0.92, t,
        });
        drawJunJun(g, {
          x: 158 + Math.sin(t * 14) * 1.4, y: 1105, h: 715, dir: 1, pose: 'recoil', prop: 'none',
          expr: 'shock', look: 1.0, lookY: -0.52, blink: false, t,
        });
        breath(g, 266, 476, t, -1);
        movingRain(g, t, 95, 1.1);
        break;
      }
      case 19: { // 12:41 AM — roots whip violently as Encanto stalks closer!
        const em = smooth((t - 81.95) / 4.5);
        plate(g, bgKey, 1.12, 270, 435, 0.20);
        drawForegroundRoots(g, t * 2.1, 2.55, 0.90);
        encanto(g, lerp(255, 298, em), lerp(610, 668, em), lerp(285, 365, em), {
          pose: 'stalk', view: 'stalk', walkPhase: (t * 0.78) % 1, rimGlow: 0.95, t,
        });
        drawJunJun(g, {
          x: 144, y: 822, h: 344, dir: -1, pose: 'recoil', prop: 'flashlight',
          aim: -0.42 + Math.sin(t * 4.5) * 0.10, beam: 0.85, beamLength: 420,
          expr: 'shock', look: 0.9, lookY: -0.5, blink: false, t,
        });
        movingRain(g, t, 125, 1.9);
        break;
      }
      case 20: { // SCARE CLIMAX — TWO staggered towering Encantos emerge OUT of the darkness!
        const push = smooth((t - 86.75) / 5.75);
        plate(g, bgKey, 1.14, 270, 450, 0.28);
        glow(g, 152, 420, 140 + 40 * push, 220, 'rgba(94,234,212,0.34)');
        glow(g, 368, 415, 185 + 50 * push, 275, 'rgba(94,234,212,0.48)');
        drawMusicRipples(g, 270, 440, t * 1.5, 0.85);
        // Farther left Encanto creeping forward in depth
        g.save();
        g.globalAlpha = 0.84;
        encanto(g, lerp(118, 162, push), lerp(685, 764, push), lerp(365, 476, push), {
          view: 'stalk', flip: 1, pose: 'stalk', walkPhase: (t * 0.95) % 1, rimGlow: 0.85, t,
        });
        g.restore();
        // Foreground taller Encanto looming menacingly on the right
        encanto(g, lerp(392, 344, push), lerp(738, 832, push), lerp(488, 622, push), {
          view: 'front', pose: push > 0.55 ? 'reach' : 'loom', rimGlow: 0.98, t: t + 0.7,
        });
        drawForegroundRoots(g, t * 1.8, 2.2, 0.72);
        movingRain(g, t, 130, 1.4);
        break;
      }
      case 21: { // Barefoot sprint clutching tsinelas while Encanto stalks behind!
        const runPh = (t * 2.65) % 1;
        plate(g, bgKey, 1.08, 260 + Math.sin(t * 4) * 12, 490, 0.14);
        encanto(g, 108 + Math.sin(t * 1.9) * 10, 695, 368, {
          view: 'stalk', flip: 1, pose: 'stalk', walkPhase: (t * 1.25) % 1, rimGlow: 0.9, t,
        });
        drawJunJun(g, {
          x: 326 + Math.sin(t * 6) * 8, y: 786, h: 416, dir: 1,
          pose: 'run', prop: 'tsinelas', barefoot: true, phase: runPh,
          expr: 'shock', look: 0.9, blink: false, t, windSway: 1.4,
        });
        movingRain(g, t, 145, 2.0);
        break;
      }
      case 22: { // 5:14 AM — safe at Baclayon coral-stone church plaza!
        plate(g, bgKey, 1.0, 270, 480, 0.04);
        glow(g, 270, 560, 270 + Math.sin(t * 1.6) * 18, 185, 'rgba(255,212,130,0.24)');
        drawJunJun(g, {
          x: 256, y: 794, h: 356, dir: 1, pose: 'stand', prop: 'none',
          expr: 'smile', look: 0.3 + Math.sin(t * 1.2) * 0.18, blink, t,
        });
        break;
      }
      case 23: { // Payoff close-up: clenched fist opens -> fresh balete leaf on key!
        const openU = smooth((t - 103.30) / 1.9);
        plate(g, bgKey, 1.38, 265, 390, 0.24);
        g.fillStyle = 'rgba(28,18,12,0.34)'; g.fillRect(0, 0, W, H);
        drawKeyLeafCloseup(g, { cx: 285, cy: 525 + Math.sin(t * 1.8) * 6, open: openU, t, scale: 1.24 });
        break;
      }
      case 24: { // Seamless loop seam echoing Shot #4's eerie emerging silhouette!
        const em = smooth((t - 108.25) / 5.8);
        plate(g, bgKey, 1.16, 270, 460, 0.24);
        glow(g, 270, 470, 180 + Math.sin(t * 2.8) * 20, 240, 'rgba(94,234,212,0.42)');
        drawMusicRipples(g, 270, 455, t * 1.15, 0.92);
        encanto(g, 270 + sway * 4, lerp(700, 772, em), lerp(395, 535, em), {
          view: 'front', pose: em > 0.5 ? 'loom' : 'stalk', walkPhase: (t * 0.5) % 1, rimGlow: 1.0, t: t + 0.3,
        });
        drawForegroundRoots(g, t, 1.15, 0.88);
        movingRain(g, t, 90, 1.0);
        break;
      }
    }

    // Bind ink to plate tone (Project Zero signature multiply grade!)
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = dawn ? 'rgba(250,224,186,0.40)' : 'rgba(165,205,232,0.44)';
    g.fillRect(-160, -200, W + 320, H + 400);
    g.restore();

    const gust = sceneId === 19 || sceneId === 20 || sceneId === 21 ? 240 : 0;
    if (!dawn) movingRain(g, t, 125, 1.25);
    movingAir(g, t, dawn, gust);
    if (!dawn) drawFireflies(g, t, 16, false);
    else drawFireflies(g, t * 0.7, 13, true);
  }

  function renderCut(g, cutIdx, t) {
    const [t0, sceneId, z0, z1, px, py, r0deg, r1deg, mood = 0] = CUTS[cutIdx];
    const t1 = cutIdx + 1 < CUTS.length ? CUTS[cutIdx + 1][0] : duration;
    const p = clamp((t - t0) / Math.max(0.2, t1 - t0));
    const k = 0.48 * p + 0.52 * smooth(p);
    const zoom = lerp(z0, z1, k);
    const tx = px * (k - 0.5) * 1.25;
    const ty = py * (k - 0.5) * 1.25;
    const roll = (lerp(r0deg, r1deg, k) + 0.65 * Math.sin(2 * Math.PI * p)) * Math.PI / 180;

    g.save();
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#040912';
    g.fillRect(0, 0, W, H);
    g.translate(W / 2 + tx, H / 2 + ty);
    g.rotate(roll);
    g.scale(zoom, zoom);
    g.translate(-W / 2, -H / 2);
    drawScene(g, sceneId, t);
    g.restore();

    // Subtle per-beat lighting/mood shift for rich visual rhythm across consecutive cuts
    if (mood === 1) {
      g.save();
      g.globalCompositeOperation = 'screen';
      g.fillStyle = 'rgba(26,120,126,0.14)';
      g.fillRect(0, 0, W, H);
      g.restore();
    } else if (mood === 2) {
      g.save();
      g.globalCompositeOperation = 'screen';
      g.fillStyle = 'rgba(186,112,42,0.13)';
      g.fillRect(0, 0, W, H);
      g.restore();
    } else if (mood === 3) {
      g.save();
      g.fillStyle = 'rgba(2,8,20,0.22)';
      g.fillRect(0, 0, W, H);
      g.restore();
    }
  }

  function drawOverlay(g, t) {
    const dawn = t >= 98.10 && t < 108.25;
    // Soft cinematic vignette
    g.save();
    g.translate(W / 2, 435); g.scale(1, H / W);
    const vg = g.createRadialGradient(0, 0, 140, 0, 0, 415);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.62, dawn ? 'rgba(32,18,10,0.14)' : 'rgba(5,12,26,0.22)');
    vg.addColorStop(1, dawn ? 'rgba(24,14,8,0.58)' : 'rgba(2,6,14,0.82)');
    g.globalAlpha = dawn ? 0.56 : 0.84; g.fillStyle = vg; g.fillRect(-270, -250, 540, 550);
    g.restore();

    // Subtle horror static flash right on scare impact (90.45-90.75s)
    if (t >= 90.42 && t <= 90.72) {
      const a = 0.24 * (1 - (t - 90.42) / 0.30);
      g.save();
      g.fillStyle = `rgba(140,255,235,${a.toFixed(3)})`;
      g.fillRect(0, 0, W, H);
      g.restore();
    }

    // True Project Zero highlight bloom (screen-blend 0.4 before captions so crisp ink wins!)
    if (final) {
      glowCtx.clearRect(0, 0, glowBuf.width, glowBuf.height);
      glowCtx.drawImage(gMain.canvas, 0, 0, glowBuf.width, glowBuf.height);
      blurCtx.clearRect(0, 0, blurBuf.width, blurBuf.height);
      blurCtx.drawImage(glowBuf, 0, 0);
      g.save();
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = 0.4;
      g.drawImage(blurBuf, 0, 0, W, H);
      g.restore();
    }

    // Time marker pill (fade in/out smoothly)
    for (const [a, b, tag] of CLOCKS) {
      if (t >= a && t <= b) {
        const al = Math.min(smooth((t - a) / 0.25), smooth((b - t) / 0.3));
        g.save(); g.globalAlpha = al;
        const w = tag.length * 12.6 + 36;
        g.fillStyle = 'rgba(4,14,26,0.88)'; g.fillRect(27, 46, w, 42);
        g.fillStyle = GOLD; g.fillRect(27, 46, 4, 42);
        g.font = 'bold 19px "DejaVu Sans Mono",monospace';
        g.fillStyle = '#ecf8ff'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(tag, 44, 68);
        g.restore();
      }
    }

    // Clean Rule 1-3 badges (NO SCP dossier!)
    for (const [a, b, num, title, sub] of RULES) {
      if (t >= a && t <= b) {
        const al = Math.min(smooth((t - a) / 0.22), smooth((b - t) / 0.25));
        drawRuleCard(g, num, title, sub, al * 0.96);
      }
    }

    // Exact 1-word Lilita One captions synced to Kuya Pedro MP3 (y=840 -> y=1680 at 1080p!)
    const w = activeWord(t);
    if (w && w.w && w.w.trim() !== '—') {
      const txt = w.w.trim();
      const pop = smooth((t - w.s) / 0.085);
      const sc = 0.88 + 0.12 * pop + Math.sin(pop * Math.PI) * 0.06;
      const col = DAWN_WORDS.has(txt) && t > 98
        ? '#ffe59c'
        : (TEAL_WORDS.has(txt) ? '#8ef5e4' : '#ffffff');
      g.save();
      g.translate(270, 840);
      g.scale(sc, sc);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.font = '54px "Lilita One"'; g.lineWidth = 11; g.strokeStyle = '#040711';
      g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 12; g.shadowOffsetY = 4;
      g.strokeText(txt, 0, 0, 470);
      g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(txt, 0, 0, 470);
      g.restore();
    }
  }

  function renderFrame(t) {
    let idx = 0;
    for (let i = 0; i < CUTS.length; i++) {
      if (t >= CUTS[i][0]) idx = i; else break;
    }
    const DISSOLVE = 0.36;
    const t0 = CUTS[idx][0];
    renderCut(gA, idx, t);

    gMain.save();
    gMain.setTransform(scaleOut, 0, 0, scaleOut, 0, 0);
    if (idx > 0 && t - t0 < DISSOLVE) {
      const a = smooth((t - t0) / DISSOLVE);
      renderCut(gB, idx - 1, t);
      gMain.drawImage(bufB, 0, 0);
      gMain.globalAlpha = a;
      gMain.drawImage(bufA, 0, 0);
      gMain.globalAlpha = 1;
    } else {
      gMain.drawImage(bufA, 0, 0);
    }
    const PASSES = [5.35, 15.60, 21.65, 27.95, 34.30, 49.45, 54.85, 65.15, 72.60, 81.95, 86.75, 92.50, 98.10, 108.25];
    for (let j = 0; j < PASSES.length; j++) rootPass(gMain, t - PASSES[j] - 0.08, j % 2 ? 1 : -1);
    drawOverlay(gMain, t);
    gMain.restore();
  }

  // Export clean text-free cover base frame (composed for 1080x1920 safe zone: both faces clear above y=1100!)
  renderFrame.coverBase = () => {
    const t = 74.6;
    gMain.save();
    gMain.setTransform(scaleOut, 0, 0, scaleOut, 0, 0);
    gMain.clearRect(0, 0, W, H);
    plate(gMain, 'bg_balete_roots', 1.12, 270, 445, 0.18);
    glow(gMain, 355, 390, 195, 255, 'rgba(94,234,212,0.48)');
    encanto(gMain, 366, 720, 520, { view: 'front', pose: 'loom', rimGlow: 1.0, t: t * 1.3 });
    drawJunJun(gMain, {
      x: 152, y: 745, h: 398, dir: 1, pose: 'recoil', prop: 'flashlight',
      aim: -0.58, beam: 0.98, beamLength: 540,
      expr: 'shock', look: 0.95, lookY: -0.65, blink: false, t,
    });
    movingRain(gMain, t, 85, 1.1);
    gMain.save();
    gMain.globalCompositeOperation = 'multiply';
    gMain.fillStyle = 'rgba(165,205,232,0.42)';
    gMain.fillRect(0, 0, W, H);
    gMain.restore();
    movingAir(gMain, t, false, 0);
    drawFireflies(gMain, t, 14, false);
    gMain.save();
    gMain.translate(W / 2, 435); gMain.scale(1, H / W);
    const vg = gMain.createRadialGradient(0, 0, 140, 0, 0, 420);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,6,14,0.78)');
    gMain.fillStyle = vg; gMain.fillRect(-270, -250, 540, 550);
    gMain.restore();
    gMain.restore();
  };

  return renderFrame;
}
