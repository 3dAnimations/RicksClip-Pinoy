// Generates crisp labeled full-story storyboard sheets (JPG) for "Avoidant GF and Anxious BF"
// Outputs:
//   review/storyboard_part1.jpg (panels 1-12, 4x3)
//   review/storyboard_part2.jpg (panels 13-24, 4x3)
//   review/storyboard_full.jpg  (all 24 panels, 4x6 overview)
//   + copies into Vids/Revision/avoidant-gf-anxious-bf/Samples/
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = ['/home/woopsy/project/AiContent', path.resolve(ROOT, '../../../..'), path.resolve(ROOT, '../../..')]
  .find((p) => fs.existsSync(path.join(p, 'Vids'))) || path.resolve(ROOT, '../../../..');
const SAMPLES = path.join(REPO, 'Vids/Revision/avoidant-gf-anxious-bf/Samples');
fs.mkdirSync(SAMPLES, { recursive: true });
const CHROME = [process.env.CHROME, path.resolve(ROOT, '../../../../../chrome-headless.sh'),
  path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell')]
  .find((p) => p && fs.existsSync(p));
if (!CHROME) throw new Error('Chrome not found');

export const PANELS = [
  { n: 1,  t: '0.85',  tc: '0:00.0–0:01.4', shot: 'S1', set: 'Sala Dusk',     line: 'Hi, I’m Josh.', note: 'Josh wave intro · grin · Manila dusk window' },
  { n: 2,  t: '2.95',  tc: '0:01.8–0:04.4', shot: 'S1', set: 'Sala Dusk',     line: 'Kailan ba naging masama ang magtanong kung okay pa kayo?', note: 'Hook Option 2 · Josh explain (point) + curious' },
  { n: 3,  t: '5.80',  tc: '0:05.1–0:06.2', shot: 'S2', set: 'Rafael Night',  line: 'Alas-onse na ng gabi.', note: '11:00 PM blue bedroom · warm desk lamp' },
  { n: 4,  t: '7.80',  tc: '0:06.7–0:08.7', shot: 'S2', set: 'Rafael Night',  line: 'Nakita ni Rafael na online si Camille.', note: 'Rafael nervous · phone Active now green dot' },
  { n: 5,  t: '11.80', tc: '0:09.2–0:12.9', shot: 'S2', set: 'Rafael Night',  line: 'Tatlong oras na ang huli niyang chat: “Kamusta ka? Kumain ka na?”', note: 'Past 8:00 PM blue chat bubble shown on phone' },
  { n: 6,  t: '14.20', tc: '0:13.4–0:15.1', shot: 'S2', set: 'Rafael Night',  line: 'Seen. Walang reply.', note: 'Rafael shock · Seen 11:00 PM + pink badge' },
  { n: 7,  t: '17.80', tc: '0:15.6–0:19.4', shot: 'S3', set: 'Rafael Night',  line: 'Kaya nag-type na naman siya. “Sorry kung makulit ako. Busy ka ba?”', note: 'Push-in · live typing in phone composer' },
  { n: 8,  t: '21.80', tc: '0:20.0–0:22.6', shot: 'S3', set: 'Rafael Night',  line: 'Pinindot niya ang send... tapos nagsisi agad.', note: 'Sent bubble · Rafael shock + hand on mouth' },
  { n: 9,  t: '25.80', tc: '0:23.1–0:27.8', shot: 'S3', set: 'Rafael Night',  line: 'Kasi sa utak ni Rafael, kapag biglang tumahimik si Camille, parang may mali na sa kanya.', note: 'Overthinking bubble “May mali ba ako?”' },
  { n: 10, t: '29.60', tc: '0:28.3–0:30.7', shot: 'S4', set: 'Cafe Dusk',     line: 'Hindi “clingy” ang lalaking gusto lang ng sagot.', note: 'Shareable quote · HINDI "CLINGY" pill' },
  { n: 11, t: '32.60', tc: '0:31.2–0:34.1', shot: 'S4', set: 'Cafe Dusk',     line: 'Takot lang siyang mapagod sa kakahula kung mahal pa ba siya.', note: 'Rafael nervous + chin · warm cafe bokeh' },
  { n: 12, t: '36.20', tc: '0:34.6–0:37.3', shot: 'S5', set: 'Rainy Window',  line: 'Pero sa kabilang banda, hindi rin manhid si Camille.', note: 'Camille think + phone · lavender rainy alcove' },
  { n: 13, t: '39.10', tc: '0:37.8–0:40.3', shot: 'S5', set: 'Rainy Window',  line: 'Tuwing bumibigat ang usapan, para sa kanya,', note: 'Camille arms crossed · rain falling outside' },
  { n: 14, t: '41.90', tc: '0:40.6–0:43.1', shot: 'S5', set: 'Rainy Window',  line: 'mas ligtas manahimik kaysa magsalita nang mali.', note: 'Badge · MAS LIGTAS MANAHIMIK' },
  { n: 15, t: '45.60', tc: '0:43.6–0:47.2', shot: 'S6', set: 'Sunset Baywalk',line: 'Kaya habang humahabol si Rafael... lalong lumalayo si Camille.', note: 'Rafael walks right · Camille walks further away' },
  { n: 16, t: '49.60', tc: '0:47.7–0:51.2', shot: 'S6', set: 'Sunset Baywalk',line: 'At habang lumalayo si Camille... lalong kinakabahan si Rafael.', note: 'Gap widens · golden sunset baywalk' },
  { n: 17, t: '54.20', tc: '0:51.8–0:56.7', shot: 'S7', set: 'Cafe Dusk',     line: 'Dalawang taong parehong takot masaktan. Magkaiba lang ng paraan kung paano magtago.', note: 'Empathy twist two-shot · pull-back reveal' },
  { n: 18, t: '58.50', tc: '0:57.2–0:59.8', shot: 'S7', set: 'Cafe Dusk',     line: 'Hindi lahat ng tahimik ay hindi na nagmamahal.', note: 'Camille softens to smile + phone' },
  { n: 19, t: '61.50', tc: '1:00.2–1:02.6', shot: 'S7', set: 'Cafe Dusk',     line: 'At hindi lahat ng nagtatanong ay desperado.', note: 'Both smile · warm cafe lights' },
  { n: 20, t: '65.40', tc: '1:03.2–1:07.0', shot: 'S8', set: 'Sunset Baywalk',line: 'Minsan, isang simpleng “Okay ako, bukas tayo mag-usap” lang...', note: 'Warm reply bubble pops in above couple' },
  { n: 21, t: '68.30', tc: '1:07.4–1:09.2', shot: 'S8', set: 'Sunset Baywalk',line: 'sapat na para kumalma ang dalawa.', note: 'Couple closer · beam smiles under sunset' },
  { n: 22, t: '70.30', tc: '1:09.7–1:11.9', shot: 'S9', set: 'Sunset Baywalk',line: 'Ikaw — si Camille ka ba na nananahimik,', note: 'Outro · Josh wave → grin' },
  { n: 23, t: '72.60', tc: '1:12.2–1:13.7', shot: 'S9', set: 'Sunset Baywalk',line: 'o si Rafael na naghihintay?', note: 'Outro · Josh explain (comment question)' },
  { n: 24, t: '74.50', tc: '1:14.2–1:14.9', shot: 'S9', set: 'Sunset Baywalk',line: 'Follow ka.', note: 'STANDING OUTRO · Josh thumbs-up + wink' },
];

const SET_COL = {
  'Sala Dusk': '#c97b36',
  'Rafael Night': '#3a66a8',
  'Cafe Dusk': '#b8682f',
  'Rainy Window': '#7c5ca8',
  'Sunset Baywalk': '#cf5638',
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
body{margin:0;padding:28px 30px 36px;background:#15171e;color:#f4efe6;font-family:"DejaVu Sans",Arial,sans-serif;width:1960px;}
.title{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #2e3342;padding-bottom:14px;margin-bottom:20px;}
h1{font-family:"Lilita One",sans-serif;font-size:40px;margin:0;letter-spacing:0.5px;color:#ffd166;}
.sub{font-size:17px;color:#b8becd;margin-top:4px;}
.right{font-size:15px;color:#9aa2b4;text-align:right;line-height:1.45;}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px;}
.card{background:#1f232e;border:1.5px solid #323848;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;}
.head{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#252a38;font-size:13px;}
.num{font-family:"Lilita One",sans-serif;font-size:18px;color:#ffd166;min-width:34px;}
.tc{color:#c9d0df;font-weight:700;font-size:12.5px;}
.badge{margin-left:auto;color:#fff;font-weight:700;font-size:11px;padding:3px 8px;border-radius:999px;white-space:nowrap;}
.frame-wrap{background:#0f1117;display:flex;justify-content:center;align-items:center;padding:6px;}
.frame-wrap img{width:100%;height:auto;aspect-ratio:9/16;object-fit:cover;border-radius:8px;display:block;}
.meta{padding:10px 12px 14px;display:flex;flex-direction:column;gap:5px;flex:1;}
.line{font-size:14.5px;font-weight:700;color:#fff8eb;line-height:1.3;}
.note{font-size:12px;color:#9fb0c9;line-height:1.3;}
</style></head><body>
  <div class="title">
    <div><h1>${title}</h1><div class="sub">${subtitle}</div></div>
    <div class="right">Hybrid ricks-clip · JS Characters + Blender Eevee 3D BGs<br>9:16 Portrait · Kuya Pedro Take (74.92s) · Alex Crichton BGM</div>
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

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-agf-'));
try {
  const jobs = [
    ['storyboard_part1.jpg', 'STORYBOARD — PART 1 (0:00 – 0:37.3)', 'Avoidant GF & Anxious BF · Panels 1–12 · Hook Option 2 → 11PM Seen/Send → Cafe Quote → Rainy Window', PANELS.slice(0, 12), 4, 3080],
    ['storyboard_part2.jpg', 'STORYBOARD — PART 2 (0:37.8 – 1:14.9)', 'Avoidant GF & Anxious BF · Panels 13–24 · Rainy Silence → Sunset Chase → Empathy Twist → Follow ka.', PANELS.slice(12, 24), 4, 3080],
    ['storyboard_full.jpg',  'FULL STORYBOARD (0:00 – 1:14.9 · 24 BEATS)', 'Avoidant GF and Anxious BF — Complete Hybrid Story Check', PANELS, 4, 5980],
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
