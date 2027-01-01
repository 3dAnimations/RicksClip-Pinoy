// Renders the 36-panel (26-shot) ordered hybrid storyboard for White Lady of Balete Drive (UL-001).
// Outputs:
//   review/storyboard/board-01.jpg .. board-04.jpg  (3x3 contact sheets, 9 panels each, Project Zero chrome)
//   review/storyboard/stills/<id>.jpg               (full 1080x1920 numbered frames for close-up QA)
// Uses an ephemeral 127.0.0.1:0 static server so ES module imports + font/image loading work identically to production.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeBin, debuggerPipe } from '../../../tools/render_sample_pack.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const repoRoot = path.resolve(project, '../../../..');
const outDir = path.join(project, 'review', 'storyboard');
const stillsDir = path.join(outDir, 'stills');
fs.mkdirSync(stillsDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
};

const html = `<!doctype html><meta charset="utf-8">
<style>body{margin:0;background:#050b14;}</style>
<script type="module">
import { panels, prepare } from '/Skill/ricks-clip/projects/balete-drive/web/storyboard.js';

const ice = '#8edacb', gold = '#ffce85', white = '#f0f4f6', dim = '#a0b8c9';
const mono = n => 'bold ' + n + 'px "DejaVu Sans Mono",monospace';
const bold = n => 'bold ' + n + 'px "DejaVu Sans",sans-serif';
const serif = n => 'bold ' + n + 'px "DejaVu Serif",serif';
const pad = n => String(n).padStart(2, '0');

let drawAt;
window.ready = (async () => {
  drawAt = await prepare();
  window.panelMeta = panels;
  return panels.length;
})();

window.renderStill = (i) => {
  const c = drawAt(i);
  return { id: panels[i].id, data: c.toDataURL('image/jpeg', 0.92).split(',')[1] };
};

window.makeBoard = (pageIdx, perPage = 9) => {
  const totalPages = Math.ceil(panels.length / perPage);
  const start = pageIdx * perPage;
  const chunk = panels.slice(start, start + perPage);
  const cols = 3, rows = Math.ceil(chunk.length / cols);
  const pw = 420, ph = 747, gap = 28, padX = 52;
  const page = document.createElement('canvas');
  page.width = padX * 2 + cols * pw + (cols - 1) * gap; // 1420px
  page.height = 190 + rows * (ph + 62 + 24) + 18;

  const ctx = page.getContext('2d');
  const bgGr = ctx.createLinearGradient(0, 0, 0, page.height);
  bgGr.addColorStop(0, '#0c2229'); bgGr.addColorStop(0.5, '#060e16'); bgGr.addColorStop(1, '#0b1d25');
  ctx.fillStyle = bgGr; ctx.fillRect(0, 0, page.width, page.height);

  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = mono(18); ctx.fillStyle = ice;
  ctx.fillText('PINOY URBAN LEGENDS   /   UL-001     +     NEW MANILA, QUEZON CITY', padX, 46);
  ctx.font = serif(40); ctx.fillStyle = white;
  ctx.fillText('White Lady of Balete Drive', padX, 108, 690);

  ctx.textAlign = 'right';
  ctx.font = mono(19); ctx.fillStyle = gold;
  ctx.fillText('STORYBOARD R1   /   0' + (pageIdx + 1) + ' OF 0' + totalPages, page.width - padX, 46);
  ctx.font = bold(18); ctx.fillStyle = dim;
  ctx.fillText('Hybrid 2D+3D  •  10 Plates  •  PH Map  •  FPV  •  9 × 16', page.width - padX, 108, 560);

  ctx.fillStyle = '#365364'; ctx.fillRect(padX, 152, page.width - padX * 2, 2);
  ctx.fillStyle = ice; ctx.fillRect(padX, 150, 198, 6);

  chunk.forEach((p, idx) => {
    const col = idx % cols, row = Math.floor(idx / cols);
    const x = padX + col * (pw + gap);
    const y = 182 + row * (ph + 62 + 24);
    const panel = drawAt(start + idx);
    ctx.drawImage(panel, x, y, pw, ph);
    ctx.strokeStyle = 'rgba(142,218,203,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, pw, ph);

    const whole = Math.floor(p.time);
    const stamp = pad(Math.floor(whole / 60)) + ':' + pad(whole % 60);
    ctx.textAlign = 'left';
    ctx.font = bold(20); ctx.fillStyle = gold; ctx.fillText(p.id, x, y + ph + 27);
    ctx.fillStyle = white; ctx.fillText(p.label, x + 50, y + ph + 27, pw - 122);
    ctx.textAlign = 'right';
    ctx.font = mono(18); ctx.fillStyle = dim; ctx.fillText(stamp, x + pw, y + ph + 27);
  });

  return page.toDataURL('image/jpeg', 0.92).split(',')[1];
};
</script>`;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/__storyboard__.html') {
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    res.end(html);
    return;
  }
  const full = path.resolve(repoRoot, '.' + urlPath);
  if (!full.startsWith(repoRoot + path.sep) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const pageUrl = `http://127.0.0.1:${port}/__storyboard__.html`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-drive-sb-'));
const chrome = spawn(chromeBin, [
  '--headless', '--remote-debugging-pipe', '--user-data-dir=' + path.join(work, 'p'),
  '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--disable-gpu',
  'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const closed = once(chrome, 'close').catch(() => {});

try {
  const cdp = debuggerPipe(chrome);
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params = {}) => cdp(method, params, sessionId);
  const evalJs = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS error');
    }
    return res.result?.value;
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: pageUrl });
  await new Promise(r => setTimeout(r, 800));
  const count = await evalJs('window.ready');
  console.log('Panels ready:', count);

  const onlyBoards = process.env.SB_BOARDS_ONLY === '1';
  if (!onlyBoards) {
    for (let i = 0; i < count; i++) {
      const { id, data } = await evalJs(`window.renderStill(${i})`);
      fs.writeFileSync(path.join(stillsDir, `${id}.jpg`), Buffer.from(data, 'base64'));
    }
    console.log('WROTE', count, 'stills to', stillsDir);
  }

  const totalPages = Math.ceil(count / 9);
  for (let p = 0; p < totalPages; p++) {
    const b64 = await evalJs(`window.makeBoard(${p}, 9)`);
    const dest = path.join(outDir, `board-0${p + 1}.jpg`);
    fs.writeFileSync(dest, Buffer.from(b64, 'base64'));
    console.log('WROTE', dest);
  }
} finally {
  chrome.kill();
  await closed;
  server.close();
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
