// Verify the self-contained storyboard file with the same offline browser as the renderer.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromeBin, debuggerPipe, openSheet } from '../../../../../Skill/project-zero/tools/render_sample_pack.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const file=path.join(root,'Vids/Revision/upuan-ni-tatay/Storyboard.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'upuan-player-'));
const proc=spawn(chromeBin,['--headless','--remote-debugging-pipe','--user-data-dir='+tmp,
  '--disable-background-networking','--disable-gpu','--no-sandbox','--no-first-run','about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe']});
const closed=once(proc,'close');
try {
  const src=fs.readFileSync(file,'utf8').match(/audio\/mpeg;base64,([^"]+)/)[1];
  const hash=buf=>createHash('sha256').update(buf).digest('hex');
  assert.equal(hash(Buffer.from(src,'base64')),hash(fs.readFileSync(path.join(root,'Narration/upuan-ni-tatay/original.mp3'))));
  const run=await openSheet(debuggerPipe(proc),file);
  const result=await run(`(async()=>{
    const errors=[];
    track.pause();
    for (const [i,p] of frames.entries()) {
      jump(i);
      await el('still').decode();
      if(current!==i||el('caption').textContent!==p.label||el('still').naturalWidth*16!==el('still').naturalHeight*9)errors.push('panel '+p.id);
      if (i&&p.at<=frames[i-1].at)errors.push('order '+p.id);
    }
    el('next').click();if(current!==0)errors.push('next');
    el('prev').click();if(current!==frames.length-1)errors.push('prev');
    for(const w of words){
      track.currentTime=(w.s+w.e)/2;refresh();
      if(el('word').textContent!==w.w)errors.push(w.w);
    }
    return {panels:frames.length,words:words.length,duration:track.duration,errors};
  })()`);
  console.log(result);assert.equal(result.panels,52);assert.equal(result.words,269);
  assert.ok(Math.abs(result.duration-104.986)<.07);assert.deepEqual(result.errors,[]);
} finally {
  proc.kill();await closed;fs.rmSync(tmp,{force:true,recursive:true,maxRetries:3});
}
