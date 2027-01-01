// Export the cartoon and light passes. The 3D stage is rendered independently.
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {chromeBin,debuggerPipe,openSheet} from '../../../../../Skill/project-zero/tools/render_sample_pack.mjs';
const project=fileURLToPath(new URL('../',import.meta.url));
const root=path.resolve(project,'../../../..'), work=path.join(project,'renders');
const soundtrack=path.join(root,'Narration/upuan-ni-tatay/original.mp3');
const pcm=execFileSync('ffmpeg',['-v','error','-i',soundtrack,'-ar','24000','-ac','1','-f','f32le','-'],{maxBuffer:16000000});
const samples=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.byteLength/4);
const volume=Array.from({length:3150},(_,f)=>{
  const row=samples.subarray(Math.max(0,f*800-55),f*800+750);
  const amp=Math.sqrt(row.reduce((s,v)=>s+v*v,0)/row.length);
  return +Math.max(0,Math.min(1,(20*Math.log10(amp+1e-7)+43)/26)).toFixed(4);
});
const out=path.join(work,'cards');
fs.mkdirSync(out,{recursive:true});
const tracks=JSON.parse(fs.readFileSync(path.join(work,'plan.json')));
const queue=[];
for (const s of tracks){
  if(process.env.SHOTS&&!process.env.SHOTS.split(',').includes(s.key))continue;
  const mid=Math.floor((s.a+s.b)/2);
  for(let f=s.start;f<s.end;f++){
    const file=path.join(out,s.key+'-'+String(f).padStart(4,'0')+'.png');
    if(process.env.RESUME&&fs.existsSync(file))continue;
    queue.push({i:s.i,f,file,first:f===mid?0:f===s.a||f===s.b-1?1:2})
  }
}
queue.sort((a,b)=>a.first-b.first);
const jobs=Number(process.env.LAYERS||5);
let completed=0;
async function worker(id){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tatay-'));
  const file=path.join(tmp,'cards.html');
  const src=new URL('../web/film.js',import.meta.url).href;
  fs.writeFileSync(file,`<!doctype html><meta charset="utf-8"><script>
    const tracks=${JSON.stringify(tracks)};
    window.ready=(async()=>{
      const {castLayer}=await import('${src}');
      const paint=await castLayer(${JSON.stringify(volume)});
      window.shot=(i,f)=>{
        const s=tracks[i],c=paint(s,f,s.frames[f-s.start]);
        return c.toDataURL('image/png').split(',')[1];
      };
    })();</script>`);
  const chrome=spawn(chromeBin,['--headless','--remote-debugging-pipe','--user-data-dir='+path.join(tmp,'profile'),
    '--allow-file-access-from-files','--no-sandbox','--disable-background-networking','--no-first-run','--disable-gpu',
    '--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
  const done=once(chrome,'close');
  try{
    const ev=await openSheet(debuggerPipe(chrome),file);
    while(queue.length){
      const {i,f,file}=queue.shift();
      const buf=Buffer.from(await ev('shot('+i+','+f+')'),'base64');
      if(buf.readUInt32BE(16)!==1080||buf.readUInt32BE(20)!==1920)throw Error(file);
      fs.writeFileSync(file+'.part',buf);fs.renameSync(file+'.part',file);
      if(++completed%250===0)console.log(completed,'animated cards');
    }
  }finally{
    chrome.kill();await done;fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3});
  }
}
await Promise.all(Array.from({length:jobs},(_,i)=>worker(i)));
console.log(completed,'cards ready');
