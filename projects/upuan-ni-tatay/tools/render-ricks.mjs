// bash tools/render.sh upuan-ni-tatay storyboard  (offline, full-resolution art)
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {chromeBin,debuggerPipe,openSheet} from '../../../../../Skill/project-zero/tools/render_sample_pack.mjs';
const project=fileURLToPath(new URL('../',import.meta.url));
const root=path.resolve(project,'../../../..'), source=path.join(root,'Narration/upuan-ni-tatay');
const review=path.join(project,'review'),dest=path.join(root,'Vids/Revision/upuan-ni-tatay');
const mode=process.argv[2]||'sheet';
if(mode==='final'){
  const mix=process.argv[5]?path.resolve(process.argv[5]):path.join(project,'renders/voiced-mix.wav');
  execFileSync('bash',[path.join(project,'tools/produce.sh'),mix],{cwd:root,stdio:'inherit'});
  process.exit(0);
}
if(!['sheet','check','cast','final'].includes(mode))throw Error('Use check, cast, sheet or final');
const words=JSON.parse(fs.readFileSync(path.join(source,'words-refined.json'),'utf8'));
// Hold across gaps of up to 74 ms, matching the ASS captions.
for(let i=0;i<words.length-1;i++)if(words[i+1].s-words[i].e<=.074001)words[i].e=words[i+1].s;
// Per-frame voice envelope (30fps, 800 samples/frame @24kHz) drives acting.js lip/gesture cues.
const pcm=execFileSync('ffmpeg',['-v','error','-i',path.join(source,'original.mp3'),'-ac','1','-ar','24000','-f','f32le','-'],{maxBuffer:64*1024*1024});
const pcmF=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4);
const envelope=Array.from({length:Math.ceil(pcmF.length/800)},(_,i)=>{const ch=pcmF.subarray(i*800,(i+1)*800);let s=0;for(const v of ch)s+=v*v;const rms=Math.sqrt(s/Math.max(1,ch.length));return Math.round(Math.min(1,Math.max(0,(20*Math.log10(rms+1e-7)+44)/32))*10000)/10000;});
execFileSync('python3',[path.resolve(project,'../../tools/build_toon.py'),project]);
for(const dir of [dest,review,path.join(review,'frames')])fs.mkdirSync(dir,{recursive:true});
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'upuan-'));
const file=path.join(temp,'capture.html');
const src=new URL('../web/boards.js',import.meta.url).href;
const html=`<!doctype html><meta charset="utf-8"><script>
window.ready=(async()=>{
 const {createFilm}=await import('${src}');
 const VOLUME=${JSON.stringify(envelope)};
 window.film=await createFilm(${JSON.stringify(words)},${mode==='cast'},VOLUME);
 window.encode=(c,format='jpeg')=>c.toDataURL('image/'+format,.966).split(',')[1];
 window.sheet=(start,count,cols)=>{
   const panels=film.panels.slice(start,start+count);
   const c=document.createElement('canvas');c.width=1080;c.height=1920;
   const g=c.getContext('2d');g.fillStyle='#122f39';g.fillRect(0,0,c.width,c.height);
   g.imageSmoothingQuality='high';g.lineJoin='round';
   const w=c.width/cols,h=c.height/cols;
   panels.forEach(({id,frame},i)=>{
     const x=(i%cols)*w,y=Math.floor(i/cols)*h;
     g.drawImage(film.frame(frame),x+3,y+3,w-6,h-6);
     const k=w/360;
     g.save();g.translate(x+10*k,y+10*k);g.scale(k,k);
     g.fillStyle='#12303bf5';g.beginPath();g.roundRect(0,0,136,32,8);g.fill();
     g.fillStyle='#ffcf4a';g.font='22px "Lilita One"';g.fillText(id,10,23);
     g.font='17px "Lilita One"';g.fillStyle='#fff4da';g.fillText((frame/30).toFixed(2)+'s',55,22);
     g.restore();
   });
   return encode(c);
 };
})();
</script>`;
fs.writeFileSync(file,html);
const chrome=spawn(chromeBin,['--headless','--remote-debugging-pipe','--user-data-dir='+path.join(temp,'profile'),
  '--allow-file-access-from-files','--no-sandbox','--disable-background-networking','--no-first-run','--disable-gpu',
  '--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const done=once(chrome,'close');
try{
  const ev=await openSheet(debuggerPipe(chrome),file);
  const save=async(out,expr)=>fs.writeFileSync(out,Buffer.from(await ev(expr),'base64'));
  if(mode==='cast'||mode==='sheet')await save(path.join(dest,'Cast.png'),"encode(film.cast(),'png')");
  if(mode==='sheet'){
    const panels=await ev('film.panels');
    const shots=await ev('film.shots');
    let i=-1;
    const stills=[];
    for(const {frame,id,label} of panels){
      const index=shots.findLastIndex(s=>s.a<=frame);
      const onset=index!==i?shots[index].a:Math.round((frame+stills.at(-1).frame)/2);
      const jpeg=await ev(`(()=>{const c=document.createElement('canvas');c.width=378;c.height=672;
        const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(film.frame(${frame},false),0,0,378,672);
        return c.toDataURL('image/jpeg',.81)})()`);
      stills.push({id,label,frame,at:onset/30,jpeg});i=index;
    }
    const template=fs.readFileSync(path.join(project,'tools/viewer.html'),'utf8');
    fs.writeFileSync(path.join(dest,'Storyboard.html'),template
      .replace('__FRAMES__',JSON.stringify(stills))
      .replace('__WORDS__',JSON.stringify(words))
      .replace('__FONT__',fs.readFileSync(path.resolve(project,'../../tools/fonts/LilitaOne.ttf'),'base64'))
      .replace('__AUDIO__',fs.readFileSync(path.join(source,'original.mp3'),'base64')));
    fs.writeFileSync(path.join(review,'cuts.json'),JSON.stringify(stills.map(({jpeg,...p})=>p),null,2)+'\n');
    console.log(shots.length+' shots, '+panels.length+' panels');
    for(const {frame,id} of panels){
      await save(path.join(review,'frames',id+'.jpg'),'encode(film.frame('+frame+'))');
    }
    await save(path.join(review,'storyboard.jpg'),'sheet(0,52,8)');
    for(const [i,offset,count,columns] of [[1,0,16,4],[2,16,9,3],[3,25,9,3],[4,34,9,3],[5,43,9,3]]){
      await save(path.join(dest,'Storyboard-'+i+'.jpg'),'sheet('+[offset,count,columns].join(',')+')');
    }
    console.log('Review at '+dest);
  }
  if(mode==='check'){
    const check=await ev(`(()=>{
       const frames=new Set([0,film.TOTAL-1,...film.shots.flatMap(s=>[s.a,s.b-1]),...film.panels.map(s=>s.frame)]);
       const errors=[];
       for(const f of frames){
         const c=film.frame(f),ctx=c.getContext('2d');
         if(c.width!==1080||c.height!==1920||ctx.getImageData(540,940,1,1).data[3]!==255)errors.push(f);
       }
       const still=encode(film.frame(460));film.frame(91);
       return {checked:frames.size,errors,repeatable:still===encode(film.frame(460))};
    })()`);
    console.log(check);
    if(check.errors.length||!check.repeatable)throw Error('Failed frame checks');
  }
} finally {
  chrome.kill();await done;fs.rmSync(temp,{force:true,recursive:true,maxRetries:3});
}
