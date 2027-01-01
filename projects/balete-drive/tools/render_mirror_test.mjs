// Offline character lighting proof for the taxi mirror. Run with Node from any cwd.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const scene = new URL('../web/mirror.js',import.meta.url);
const rig = new URL('../web/lady.js', import.meta.url);
const output = fileURLToPath(new URL('../../../../../Vids/Revision/balete-drive/white-lady-mirror.png', import.meta.url));
if (!chromeBin) throw new Error('Set CHROME to your chrome-headless-shell executable');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-mirror-'));
const chrome = spawn(chromeBin, [
  '--headless', '--remote-debugging-pipe', '--user-data-dir=' + path.join(dir, 'profile'),
  '--no-first-run', '--allow-file-access-from-files', '--no-sandbox', '--disable-gpu', 'about:blank',
], { stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'] });
const closed = once(chrome, 'close').catch(() => {});
try {
  const page = path.join(dir, 'mirror.html');
  fs.writeFileSync(page, `<!doctype html><canvas width="1080" height="1920"></canvas><script>
    window.ready = Promise.all([import('${scene.href}'), import('${rig.href}')]).then(([{paintMirror}, {drawLadyShot}]) =>
      paintMirror(document.querySelector('canvas'),drawLadyShot));
  </script>`);
  const evaluate = await openSheet(debuggerPipe(chrome), page);
  const image = await evaluate('document.querySelector("canvas").toDataURL()');
  fs.mkdirSync(path.dirname(output), { recursive:true });
  fs.writeFileSync(output, Buffer.from(image.split(',')[1], 'base64'));
  console.log('WROTE', output);
} finally {
  chrome.kill();
  await closed;
  fs.rmSync(dir, { recursive:true, force:true, maxRetries:3 });
}
