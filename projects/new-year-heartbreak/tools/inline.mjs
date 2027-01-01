// Compact chapter player for T3. The linked offline edition includes a transcript and focusable grid.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const project=fileURLToPath(new URL('../',import.meta.url));
const dest=path.resolve(project,'../../../../Vids/Revision/new-year-heartbreak');
const doc=fs.readFileSync(path.join(dest,'Storyboard.html'),'utf8');
const data=JSON.parse(doc.split('const DATA=')[1].split(';\nconst $=')[0]);
const frames=data.panels.map(({jpeg,...p})=>({...p,jpeg:'data:image/jpeg;base64,'+execFileSync('ffmpeg',[
  '-v','error','-i',path.join(dest,'Frames',p.id+'.jpg'),'-vf','scale=288:512','-frames:v','1','-q:v','5','-f','image2pipe','-vcodec','mjpeg','-'
]).toString('base64')}));
const tpl=fs.readFileSync(path.resolve(project,'../upuan-ni-tatay/tools/viewer.html'),'utf8');
fs.writeFileSync(path.join(project,'renders/inline.html'),tpl.replaceAll('Ang Upuan ni Tatay','01/01, ’Di Pa Rin Tayo')
  .replace('__FRAMES__',()=>JSON.stringify(frames)).replace('__WORDS__',()=>JSON.stringify(data.words))
  .replace('__AUDIO__',data.audio.split(',')[1]).replace('__FONT__',data.font.split(',')[1]))
