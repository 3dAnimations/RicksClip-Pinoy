// Offline integration test for storyboard playback, sheet size, audio and captions.
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {chromeBin,debuggerPipe,openSheet} from '../../../../../Skill/project-zero/tools/render_sample_pack.mjs';
const project=fileURLToPath(new URL('../',import.meta.url));
const dest=path.resolve(project,'../../../../Vids/Revision/new-year-heartbreak');
const {total,shots,panels}=JSON.parse(fs.readFileSync(path.join(project,'review/cuts.json')));
assert.equal(total,2810);
assert.equal(shots.length,52);
assert.equal(panels.length,63);
assert(shots.every((s,i)=>s.b===(shots[i+1]?.a??total)&&s.a<s.b&&panels.find(p=>p.frame===Math.floor((s.a+s.b)/2))));
const names=new Set();
for(const name of [...panels.map(p=>'Frames/'+p.id+'.jpg'),...Array.from({length:7},(_,i)=>'Storyboard-'+(i+1)+'.jpg')]){
  const file=path.join(dest,name);
  const dim=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',file],{encoding:'utf8'});
  assert.equal(dim.trim(),'1080,1920');
  const hash=execFileSync('sha256sum',[file],{encoding:'utf8'}).slice(0,64);
  assert(!names.has(hash));names.add(hash)
}
console.log(names.size,'distinct 1080×1920 images');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ny-qa-'));
const chrome=spawn(chromeBin,['--headless','--remote-debugging-pipe','--user-data-dir='+dir,'--no-sandbox','--disable-background-networking','--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-gpu','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const done=once(chrome,'close');
try{
  const pipe=debuggerPipe(chrome);
  let session;
  const send=(m,p,s)=>{if(s)session=s;return pipe(m,p,s)};
  const ev=await openSheet(send,path.join(dest,'Storyboard.html'));
  const q=await ev(`(async()=>{
    const check=(v,name)=>{if(!v)throw Error(name)};
    check(audio.paused&&Math.abs(audio.duration-93.649)<.06,'recording');
    check(wordEls.length===266&&cues.length===52&&onBoard,'counts');
    for(const [i,p] of panels.entries()){
      jump(p.at);check(panelIndex===i&&active===p.shot-1,'cue '+p.id+' '+panelIndex+' / '+active);
      await $('art').decode();check($('art').naturalHeight===960,'image '+p.id)
    }
    $('overview').click();check($('board').open&&tiles.length===63,'gallery');tiles[34].click();
    check(panelIndex===34&&!$('board').open,'gallery jump');
    $('next').click();check(panelIndex===35,'next');$('prev').click();check(panelIndex===34,'previous');
    $('sheet').click();check($('zoom').open,'zoom');$('close').click();
    for(const id of ['Cast','Rhea','Phone','Storyboard']){$(id).click();await $('art').decode()}
    jump(80.51);check($('caption').textContent==='seen'&&panelIndex===55,'seen');
    $('captions').click();check($('caption').hidden,'hide');$('captions').click();
    jump(0);await audio.play();await new Promise(r=>setTimeout(r,360));audio.pause();
    check(audio.currentTime>0,'playback');
    jump(51.85);return {duration:audio.duration,panels:panels.length,words:wordEls.length,frame:panelIndex+1,lit:$('caption').textContent}
  })()`);
  console.log(q);
  for(const [width,height] of [[1200,942],[390,844]]){
    await pipe('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<500,deviceScaleFactor:1},session);
    await ev('document.fonts.ready.then(()=>true)');
    await ev('new Promise(ok=>setTimeout(ok,160))');
    assert(await ev('document.documentElement.scrollWidth<=window.innerWidth'));
    assert(await ev("Math.abs(cues[active].getBoundingClientRect().top-list.getBoundingClientRect().top)<list.clientHeight"));
    const {data}=await pipe('Page.captureScreenshot',{format:'jpeg',quality:86},session);
    fs.writeFileSync(path.join(project,'renders/qa-'+width+'.jpg'),Buffer.from(data,'base64'))
  }
}finally{
  chrome.kill();await done;fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
}
