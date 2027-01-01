// CDP frame capture for the ricks-clip project (no npm packages, Node 22+ WebSocket).
// Run from the project folder:
//   node tools/render-ricks.mjs check
//   node tools/render-ricks.mjs stills review/mid "1.05,3.15,..."   (seconds)
//   node tools/render-ricks.mjs midshots review/mid                  (middle frame of EVERY shot)
//   node tools/render-ricks.mjs proxy renders/preview-480p.mp4 [fps=12] [mix.wav]
// Env: CHROME=/path/to/chrome-headless.sh, RES=0.5 (canvas scale for proxy/stills speed)
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = [process.env.CHROME, path.resolve(ROOT, '../../../../../chrome-headless.sh'),
  path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell')]
  .find((p) => p && fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [mode, ...rest] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const srv = http.createServer((req, r) => {
  const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((res) => srv.listen(0, '127.0.0.1', res));
const port = srv.address().port;
const RES = process.env.RES || '1';

async function openPage() {
  if (!CHROME) throw new Error('Chrome not found: set CHROME=/path/to/chrome-headless.sh');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ricks-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--window-size=1080,1920', '--ignore-gpu-blocklist',
    '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-sandbox',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
  let dbg;
  for (let i = 0; i < 200 && !dbg; i++) { try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); } }
  if (!dbg) throw new Error('Chrome did not start');
  const r = await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/web/index.html?res=${RES}${process.env.HEIGHT ? '&h=' + process.env.HEIGHT : ''}`)}`, { method: 'PUT' });
  const target = await r.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERROR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
    else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const x = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (x.exceptionDetails) throw new Error(x.exceptionDetails.exception?.description || x.exceptionDetails.text); return x.result.value; };
  await send('Runtime.enable');
  for (let i = 0; ; i++) {
    const st = await ev('window.ready ? true : (window.err ? "ERR:" + window.err : false)').catch(() => false);
    if (st === true) break;
    if (typeof st === 'string') throw new Error('boot failed: ' + st + '\n' + logs.join('\n'));
    if (i > 600) throw new Error('boot timeout\n' + logs.join('\n'));
    await sleep(200);
  }
  const close = () => { try { ws.close(); } catch {} chrome.kill('SIGKILL'); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 300); };
  return { ev, logs, close };
}
const jpg = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const FRAME = (f, q = 0.9) => `(() => { window.renderFrame(${f}); return document.getElementById('c').toDataURL('image/jpeg', ${q}); })()`;

const P = await openPage();
try {
  const TOTAL = await P.ev('window.TOTAL'), FPS = await P.ev('window.FPS');
  console.log(`boot ok (res=${RES}) TOTAL=${TOTAL} frames @${FPS}fps`);
  if (mode === 'check') {
    let bad = 0;
    for (let f = 0; f < TOTAL; f += 45) { try { await P.ev(FRAME(f, 0.5)); } catch (e) { bad++; console.log(`ERROR f=${f}: ${e.message.split('\n')[0]}`); } }
    console.log(P.logs.slice(0, 20).join('\n'));
    console.log(bad ? `CHECK FAILED (${bad} errors)` : 'CHECK OK');
  } else if (mode === 'stills' || mode === 'midshots') {
    const dir = path.resolve(ROOT, rest[0] || 'review/mid'); fs.mkdirSync(dir, { recursive: true });
    let times;
    if (mode === 'midshots') {
      const shots = await P.ev('window.SHOTS.map(s => ({id:s.id, mid:(s.a+s.b)/2}))');
      times = shots.map((s) => ({ name: s.id, f: Math.round(s.mid) }));
    } else times = (rest[1] || '0').split(',').map(Number).map((t) => ({ name: 't' + t.toFixed(2), f: Math.round(t * FPS) }));
    const t0 = Date.now();
    for (const { name, f } of times) { fs.writeFileSync(path.join(dir, `${name}.jpg`), jpg(await P.ev(FRAME(f)))); }
    console.log(`${dir} (${times.length} stills, ${((Date.now() - t0) / times.length / 1000).toFixed(2)} s/frame)`);
    if (P.logs.length) console.log(P.logs.slice(0, 10).join('\n'));
  } else if (mode === 'sheet') {
    const out = path.resolve(ROOT, rest[0] || 'review/all.jpg'), step = +(rest[1] || 2.1), cols = +(rest[2] || 8);
    const shots = await P.ev('window.SHOTS.map(s => ({id:s.id, mid:(s.a+s.b)/2}))');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ricks-sheet-')); let n = 0;
    for (const s of shots) fs.writeFileSync(path.join(tmp, `f${String(n++).padStart(4, '0')}.jpg`), jpg(await P.ev(FRAME(Math.round(s.mid), 0.8))));
    const rows = Math.ceil(n / cols); fs.mkdirSync(path.dirname(out), { recursive: true });
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 'f%04d.jpg'), '-vf', `scale=200:356,tile=${cols}x${rows}:padding=4:color=black`, '-frames:v', '1', '-q:v', '3', out]);
    fs.rmSync(tmp, { recursive: true, force: true });
    if (r.status) throw new Error('ffmpeg tile failed');
    console.log(`${out} (${n} mid-shot frames)`);
  } else if (mode === 'proxy' || mode === 'final') {
    const isFinal = mode === 'final';
    const out = path.resolve(ROOT, rest[0] || (isFinal ? 'renders/final-1080p30.mp4' : 'renders/preview-480p.mp4')); fs.mkdirSync(path.dirname(out), { recursive: true });
    const fps = isFinal ? 30 : +(rest[1] || 12), mixPath = rest[2] ? path.resolve(ROOT, rest[2]) : null;
    const hasMix = mixPath && fs.existsSync(mixPath);
    // final: native 1080x1920 (run with RES=1), face-glow pass (screen blend 0.4, ricks style bible) + burned captions, crf18 master
    const GLOW = "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,ass='" + (process.env.ASS || 'data/captions.ass') + "':fontsdir='../../tools/fonts',format=yuv420p[v]";
    const ffArgs = isFinal
      ? ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', ...(hasMix ? ['-i', mixPath] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']),
        '-filter_complex', GLOW, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out]
      : ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
        ...(hasMix ? ['-i', mixPath] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']), '-map', '0:v', '-map', '1:a',
        '-vf', 'scale=480:854', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', out];
    const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round((TOTAL / FPS) * fps), t0 = Date.now();
    for (let i = 0; i < n; i++) {
      const b = jpg(await P.ev(FRAME((i * FPS) / fps, isFinal ? 0.93 : 0.82)));
      if (!ff.stdin.write(b)) await new Promise((res) => ff.stdin.once('drain', res));
      if (i % 100 === 0) process.stdout.write(`\r${i}/${n} frames (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
    ff.stdin.end(); await new Promise((res) => ff.on('close', res));
    console.log(`\n${out} (${n} frames @${fps}fps, ${hasMix ? 'with ' + path.basename(mixPath) : 'SILENT'}, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  } else console.log('modes: check · stills <dir> <sec,...> · midshots <dir> · sheet <out.jpg> · proxy <out.mp4> [fps] [mix.wav] · final <out.mp4> [unused] [mix.wav] (RES=1)');
} finally { P.close(); srv.close(); }
