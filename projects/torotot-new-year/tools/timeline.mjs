import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {TOTAL,shots,performanceAt} from '../web/story.js';

const project=fileURLToPath(new URL('../',import.meta.url));
const words=JSON.parse(fs.readFileSync(path.resolve(project,'../../../../Narration/torotot-new-year/voice-timing.json')));
const plan=shots.map((s,i)=>({...s,
  start:s.a-(!i||i===9||i===10?0:3),
  end:s.b+(i===8||i===9||i===shots.length-1?0:3)
}));
fs.mkdirSync(path.join(project,'renders'),{recursive:true});
fs.writeFileSync(path.join(project,'renders/shots.json'),JSON.stringify(plan,null,2)+'\n');
const stamp=f=>{
  const n=Math.floor(f*100/30);
  return '0:00:'+String(Math.floor(n/100)).padStart(2,'0')+'.'+String(n%100).padStart(2,'0');
};
const events=[];
for(let f=0;f<TOTAL;f++){
  const {caption}=performanceAt(words,[],f/30);
  if(!caption)continue;
  const prev=events.at(-1);
  if(prev?.word===caption&&prev.end===f)prev.end++;
  else events.push({word:caption,start:f,end:f+1});
}
const ass=`[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Meme,Lilita One,128,&H00FFFFFF,&H00FFFFFF,&H00261C29,&H70000000,0,0,0,0,100,100,0,0,1,10,2,5,30,30,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
fs.mkdirSync(path.join(project,'data'),{recursive:true});
fs.writeFileSync(path.join(project,'data/captions.ass'),ass+events.map(e=>
  'Dialogue: 0,'+stamp(e.start)+','+stamp(e.end)+',Meme,'+e.word.who+',0,0,0,,{\\pos(540,1664)\\fscx89\\fscy89\\t(0,78,\\fscx100\\fscy100)}'+e.word.w+'\n').join(''));
console.log(events.length,'caption events for',TOTAL,'frames');
export {plan};
