// Renders native 1080x1920 @ 30fps master + share MP4s directly from web/episode.js
// (dual-encode from single canvas pipe — zero second-gen resize!) + text-free cover base PNG.
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const { values: { coverOnly, workers: requested } } = parseArgs({ options: {
  coverOnly: { type: 'boolean', default: false },
  workers: { type: 'string' },
} });

const project = fileURLToPath(new URL('../', import.meta.url));
const renders = path.join(project, 'renders');
const mix = path.join(renders, 'voiced-mix.wav');
const srt = path.join(renders, 'readable.srt');
if (!fs.existsSync(mix)) throw new Error('Missing ' + mix);

const words = JSON.parse(fs.readFileSync(path.join(project, 'data/words-refined.json'), 'utf8'));
const duration = Number(execFileSync('ffprobe', [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mix,
], { encoding: 'utf8' }).trim());
if (!(duration > 10 && duration <= 150)) throw new Error(`Invalid duration: ${duration}s`);

const title = 'Pinoy-Urban-Legends-Balete-Baclayon';
const folder = path.resolve(project, '../../../../Vids/Final', title);
fs.mkdirSync(path.join(folder, 'Extras'), { recursive: true });

const fps = 30;
const frameCount = Math.ceil(duration * fps);
const workers = Number(requested ?? Math.max(1, Math.min(4, Math.floor(os.availableParallelism() / 2))));
const episodeUrl = new URL('../web/episode.js', import.meta.url).href;
const fontUrl = new URL('../../../../ricks-clip/tools/fonts/LilitaOne.ttf', import.meta.url).href;

const boundary = i => Math.floor(i * frameCount / workers);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'balete-final-'));

const html = `<!doctype html><meta charset="utf-8">
<style>@font-face { font-family:"Lilita One"; src:url("${fontUrl}") format("truetype"); }</style>
<canvas width="1080" height="1920"></canvas>
<script>
const canvas = document.querySelector('canvas');
window.ready = (async () => {
  await document.fonts.load('54px "Lilita One"');
  await document.fonts.ready;
  const { createEpisode } = await import('${episodeUrl}');
  const draw = await createEpisode(canvas, ${JSON.stringify({ words, duration, final: true }).replaceAll('<', '\\u003c')});
  window.capture = (t, type = 'image/jpeg') => {
    draw(t);
    return canvas.toDataURL(type, 0.96).split(',')[1];
  };
  window.coverBase = () => {
    draw.coverBase();
    return canvas.toDataURL('image/png').split(',')[1];
  };
})();
</script>`;

async function withPage(index, task) {
  const file = path.join(work, `cap-${index}.html`);
  fs.writeFileSync(file, html);
  const chrome = spawn(chromeBin, [
    '--headless', '--remote-debugging-pipe', '--user-data-dir=' + path.join(work, 'prof-' + index),
    '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
    '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-background-networking', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const closed = once(chrome, 'close').catch(() => {});
  try {
    return await task(await openSheet(debuggerPipe(chrome), file));
  } finally {
    chrome.kill();
    await closed;
  }
}

async function encode(index, evaluate) {
  const start = boundary(index);
  const end = boundary(index + 1);
  const scale = 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p';
  const ff = spawn('ffmpeg', [
    '-v', 'error', '-filter_threads', '1', '-threads', '1', '-f', 'image2pipe',
    '-framerate', String(fps), '-c:v', 'mjpeg', '-i', 'pipe:0',
    '-filter_complex_threads', '1', '-filter_complex', `[0:v]${scale},split=2[master][share]`,
    '-map', '[master]', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-threads', '2', '-pix_fmt', 'yuv420p', '-preset', 'fast', '-crf', '17',
    path.join(work, `master-${index}.mp4`),
    '-map', '[share]', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-threads', '2', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '23',
    '-maxrate', '4M', '-bufsize', '8M',
    path.join(work, `share-${index}.mp4`),
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = once(ff, 'close');
  async function* images() {
    for (let f = start; f < end; f++) {
      const b64 = await evaluate(`capture(${(f / fps).toFixed(6)}, 'image/jpeg')`);
      yield Buffer.from(b64, 'base64');
      const count = f - start + 1;
      if (count % 250 === 0 || count === end - start) console.log(`Worker ${index + 1}: ${count}/${end - start}`);
    }
  }
  try {
    const [[status]] = await Promise.all([done, pipeline(images(), ff.stdin)]);
    if (status !== 0) throw new Error(`ffmpeg failed on worker ${index}`);
  } finally {
    if (ff.exitCode == null) ff.kill();
    await done;
  }
  return ((end - start) / fps).toFixed(9);
}

function mux(parts, kind, output) {
  const list = path.join(work, `${kind}.txt`);
  fs.writeFileSync(list, parts.map(({ value }, i) => `file '${kind}-${i}.mp4'\nduration ${value}\n`).join(''));
  const temp = path.join(work, `${kind}.mp4`);
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-f', 'concat', '-i', list, '-i', mix,
    '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
    '-c:a', 'aac', '-ac', '2', '-ar', '48000', '-b:a', '320k',
    '-shortest', '-movflags', '+faststart', temp,
  ], { stdio: 'inherit' });
  const nb = Number(execFileSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', temp,
  ], { encoding: 'utf8' }).trim());
  if (nb !== frameCount) throw new Error(`Frame count mismatch in ${kind}: ${nb} != ${frameCount}`);
  fs.copyFileSync(temp, output + '.partial');
  fs.renameSync(output + '.partial', output);
  console.log('WROTE', output, `(${nb} frames)`);
}

try {
  // Always generate text-free cover base PNG (1080x1920)
  const coverBasePath = path.join(renders, 'cover-base.png');
  await withPage(99, async evaluate => {
    const png = await evaluate('window.coverBase()');
    fs.writeFileSync(coverBasePath, Buffer.from(png, 'base64'));
    console.log('WROTE', coverBasePath);
  });

  if (!coverOnly) {
    console.log(`Rendering ${frameCount} frames (${duration.toFixed(2)}s @ ${fps}fps) across ${workers} workers...`);
    const parts = await Promise.allSettled(
      Array.from({ length: workers }, (_, i) => withPage(i, ev => encode(i, ev))),
    );
    const failed = parts.find(p => p.status === 'rejected');
    if (failed) throw failed.reason;

    const masterOut = path.join(folder, `${title}-1080p30.mp4`);
    const shareOut = path.join(folder, 'Extras', `${title}-Share-1080p30.mp4`);
    mux(parts, 'master', masterOut);
    mux(parts, 'share', shareOut);
    if (fs.existsSync(srt)) fs.copyFileSync(srt, path.join(folder, 'Extras', `${title}.srt`));
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
