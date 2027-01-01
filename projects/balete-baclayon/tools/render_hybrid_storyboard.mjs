// Renders the 24 chronological HYBRID 2D-on-3D-Eevee storyboard sheets for Balete ng Baclayon (UL-008)
// Matches Project Zero's signature old design (El Silbón / Grim Reaper reference boards):
//   - 100% 2D Canvas characters (rick.js Jun-Jun + pure-2D encanto.js + faithful 2D TMX tricycle.js)
//   - Composited over polished Blender 4.1.1 Eevee 3D Baclayon, Bohol background plates
//   - Locked Josh Option A intro ONLY on Shots #1-#2 (zero SCP EUCLID dossier!)
//   - Exact 1-word Lilita One captions aligned to the 114.91s Kuya Pedro MP3 (data/words-refined.json)
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const bgDir = path.join(project, 'web', 'bg');
const outDir = path.join(project, 'review', 'storyboard');
fs.mkdirSync(outDir, { recursive: true });

const fontUrl = new URL('../../../../ricks-clip/tools/fonts/LilitaOne.ttf', import.meta.url).href;
const joshUrl = new URL('../../../../ricks-clip/characters/josh_brand.js', import.meta.url).href;
const castUrl = new URL('../web/cast.js', import.meta.url).href;
const propsUrl = new URL('../web/props.js', import.meta.url).href;
const trikeUrl = new URL('../../../assets/props/tricycle.js', import.meta.url).href;
const encantoUrl = new URL('../../../assets/monsters/encanto.js', import.meta.url).href;

const bgFiles = [
  'bg_baclayon_road', 'bg_balete_wide', 'bg_balete_roots', 'bg_coral_wall', 'bg_baclayon_church_dawn',
];
for (const b of bgFiles) {
  const f = path.join(bgDir, `${b}.jpg`);
  if (!fs.existsSync(f)) throw new Error(`Missing Eevee plate: ${f}`);
}
const bgUrls = Object.fromEntries(bgFiles.map(b => [b, 'file://' + path.join(bgDir, `${b}.jpg`)]));

// 24 chronological beats with exact spoken word captions from data/words-refined.json (114.91s MP3)
const SHOTS = [
  { id: 1,  t: 1.0,   word: 'Josh',       title: 'Josh topic intro',     bg: 'bg_balete_wide' },
  { id: 2,  t: 3.9,   word: 'encanto',    title: 'Push to the balete',   bg: 'bg_balete_wide' },
  { id: 3,  t: 6.5,   word: 'tricycle',   title: 'Hook: stalled ride',   bg: 'bg_baclayon_road' },
  { id: 4,  t: 10.7,  word: 'lilingon',   title: 'Never look back',      bg: 'bg_balete_roots' },
  { id: 5,  t: 18.8,  word: 'kilometro',  title: '3 km from poblacion',  bg: 'bg_baclayon_road', clock: '11:52 PM' },
  { id: 6,  t: 26.8,  word: 'pader',      title: 'Coral wall & capiz',   bg: 'bg_coral_wall' },
  { id: 7,  t: 30.7,  word: 'balete',     title: 'The giant dakit',      bg: 'bg_balete_wide' },
  { id: 8,  t: 36.7,  word: 'Tabi-tabi',  title: 'Rule 1: ask pardon',   bg: 'bg_balete_roots', rule: [1, '"TABI-TABI PO"', 'Bago umapak sa ugat'] },
  { id: 9,  t: 42.5,  word: 'itututok',   title: 'Rule 2: aim down',     bg: 'bg_balete_roots', rule: [2, 'HUWAG SA LOOB', 'Aim light down / no picking'] },
  { id: 10, t: 48.6,  word: 'hihinto',    title: 'Rule 3: never stop',   bg: 'bg_coral_wall',   rule: [3, 'HUWAG HIHINTO', 'Kapag may tugtog o tumawag'] },
  { id: 11, t: 51.5,  word: 'tulala',     title: 'The last driver',      bg: 'bg_coral_wall' },
  { id: 12, t: 57.6,  word: 'tricycle',   title: 'Engine dies',          bg: 'bg_baclayon_road', clock: '12:18 AM' },
  { id: 13, t: 59.9,  word: 'Tabi-tabi',  title: 'Whispered pardon',     bg: 'bg_balete_roots' },
  { id: 14, t: 62.4,  word: 'kuliglig',   title: 'Crickets go silent',   bg: 'bg_balete_wide' },
  { id: 15, t: 66.7,  word: 'tugtog',     title: 'Music inside roots',   bg: 'bg_balete_roots' },
  { id: 16, t: 72.0,  word: 'susi',       title: 'Key will not turn',    bg: 'bg_baclayon_road', clock: '12:31 AM' },
  { id: 17, t: 74.5,  word: 'mukha',      title: 'Faceless in beam',     bg: 'bg_balete_roots' },
  { id: 18, t: 77.4,  word: 'Jun-Jun…',   title: 'Whisper on wind',      bg: 'bg_balete_roots' },
  { id: 19, t: 85.0,  word: 'ugat',       title: 'Roots whip, no wind',  bg: 'bg_balete_wide', clock: '12:41 AM' },
  { id: 20, t: 91.4,  word: 'anino',      title: 'Shadows step out',     bg: 'bg_balete_roots' },
  { id: 21, t: 95.4,  word: 'tsinelas',   title: 'Barefoot sprint',      bg: 'bg_baclayon_road' },
  { id: 22, t: 101.6, word: 'simbahan',   title: 'Safe at dawn church',  bg: 'bg_baclayon_church_dawn', clock: '5:14 AM', dawn: true },
  { id: 23, t: 106.6, word: 'dahon',      title: 'Fresh balete leaf',    bg: 'bg_baclayon_church_dawn', dawn: true },
  { id: 24, t: 114.3, word: 'lilingon',   title: 'Loop: never look back', bg: 'bg_balete_roots' },
];

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-hybrid-sb-'));
const file = path.join(work, 'sb.html');

