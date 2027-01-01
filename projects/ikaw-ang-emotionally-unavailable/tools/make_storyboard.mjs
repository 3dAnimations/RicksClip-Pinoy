// Generates crisp labeled full-story storyboard sheets (JPG) from rendered hybrid beat frames
// using headless Chrome + HTML/CSS layout (no extra npm packages or Python PIL needed).
// Outputs:
//   review/storyboard_full.jpg  (all 24 panels, 4x6 overview)
//   review/storyboard_part1.jpg (panels 1-12, 4x3 crisp zoom)
//   review/storyboard_part2.jpg (panels 13-24, 4x3 crisp zoom)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = [process.env.CHROME, path.resolve(ROOT, '../../../../../chrome-headless.sh'),
  path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell')]
  .find((p) => p && fs.existsSync(p));
if (!CHROME) throw new Error('Chrome not found');

const PANELS = [
  { n: 1,  t: '0.80',  tc: '0:00.0–0:01.2', shot: 'S1', set: 'Kwartho Cozy',   line: 'Hi, I’m Josh.', note: 'Josh wave intro · grin · golden window light' },
  { n: 2,  t: '2.85',  tc: '0:01.8–0:03.2', shot: 'S1', set: 'Kwartho Cozy',   line: 'Sabi mo, cold siya.', note: 'Josh think pose (chin) · gentle push-in' },
  { n: 3,  t: '4.45',  tc: '0:03.7–0:05.3', shot: 'S1', set: 'Kwartho Cozy',   line: 'Pero tuwing may lumalapit sa’yo...', note: 'Josh think · slow zoom in' },
  { n: 4,  t: '6.55',  tc: '0:05.8–0:07.3', shot: 'S1', set: 'Kwartho Cozy',   line: 'ikaw ang unang lumalayo.', note: 'Josh explain (point) + sus expr · hook turn' },
  { n: 5,  t: '9.20',  tc: '0:07.9–0:10.5', shot: 'S1', set: 'Kwartho Cozy',   line: 'Paano kung ikaw pala ang emotionally unavailable?', note: 'Josh mic + grin · title question hook' },
  { n: 6,  t: '13.20', tc: '0:11.2–0:14.2', shot: 'S2', set: 'Kwartho Desk',   line: 'Nag-text si Krista: “Kamusta ka? Miss na kita.”', note: 'Krista beam + phone · chat bubble pop-in' },
  { n: 7,  t: '15.05', tc: '0:14.7–0:15.4', shot: 'S3', set: 'Kwartho Night',  line: 'Binasa mo.', note: 'Paolo bed edge · shock · Seen 10:42 PM' },
  { n: 8,  t: '16.25', tc: '0:15.7–0:16.4', shot: 'S3', set: 'Kwartho Night',  line: 'Nag-type ka.', note: 'Paolo think · typing “Miss na rin...”' },
  { n: 9,  t: '17.30', tc: '0:16.8–0:17.9', shot: 'S3', set: 'Kwartho Night',  line: 'Tapos binura mo rin.', note: 'Paolo sus · backspacing/deleting draft' },
  { n: 10, t: '19.75', tc: '0:18.4–0:20.2', shot: 'S3', set: 'Kwartho Night',  line: 'Ang sinagot mo: “Busy lang.”', note: 'Paolo deadpan · sent blue “Busy lang.”' },
  { n: 11, t: '22.40', tc: '0:20.7–0:24.1', shot: 'S4', set: 'Kwartho Night',  line: 'Pero totoo? Ikaw ang pinaka-free sa buong araw mo.', note: 'Paolo desk smug hip · echo bubble' },
  { n: 12, t: '25.40', tc: '0:24.6–0:26.3', shot: 'S4', set: 'Kwartho Night',  line: 'Hindi mo sinabing ayaw mo sa kanya.', note: 'Paolo deadpan · echo fading out' },
  { n: 13, t: '29.20', tc: '0:26.6–0:31.8', shot: 'S4', set: 'Kwartho Night',  line: 'Sinabi mong busy ka — mas madaling magtago sa trabaho kaysa amining natatakot ka.', note: 'Paolo chin + think · push-in (shareable line)' },
  { n: 14, t: '33.20', tc: '0:32.3–0:34.2', shot: 'S5', set: 'Daan Sunset',    line: 'Ganito ’yan pag ikaw ang lumalayo.', note: 'Wide golden sunset · Paolo starts walking away' },
  { n: 15, t: '36.35', tc: '0:34.7–0:37.2', shot: 'S5', set: 'Daan Sunset',    line: 'Seryoso na ang usapan, bigla kang magjo-joke.', note: 'Badge 1 · Paolo grin + hand up' },
  { n: 16, t: '39.40', tc: '0:37.7–0:40.9', shot: 'S5', set: 'Daan Sunset',    line: 'Napapansin na niya ang nararamdaman mo, bigla kang tahimik.', note: 'Badge 2 · Paolo deadpan further back' },
  { n: 17, t: '43.20', tc: '0:41.4–0:44.6', shot: 'S5', set: 'Daan Sunset',    line: 'At kapag hinanap ka niya, doon ka pa lalong mawawala.', note: 'Badge 3 · Paolo small near arch · Krista nervous' },
  { n: 18, t: '46.20', tc: '0:45.0–0:47.2', shot: 'S6', set: 'Luneta Park',    line: 'Hindi dahil wala kang nararamdaman, Paolo.', note: 'Two-shot · Paolo deadpan · Krista smile' },
  { n: 19, t: '50.20', tc: '0:47.7–0:52.6', shot: 'S6', set: 'Luneta Park',    line: 'Sobra nga ang nararamdaman mo — kaya inuuna mong umalis bago ka pa masaktan.', note: 'Push-in · both think · emotional peak' },
  { n: 20, t: '54.30', tc: '0:53.0–0:55.3', shot: 'S6', set: 'Luneta Park',    line: 'Kaya bago mo sabihin ulit na siya ang cold...', note: 'Paolo sus · Krista nervous' },
  { n: 21, t: '57.80', tc: '0:55.7–0:59.1', shot: 'S6', set: 'Luneta Park',    line: 'tanungin mo muna ang sarili mo: sino ba talaga ang lumalayo?', note: 'Paolo shock · Krista soft smile' },
  { n: 22, t: '60.90', tc: '0:59.6–1:02.4', shot: 'S7', set: 'Luneta Park',    line: 'Ikaw ba — ikaw rin ba ang unang lumalayo?', note: 'Outro · Josh wave + grin (comment Q)' },
  { n: 23, t: '63.90', tc: '1:02.8–1:05.4', shot: 'S7', set: 'Luneta Park',    line: 'Araw-araw tayong mag-usap tungkol sa relasyon.', note: 'Outro · Josh mic + grin' },
  { n: 24, t: '65.90', tc: '1:05.8–1:06.5', shot: 'S7', set: 'Luneta Park',    line: 'Follow ka.', note: 'Outro · Josh thumbs-up + wink CTA' },
];

