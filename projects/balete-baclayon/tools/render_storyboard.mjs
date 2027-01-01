// Composites the 24 TRUE 3D Blender Eevee shots with locked Josh Option A intro (Shots 1-2 only),
// Rule 1-3 badges, clock stamps, music ripples, fireflies, and Lilita One captions into
// 3 ordered 8-panel chronological storyboard sheets: review/storyboard/board-01..03.jpg
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const sbDir = path.join(project, 'review', 'storyboard_3d');
const outDir = path.join(project, 'review', 'storyboard');
fs.mkdirSync(outDir, { recursive: true });

const fontUrl = new URL('../../../../ricks-clip/tools/fonts/LilitaOne.ttf', import.meta.url).href;
const joshUrl = new URL('../../../../ricks-clip/characters/josh_brand.js', import.meta.url).href;
const propsUrl = new URL('../web/props.js', import.meta.url).href;

// 24 ordered shots aligned to Narration/balete-baclayon (114.91s Kuya Pedro take)
const SHOTS = [
  { id: 'shot_01', t: 0.8,  josh: 'wave',  cap: "HI, I'M JOSH",           note: 'Josh Option A over live 3D balete + trike' },
  { id: 'shot_02', t: 3.5,  josh: 'talk',  cap: 'ENCANTO NG BACLAYON',    note: 'Push-in toward mossy balete roots' },
  { id: 'shot_03', t: 7.5,                 cap: 'TUMIRIK ANG TRICYCLE',   note: 'Hook: 3D Jun-Jun riding 3D trike' },
  { id: 'shot_04', t: 12.5,                cap: 'HUWAG LILINGON',         note: 'Dread hook: faint 3D Encanto glow' },
  { id: 'shot_05', t: 17.0, clock: '11:52 PM · BACLAYON, BOHOL', cap: 'TATLONG KILOMETRO', note: 'Wide Bohol road: niyog + kawayan' },
  { id: 'shot_06', t: 25.5,                cap: 'PADER NA KORAL',         note: 'Coral-stone wall + capiz house' },
  { id: 'shot_07', t: 30.5,                cap: 'HIGANTENG BALETE',       note: 'Low tilt up giant dakit canopy' },
  { id: 'shot_08', t: 37.2, rule: [1, '"TABI-TABI PO"', 'Bago umapak sa ugat'], cap: 'UNA: TABI-TABI PO', note: 'Rule 1: Jun-Jun bows at roots' },
  { id: 'shot_09', t: 42.2, rule: [2, 'HUWAG ITUTUTOK ANG ILAW', 'Sa loob ng puno / huwag pipitas'], cap: 'HUWAG SA LOOB', note: 'Rule 2: torch aimed safely down' },
  { id: 'shot_10', t: 47.2, rule: [3, 'HUWAG HIHINTO', 'Kapag may tugtog o tumawag'], cap: 'HUWAG HIHINTO', note: 'Rule 3: 3D ride past coral wall' },
  { id: 'shot_11', t: 52.0,                cap: 'NATAGPUANG TULALA',      note: 'Stakes: dazed 3D victim under lamp' },
  { id: 'shot_12', t: 57.2, clock: '12:18 AM', cap: 'NAMATAY ANG TRICYCLE', note: 'Stalled 3D trike, dim sputter beam' },
  { id: 'shot_13', t: 60.2,                cap: 'TABI-TABI PO...',        note: 'Close-mid respectful whisper' },
  { id: 'shot_14', t: 63.8,                cap: 'TUMAHIMIK ANG KULIGLIG', note: 'Audio drop: dead-still balete' },
  { id: 'shot_15', t: 67.0, ripples: true, cap: 'MAHINANG TUGTOG',        note: 'Sound ripples from inside roots' },
  { id: 'shot_16', t: 71.4, clock: '12:31 AM', cap: 'AYAW UMANDAR',         note: 'Close-up twisting key on 3D trike' },
  { id: 'shot_17', t: 74.8,                cap: 'WALANG MUKHA',           note: 'Reveal: 3D Encanto in torch beam!' },
  { id: 'shot_18', t: 79.6,                cap: 'JUN-JUN...',             note: 'Whisper close-up, Encanto behind' },
  { id: 'shot_19', t: 85.2, clock: '12:41 AM', cap: 'UMUGOY ANG UGAT',      note: 'Roots whip with zero wind' },
  { id: 'shot_20', t: 91.2,                cap: 'LUMABAS SA DILIM',       note: 'Scare cut: TWO 3D Encantos!' },
  { id: 'shot_21', t: 95.2,                cap: 'TUMAKBO SI JUN-JUN',     note: 'Barefoot 3D sprint holding tsinelas' },
  { id: 'shot_22', t: 101.2, clock: '5:14 AM · SIMBAHAN', cap: 'LIGTAS NA SIYA', dawn: true, note: 'Baclayon dawn church + relief' },
  { id: 'shot_23', t: 106.5,               cap: 'SARIWANG DAHON',         dawn: true, note: '3D hand: key + fresh balete leaf!' },
  { id: 'shot_24', t: 112.5,               cap: 'HUWAG LILINGON',         note: 'Loop seam back to balete warning' },
];

