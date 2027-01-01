import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {plan} from '../web/timeline.js';
const project=fileURLToPath(new URL('../',import.meta.url)),root=path.resolve(project,'../../../..');
const n=path.join(root,'Narration/new-year-heartbreak'),rev=path.join(project,'review');
const data=name=>JSON.parse(fs.readFileSync(path.join(n,name+'.json')));
const manifest=data('manifest'),words=data('words-refined'),phrases=data('phrases');
const take=fs.readFileSync(path.join(n,'original.mp3'));
if(createHash('sha256').update(take).digest('hex')!==manifest.sha256)throw Error('New take needs alignment');
const schedule=plan(phrases,manifest.archive.seconds);
for(let i=0;i<words.length-1;i++)if(words[i+1].s-words[i].e<=.074001)words[i].e=words[i+1].s;
const pcm=execFileSync('ffmpeg',['-v','error','-i',path.join(n,'original.mp3'),'-ar','24000','-ac','1','-f','f32le','-'],{maxBuffer:32*1024*1024});
const buf=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4);
const volume=Array.from({length:schedule.total},(_,i)=>{
  let chunk=buf.subarray(i*800,i*800+800),e=0;
  for(let v of chunk)e+=v*v;
  return +Math.min(1,Math.max(0,(10*Math.log10(e/Math.max(1,chunk.length)+1e-9)+44)/32)).toFixed(3)
});
const boards=new URL('../web/boards.js',import.meta.url).href;
export const init=`window.film=await (await import('${boards}')).board(${JSON.stringify(schedule)},${JSON.stringify(volume)});
window.capture=(f,w=1080,q=.955)=>{
  const cv=film.frame(f);
  if(w===1080)return cv.toDataURL('image/jpeg',q);
  const c=document.createElement('canvas');c.width=w;c.height=w*16/9;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cv,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',q)
};
window.sheet=(first,count=9,cols=3)=>{
  const c=document.createElement('canvas');c.width=1080;c.height=1920;
  const g=c.getContext('2d');g.fillStyle='#181329';g.fillRect(0,0,1080,1920);
  g.lineJoin='round';g.imageSmoothingQuality='high';const w=c.width/cols,h=c.height/cols;
  for(let i=0;i<count;i++){
    const p=film.panels[first+i],x=i%cols*w,y=Math.floor(i/cols)*h;
    g.drawImage(film.frame(p.frame),x+3,y+3,w-6,h-6);
    g.save();g.translate(x+12,y+12);g.scale(w/360,w/360);
    g.fillStyle='#171327ea';g.beginPath();g.roundRect(0,0,130,35,8);g.fill();
    g.font='24px "Lilita One"';g.fillStyle='#ffcd67';g.fillText(p.id,10,26);
    g.font='19px "Lilita One"';g.fillStyle='#fff0cc';g.fillText((p.frame/30).toFixed(2)+'s',52,25);
    g.restore()
  }
  return c.toDataURL('image/jpeg',.962)
};`;
const save=(file,uri)=>fs.writeFileSync(file,Buffer.from(uri.split(',')[1],'base64'));
export async function render(ev,dest,mode){
  if(mode==='check'){
    const result=await ev(`(()=>{
      const probes=new Set(film.shots.flatMap(s=>[s.a,s.b-1]).concat(film.panels.map(p=>p.frame)));
      const failures=[];
      for(const f of probes){
        const c=film.frame(f);
        if(c.width!==1080||c.height!==1920||c.getContext('2d').getImageData(540,960,1,1).data[3]!==255)failures.push(f)
      }
      const sample=capture(1533,288);film.frame(2165);
      return {frames:probes.size,failures,repeatable:sample===capture(1533,288)}
    })()`);
    console.log(result);if(!result.repeatable||result.failures.length)throw Error('Panel error');return
  }
  const {panels,shots}=schedule;
  const frames=path.join(dest,'Frames');
  fs.mkdirSync(frames,{recursive:true});
  fs.mkdirSync(rev,{recursive:true});
  if(panels.length!==63)throw Error('Update contact layout');
  for(let i=0;i<7;i++){
    const sheet=await ev('sheet('+(i*9)+')');
    save(path.join(dest,'Storyboard-'+(i+1)+'.jpg'),sheet);
    console.log('Storyboard',i+1);
  }
  if(mode==='proof')return;
  const inline=[];
  for(const p of panels){
    const frame=await ev('capture('+p.frame+')');
    save(path.join(frames,p.id+'.jpg'),frame);
    inline.push({...p,jpeg:await ev('capture('+p.frame+',540,.87)')})
  }
  save(path.join(rev,'storyboard.jpg'),await ev('sheet(0,63,8)'));
  fs.writeFileSync(path.join(rev,'cuts.json'),JSON.stringify(schedule,null,2)+'\n');
  const images={};
  for(const id of ['Cast','Rhea','Phone'])images[id]='data:image/jpeg;base64,'+fs.readFileSync(path.join(rev,id+'.jpg'),'base64');
  const font='data:font/ttf;base64,'+fs.readFileSync(path.resolve(project,'../../tools/fonts/LilitaOne.ttf'),'base64');
  const payload={images,audio:'data:audio/mpeg;base64,'+take.toString('base64'),words,shots,panels:inline,font};
  const template=fs.readFileSync(path.join(project,'tools/review.html'),'utf8');
  fs.writeFileSync(path.join(dest,'Storyboard.html'),template.replace('__REVIEW_DATA__',()=>JSON.stringify(payload)));
  fs.copyFileSync(path.join(n,'narration.srt'),path.join(dest,'Captions.srt'));
  const lines=['# 01/01, ’Di Pa Rin Tayo','','52 kuha · 63 larawan · 93.649 s · 30 fps · 1080 × 1920','','Ang oras ay mula sa unang sample ng orihinal na recording. Ang bawat numero ay link sa mismong larawan.',''];
  let chapter;
  for(const s of shots){
    if(chapter!==s.chapter){chapter=s.chapter;lines.push('## '+chapter,'')}
    const links=panels.filter(p=>p.shot===s.id).map(p=>'['+p.id+'](Frames/'+p.id+'.jpg)').join(' · ');
    lines.push('**'+s.s.toFixed(2)+' s**  '+links+'  —  '+s.text,'',s.camera+'. '+s.action,'')
  }
  fs.writeFileSync(path.join(dest,'Shotlist.md'),lines.join('\n'));
  console.log(shots.length,'shots',panels.length,'panels',words.length,'words',schedule.total,'frames')
}
