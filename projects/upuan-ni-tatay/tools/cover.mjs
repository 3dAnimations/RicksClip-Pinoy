// Run after the project’s toon.js bundle has been built for the film.
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromeBin, debuggerPipe, openSheet } from '../../../../../Skill/project-zero/tools/render_sample_pack.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(project, '../../../..');
const dest = path.join(root, 'Vids/Final/Ang-Upuan-Ni-Tatay/Extras');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'upuan-cover-'));
const png = path.join(dest, 'Thumbnail.png');
const url = file => pathToFileURL(file).href;

// Compose a dedicated portrait of Isko in the original dining room. The table
// moves as one group in 3D so that his father's chair stays visible on the left.
// Work in a disposable scene directory to leave all six film backgrounds intact.
function drawSet() {
  const source = fs.readFileSync(path.join(project,'tools/home.py'),'utf8');
  const entry = source.lastIndexOf("\nfor name in os.getenv('UP_SET',");
  if (entry<0) throw new Error('Cannot locate the room builder');
  const file = path.join(tmp,'tools','portrait.py');
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,source.slice(0,entry)+`
make_supper = supper
def supper(place_set):
    room = set(sc.objects)
    make_supper(place_set)
    for item in set(sc.objects) - room:
        item.location.x -= .335
build('mesa')
`);
  execFileSync('bash',[path.join(root,'tools/blender.sh'),'-b','--factory-startup','-t','6','-y','--python-exit-code','1','-P',file],
    {stdio:['ignore','pipe','pipe'], maxBuffer:4*1024*1024});
  return url(path.join(tmp,'web/bg/mesa.jpg'));
}

async function drawCover(set, art, font) {
  const {illustrator} = await import(art);
  const bg = new Image();
  bg.src=set;
  await Promise.all([bg.decode(),new FontFace('Lilita One','url('+font+')').load().then(f=>document.fonts.add(f))]);
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1920;
  const g=canvas.getContext('2d',{alpha:false,colorSpace:'srgb'});
  g.scale(2,2);
  g.lineCap=g.lineJoin='round';
  g.imageSmoothingQuality='high';
  const {glow,tint,box,oval}=illustrator(g);
  g.drawImage(bg,0,0,540,960);
  tint('#180d2324','#3d152b0e');
  glow(133,137,150,'#ffb64873');
  glow(156,422,179,'#ffab553d');
  const rim=g.createRadialGradient(287,410,151,287,410,548);
  rim.addColorStop(0,'#0b101900');
  rim.addColorStop(.68,'#130d201f');
  rim.addColorStop(1,'#150614c9');
  box(0,0,540,960,0,rim);
  // Foreground motes catch the light from the parol.
  for(const [x,y,r] of [[62,219,4],[190,57,2],[23,128,7],[79,309,2],[428,99,4],[491,181,12],[520,219,3],[42,536,7],[458,537,3]]) {
    glow(x,y,r*3,'#ffb04b67');oval(x,y,r,r,'#ffdea466');
  }
  // Cast a single soft shadow from the whole character. The foreground
  // table occludes his lower half, as in the dining-room shots.
  const figure=document.createElement('canvas');
  figure.width=1080;figure.height=1920;
  const pen=figure.getContext('2d');pen.scale(2,2);
  pen.lineCap=pen.lineJoin='round';
  illustrator(pen).person('isko',354,362,1.61,'cry',{headTilt:-7,L:'chin',R:'cross',crop:true});
  g.save();g.beginPath();g.rect(0,0,540,579);g.clip();
  g.shadowColor='#17081798';g.shadowBlur=30;g.shadowOffsetY=12;
  g.drawImage(figure,0,0,540,960);
  g.restore();
  const underlay=g.createLinearGradient(0,510,0,947);
  underlay.addColorStop(0,'#180d1c00');underlay.addColorStop(.32,'#210e1959');
  underlay.addColorStop(.62,'#200f1c6b');underlay.addColorStop(1,'#0f0d1c96');
  box(0,510,540,450,0,underlay);
  // Optically center the actual glyph bounds. Shrink the font rather than
  // stretching letters, and include the black stroke in the mobile safe area.
  function title(text,cy,maxSize,fill) {
    g.textBaseline='alphabetic';g.textAlign='center';
    let size=maxSize,m;
    do{
      g.font=size--+'px "Lilita One"';
      m=g.measureText(text);
    }while(m.actualBoundingBoxLeft+m.actualBoundingBoxRight>425);
    const x=270+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5;
    const y=cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
    if(x-m.actualBoundingBoxLeft-10<45||x+m.actualBoundingBoxRight+10>495||y+m.actualBoundingBoxDescent+15>750)
      throw new Error('Unsafe headline placement');
    g.strokeStyle='#170e18';g.lineWidth=20;
    g.strokeText(text,x,y+5);g.strokeText(text,x,y);
    g.fillStyle=fill;g.fillText(text,x,y);
  }
  title('ANG UPUAN',597,78,'#ffffff');
  title('NI TATAY',684,112,'#ffd43b');
  return canvas.toDataURL('image/png').split(',')[1];
}

try{
  const set = drawSet();
  const art=new URL('../web/art.js',import.meta.url).href;
  const font=new URL('../../../tools/fonts/LilitaOne.ttf',import.meta.url).href;
  const html=path.join(tmp,'cover.html');
  fs.writeFileSync(html,`<!doctype html><meta charset="utf-8"><script>
    window.ready=(${drawCover})(...${JSON.stringify([set,art,font])});
  </script>`);
  const browser=spawn(chromeBin,['--headless','--remote-debugging-pipe','--user-data-dir='+path.join(tmp,'profile'),
    '--allow-file-access-from-files','--no-sandbox','--disable-background-networking','--no-first-run','--disable-gpu',
    '--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
  const closed=once(browser,'close');
  try{
    const run=await openSheet(debuggerPipe(browser),html);
    const image=Buffer.from(await run('window.ready'),'base64');
    if(image.readUInt32BE(16)!==1080||image.readUInt32BE(20)!==1920) throw Error('Invalid cover dimensions');
    fs.mkdirSync(dest,{recursive:true});
    fs.writeFileSync(png,image);console.log(png);
  }finally{
    browser.kill();await closed;
  }
}finally{
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3});
}
