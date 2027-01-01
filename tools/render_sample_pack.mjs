// Offline Canvas sample capture. Run through render_blacklady_2d or render_minotaur_2d.
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const monsters = new URL('../assets/monsters/', import.meta.url);
export const chromeBin = [
  process.env.CHROME,
  fileURLToPath(new URL('../../../chrome-headless.sh', import.meta.url)),
  path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell'),
  path.join(os.homedir(), '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
].find((file) => file && fs.existsSync(file));

// Pipe transport keeps local imports, CDP and all frame data off the network.
export function debuggerPipe(chrome) {
  const input = chrome.stdio[3], output = chrome.stdio[4];
  const pending = new Map();
  let seq = 0, buffer = '';
  function failAll(error) {
    for (const { reject } of pending.values()) reject(error);
    pending.clear();
  }
  chrome.on('error', failAll);
  input.on('error', failAll);
  output.on('close', () => failAll(new Error('Chrome closed the debugging pipe')));
  output.setEncoding('utf8');
  output.on('data', chunk => {
    const messages = (buffer + chunk).split('\0');
    buffer = messages.pop();
    for (const line of messages) {
      const { id, result, error } = JSON.parse(line);
      const task = pending.get(id);
      if (!task) continue;
      pending.delete(id);
      if (error) task.reject(new Error(error.message));
      else task.resolve(result);
    }
  });
  return (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}

export async function openSheet(send, file) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const evaluate = async expression => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true,
    }, sessionId);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  const { errorText } = await send('Page.navigate', { url: pathToFileURL(file).href }, sessionId);
  if (errorText) throw new Error(errorText);
  for (let i = 0; i < 100; i++) {
    if (await evaluate('Boolean(window.ready)')) {
      await evaluate('window.ready.then(() => true)');
      return evaluate;
    }
    await sleep(50);
  }
  throw new Error('Chrome did not initialize the sample page');
}

export async function renderSamplePack({ module, design, white, backdrop }) {
  const { values } = parseArgs({ options: {
    'stills-only': { type: 'boolean' },
    out: { type: 'string' },
    ...(white && { white: { type: 'boolean' } }),
  } });
  if (!chromeBin) throw new Error('Set CHROME to your chrome-headless-shell executable');
  const selected = values.white ? white : design;
  const out = path.resolve(values.out ?? fileURLToPath(new URL('samples/', monsters)));
  fs.mkdirSync(out, { recursive: true });
  const dest = suffix => path.join(out, selected.slug + '_2d_' + suffix);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pz-samples-'));
  const chrome = spawn(chromeBin, [
    '--headless', '--remote-debugging-pipe', '--user-data-dir=' + path.join(work, 'profile'),
    '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
    '--no-sandbox', '--disable-gpu', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const closed = once(chrome, 'close').catch(() => {});
  try {
    const file = path.join(work, 'samples.html');
    const rig = new URL(module, monsters).href;
    const sheets = new URL('./monster_sheets.js', import.meta.url).href;
    // Only the environment drawing function and static design metadata come from
    // the entry point. The rig and the character library load as real ES modules.
    fs.writeFileSync(file, `<!doctype html><meta charset="utf-8"><canvas></canvas><script>
      window.ready = Promise.all([import('${sheets}'), import('${rig}')]).then(([sheets, rig]) => {
        const design = ${JSON.stringify(selected)};
        window.draw = sheets.createSheets(document.querySelector('canvas'), design,
          rig[design.draw], ${backdrop});
      });
    </script>`);
    const evaluate = await openSheet(debuggerPipe(chrome), file);
    async function capture(expression, filename, type) {
      const url = await evaluate(`${expression}.toDataURL('image/${type}', 0.96)`);
      fs.writeFileSync(filename, Buffer.from(url.split(',')[1], 'base64'));
    }
    for (const [kind, suffix] of [['turnaround', 'turnaround.png'], ['motion', 'stalk_sheet.png'], ['night', 'night.png']]) {
      await capture(`draw.${kind}()`, dest(suffix), 'png');
      console.log('WROTE', dest(suffix));
    }
    if (values['stills-only']) return;
    const frames = 4 * 30;
    for (let i = 0; i < frames; i++) {
      await capture(`draw.loop(${i / frames})`, path.join(work, `f${i}.jpg`), 'jpeg');
    }
    const ff = spawnSync('ffmpeg', [
      '-y', '-v', 'error', '-framerate', '30', '-i', path.join(work, 'f%d.jpg'),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', dest('stalk.mp4'),
    ], { stdio: 'inherit' });
    if (ff.status !== 0) throw ff.error || new Error('ffmpeg failed');
    console.log('WROTE', dest('stalk.mp4'));
  } finally {
    chrome.kill();
    await closed;
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
  }
}
