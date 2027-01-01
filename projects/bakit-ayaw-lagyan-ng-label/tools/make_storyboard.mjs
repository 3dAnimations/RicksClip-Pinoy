// Generates crisp labeled full-story storyboard sheets (JPG) — NEON MIDNIGHT MANILA Edition (v2)
// for "Bakit Ayaw Nating Lagyan Ng Label?" (Situationship)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = ['/home/woopsy/project/AiContent', path.resolve(ROOT, '../../../..'), path.resolve(ROOT, '../../..')]
  .find((p) => fs.existsSync(path.join(p, 'Vids'))) || path.resolve(ROOT, '../../../..');
const SAMPLES = path.join(REPO, 'Vids/Revision/bakit-ayaw-lagyan-ng-label/Samples');
fs.mkdirSync(SAMPLES, { recursive: true });
const CHROME = [process.env.CHROME, path.resolve(ROOT, '../../../../../chrome-headless.sh'),
  path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell')]
  .find((p) => p && fs.existsSync(p));
if (!CHROME) throw new Error('Chrome not found');

export const PANELS = [
  { n: 1,  t: '0.85',  tc: '0:00.0–0:01.7', shot: 'S1', set: 'BGC Rooftop',     line: 'Hi, I’m Josh.', note: 'Blue-hour Manila skyline · glass rail · Josh wave intro' },
  { n: 2,  t: '4.60',  tc: '0:03.1–0:06.3', shot: 'S1', set: 'BGC Rooftop',     line: 'Pero bakit pag tinanong mo kung ano kayo, bigla siyang nawawala?', note: 'Kinetic gold sticker OKAY TAYO EH · cyan/coral split light' },
  { n: 3,  t: '8.60',  tc: '0:08.2–0:10.5', shot: 'S1', set: 'BGC Rooftop',     line: 'Bakit ayaw nating lagyan ng label?', note: 'Coral sticker ANO NA TAYO? (re-hook)' },
  { n: 4,  t: '12.50', tc: '0:10.5–0:14.5', shot: 'S2', set: 'EDSA Overpass',   line: 'Araw-araw kayong magkausap. Goodnight na may heart pang kasama.', note: 'NEW diagonal split-screen · pulsing heart divider' },
  { n: 5,  t: '16.20', tc: '0:14.5–0:17.4', shot: 'S3', set: '7-TWENTY Rain',   line: 'Pero pag tinanong mong “ano na tayo?”', note: 'Frosted neon Messenger UI · rain-slicked convenience store' },
  { n: 6,  t: '18.60', tc: '0:17.4–0:19.9', shot: 'S3', set: '7-TWENTY Rain',   line: 'seen lang. Tapos typing... nawala.', note: 'Pink neon bezel · SEEN 11:42 PM · typing dots' },
  { n: 7,  t: '21.20', tc: '0:20.0–0:21.9', shot: 'S3', set: '7-TWENTY Rain',   line: 'Nag-type ka ng “gusto ko ng klaro.”', note: 'Live cyan-border draft typed in composer' },
  { n: 8,  t: '22.60', tc: '0:21.9–0:23.5', shot: 'S3', set: '7-TWENTY Rain',   line: 'Binura mo rin.', note: 'Cyan sticker BINURA MO RIN · Sofia nervous' },
  { n: 9,  t: '25.00', tc: '0:23.5–0:26.7', shot: 'S4', set: 'Ihawan Alley',    line: 'Hindi masakit ang walang label.', note: 'Night street-food cart + smoke wisps + vendor/student extras' },
  { n: 10, t: '27.60', tc: '0:26.7–0:28.5', shot: 'S4', set: 'Ihawan Alley',    line: 'Masakit ang umaasang balang araw, magkakaroon din.', note: 'Coral REAL TALK sticker · Miguel sly dodge' },
  { n: 11, t: '31.00', tc: '0:28.5–0:33.0', shot: 'S5', set: 'Jeepney Stop',    line: 'Kasi alam mo: pag sinabi mong label, baka mawala pati yung araw-araw.', note: 'Rain-soaked CUBAO · TAFT waiting shed · headlights' },
  { n: 12, t: '35.50', tc: '0:33.0–0:37.5', shot: 'S5', set: 'Jeepney Stop',    line: 'Pero pag hiningi mo ang salita, biglang tahimik ang chat.', note: 'Heavy silver rain · SILENCE cyan sticker' },
  { n: 13, t: '40.00', tc: '0:37.5–0:42.5', shot: 'S6', set: 'Baywalk Dawn',    line: 'At doon nagsisimula ang situationship: malapit kayo sa lahat ng paraan, maliban sa pangalan.', note: 'Coral-teal Manila Bay sunrise · water shimmer + passerby' },
  { n: 14, t: '44.50', tc: '0:42.5–0:46.5', shot: 'S6', set: 'Baywalk Dawn',    line: 'Walang label, walang pangako — kaya walang mahirap iwan.', note: 'NO PROMISE sticker · wide bay horizon' },
  { n: 15, t: '49.00', tc: '0:46.5–0:50.5', shot: 'S7', set: 'Baywalk Dawn',    line: 'Kaya bago mo ulit itanong kung ano kayo, tanungin mo muna:', note: 'ASK YOURSELF sticker · couple closer' },
  { n: 16, t: '52.50', tc: '0:50.5–0:55.0', shot: 'S7', set: 'Baywalk Dawn',    line: 'gusto mo ba talaga ng label, o gusto mo lang ng katiyakan na hindi ka iiwan?', note: 'Payoff question · warm dawn rim glow' },
  { n: 17, t: '58.00', tc: '0:55.0–0:61.2', shot: 'S7', set: 'Baywalk Dawn',    line: 'Sofia, hindi mo kailangang habulin ang salitang “tayo” para maramdaman mong mahalaga ka.', note: 'REFRAME cyan sticker · both soften to smile' },
  { n: 18, t: '62.50', tc: '0:61.2–0:64.2', shot: 'S8', set: 'Baywalk Dawn',    line: 'Ikaw ba — may situationship ka ba ngayon na ayaw mong lagyan ng label?', note: 'Josh wave · coral COMMENT BELOW sticker' },
  { n: 19, t: '66.00', tc: '0:64.2–0:67.4', shot: 'S8', set: 'Baywalk Dawn',    line: 'Araw-araw tayong mag-usap tungkol sa relasyon.', note: 'Josh explain · sunrise water shimmer' },
  { n: 20, t: '70.50', tc: '0:69.6–0:70.9', shot: 'S8', set: 'Baywalk Dawn',    line: 'Follow ka.', note: 'STANDING OUTRO · Josh thumbs-up + wink' },
];

const SET_COL = {
  'BGC Rooftop': '#ff4d79',
  'EDSA Overpass': '#00b4d8',
  '7-TWENTY Rain': '#10b981',
  'Ihawan Alley': '#f59e0b',
  'Jeepney Stop': '#6366f1',
  'Baywalk Dawn': '#fb7185',
};

const FONT_URI = 'file://' + path.join(ROOT, 'web/fonts/LilitaOne.ttf');

function makeHtml(title, subtitle, items, cols) {
  const cards = items.map((p) => {
    const imgUri = 'file://' + path.join(ROOT, 'review/sb_frames', `t${p.t}.jpg`);
    const sc = SET_COL[p.set] || '#555';
    return `
      <div class="card">
        <div class="head">
          <span class="num">#${p.n}</span>
          <span class="tc">${p.tc}</span>
          <span class="badge" style="background:${sc}">${p.shot} · ${p.set}</span>
        </div>
        <div class="frame-wrap"><img src="${imgUri}" /></div>
        <div class="meta">
          <div class="line">“${p.line}”</div>
          <div class="note">${p.note}</div>
        </div>
      </div>`;
  }).join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Lilita One";src:url("${FONT_URI}") format("truetype");}
*{box-sizing:border-box}
body{margin:0;padding:28px 30px 36px;background:#0c0f1a;color:#f4f7ff;font-family:"DejaVu Sans",Arial,sans-serif;width:1960px;}
.title{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #38e8ff;padding-bottom:14px;margin-bottom:20px;}
h1{font-family:"Lilita One",sans-serif;font-size:40px;margin:0;letter-spacing:0.6px;color:#ffe14d;}
.sub{font-size:17px;color:#a8d8ff;margin-top:4px;}
.right{font-size:15px;color:#b8c0d8;text-align:right;line-height:1.45;}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px;}
.card{background:#151a2b;border:2px solid #2b3554;border-radius:10px;overflow:hidden;display:flex;flex-direction:column;box-shadow:5px 5px 0 #060810;}
.head{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1c233a;font-size:13px;}
.num{font-family:"Lilita One",sans-serif;font-size:18px;color:#ffe14d;min-width:34px;}
.tc{color:#c9d6f0;font-weight:700;font-size:12.5px;}
.badge{margin-left:auto;color:#0c0f1a;font-weight:900;font-size:11px;padding:3px 9px;border-radius:4px;white-space:nowrap;}
.frame-wrap{background:#090b12;display:flex;justify-content:center;align-items:center;padding:6px;}
.frame-wrap img{width:100%;height:auto;aspect-ratio:9/16;object-fit:cover;border-radius:6px;display:block;}
.meta{padding:10px 12px 14px;display:flex;flex-direction:column;gap:5px;flex:1;}
.line{font-size:14.5px;font-weight:700;color:#fff8eb;line-height:1.3;}
.note{font-size:12px;color:#98c4e8;line-height:1.3;}
</style></head><body>
  <div class="title">
    <div><h1>${title}</h1><div class="sub">${subtitle}</div></div>
    <div class="right">NEW STYLE: Neon Midnight Manila · 6 Brand-New Pinoy Blender 3D BGs<br>Kinetic stickers · S2 split-screen · S3 glass Messenger · diagonal wipes · smooth 30fps JS chars</div>
  </div>
  <div class="grid">${cards}</div>
</body></html>`;
}

async function shoot(htmlPath, outJpg, heightGuess) {
  const pngTmp = outJpg.replace(/\.jpg$/i, '.png');
  const r = spawnSync(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    '--allow-file-access-from-files',
    `--window-size=1960,${heightGuess}`,
    '--hide-scrollbars', `--screenshot=${pngTmp}`, `file://${htmlPath}`,
  ], { stdio: 'pipe' });
  if (r.status) throw new Error(`chrome failed: ${r.stderr?.toString()}`);
  const ff = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', pngTmp, '-q:v', '2', outJpg]);
  fs.rmSync(pngTmp, { force: true });
  if (ff.status) throw new Error('ffmpeg convert failed');
  console.log('SAVED', outJpg);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-label-v2-'));
try {
  const jobs = [
    ['storyboard_part1.jpg', 'STORYBOARD V2 — PART 1 (NEON MIDNIGHT MANILA)', 'Bakit Ayaw Nating Lagyan Ng Label? · Panels 1–10 · BGC Rooftop → EDSA Split-Screen → 7-TWENTY Rain → Ihawan Alley', PANELS.slice(0, 10), 4, 3250],
    ['storyboard_part2.jpg', 'STORYBOARD V2 — PART 2 (NEON MIDNIGHT MANILA)', 'Bakit Ayaw Nating Lagyan Ng Label? · Panels 11–20 · Jeepney Stop Rain → Manila Bay Dawn → Payoff → Follow ka.', PANELS.slice(10, 20), 4, 3250],
    ['storyboard_full.jpg',  'FULL STORYBOARD V2 (0:00 – 1:10.9 · 6 NEW PINOY BGs)', 'ZERO Avoidant GF reuse — Neon Midnight Manila City-Pop Style (ESTIMATED timings, pre-MP3)', PANELS, 4, 6100],
  ];
  for (const [fname, title, sub, items, cols, h] of jobs) {
    const hp = path.join(tmpDir, fname.replace('.jpg', '.html'));
    fs.writeFileSync(hp, makeHtml(title, sub, items, cols));
    const dest = path.join(ROOT, 'review', fname);
    await shoot(hp, dest, h);
    fs.copyFileSync(dest, path.join(SAMPLES, fname));
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