const SET_COL = {
  'Kwartho Cozy': '#c97b36',
  'Kwartho Desk': '#b6693a',
  'Kwartho Night': '#3a66a8',
  'Daan Sunset': '#cf5638',
  'Luneta Park': '#2e856e',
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
        <div class="frame-wrap">
          <img src="${imgUri}" />
        </div>
        <div class="meta">
          <div class="line">“${p.line}”</div>
          <div class="note">${p.note}</div>
        </div>
      </div>`;
  }).join('\n');

  return `<!doctype html><html><head><meta charset="utf-8">
<style>
@font-face{font-family:"Lilita One";src:url("${FONT_URI}") format("truetype");}
*{box-sizing:border-box}
body{
  margin:0; padding:28px 30px 32px;
  background:#15171e; color:#f4efe6;
  font-family:"DejaVu Sans", Arial, sans-serif;
  width:${cols === 4 ? 1960 : 1960}px;
}
.title{
  display:flex; justify-content:space-between; align-items:flex-end;
  border-bottom:2px solid #2e3342; padding-bottom:14px; margin-bottom:20px;
}
h1{font-family:"Lilita One",sans-serif; font-size:40px; margin:0; letter-spacing:0.5px; color:#ffd166;}
.sub{font-size:17px; color:#b8becd; margin-top:4px;}
.right{font-size:15px; color:#9aa2b4; text-align:right; line-height:1.45;}
.grid{
  display:grid;
  grid-template-columns:repeat(${cols}, 1fr);
  gap:18px;
}
.card{
  background:#1f232e;
  border:1.5px solid #323848;
  border-radius:14px;
  overflow:hidden;
  display:flex;
  flex-direction:column;
}
.head{
  display:flex; align-items:center; gap:8px;
  padding:8px 10px; background:#252a38;
  font-size:13px;
}
.num{
  font-family:"Lilita One",sans-serif; font-size:18px; color:#ffd166;
  min-width:34px;
}
.tc{color:#c9d0df; font-weight:700; font-size:12.5px;}
.badge{
  margin-left:auto; color:#fff; font-weight:700; font-size:11px;
  padding:3px 8px; border-radius:999px; white-space:nowrap;
}
.frame-wrap{
  background:#0f1117;
  display:flex; justify-content:center; align-items:center;
  padding:6px;
}
.frame-wrap img{
  width:100%; height:auto; aspect-ratio:9/16; object-fit:cover;
  border-radius:8px; display:block;
}
.meta{padding:10px 12px 12px; display:flex; flex-direction:column; gap:5px; flex:1;}
.line{font-size:15px; font-weight:700; color:#fff8eb; line-height:1.3;}
.note{font-size:12.5px; color:#9fb0c9; line-height:1.3;}
</style></head><body>
  <div class="title">
    <div>
      <h1>${title}</h1>
      <div class="sub">${subtitle}</div>
    </div>
    <div class="right">Hybrid Pipeline · JS Characters + Blender Eevee 3D BGs<br>9:16 Portrait · Kuya Pedro Take (66.5s) · Real Phrase Timings</div>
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
    '--hide-scrollbars',
    `--screenshot=${pngTmp}`,
    `file://${htmlPath}`,
  ], { stdio: 'pipe' });
  if (r.status) throw new Error(`chrome failed: ${r.stderr?.toString()}`);
  const ff = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', pngTmp, '-q:v', '2', outJpg]);
  fs.rmSync(pngTmp, { force: true });
  if (ff.status) throw new Error('ffmpeg convert failed');
  console.log('SAVED', outJpg);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-'));
try {
  const jobs = [
    ['storyboard_part1.jpg', 'STORYBOARD — PART 1 (0:00 – 0:26.3)', 'Panels 1–12 · Hook (Josh) → Krista Text → Seen/Type/Delete → “Busy lang.”', PANELS.slice(0, 12), 4, 3060],
    ['storyboard_part2.jpg', 'STORYBOARD — PART 2 (0:26.6 – 1:06.5)', 'Panels 13–24 · Shareable Line → 3 Signs Sunset Walk → Park Payoff → Josh Outro', PANELS.slice(12, 24), 4, 3060],
    ['storyboard_full.jpg',  'FULL STORYBOARD (0:00 – 1:06.5 · 24 BEATS)', 'Paano Kung Ikaw Pala Ang Emotionally Unavailable? — Complete Story Check', PANELS, 4, 5940],
  ];
  for (const [fname, title, sub, items, cols, h] of jobs) {
    const hp = path.join(tmpDir, fname.replace('.jpg', '.html'));
    fs.writeFileSync(hp, makeHtml(title, sub, items, cols));
    await shoot(hp, path.join(ROOT, 'review', fname), h);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
