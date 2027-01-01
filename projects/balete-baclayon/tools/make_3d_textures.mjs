// Generates crisp transparent Canvas2D decal textures for our true 3D Blender models:
//  - Jun-Jun expressive face decals (matched 1:1 to rick.js): neutral, nervous, shock, relief, dazed
//  - Encanto porcelain-bark faceless mask texture (with & without glowing cyan-mint pinprick eyes)
//  - Bohol provincial tricycle sidecar stripe decal ("BACLAYON · 047")
//  - Authentic capiz-shell lattice window texture
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const outDir = path.join(project, 'blender', 'textures');
fs.mkdirSync(outDir, { recursive: true });

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-tex-'));
const htmlFile = path.join(work, 'tex.html');
fs.writeFileSync(htmlFile, `<!doctype html><meta charset="utf-8"><canvas id="c" width="512" height="512"></canvas><script>
const c = document.getElementById('c');
const g = c.getContext('2d');
const FC = '#221714';

function clear(w=512, h=512) { c.width=w; c.height=h; g.clearRect(0,0,w,h); g.lineCap='round'; g.lineJoin='round'; }
function ell(x,y,rx,ry,fill,lw=0,col=FC) {
  g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ g.fillStyle=fill; g.fill(); }
  if(lw){ g.lineWidth=lw; g.strokeStyle=col; g.stroke(); }
}
function qc(a,m,b,lw=24,col=FC) {
  g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m,...b);
  g.lineWidth=lw; g.strokeStyle=col; g.stroke();
}

function drawFace(expr) {
  clear(512, 512);
  const ex = 84, ey = 258;
  // Bold Ricks Clips brush-stroke eyes, thick high-arched brows & wide expressive mouths!
  if (expr === 'neutral' || expr === 'focus') {
    ell(256-ex, ey, 28, 42, FC);
    ell(256+ex, ey, 28, 42, FC);
    ell(256-ex-6, ey-12, 8, 10, '#fff');
    ell(256+ex-6, ey-12, 8, 10, '#fff');
    qc([256-ex-54, ey-76], [256-ex, ey-102], [256-ex+50, ey-70], 26);
    qc([256+ex-50, ey-70], [256+ex, ey-102], [256+ex+54, ey-76], 26);
    if (expr === 'focus') qc([224, 346], [256, 338], [288, 346], 20);
    else qc([214, 342], [256, 372], [298, 342], 20);
  } else if (expr === 'nervous') {
    for (const s of [-1, 1]) {
      ell(256+s*ex, ey, 54, 54, '#ffffff', 20);
      ell(256+s*ex+(s===1?4:-4), ey+2, 17, 17, FC);
    }
    qc([256-ex-54, ey-72], [256-ex-4, ey-114], [256-ex+48, ey-106], 26);
    qc([256+ex-48, ey-106], [256+ex+4, ey-114], [256+ex+54, ey-72], 26);
    g.beginPath();
    for (let i=0;i<=10;i++){
      const x=212+i*8.8, y=354+Math.sin(i*1.6)*11;
      i?g.lineTo(x,y):g.moveTo(x,y);
    }
    g.lineWidth=18; g.strokeStyle=FC; g.stroke();
    g.beginPath(); g.moveTo(418, 162); g.lineTo(394, 214); g.quadraticCurveTo(418, 248, 442, 214); g.closePath();
    g.fillStyle='#8fd0f5'; g.fill(); g.lineWidth=12; g.strokeStyle=FC; g.stroke();
  } else if (expr === 'shock') {
    for (const s of [-1, 1]) {
      ell(256+s*ex, ey, 58, 58, '#ffffff', 22);
      ell(256+s*ex, ey, 16, 16, FC);
    }
    qc([256-ex-54, ey-98], [256-ex, ey-136], [256-ex+50, ey-96], 26);
    qc([256+ex-50, ey-96], [256+ex, ey-136], [256+ex+54, ey-98], 26);
    ell(256, 368, 36, 46, FC);
  } else if (expr === 'relief') {
    qc([256-ex-48, ey+10], [256-ex, ey-28], [256-ex+48, ey+10], 24);
    qc([256+ex-48, ey+10], [256+ex, ey-28], [256+ex+48, ey+10], 24);
    qc([256-ex-50, ey-76], [256-ex, ey-98], [256-ex+48, ey-70], 22);
    qc([256+ex-48, ey-70], [256+ex, ey-98], [256+ex+50, ey-76], 22);
    qc([200, 336], [256, 392], [312, 336], 22);
    ell(138, 316, 26, 14, 'rgba(235,120,108,0.48)');
    ell(374, 316, 26, 14, 'rgba(235,120,108,0.48)');
  } else if (expr === 'dazed') {
    for (const s of [-1, 1]) {
      ell(256+s*ex, ey, 46, 46, '#f4f7f8', 18);
      ell(256+s*ex, ey+4, 12, 12, '#101418');
    }
    g.beginPath(); g.moveTo(212, 356); g.lineTo(300, 356); g.lineWidth=18; g.strokeStyle=FC; g.stroke();
  }
  return c.toDataURL('image/png').split(',')[1];
}

function drawEncantoMask(glowEyes) {
  clear(512, 512);
  // Subtle organic porcelain-bark base
  const bg = g.createRadialGradient(256, 200, 30, 256, 260, 280);
  bg.addColorStop(0, '#eef7f4');
  bg.addColorStop(0.55, '#c2d5cf');
  bg.addColorStop(1, '#6f8581');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  // Vertical forehead root-crack
  g.strokeStyle = 'rgba(20,34,36,0.72)'; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(256, 30); g.lineTo(244, 130); g.lineTo(262, 212); g.lineTo(256, 290);
  g.moveTo(244, 130); g.lineTo(196, 178);
  g.moveTo(258, 190); g.lineTo(312, 224);
  g.stroke();
  // Recessed dark hollow sockets (no nose, no mouth!)
  for (const s of [-1, 1]) {
    g.save(); g.translate(256 + s * 86, 266); g.rotate(s * -0.18);
    ell(0, 0, 48, 25, 'rgba(10,18,22,0.88)');
    if (glowEyes) {
      g.shadowColor = '#2dd4bf'; g.shadowBlur = 24;
      ell(0, 0, 15, 8.5, '#c8fff6');
    }
    g.restore();
  }
  return c.toDataURL('image/png').split(',')[1];
}

function drawSidecarDecal() {
  clear(1024, 512);
  // Weathered Bohol provincial cobalt blue steel body
  const steel = g.createLinearGradient(0, 0, 0, 512);
  steel.addColorStop(0, '#245d8f');
  steel.addColorStop(0.5, '#1b476e');
  steel.addColorStop(1, '#12304c');
  g.fillStyle = steel; g.fillRect(0, 0, 1024, 512);
  // Classic yellow band
  g.fillStyle = '#d99e26'; g.fillRect(0, 210, 1024, 118);
  g.fillStyle = '#182430'; g.fillRect(0, 202, 1024, 10); g.fillRect(0, 326, 1024, 10);
  // Stenciled provincial lettering
  g.fillStyle = '#111a22';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 74px sans-serif';
  g.fillText('BACLAYON · 047', 512, 272);
  g.fillStyle = '#f3d280';
  g.font = 'bold 34px sans-serif';
  g.fillText('BOHOL  ·  TODA', 512, 134);
  // Subtle mud/weathering speckles near bottom
  for (let i=0;i<160;i++) {
    const x = (i * 73.1) % 1024, y = 390 + (i * 31.7) % 120;
    g.fillStyle = 'rgba(28,22,16,0.28)';
    g.beginPath(); g.arc(x, y, 3 + (i%5), 0, Math.PI*2); g.fill();
  }
  return c.toDataURL('image/png').split(',')[1];
}

function drawCapizGrid() {
  clear(512, 512);
  const bg = g.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, '#ffcf86');
  bg.addColorStop(0.5, '#f0a256');
  bg.addColorStop(1, '#c97834');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  // Subtle mother-of-pearl capiz tile shimmer
  for (let r=0;r<4;r++) for (let col=0;col<4;col++) {
    g.fillStyle = (r+col)%2===0 ? 'rgba(255,248,220,0.22)' : 'rgba(200,130,60,0.12)';
    g.fillRect(col*128+6, r*128+6, 116, 116);
  }
  // Wooden kapis mullions (4x4 lattice)
  g.strokeStyle = '#3b2416'; g.lineWidth = 14;
  for (let i=0;i<=4;i++) {
    g.beginPath(); g.moveTo(i*128, 0); g.lineTo(i*128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i*128); g.lineTo(512, i*128); g.stroke();
  }
  return c.toDataURL('image/png').split(',')[1];
}

function drawRoadSign() {
  clear(1024, 384);
  g.fillStyle = '#3b2b1e'; g.fillRect(0, 0, 1024, 384);
  g.fillStyle = '#e8dfc9'; g.fillRect(22, 22, 980, 340);
  g.strokeStyle = '#2e211d'; g.lineWidth = 22; g.strokeRect(22, 22, 980, 340);
  g.fillStyle = '#241a16'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 92px sans-serif'; g.fillText('BACLAYON', 512, 134);
  g.fillStyle = '#b83227';
  g.font = 'bold 78px sans-serif'; g.fillText('POBLACION · 3 KM →', 512, 260);
  return c.toDataURL('image/png').split(',')[1];
}

window.ready = Promise.resolve();
window.makeAll = () => ({
  face_neutral: drawFace('neutral'),
  face_focus: drawFace('focus'),
  face_nervous: drawFace('nervous'),
  face_shock: drawFace('shock'),
  face_relief: drawFace('relief'),
  face_dazed: drawFace('dazed'),
  encanto_mask_idle: drawEncantoMask(false),
  encanto_mask_glow: drawEncantoMask(true),
  sidecar_decal: drawSidecarDecal(),
  capiz_grid: drawCapizGrid(),
  road_sign: drawRoadSign(),
});
</script>`);

const chrome = spawn(chromeBin, [
  '--headless', '--remote-debugging-pipe', '--user-data-dir=' + path.join(work, 'p'),
  '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
  '--no-sandbox', '--disable-gpu', 'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const closed = once(chrome, 'close').catch(() => {});
try {
  const evaluate = await openSheet(debuggerPipe(chrome), htmlFile);
  const assets = await evaluate('window.makeAll()');
  for (const [name, b64] of Object.entries(assets)) {
    const dest = path.join(outDir, `${name}.png`);
    fs.writeFileSync(dest, Buffer.from(b64, 'base64'));
    console.log('WROTE', dest);
  }
} finally {
  chrome.kill();
  await closed;
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
