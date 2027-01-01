// Renders Jun-Jun cast design sheet + Josh Option A intro confirmation side-by-side (zero reuse check).
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const outDir = path.join(project, 'review');
fs.mkdirSync(outDir, { recursive: true });
const castUrl = new URL('../web/cast.js', import.meta.url).href;
const propsUrl = new URL('../../../assets/props/tricycle.js', import.meta.url).href;
const joshUrl = new URL('../../../../ricks-clip/characters/josh_brand.js', import.meta.url).href;
const encantoUrl = new URL('../../../assets/monsters/encanto.js', import.meta.url).href;

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-cast-'));
const file = path.join(work, 'cast.html');
fs.writeFileSync(file, `<!doctype html><meta charset="utf-8"><canvas width="1920" height="1080"></canvas><script>
window.ready = (async () => {
  const { drawJunJun, drawDazedVictim } = await import('${castUrl}');
  const { drawTricycle } = await import('${propsUrl}');
  const { drawJosh } = await import('${joshUrl}');
  const { drawEncanto } = await import('${encantoUrl}');
  const c = document.querySelector('canvas');
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1080);
  bg.addColorStop(0, '#eef4f6'); bg.addColorStop(1, '#dce7ea');
  g.fillStyle = bg; g.fillRect(0, 0, 1920, 1080);

  // Subtle blueprint grid
  g.strokeStyle = 'rgba(84,116,128,0.14)'; g.lineWidth = 1;
  for (let x = 0; x < 1920; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1080); g.stroke(); }
  for (let y = 0; y < 1080; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); }

  g.textAlign = 'center'; g.fillStyle = '#122229';
  g.font = 'bold 46px sans-serif'; g.fillText('BALETE NG BACLAYON — CAST & PROP SHEET', 960, 72);
  g.font = '600 20px sans-serif'; g.fillStyle = '#2d5963';
  g.fillText('JOSH (LOCKED INTRO ONLY)  ·  JUN-JUN (NEW BOHOLANO DRIVER)  ·  PINOY TRICYCLE  ·  ENCANTO RIG', 960, 108);

  const ground = 885;
  g.strokeStyle = 'rgba(30,52,60,0.32)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(80, ground); g.lineTo(1840, ground); g.stroke();

  // 1. Josh (Option A locked presenter-only)
  g.save(); g.translate(220, ground); g.scale(0.68, 0.68);
  drawJosh(g, { expr: 'smile', L: 'hang', R: 'wave', wavePhase: 0.4 });
  g.restore();

  // 2. Jun-Jun (flashlight pose)
  drawJunJun(g, { x: 525, y: ground, h: 472, pose: 'stand', prop: 'flashlight', aim: -0.18, beam: 0.4, beamLength: 260, expr: 'nervous' });

  // 3. Jun-Jun (tabi-tabi po)
  drawJunJun(g, { x: 775, y: ground, h: 472, pose: 'tabi', prop: 'none', expr: 'nervous' });

  // 4. Jun-Jun (running holding tsinelas)
  drawJunJun(g, { x: 1030, y: ground, h: 472, pose: 'run', prop: 'tsinelas', barefoot: true, phase: 0.2, expr: 'shock' });

  // 5. Pinoy Tricycle (faithful turnaround rig!)
  drawTricycle(g, { x: 1365, y: ground - 4, scale: 0.62, view: 'side', beam: 0.45, plateText: 'BACLAYON' });

  // 6. Encanto ng Baclayon scale comparison
  g.save(); g.translate(1690, ground);
  drawEncanto(g, { view: 'front', pose: 'idle', t: 0.4, scale: 0.67, rimGlow: 0.55 });
  g.restore();

  // Labels
  g.fillStyle = '#122229'; g.font = 'bold 20px sans-serif';
  [
    [220, 'JOSH (INTRO ONLY)', 'Locked Option A'],
    [525, 'JUN-JUN · TORCH', 'New rick.js cast'],
    [775, 'JUN-JUN · TABI-TABI', 'Bimpo + tsinelas'],
    [1030, 'JUN-JUN · SPRINT', 'Barefoot, holding tsinelas'],
    [1365, 'PINOY TRICYCLE', 'Bohol provincial sidecar'],
    [1690, 'ENCANTO (1.38×)', 'Pure 2D Canvas rig'],
  ].forEach(([lx, a, b]) => {
    g.fillStyle = '#122229'; g.font = 'bold 19px sans-serif'; g.fillText(a, lx, ground + 44);
    g.fillStyle = '#3b6470'; g.font = '600 15px sans-serif'; g.fillText(b, lx, ground + 68);
  });

  // Note strip (placed cleanly above the taller TMX tricycle canopy!)
  drawDazedVictim(g, { x: 1365, y: ground - 405, scale: 0.42, t: 0.2 });
  g.fillStyle = '#3b6470'; g.font = '600 14px sans-serif';
  g.fillText('Dazed victim (Stakes #11)', 1365, ground - 372);

  window.grab = () => c.toDataURL('image/png').split(',')[1];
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
  const png = await evaluate('window.grab()');
  const dest = path.join(outDir, 'cast-sheet.png');
  fs.writeFileSync(dest, Buffer.from(png, 'base64'));
  console.log('WROTE', dest);
} finally {
  chrome.kill();
  await closed;
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
