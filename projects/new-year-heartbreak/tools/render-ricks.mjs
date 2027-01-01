import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {chromeBin,debuggerPipe,openSheet} from '../../../../../Skill/project-zero/tools/render_sample_pack.mjs';
const project=fileURLToPath(new URL('../',import.meta.url));
const root=path.resolve(project,'../../../..'),dest=path.join(root,'Vids/Revision/new-year-heartbreak');
const mode=process.argv[2]||'cast';
if(!['check','cast','props','proof','sheet'].includes(mode))throw Error('Storyboard approval required before rendering video.');
const boards=['check','proof','sheet'].includes(mode)?await import('./numbered.mjs'):null;
if(boards){
  const sets=path.join(project,'renders','sets');
  for(const [script,files] of [['apartment',['mesa','sala','bintana']],['terrace',['coffee','desk','araw','roof']]]){
    if(files.every(name=>fs.existsSync(path.join(sets,name+'.jpg'))))continue;
    fs.mkdirSync(sets,{recursive:true});
    const log=fs.openSync(path.join(project,'renders',script+'.log'),'w');
    try {
      execFileSync('bash',[path.join(root,'tools/blender.sh'),'-b','--factory-startup','-y','-t','7','--python-exit-code','1','-P',path.join(project,'tools',script+'.py')],
        {cwd:root,env:{...process.env,LP_NUM_THREADS:'6'},stdio:['ignore',log,log]});
    } finally {fs.closeSync(log)}
  }
}
execFileSync('python3',[path.resolve(project,'../../tools/build_toon.py'),project]);
fs.mkdirSync(dest,{recursive:true});
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rhea-'));
const file=path.join(temp,'capture.html');
const src=new URL('../web/design.js',import.meta.url).href;
fs.writeFileSync(file,`<!doctype html><meta charset="utf-8"><script>window.ready=import('${src}').then(m=>m.setup()).then(async f=>{window.render=f;${boards?.init||''}})</script>`);
const chrome=spawn(chromeBin,['--headless','--remote-debugging-pipe','--user-data-dir='+path.join(temp,'profile'),
  '--allow-file-access-from-files','--no-sandbox','--disable-background-networking','--no-first-run','--disable-gpu',
  '--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const done=once(chrome,'close');
try{
  const ev=await openSheet(debuggerPipe(chrome),file);
  if(mode!=='proof')for (const id of mode==='cast'?['Cast','Rhea']:mode==='props'?['Phone']:['Cast','Rhea','Phone']){
    const read=async()=>Buffer.from(await ev('render("'+id+'")'),'base64');
    const image=await read();
    if(image.readUInt32BE(16)!==1080||image.readUInt32BE(20)!==1920)throw Error('Invalid size');
    if(mode==='check'){
      if(!image.equals(await read()))throw Error('Not repeatable '+id);
    }else{
      fs.writeFileSync(path.join(dest,id+'.png'),image);
      const review=path.resolve(project,'review');
      fs.mkdirSync(review,{recursive:true});
      fs.writeFileSync(path.join(review,id+'.jpg'),Buffer.from(await ev('render("'+id+'","jpeg")'),'base64'))
    }
    console.log(mode,id,image.length)
  }
  if(boards)await boards.render(ev,dest,mode);
}finally{
  chrome.kill();await done;fs.rmSync(temp,{recursive:true,force:true,maxRetries:3});
}
