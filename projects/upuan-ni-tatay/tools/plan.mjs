// Calibrated shot lenses. Units are metres and 540 x 960 board coordinates.
import {shots,TOTAL} from '../web/timeline.js';
import fs from 'node:fs';
const configs={
  host:['sala',1.1,245,475,3,.16],
  feast:['mesa'],
  empty:['mesa',1.63,270,487,0,.11],
  rosa:['handa'],
  ham:['handa',2.32,85,651],
  food:['handa',1.12,314,613],
  serve:['handa'],
  place:['handa',1.75,270,655],
  photo:['mesa',1.38,210,523,9,.28],
  saudi:['sala',1.35,212,370,8,.42],
  years:['pinto',1.03,270,480,5,.49],
  call:['sala',1.16,257,430,6,.3],
  watch:['sala',1.07,325,453,3,.2],
  promise:['sala',1.1,262,394,10,.39],
  smile:['sala',1.52,240,417,5,.19],
  look:['pinto',1,270,480,0,.08],
  shoes:['pinto',1.86,270,702],
  hall:['pinto'],
  walk:['eskinita'],
  church:['simbahan'],
  candle:['simbahan',1.24,290,480,8,.47],
  prayer:['simbahan',1.05,270,456,2,.24],
  please:['simbahan',1.8,270,420,13,.48],
  mother:['simbahan',1.31,281,462,7,.32],
  together:['eskinita',1.24],
  still:['pinto',1.4,270,490,3,.29],
  dawn:['simbahan'],
  dec:['pinto',1.43,343,440,6,.39],
  nights:['mesa'],
  china:['mesa',2.11,270,679],
  clock:['sala',2.2,260,294,12,.45],
  ring:['mesa',1.98,270,648,7,.34],
  shock:['sala',1.4,302,420,8,.44],
  agency:['sala',1.32,300,409,12,.58],
  jan:['sala',1.22,280,401,8,.58],
  helmet:['eskinita',1.57,264,659,10,.62],
  secret:['sala',1.43,239,410,3,.33],
  shield:['sala',1.04,270,445,1,.12],
  seat:['mesa',1,270,480,0,.12],
  truth:['sala',1.39,270,494,6,.42],
  cry:['mesa',1.27,273,472,10,.5],
  reach:['mesa',1.87,270,666,0,.16],
  know:['mesa',1.26,270,492,3,.16],
  visitor:['mesa',1.42,270,462,0,.21],
  embrace:['sala',1.33,258,478,5,.23],
  home:['pinto',1.18,270,581,0,.25],
  memory:['mesa',1.17,270,563,2,.26],
  question:['mesa',1,270,480,0,.075],
  close:['sala',1.22,270,481,5,.22],
  follow:['sala',1.22,270,481,5,.22],
};
const {sin,cos,PI}=Math;
const pure=new Set(['feast','empty','visitor','home','dawn','china','question']);
const locked=new Set(['seat','rosa','serve','nights','know','memory','question']);
const floor=new Set(['shoes','hall','home','look']);
const table=new Set(['ham','place','food','reach','china','ring']);
const tight=new Set(['cry','prayer','please','watch','seat','smile','truth','agency','embrace','call','shield','shock','secret','mother']);
const match=new Set(['close','follow']);
const specs={
  mesa:[1120,.27,2.46],handa:[1120,.27,2.46],sala:[1070,.5,2.92],pinto:[1080,.48,3.34],
  simbahan:[606,2.85,8.4],eskinita:[606,2.44,7.1]
};
function camera(s,i,f){
  const {key,a,b}=s;
  const [name,k=1,ox=270,oy=480,blur=0,dark=0]=configs[key];
  const left=Math.min(0,Math.max(540*(1-k),270-k*ox));
  const top=Math.min(0,Math.max(960*(1-k),480-k*oy));
  const [base,dx,focus]=specs[name];
  const anchor=table.has(key)?2.02:floor.has(key)?3.87:locked.has(key)?2.64:focus;
  const fixed=table.has(key)||locked.has(key)||floor.has(key);
  const u=match.has(key)?(f-3049)/101:(f-a)/(b-a);
  const progress=.58*u+.42*(1-cos(PI*u))*.5;
  const q=2*progress-1, turn=match.has(key)?1:[1,-1,1,1,-1,-1,1][i%7];
  const side=q*turn;
  const dir=match.has(key)?1:([0,3,5,6].includes(i%7)?-1:1);
  const sweep=pure.has(key)?.86:fixed?.53:blur>2?.76:.83;
  const x=dx*sweep*side/Math.max(1,k*.88);
  const z=anchor*(fixed?.052:.094)*dir*q;
  const y=anchor*(fixed?.003:.016)*sin(PI*u)*turn;
  const zoom=(fixed?1.103:1.128)+(pure.has(key)?.124:fixed?.071:.104)*dir*q;
  const roll=(fixed?.014:.025)*sin(PI*u+turn*.55)+(fixed?.009:.013)*side;
  const bx=(fixed?13:21)*side;
  const by=(key==='feast'?-86:key==='empty'?70:key==='china'?-48:key==='visitor'?81:22*dir)*q;
  const scale=zoom*(1-z/anchor);
  const focal=base*k*scale;
  const ax=zoom*(left+270*k-270)+focal*x/(anchor-z);
  const ay=zoom*(top+480*k-480)+focal*y/(anchor-z);
  const cx=270+bx+cos(roll)*ax-sin(roll)*ay;
  const cy=480+by+sin(roll)*ax+cos(roll)*ay;
  // Track the object in hand at the contact plane, or the actor on a nearer mark.
  const near=tight.has(key);
  const scaleActor=fixed?zoom:(near?1.027:1.085)+(near?.053:.113)*q*dir;
  const sx=fixed?bx:(near?14:34)*-side;
  const sy=fixed?by:((near?14:26)*q*dir+5*sin(PI*u));
  return {x,y,z,f:focal,cx,cy,roll,base,anchor,k,left,top,
    sx,sy,scaleActor,blur:Math.min(5.2,blur*.46),dark:dark*.77};
}
const plan=shots.map((s,i)=>{
  const start=Math.max(0,s.a-4),end=Math.min(TOTAL,s.b+4);
  const frames=Array.from({length:end-start},(_,j)=>camera(s,i,start+j));
  return {...s,i,start,end,name:configs[s.key][0],frames}
});
if(plan.length!==50||plan.at(-1).b!==TOTAL)throw Error('Unexpected timeline');
fs.mkdirSync(new URL('../renders/',import.meta.url),{recursive:true});
fs.writeFileSync(new URL('../renders/plan.json',import.meta.url),JSON.stringify(plan));
console.log('Camera tracks ready for '+plan.length+' shots');