for (const s of SHOTS) {
  const f = path.join(sbDir, `${s.id}.jpg`);
  if (!fs.existsSync(f)) throw new Error(`Missing rendered 3D shot: ${f}`);
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-sb-'));
const file = path.join(work, 'sb.html');
const shotsData = SHOTS.map(s => ({ ...s, url: 'file://' + path.join(sbDir, `${s.id}.jpg`) }));

fs.writeFileSync(file, `<!doctype html><meta charset="utf-8">
<style>@font-face { font-family:"Lilita One"; src:url("${fontUrl}") format("truetype"); }</style>
<canvas id="c" width="1600" height="1600"></canvas>
<script>
window.ready = (async () => {
  await document.fonts.load('48px "Lilita One"');
  await document.fonts.ready;
  const { drawJosh } = await import('${joshUrl}');
  const { drawFireflies, drawMusicRipples, drawRuleCard } = await import('${propsUrl}');
  const shots = ${JSON.stringify(shotsData)};
  const imgs = {};
  await Promise.all(shots.map(s => new Promise((res, rej) => {
    const im = new Image(); im.onload = () => { imgs[s.id] = im; res(); }; im.onerror = rej; im.src = s.url;
  })));

  function renderPanel(s) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960;
    const g = c.getContext('2d');
    g.drawImage(imgs[s.id], 0, 0, 540, 960);

    // Subtle atmospheric fireflies on night shots
    if (!s.dawn) drawFireflies(g, s.t, 12, false);

    // Music harmonic ripples emerging from balete hollow (Shot 15)
    if (s.ripples) drawMusicRipples(g, 270, 520, s.t, 1.0);

    // Locked Josh Option A intro ONLY on shots 1-2!
    if (s.josh) {
      g.save();
      g.translate(270, 912);
      g.scale(0.68, 0.68);
      drawJosh(g, {
        expr: s.josh === 'wave' ? 'smile' : 'talk',
        talk: s.josh === 'talk' ? 0.55 : 0.0,
        L: 'hang',
        R: s.josh === 'wave' ? 'wave' : 'point',
        wavePhase: 0.42,
      });
      g.restore();
    }

    // Subtle cinematic vignette
    const vg = g.createRadialGradient(270, 480, 170, 270, 480, 580);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, s.dawn ? 'rgba(18,12,8,0.28)' : 'rgba(2,6,14,0.48)');
    g.fillStyle = vg; g.fillRect(0, 0, 540, 960);

    // Clock stamp pill (NO SCP dossier / EUCLID!)
    if (s.clock) {
      g.save();
      g.font = 'bold 20px monospace';
      const tw = g.measureText(s.clock).width + 34;
      g.fillStyle = 'rgba(7,16,22,0.88)';
      g.fillRect(22, 42, tw, 42);
      g.fillStyle = '#5eead4';
      g.fillRect(22, 42, 5, 42);
      g.fillStyle = '#eefbf8';
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(s.clock, 38, 64);
      g.restore();
    }

    // Rule 1-3 card
    if (s.rule) drawRuleCard(g, s.rule[0], s.rule[1], s.rule[2], 0.96);

    // Lilita One caption at safe zone (y=840 on 540x960 = y=1680 on 1080x1920)
    g.save();
    g.font = '42px "Lilita One"';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = '#03060f'; g.lineJoin = 'round';
    g.strokeText(s.cap, 270, 840, 490);
    g.fillStyle = s.dawn ? '#ffe59c' : (s.id === 'shot_17' || s.id === 'shot_20' ? '#5eead4' : '#ffffff');
    g.fillText(s.cap, 270, 840, 490);
    g.restore();

    return c;
  }

  const pad = n => String(n).padStart(2, '0');
  window.makeBoard = (pageIdx) => {
    const start = pageIdx * 8;
    const chunk = shots.slice(start, start + 8);
    const cols = 4, pw = 360, ph = 640, gap = 20, labelH = 74;
    const page = document.createElement('canvas');
    page.width = cols * (pw + gap) + gap;
    page.height = 104 + Math.ceil(chunk.length / cols) * (ph + labelH + gap);
    const ctx = page.getContext('2d');
    ctx.fillStyle = '#071219'; ctx.fillRect(0, 0, page.width, page.height);

    ctx.textAlign = 'left'; ctx.fillStyle = '#f8f3e6';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('BALETE NG BACLAYON (UL-008) — TRUE 3D STORYBOARD  ·  PAGE ' + (pageIdx + 1) + ' OF 3', gap, 46);
    ctx.font = '600 18px monospace'; ctx.fillStyle = '#5eead4';
    ctx.fillText('114.91s Kuya Pedro MP3  ·  Josh Option A Intro Only  ·  3D Jun-Jun + 3D Tricycle + 3D Encanto', gap, 78);

    chunk.forEach((s, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = gap + col * (pw + gap);
      const y = 98 + row * (ph + labelH + gap);
      const panel = renderPanel(s);
      ctx.drawImage(panel, x, y, pw, ph);
      ctx.strokeStyle = 'rgba(94,234,212,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, pw, ph);
      const whole = Math.floor(s.t);
      const stamp = pad(Math.floor(whole / 60)) + ':' + pad(whole % 60) + '.' + Math.floor((s.t % 1) * 10);
      ctx.font = 'bold 20px monospace';
      ctx.fillStyle = '#f5b041'; ctx.fillText('#' + pad(start + i + 1), x, y + ph + 28);
      ctx.fillStyle = '#dff6f4'; ctx.fillText(stamp, x + 58, y + ph + 28);
      ctx.fillStyle = '#89adb4'; ctx.font = '600 14px sans-serif';
      ctx.fillText(s.note, x, y + ph + 52, pw);
    });
    return page.toDataURL('image/jpeg', 0.93).split(',')[1];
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