fs.writeFileSync(file, `<!doctype html><meta charset="utf-8">
<style>@font-face { font-family:"Lilita One"; src:url("${fontUrl}") format("truetype"); }</style>
<script>
window.ready = (async () => {
  await document.fonts.load('54px "Lilita One"');
  await document.fonts.ready;
  const { drawJosh } = await import('${joshUrl}');
  const { drawJunJun, drawDazedVictim, makeJunJunRider } = await import('${castUrl}');
  const { drawKeyLeafCloseup, drawMusicRipples, drawFireflies, drawForegroundRoots, drawRuleCard } = await import('${propsUrl}');
  const { drawTricycle } = await import('${trikeUrl}');
  const { drawEncanto } = await import('${encantoUrl}');

  const W = 540, H = 960;
  const ice = '#8edacb', gold = '#f7bf6f', white = '#f0f4f6', dim = '#a0b8c9';
  const mono = n => 'bold ' + n + 'px "DejaVu Sans Mono",monospace';
  const bold = n => 'bold ' + n + 'px "DejaVu Sans",sans-serif';
  const serif = n => 'bold ' + n + 'px "DejaVu Serif",serif';
  const pad = n => String(n).padStart(2, '0');

  const shots = ${JSON.stringify(SHOTS)};
  const bgUrls = ${JSON.stringify(bgUrls)};
  const bg = {};
  await Promise.all(Object.entries(bgUrls).map(([k, url]) => new Promise((res, rej) => {
    const im = new Image(); im.onload = () => { bg[k] = im; res(); }; im.onerror = rej; im.src = url;
  })));

  function rand(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function plate(g, key, scale = 1, cx = 270, cy = 480, shade = 0.14) {
    const x = Math.max(W * (1 - scale), Math.min(0, 270 - cx * scale));
    const y = Math.max(H * (1 - scale), Math.min(0, 480 - cy * scale));
    g.drawImage(bg[key], x, y, W * scale, H * scale);
    if (shade > 0) {
      g.fillStyle = 'rgba(3,11,28,' + shade + ')';
      g.fillRect(0, 0, W, H);
    }
  }
  function glow(g, x, y, rx, ry, col) {
    g.save();
    g.translate(x, y); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function mistAndGrain(g, seed, level = 700, warm = false) {
    const r = rand(seed * 97 + 13);
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 14; i++) {
      glow(g, r() * 640 - 50, level + (r() - 0.5) * 160, 70 + r() * 210, 12 + r() * 54, warm ? 'rgba(235,180,120,0.12)' : 'rgba(130,218,225,0.10)');
    }
    for (let i = 0; i < 84; i++) {
      g.globalAlpha = 0.12 + r() * 0.45;
      g.fillStyle = warm ? '#ffd89a' : '#ccf6f0';
      const px = r() * W, py = r() * H, rr = r() * r() * 2.1 + 0.3;
      g.beginPath(); g.arc(px, py, rr, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  function rain(g, seed, amount = 95, slant = 1) {
    const r = rand(seed * 31 + 7);
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < amount; i++) {
      const x = r() * 580, y = r() * 960, f = r() * r();
      g.strokeStyle = 'rgba(198,242,248,' + (0.05 + f * 0.22).toFixed(2) + ')';
      g.lineWidth = 0.45 + f * 0.85;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - (3 + f * 7) * slant, y + 10 + f * 30); g.stroke();
    }
    g.restore();
  }
  function breath(g, x, y, dir = 1) {
    for (let i = 0; i < 4; i++) glow(g, x + i * 13 * dir, y - i * 6, 11 + i * 6, 8 + i * 4, 'rgba(230,250,252,0.28)');
  }
  function roadSign(g, x, y, scale = 1) {
    g.save(); g.translate(x, y); g.scale(scale, scale);
    // Weathered wooden post + painted Bohol directional board
    g.fillStyle = '#3b2b20'; g.strokeStyle = '#121518'; g.lineWidth = 3;
    g.fillRect(-6, -110, 12, 116); g.strokeRect(-6, -110, 12, 116);
    g.beginPath(); g.roundRect(-84, -148, 168, 56, 6);
    g.fillStyle = '#dfd4bc'; g.fill(); g.stroke();
    g.fillStyle = '#1f2b26';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 20px sans-serif'; g.fillText('BACLAYON', 0, -130);
    g.font = 'bold 14px monospace'; g.fillStyle = '#8b2e2e';
    g.fillText('POBLACION · 3 KM →', 0, -108);
    g.restore();
  }
  function vignette(g, strength = 0.84, dawn = false) {
    g.save(); g.translate(W / 2, 435); g.scale(1, H / W);
    const gr = g.createRadialGradient(0, 0, 130, 0, 0, 410);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.62, dawn ? 'rgba(32,18,10,0.14)' : 'rgba(5,12,26,0.22)');
    gr.addColorStop(1, dawn ? 'rgba(24,14,8,0.62)' : 'rgba(2,6,14,0.86)');
    g.globalAlpha = strength; g.fillStyle = gr; g.fillRect(-270, -250, 540, 550);
    g.restore();
  }
  function clock(g, tag) {
    g.save();
    const w = tag.length * 13 + 36;
    g.fillStyle = 'rgba(4,14,26,0.88)'; g.fillRect(27, 46, w, 42);
    g.fillStyle = gold; g.fillRect(27, 46, 4, 42);
    g.font = mono(20); g.fillStyle = '#ecf8ff';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(tag, 44, 68);
    g.restore();
  }
  function caption(g, word, accent = '#ffffff') {
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = '54px "Lilita One"'; g.lineWidth = 11; g.strokeStyle = '#040711';
    g.shadowColor = 'rgba(0,0,0,0.72)'; g.shadowBlur = 12; g.shadowOffsetY = 4;
    g.strokeText(word, 270, 840, 468);
    g.shadowColor = 'transparent'; g.fillStyle = accent; g.fillText(word, 270, 840, 468);
    g.restore();
  }
  function encanto(g, x, y, h, opts = {}) {
    g.save(); g.translate(x, y);
    drawEncanto(g, { scale: h / 960, rimGlow: 0.9, t: 1.4, ...opts });
    g.restore();
  }

  function renderPanel(s) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';

    switch (s.id) {
      case 1: // Josh Option A intro over live moonlit balete + parked TMX tricycle!
        plate(g, s.bg, 1.0, 270, 480, 0.08);
        glow(g, 270, 560, 140, 120, 'rgba(94,234,212,0.22)');
        drawTricycle(g, { x: 118, y: 745, scale: 0.42, view: 'side', beam: 0.55, t: s.t });
        drawForegroundRoots(g, s.t, 0.85, 0.55);
        g.save(); g.translate(290, 916); g.scale(0.69, 0.69);
        drawJosh(g, { expr: 'smile', L: 'hang', R: 'wave', wavePhase: 0.38 });
        g.restore();
        break;
      case 2: // Push-in past Josh toward the glowing balete hollow
        plate(g, s.bg, 1.24, 270, 470, 0.14);
        glow(g, 270, 510, 175, 160, 'rgba(94,234,212,0.28)');
        encanto(g, 270, 622, 230, { pose: 'freeze', rimGlow: 0.48, t: s.t });
        drawForegroundRoots(g, s.t, 1.0, 0.68);
        g.save(); g.translate(245, 922); g.scale(0.69, 0.69);
        drawJosh(g, { expr: 'talk', talk: 0.55, L: 'hang', R: 'point' });
        g.restore();
        break;
      case 3: // Hook: 2D Jun-Jun REALLY seated riding the faithful 2D TMX tricycle!
        plate(g, s.bg, 1.02, 270, 480, 0.08);
        roadSign(g, 456, 560, 0.50);
        drawTricycle(g, {
          x: 235, y: 792, scale: 0.72, view: 'side', beam: 0.92, exhaust: 0.75, t: s.t, spin: 0.4,
          rider: makeJunJunRider({ view: 'side', expr: 'focus', t: s.t, breeze: 1.0 }),
        });
        rain(g, 3, 60, 1.3);
        break;
      case 4: // Dread hook: tall 2D Encanto lurking behind baging vines (loops with #24!)
        plate(g, s.bg, 1.15, 270, 460, 0.22);
        glow(g, 270, 480, 165, 225, 'rgba(94,234,212,0.34)');
        encanto(g, 272, 742, 470, { view: 'front', pose: 'loom', rimGlow: 0.95, t: s.t });
        drawForegroundRoots(g, s.t, 0.85, 0.85);
        rain(g, 4, 80, 0.9);
        break;
      case 5: // 11:52 PM — 3 km from poblacion
        plate(g, s.bg, 1.0, 270, 480, 0.06);
        roadSign(g, 418, 690, 0.86);
        drawTricycle(g, {
          x: 185, y: 752, scale: 0.54, view: 'back', plateText: 'BACLAYON', beam: 0.75, t: s.t,
          rider: makeJunJunRider({ view: 'back', t: s.t, breeze: 0.9 }),
        });
        break;
      case 6: // Coral-stone wall + glowing 4x4 capiz house
        plate(g, s.bg, 1.0, 270, 480, 0.06);
        glow(g, 390, 320, 145, 130, 'rgba(255,180,90,0.22)');
        drawTricycle(g, {
          x: 245, y: 774, scale: 0.58, view: 'back', plateText: 'BACLAYON', beam: 0.82, t: s.t,
          rider: makeJunJunRider({ view: 'back', t: s.t, breeze: 0.8 }),
        });
        break;
      case 7: // Giant dakit canopy + small Jun-Jun looking up
        plate(g, s.bg, 1.06, 270, 430, 0.12);
        glow(g, 270, 520, 140, 120, 'rgba(94,234,212,0.25)');
        drawTricycle(g, { x: 108, y: 758, scale: 0.44, view: 'side', beam: 0.45, t: s.t });
        drawJunJun(g, { x: 355, y: 792, h: 255, dir: -1, pose: 'stand', prop: 'flashlight', aim: -0.62, beam: 0.65, beamLength: 420, expr: 'nervous', lookY: -0.65, t: s.t });
        break;
      case 8: // Rule 1: Tabi-tabi po
        plate(g, s.bg, 1.02, 270, 480, 0.16);
        drawJunJun(g, { x: 258, y: 804, h: 428, dir: 1, pose: 'tabi', prop: 'none', expr: 'nervous', look: 0.6, lookY: -0.25, t: s.t });
        drawForegroundRoots(g, s.t, 0.7, 0.62);
        break;
      case 9: // Rule 2: aim flashlight safely DOWN
        plate(g, s.bg, 1.08, 270, 490, 0.18);
        drawJunJun(g, { x: 162, y: 814, h: 416, dir: 1, pose: 'stand', prop: 'flashlight', aim: 0.48, beam: 0.92, beamLength: 420, expr: 'nervous', look: 0.85, lookY: 0.45, t: s.t });
        encanto(g, 412, 650, 290, { pose: 'freeze', rimGlow: 0.42, t: s.t });
        break;
      case 10: // Rule 3: don't stop!
        plate(g, s.bg, 1.12, 260, 500, 0.10);
        drawTricycle(g, {
          x: 270, y: 812, scale: 0.72, view: 'front', beam: 0.96, t: s.t,
          rider: makeJunJunRider({ view: 'front', expr: 'shock', t: s.t, breeze: 1.2 }),
        });
        rain(g, 10, 90, 1.2);
        break;
      case 11: // Stakes: dazed previous victim under lamp
        plate(g, s.bg, 1.12, 260, 540, 0.16);
        glow(g, 388, 212, 165, 220, 'rgba(255,190,98,0.28)');
        drawDazedVictim(g, { x: 278, y: 742, scale: 0.82, t: s.t });
        rain(g, 11, 65, 0.6);
        break;
      case 12: // 12:18 AM — tricycle stalls!
        plate(g, s.bg, 1.12, 240, 510, 0.14);
        drawTricycle(g, { x: 162, y: 794, scale: 0.64, view: 'side', beam: 0.22, shake: 0.7, exhaust: 0.95, t: s.t });
        drawJunJun(g, { x: 422, y: 818, h: 344, dir: -1, pose: 'recoil', prop: 'flashlight', aim: 0.36, beam: 0.74, beamLength: 330, expr: 'shock', look: -0.9, t: s.t });
        break;
      case 13: // Tabi-tabi po whisper close-mid
        plate(g, s.bg, 1.32, 270, 440, 0.22);
        drawJunJun(g, { x: 268, y: 970, h: 635, dir: 1, pose: 'tabi', prop: 'none', expr: 'nervous', look: 0.75, lookY: -0.45, t: s.t });
        breath(g, 326, 488, 1);
        drawForegroundRoots(g, s.t, 0.6, 0.55);
        break;
      case 14: // Crickets go dead silent
        plate(g, s.bg, 1.0, 270, 480, 0.24);
        glow(g, 270, 520, 110, 95, 'rgba(94,234,212,0.18)');
        drawJunJun(g, { x: 270, y: 806, h: 292, dir: 1, pose: 'stand', prop: 'flashlight', aim: -0.22, beam: 0.72, beamLength: 350, expr: 'nervous', look: -0.65, t: s.t });
        break;
      case 15: // Faint music ripples inside balete roots
        plate(g, s.bg, 1.18, 270, 460, 0.18);
        glow(g, 270, 470, 165, 165, 'rgba(94,234,212,0.34)');
        drawMusicRipples(g, 270, 468, s.t, 1.15);
        drawJunJun(g, { x: 138, y: 836, h: 355, dir: 1, pose: 'stand', prop: 'flashlight', aim: -0.35, beam: 0.62, beamLength: 380, expr: 'nervous', look: 0.9, lookY: -0.4, t: s.t });
        break;
      case 16: // 12:31 AM — key won't turn!
        plate(g, s.bg, 1.48, 230, 540, 0.20);
        drawTricycle(g, { x: 96, y: 865, scale: 0.78, view: 'side', beam: 0.14, shake: 0.4, t: s.t });
        drawJunJun(g, { x: 404, y: 928, h: 525, dir: -1, pose: 'reach', prop: 'key', expr: 'shock', look: -0.9, lookY: 0.22, t: s.t });
        break;
      case 17: // HERO REVEAL — flashlight beam catches towering 2D Encanto!
        plate(g, s.bg, 1.12, 270, 450, 0.24);
        glow(g, 336, 420, 175, 250, 'rgba(94,234,212,0.40)');
        encanto(g, 355, 764, 520, { view: 'front', pose: 'loom', rimGlow: 1.0, t: s.t });
        drawJunJun(g, { x: 118, y: 822, h: 378, dir: 1, pose: 'recoil', prop: 'flashlight', aim: -0.58, beam: 0.96, beamLength: 560, expr: 'shock', look: 0.95, lookY: -0.65, t: s.t });
        break;
      case 18: // El-Silbón-style over-shoulder whisper close-up!
        plate(g, s.bg, 1.56, 300, 420, 0.34);
        glow(g, 350, 310, 220, 230, 'rgba(94,234,212,0.38)');
        encanto(g, 426, 1345, 1180, { view: 'side', flip: -1, pose: 'loom', headTilt: 0.14, rimGlow: 1.0, t: s.t });
        drawJunJun(g, { x: 180, y: 1205, h: 860, dir: 1, pose: 'recoil', prop: 'none', expr: 'shock', look: 1.0, lookY: -0.6, t: s.t });
        breath(g, 294, 442, -1);
        rain(g, 18, 95, 1.0);
        break;
      case 19: // 12:41 AM — roots whip with zero wind!
        plate(g, s.bg, 1.15, 270, 430, 0.20);
        drawForegroundRoots(g, s.t + 0.9, 2.35, 0.88);
        encanto(g, 278, 632, 310, { pose: 'stalk', view: 'stalk', rimGlow: 0.9, t: s.t });
        drawJunJun(g, { x: 138, y: 822, h: 344, dir: -1, pose: 'recoil', prop: 'flashlight', aim: -0.42, beam: 0.82, beamLength: 420, expr: 'shock', look: 0.9, lookY: -0.5, t: s.t });
        rain(g, 19, 130, 1.6);
        break;
      case 20: // Scare cut — TWO towering Encantos emerge!
        plate(g, s.bg, 1.18, 270, 450, 0.30);
        glow(g, 165, 430, 155, 240, 'rgba(94,234,212,0.34)');
        glow(g, 378, 420, 175, 260, 'rgba(94,234,212,0.42)');
        drawMusicRipples(g, 270, 440, s.t, 0.7);
        encanto(g, 152, 768, 520, { view: 'stalk', flip: 1, pose: 'stalk', walkPhase: 0.3, rimGlow: 1.0, t: s.t });
        encanto(g, 368, 792, 600, { view: 'front', pose: 'reach', rimGlow: 1.0, t: s.t + 0.7 });
        drawForegroundRoots(g, s.t, 1.9, 0.65);
        rain(g, 20, 140, 1.2);
        break;
      case 21: // Barefoot sprint holding tsinelas!
        plate(g, s.bg, 1.08, 260, 490, 0.14);
        encanto(g, 108, 695, 360, { view: 'stalk', flip: 1, pose: 'stalk', walkPhase: 0.6, rimGlow: 0.85, t: s.t });
        drawJunJun(g, { x: 326, y: 786, h: 416, dir: 1, pose: 'run', prop: 'tsinelas', barefoot: true, phase: 0.22, expr: 'shock', look: 0.9, t: s.t });
        rain(g, 21, 155, 1.8);
        break;
      case 22: // 5:14 AM — safe at Baclayon coral-stone church plaza!
        plate(g, s.bg, 1.0, 270, 480, 0.04);
        glow(g, 270, 560, 260, 180, 'rgba(255,212,130,0.22)');
        drawJunJun(g, { x: 256, y: 794, h: 356, dir: 1, pose: 'stand', prop: 'none', expr: 'smile', look: 0.3, t: s.t });
        break;
      case 23: // Payoff close-up: fresh emerald balete leaf tucked on tricycle key!
        plate(g, s.bg, 1.38, 265, 390, 0.24);
        g.save();
        g.fillStyle = 'rgba(28,18,12,0.34)'; g.fillRect(0, 0, W, H);
        g.restore();
        drawKeyLeafCloseup(g, { cx: 285, cy: 525, open: 1.0, t: s.t, scale: 1.24 });
        break;
      case 24: // Loop seam echoing Shot #4's dread framing!
        plate(g, s.bg, 1.18, 270, 460, 0.24);
        glow(g, 270, 470, 175, 235, 'rgba(94,234,212,0.40)');
        drawMusicRipples(g, 270, 455, s.t, 0.85);
        encanto(g, 272, 760, 515, { view: 'front', pose: 'loom', rimGlow: 1.0, t: s.t + 0.3 });
        drawForegroundRoots(g, s.t, 0.9, 0.86);
        rain(g, 24, 90, 0.9);
        break;
    }

    // Bind ink to plate tone (Project Zero signature multiply grade!)
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = s.dawn ? 'rgba(250,224,186,0.44)' : 'rgba(165,205,232,0.46)';
    g.fillRect(0, 0, W, H);
    g.restore();

    mistAndGrain(g, s.id, s.dawn ? 680 : 710, !!s.dawn);
    if (!s.dawn) drawFireflies(g, s.t, 10, false);
    vignette(g, s.dawn ? 0.56 : 0.86, !!s.dawn);

    if (s.clock) clock(g, s.clock);
    if (s.rule) drawRuleCard(g, s.rule[0], s.rule[1], s.rule[2], 0.95);
    const capColor = s.dawn ? '#ffe59c' : (s.id === 17 || s.id === 20 || s.id === 24 ? '#8ef5e4' : '#ffffff');
    caption(g, s.word, capColor);
    return c;
  }

  window.makeBoard = (pageIdx) => {
    const start = pageIdx * 8;
    const chunk = shots.slice(start, start + 8);
    const cols = 4, pw = 360, ph = 640, gap = 28, padX = 52;
    const page = document.createElement('canvas');
    page.width = padX * 2 + cols * pw + (cols - 1) * gap; // 1628px wide (Project Zero board!)
    page.height = 190 + 2 * (ph + 64 + 26);

    const ctx = page.getContext('2d');
    const bgGr = ctx.createLinearGradient(0, 0, 0, page.height);
    bgGr.addColorStop(0, '#0c2229'); bgGr.addColorStop(0.5, '#060e16'); bgGr.addColorStop(1, '#0b1d25');
    ctx.fillStyle = bgGr; ctx.fillRect(0, 0, page.width, page.height);

    // Project Zero header chrome (exact El Silbón / Grim Reaper typography!)
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = mono(18); ctx.fillStyle = ice;
    ctx.fillText('PINOY URBAN LEGENDS   /   UL-008     +     BACLAYON, BOHOL', padX, 46);
    ctx.font = serif(52); ctx.fillStyle = white;
    ctx.fillText('Balete ng Baclayon', padX, 108);

    ctx.textAlign = 'right';
    ctx.font = mono(19); ctx.fillStyle = gold;
    ctx.fillText('STORYBOARD   /   0' + (pageIdx + 1) + ' OF 03', page.width - padX, 46);
    ctx.font = bold(22); ctx.fillStyle = dim;
    ctx.fillText('Project Zero Hybrid 2D+3D  •  9 × 16', page.width - padX, 108);

    ctx.fillStyle = '#365364'; ctx.fillRect(padX, 152, page.width - padX * 2, 2);
    ctx.fillStyle = ice; ctx.fillRect(padX, 150, 178, 6);

    chunk.forEach((s, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = padX + col * (pw + gap);
      const y = 180 + row * (ph + 64 + 26);
      const panel = renderPanel(s);
      ctx.drawImage(panel, x, y, pw, ph);
      ctx.strokeStyle = 'rgba(142,218,203,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, pw, ph);

      const whole = Math.floor(s.t);
      const stamp = pad(Math.floor(whole / 60)) + ':' + pad(whole % 60);
      ctx.textAlign = 'left';
      ctx.font = bold(20); ctx.fillStyle = gold; ctx.fillText(pad(s.id), x, y + ph + 28);
      ctx.fillStyle = white; ctx.fillText(s.title, x + 38, y + ph + 28, pw - 110);
      ctx.textAlign = 'right';
      ctx.font = mono(18); ctx.fillStyle = dim; ctx.fillText(stamp, x + pw, y + ph + 28);
    });

    return page.toDataURL('image/jpeg', 0.94).split(',')[1];
  };
})();
</script>`);

const chrome = spawn(chromeBin, [
  '--headless', '--remote-debugging-pipe', '--user-data-dir=' + path.join(work, 'p'),
  '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
  '--no-sandbox', '--disable-gpu', 'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const closed = once(chrome, 'close').catch(() => {});
try {
  const evaluate = await openSheet(debuggerPipe(chrome), file);
  for (let p = 0; p < 3; p++) {
    const b64 = await evaluate(`window.makeBoard(${p})`);
    const dest = path.join(outDir, `board-0${p + 1}.jpg`);
    fs.writeFileSync(dest, Buffer.from(b64, 'base64'));
    console.log('WROTE', dest);
  }
} finally {
  chrome.kill();
  await closed;
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
