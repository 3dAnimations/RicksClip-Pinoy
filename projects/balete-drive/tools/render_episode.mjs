// Offline UL-001 sync master. Encoded chunks keep the same ASS clock as the audio.
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromeBin, debuggerPipe, openSheet } from '../../../tools/render_sample_pack.mjs';

const {values: args}=parseArgs({options:{
  workers:{type:'string',default:'6'},check:{type:'boolean'},reuse:{type:'boolean'},
  redo:{type:'string',default:''}
}});
const project=fileURLToPath(new URL('../',import.meta.url));
const root=path.resolve(project,'../../../..');
const renders=path.join(project,'renders');
const chunks=path.join(renders,'sync-parts');
const review=path.join(project,'review','sync');
const mix=path.join(renders,'voiced-mix.wav');
const folder=path.join(root,'Vids/Revision/balete-drive');
const words=JSON.parse(fs.readFileSync(path.join(project,'data/words-refined.json'),'utf8'));
const fps=30, size=180;
const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',mix]));
const total=Math.round(duration*fps);
if(total!==3708 || Math.abs(total/fps-duration)>.00001) throw Error('Check mix duration');
const workers=Number(args.workers);
if(!Number.isInteger(workers)||workers<1||workers>12)throw Error('Expected 1-12 workers');
const episodeUrl=new URL('../web/episode.js',import.meta.url).href;
for(const dir of [chunks,review,folder])fs.mkdirSync(dir,{recursive:true});
const work=fs.mkdtempSync(path.join(os.tmpdir(),'ul001-'));
const html=`<!doctype html><meta charset="utf-8"><script>
window.ready=(async()=>{
  const {createEpisode,frames}=await import('${episodeUrl}');
  if(frames!==${total}) throw Error('Picture and mix differ');
  const draw=await createEpisode(${JSON.stringify(words).replaceAll('<','\\u003c')});
  window.capture=f=>draw(f).toDataURL('image/jpeg',.96).split(',')[1];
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


const partFile=i=>path.join(chunks,'part-'+String(i).padStart(2,'0')+'.mp4');
const parts=Array.from({length:Math.ceil(total/size)},(_,i)=>({
  i,start:i*size,end:Math.min(total,(i+1)*size),file:partFile(i)
}));
function frameCount(file){
  return Number(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',file]));
}
const grab=async(evaluate,f)=>Buffer.from(await evaluate('capture('+f+')'),'base64');
async function encode({i,start,end,file},evaluate){
  const ass=path.relative(root,path.join(project,'data/captions.ass'));
  const vf=['scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','format=yuv420p',
    'settb=expr=1/30','setpts=N+'+start,'ass='+ass+':fontsdir=Skill/ricks-clip/tools/fonts','setpts=N'].join(',');
  const partial=file+'.tmp.mp4';
  const ff=spawn('ffmpeg',['-v','error','-y','-filter_threads','1','-threads','1','-f','image2pipe',
    '-framerate','30','-c:v','mjpeg','-i','pipe:0','-vf',vf,'-colorspace','bt709','-color_primaries','bt709',
    '-color_trc','bt709','-fps_mode','passthrough','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-preset','veryfast','-crf','17',partial
  ],{cwd:root,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  async function* images(){
    for(let f=start;f<end;f++)yield await grab(evaluate,f);
  }
  try {
    const [[code]]=await Promise.all([done,pipeline(images(),ff.stdin)]);
    if(code!==0 || frameCount(partial)!==end-start)throw Error('Bad chunk '+i);
    fs.renameSync(partial,file);
    console.log('Encoded',i,start,end);
  } finally {
    if(ff.exitCode==null)ff.kill();
    await done;
  }
}
function mux(){
  const manifest=path.join(chunks,'sync.ffconcat');
  fs.writeFileSync(manifest,parts.map(({file,start,end})=>'file '+path.basename(file)+'\nduration '+((end-start)/fps).toFixed(9)+'\n').join(''));
  const output=path.join(folder,'White-Lady-of-Balete-Drive-Sync-1080p30.mp4');
  const temp=output+'.tmp.mp4';
  execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i',manifest,'-i',mix,'-map','0:v:0','-map','1:a:0',
    '-c:v','copy','-c:a','aac','-ac','2','-ar','48000','-b:a','320k','-movflags','+faststart',temp],{stdio:'inherit'});
  if(frameCount(temp)!==total)throw Error('Frame count mismatch');
  fs.renameSync(temp,output);
  console.log(output);
}
try{
  const redo=args.redo.split(',').filter(Boolean).map(Number);
  const queue=args.check ? [.55,2.9,3.7,5.6,6.99,8.3,13.8,19,24,29,34,36.6,39.7,43.8,47,51.1,55,60.2,64.4,69.9,72,76,77.6,79.7,81.4,83,86.7,90.8,93,95.7,96.2,98.6,100.9,102.5,105.9,108.2,110.4,112.2,114.1,116,121.8,123.55].map(t=>Math.round(t*fps))
    : parts.filter(({i,start,end,file})=>!args.reuse||redo.includes(i)||!fs.existsSync(file)||frameCount(file)!==end-start);
  const jobs=Array.from({length:Math.min(workers,queue.length)},(_,i)=>withPage(i,async evaluate=>{
    while(queue.length){
      const job=queue.shift();
      if(args.check)fs.writeFileSync(path.join(review,String(job).padStart(4,'0')+'.jpg'),await grab(evaluate,job));
      else await encode(job,evaluate);
    }
  }));
  const failure=(await Promise.allSettled(jobs)).find(item=>item.status==='rejected');
  if(failure)throw failure.reason;
  if(!args.check)mux();
} finally {
  fs.rmSync(work,{recursive:true,force:true,maxRetries:3});
}
