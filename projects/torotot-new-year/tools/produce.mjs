// Project entry point is bash tools/render.sh torotot-new-year final.
// STAGE=mux reuses the composited frames. STAGE=compose reuses the pose cache.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync,spawn} from 'node:child_process';
import {once} from 'node:events';
import {plan} from './timeline.mjs';

export async function produce(project,root){
  const stage=process.env.STAGE||'all';
  if(!['all','compose','mux'].includes(stage))throw Error('Unexpected STAGE');
  const dir=path.relative(root,project);
  const work=path.join(project,'renders');
  const mix=path.join(work,'voiced-mix.wav');
  const label='Torotot-sa-New-Year';
  const deliver=path.join(root,'Vids','Final',label);
  const extra=path.join(deliver,'Extras');
  fs.mkdirSync(extra,{recursive:true});
  const run=async(cmd,args,env={})=>{
    const child=spawn(cmd,args,{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,...env}});
    let logs='';
    for(const stream of [child.stdout,child.stderr])stream.on('data',b=>{logs=(logs+b).slice(-2800)});
    const [code,signal]=await once(child,'close');
    if(code!==0)throw Error(cmd+' failed '+code+' '+signal+'\n'+logs);
  };
  const blender=(name,n,args=[],env={})=>run('bash',['tools/blender.sh','-b','--factory-startup','-t',String(n),
      '-y','--python-exit-code','1','-P',dir+'/tools/'+name+'.py','--',...args.map(String)],env);
  if(stage==='all'){
    await run('python3',['studio/ricks-clip/tools/build_toon.py',dir]);
    if(!fs.existsSync(mix))await run(process.env.MIX_PYTHON||'python3',[dir+'/tools/mix.py']);
    for(const name of ['table','sofa','wide']){
      console.log('Eevee',name);
      await blender('partyroom',8,[],{ROOM_ONLY:name,ROOM_OUT:'room-final',ROOM_SAMPLES:'32'});
    }
    console.log('Exporting animated character and prop cards');
    await Promise.all([0,1,2,3].map(i=>run('node',[dir+'/tools/render-ricks.mjs','cards',String(i),'4'],{SHOTS:''})));
  }
  if(stage!=='mux'){
    for(const shot of plan)for(let f=shot.start;f<shot.end;f++){
      fs.accessSync(path.join(work,'cards',shot.id+'-'+String(f).padStart(4,'0')+'.png'));
    }
    console.log('Compositing shots and camera moves in Blender');
    await Promise.all([0,1,2,3].map(i=>blender('compose',4,[198*i,198*(i+1)])));
  }
  for(let i=1;i<=792;i++)fs.accessSync(path.join(work,'picture','f'+String(i).padStart(4,'0')+'.png'));
  const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file])).streams;
  if(Math.abs(Number(probe(mix)[0].duration)-26.4)>.00001)throw Error('Invalid mix duration');
  const partial=path.join(work,'encode.partial.mp4'), master=path.join(work,'final-1080p30.mp4');
  const filter="[0:v]format=gbrp,split=2[base][glow];[glow]scale=270:480:flags=area,curves=all='0/0 0.6/0 0.85/0.28 1/1',gblur=sigma=5,scale=1080:1920[soft];"+
    '[base][soft]blend=all_mode=screen:all_opacity=0.4,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p,'+
    'ass='+dir+'/data/captions.ass:fontsdir=studio/ricks-clip/tools/fonts[v]';
  console.log('Encoding H.264 + AAC with one-word captions');
  await run('ffmpeg',['-v','error','-y','-threads','4','-framerate','30','-start_number','1','-i',work+'/picture/f%04d.png',
    '-i',mix,'-filter_complex_threads','4','-filter_complex',filter,'-map','[v]','-map','1:a:0',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-crf','16',
    '-preset','veryfast','-threads','8','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-ar','48000','-ac','2',
    '-movflags','+faststart',partial]);
  const [v,a]=probe(partial);
  if(v.nb_frames!=='792'||v.width!==1080||v.height!==1920||v.avg_frame_rate!=='30/1'||
     v.codec_name!=='h264'||a.codec_name!=='aac'||[v,a].some(s=>Math.abs(+s.duration-26.4)>.001||+s.start_time!==0))
    throw Error('Unexpected export format or duration');
  fs.renameSync(partial,master);
  const target=path.join(deliver,label+'-1080p30.mp4');
  if(fs.existsSync(target)&&!fs.readFileSync(master).equals(fs.readFileSync(target))){
    let n=1;
    while(fs.existsSync(path.join(work,'master-v'+n+'.mp4')))n++;
    fs.copyFileSync(target,path.join(work,'master-v'+n+'.mp4'));
  }
  fs.copyFileSync(master,target+'.partial');
  fs.renameSync(target+'.partial',target);
  fs.copyFileSync(path.join(root,'Narration/torotot-new-year/dialog.srt'),path.join(extra,label+'.srt'));
  console.log('Wrote',target);
}
