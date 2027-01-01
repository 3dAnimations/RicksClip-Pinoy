import {ink,cream,gold} from './art.js';
import {ramp} from './acting.js';

const {sin,cos,PI,abs,exp}=Math;
const mix=(a,b,p)=>a+(b-a)*p;
const beat=(t,c,w)=>exp(-(((t-c)/w)**2));
const point=(x,y,k,r,u,v)=>[x+k*(u*cos(r)-v*sin(r)),y+k*(u*sin(r)+v*cos(r))];

// Plate, towel, receiver and portrait own their contact points. Solve the
// elbows in each character's local coordinates after moving the props.
function reach(a,side,x,y,k,target,kid=false) {
  const h=kid?407:542;
  const ax=side*(kid?54:58), ay=114;
  const bx=(target[0]-x)/k, by=(target[1]-y)/k;
  const dx=bx-ax,dy=by-ay,d=Math.max(1,Math.hypot(dx,dy));
  const bend=Math.min(57,Math.sqrt(Math.max(65,(kid?69:79)**2-d*d/4)));
  return a.arm([ax,ay-h],[(ax+bx)*.5+side*dy*bend/d,(ay+by)*.5-side*dx*bend/d-h],[bx,by-h]);
}

function prepare(g,a,t,dry) {
  const E=(a,b)=>ramp(t,a,b);
  const enter=E(6.31,7.67),turn=E(8.24,9.99),polish=E(7.1,7.43)-E(8.39,8.91);
  const reachEnd=E(14.22,15.94);
  const gait=sin((t-6.58)*10.2);
  const x=dry?447-111*enter-113*turn:128+120*reachEnd;
  const y=dry?325+9*gait*(1-polish)+24*turn:311+24*reachEnd-12*sin(PI*reachEnd);
  const size=dry?1+.12*enter:1.15+.09*reachEnd;
  const plateX=dry?x-43+34*polish:x+48-26*reachEnd;
  const plateY=dry?y+210-24*polish:y+212+7*reachEnd;
  const tilt=dry?-.06+.095*polish*sin(t*7):.055-.091*reachEnd;
  const scale=dry?.94+.09*polish:1+.39*reachEnd;
  const L=point(plateX,plateY,scale,tilt,-94,5);
  const rx=dry?mix(94,11+46*cos(8.1*t),polish):94;
  const ry=dry?mix(5,-4+8*sin(8.1*t),polish):5;
  const R=point(plateX,plateY,scale,tilt,rx,ry);
  a.clip(-200,-100,940,679,0,()=>{
    a.person('rosa',x,y,size,'hope',{
      L:reach(a,-1,x,y,size,L),R:reach(a,1,x,y,size,R),
      headTilt:dry?-12+18*polish:-5+13*reachEnd,
      look:dry?-.8+.84*polish:.75,crop:true
    });
  });
  a.move(plateX,plateY,scale,tilt,()=>{
    a.plate(0,0);
    if(dry){
      a.line([[105,2],[rx,ry]],ink,12);
      // The apron cloth sweeps across the china before it hangs over the rim.
      a.move(rx,ry,1,.23*sin(7.1*t)*polish-.09,()=>{
        a.box(-26,-11,49,61,9,'#d46349',ink,3);
        for(let i=-18;i<20;i+=12)a.line([[i,-7],[i+2,43]],'#fbd9a4',1.5);
        for(let j=11;j<44;j+=11)a.line([[-23,j],[20,j+1]],'#ffdbad',2);
      })
    }
  });
  for(const [px,py] of [L,R])a.oval(px,py,12*size,11*size,ink);
}

// First person. Hook one slice at the right edge of the glazed ham, then
// lift it clear of the platter. Keep the fork prongs embedded in the slice.
function ham(g,a,t) {
  const lower=ramp(t,9.91,10.86),lift=ramp(t,10.9,11.95);
  const x=188+104*(1-lower)+202*lift,y=439-214*(1-lower)-217*lift;
  const rot=-.53-.18*(1-lower)-.26*lift;
  const k=1+.29*lift;
  const handle=point(x,y,k,rot,0,-173);
  a.oval(202,486,65,17,'#4a1b1644');
  const slice=()=>{
    a.oval(5,7,68,39,'#8b3824',ink,4);
    a.oval(0,0,67,39,'#dd7858',ink,4);
    a.oval(-2,-1,59,33,'#f9ac8c','#ffe0ab',4);
    a.arc(-42,7,-13,25,29,11,'#e28260',4);
    a.oval(29,-9,7,4,'#ffd8a3');
    a.oval(42,0,5,3,'#ffd8a3');
  };
  if(lower<1){
    const [sx,sy]=point(188,439,1,-.53,0,18);
    a.move(sx,sy,1,-1.05,slice);
  }
  a.move(x,y,k,rot,()=>{
    a.box(-9,-222,18,198,8,'#e0ceb5',ink,3.8);
    a.line([[-4,-206],[-4,-28]],'#fff7db',3.6);
    a.box(-24,-43,48,30,9,'#acbbc4',ink,3);
    for(let j=-18;j<20;j+=12){
      a.line([[j,-19],[j,19]],ink,9);
      a.line([[j,-21],[j,17]],'#d7e6e5',5);
    }
    if(lower>=1)a.move(0,18,1,-.52+.47*lift+.14*sin(lift*PI),slice);
  });
  a.hand(625,-85,handle[0],handle[1],1.47);
  if(lift>0)steam(g,a,x-8,y-28,t,lift);
}

function steam(g,a,x,y,t,alpha){
  for(let j=0;j<4;j++){
    const f=(t*1.21+j*.233)%1;
    const cx=x+33*j-54+13*sin(4*f+j);
    const cy=y-f*123;
    g.save();g.globalAlpha*=alpha*.41*sin(PI*f);
    a.arc(cx,cy,cx+26,cy-17,cx+2,cy-31,'#fff1d3',4);
    a.arc(cx+2,cy-31,cx-26,cy-45,cx-4,cy-63,'#fff1d3',3);
    g.restore();
  }
}

// A cheese wedge rocks back and forth on the grater. The shreds leave the
// grater independently, falling onto the spaghetti below.
function food(g,a,t){
  const E=(x,y)=>ramp(t,x,y);
  const into=E(11.85,12.71),out=E(13.7,14.26);
  const x=190+216*(1-into)+381*out;
  const y=526+63*(1-into)-157*out;
  const stroke=sin((t-12.55)*15)*into;
  const r=.25+.06*stroke-.18*out;
  const [hx,hy]=point(x,y,1,r,-104,3);
  const [gx,gy]=point(x,y,1,r,29+39*stroke,-67);
  a.hand(-118,234,hx,hy,1.19);
  a.move(x,y,1,r,()=>{
    a.box(-109,-15,228,37,11,'#667888',ink,4);
    a.box(-104,-25,218,38,7,'#cbd2c6',ink,4);
    for(let i=-73;i<=90;i+=15)for(const j of [-15,0]){
      a.oval(i,j,5,3,'#48535c');a.arc(i-5,j+3,i,j+6,i+5,j+3,'#ffffed',2);
    }
    a.box(-141,-20,53,46,10,'#963e2b',ink,3);
    a.move(22+39*stroke,-25,1,0,()=>{
      a.box(-44,-60,88,58,8,'#ffca51',ink,4);
      a.box(-39,-56,78,13,6,'#ec4b33');
      a.line([[-33,-37],[-33,-14],[19,-14]],'#ffed9e',5);
      a.oval(25,-25,6,5,'#e7a232');a.oval(-4,-20,5,3,'#e7a232');
    })
  });
  a.oval(hx,hy,15,15,ink);a.hand(660,60,gx,gy,1.35);
  for(let i=0;i<57;i++){
    const u=(t-12.61-i*.018)/(.38+.13*(i%7)/6);
    if(u<0)continue;
    const f=Math.min(1,u),xx=168+49*sin(i*2.93)-f*(43+46*cos(i*.71));
    const yy=551+(173+28*sin(i*3.2))*f*f;
    const angle=i*.41+f*3;
    a.line([[xx,yy],[xx+15*cos(angle),yy+15*sin(angle)]],'#ffe69b',3.8)
  }
  steam(g,a,126,677,t,.65)
}

function place(a,t) {
  const E=(x,y)=>ramp(t,x,y);
  const center=E(15.79,16.87),lower=E(16.47,17.60),release=E(17.66,18.33);
  const k=1.49+.33*center;
  const x=163+107*center,y=286+199*lower+5*beat(t,17.624,.049);
  const r=-.16*(1-center)+.033*sin(PI*lower);
  a.oval(270,498,170+22*lower,49+14*lower,'#3c101829');
  const d=release*212;
  for(const s of [-1,1]){
    const [hx,hy]=point(x,y,k,r,s*(93+d*.58),4-d*.43);
    a.hand(270+588*s,-90,hx,hy,1.49)
  }
  a.move(x,y,k,r,()=>{
    a.plate(0,0);
    for(const s of [-1,1])a.oval(s*(93+d*.58),4-d*.43,12.4,12.4,ink)
  })
}

function memory(g,a,t,key){
  const E=(x,y)=>ramp(t,x,y);
  function hold(x,y,k,r){
    const [px,py]=point(x,y,k,r,-96,57);
    a.hand(-210,1010,px,py,1.51);
    a.photo(x,y,k,r);a.oval(px,py,18,18,ink)
  }
  if(key==='photo'){
    const lift=E(18.14,19.08),study=E(18.98,19.94);
    const x=159+141*lift-43*study,y=719-324*lift+32*study;
    const k=1.16+.52*lift+.12*study,r=-.34+.28*lift+.115*study;
    const hands=[-1,1].map(s=>point(x,y,k,r,s*94,62+8*s));
    hands.forEach(([u,v],i)=>a.hand(i?679:-126,992,u,v,1.68));
    a.photo(x,y,k,r);
    hands.forEach(([u,v])=>a.oval(u,v,21,22,ink))
  }else if(key==='saudi'){
    const drift=E(19.77,22.64),pick=E(19.9,21.3),put=E(21.4,22.75);
    hold(249-64*drift,407-86*drift,1.52-.34*drift,.042-.25*drift);
    const x=423-163*pick+91*put,y=758-243*pick+103*put,k=.89+.51*pick-.18*put;
    const r=.31-.45*pick+.27*put;
    const [hx,hy]=point(x,y,k,r,83,31);
    a.hand(684,931,hx,hy,1.48);a.helmet(x,y,k,r);a.oval(hx,hy,20,19,ink)
  }else{
    const turn=E(22.53,24.79),away=E(24.86,25.64);
    const k=1.43-.3*turn+.31*away;
    const x=190+88*turn,y=340+105*turn+54*away;
    hold(x,y,k,-.19+.27*turn-.165*away);
    for(let i=0;i<15;i++){
      const delay=22.6+i*.123;
      const f=E(delay,delay+.36);
      if(!f)continue;
      const r=i/14*4.43-2.215+.15*(1-turn);
      const u=mix(x+119*sin(r),270+199*sin(r),f);
      const v=mix(y-108*cos(r),419-228*cos(r),f)-47*sin(PI*f);
      const size=14*f+9*sin(PI*f)+1.8*sin(t*8+i);
      g.save();g.globalAlpha*=f*(1-away);
      a.move(u,v,1,1.37*(1-f)+.15*sin(i+t*2),()=>{
        a.glow(0,0,45,'#ffe385a3');a.star(0,0,size,gold);
        a.star(-2,-2,size*.58,cream);
      });
      g.restore()
    }
  }
}

// An active call. The portrait is static in the earlier scenes. Only the
// actual caller performs the promise, with a wave that settles over his heart.
function callScreen(g,a,t,close){
  const E=(x,y)=>ramp(t,x,y);
  a.box(-146,-255,292,510,37,'#565e6b',ink,8);
  a.clip(-137,-246,274,492,29,()=>{
    const sky=g.createLinearGradient(0,-245,0,154);
    sky.addColorStop(0,'#163b58');sky.addColorStop(.5,'#738c97');sky.addColorStop(1,'#ffbf79');
    a.box(-140,-254,280,518,0,sky);
    a.glow(-87,-74,119,'#ffbc5ea8');a.oval(-87,-74,26,26,'#ffe6ac');
    for(let i=0;i<15;i++){
      const x=-146+21*i,h=(i*37)%89;
      a.box(x,41-h,21,155,2,'#243b4c');
      for(let j=0;j<5;j++)a.box(x+5,51-h+j*17,6,7,1,'#eab86d')
    }
    a.box(-140,102,280,148,0,'#243b4c');
    const answer=E(25.44,25.96),promise=E(28.92,29.67),lean=E(29.72,30.69);
    const wave=(1-promise)*answer,nod=beat(t,29.44,.13)+beat(t,30.84,.18);
    const x=-10+22*cos(2.8*t)-13*lean;
    const y=-22+22*(1-answer)+8*nod-17*lean;
    const k=.74+.08*answer+.12*lean;
    const swing=sin(t*10.6);
    const hx=mix(26,116+21*swing,wave),hy=mix(132,2+20*cos(t*10.6),wave);
    const arm=a.arm([58,-428],[103+13*swing*wave,-356-96*wave],[hx,hy-542]);
    const bless=E(29.84,30.51)-.69*E(30.77,31.43);
    const left=a.arm([-58,-428],[-103,-346-46*bless],[-79-63*bless,-302-168*bless]);
    const talk=t>=28.98&&t<31.03;
    const vowel=g.roundVowel;
    g.roundVowel=(t>30.03&&t<30.31)||(t>30.68&&t<31.04);
    a.person('domeng',x,y,k,talk?'say':(t>27.45?'hope':'smile'),{
      still:true,crop:true,R:arm,L:left,headTilt:-5+8*sin(3.36*t)+6*nod,
      look:-.58+.4*sin(2*t),blink:[26.18,27.93,29.83,31.15].some(c=>abs(t-c)<.053)
    });
    g.roundVowel=vowel;
    if(!close){
      a.clip(-127,-154,67,89,8,()=>{
        a.box(-127,-154,67,89,8,'#945336');
        a.person('isko',-92,-114,.252,'hope',{still:true,R:'wave',headTilt:6*sin(t*6)})
      });
      a.box(-127,-154,67,89,8,null,cream,1.8)
    }
    a.label('Tatay',0,-186,25,cream,168,ink,4);
    a.box(-138,146,276,114,0,'#162730d9');
    a.oval(0,188,28,28,'#dd5241');
    a.arc(-14,191,0,179,14,191,'white',5);
    for(const s of [-1,1])a.oval(13*s,192,5,4,'white');
    a.line([[-42,229],[42,229]],cream,4);
    if(answer<1){g.save();g.globalAlpha*=1-answer;a.box(-137,-245,274,496,0,'#132936');g.restore()}
  });
  a.box(-35,-234,70,12,6,'#15191e')
}

function call(g,a,t,key){
  const E=(x,y)=>ramp(t,x,y);
  const watch=key==='watch',close=key==='promise';
  const lift=E(25.44,26.31),reveal=E(26.28,27.18);
  const present=E(26.93,28.02),push=E(28.77,29.67),end=E(30.05,31.52);
  const x=watch?109+13*present:close?242+47*push-23*end:343-86*lift-65*reveal;
  const y=watch?556-52*present:close?528-87*push+47*end:688-276*lift+59*reveal;
  const k=watch?.58+.109*present:close?1.21+.53*push-.2*end:.84+.35*lift-.32*reveal;
  const r=watch?.17-.2*present:close?-.14+.17*push-.09*end:.24-.34*lift+.18*reveal;
  let palm;
  if(watch){
    const cx=374-32*present,cy=403-35*present+4*sin(t*8);
    const high=E(27.26,27.69),wave=sin((t-27.28)*13);
    const s=1.009+.102*present;
    palm=point(x,y,k,r,137,79);
    const R=a.arm([54,-293],[91+27*high,-221-97*high],
      [64+high*(56+23*wave),-154-265*high+9*cos(23*t)*high]);
    a.person('isko',cx,cy,s,present<.48?'wait':'smile',{still:true,
      headTilt:-2-9*present+4*sin(7*t),blink:abs(t-27.7)<.055,look:-.8,
      L:reach(a,-1,cx,cy,s,palm,true),R,walk:.56*present})
  }
  const grip=point(x,y,k,r,-137,107);
  a.hand(-235,1030,grip[0],grip[1],1.81*k);
  a.move(x,y,k,r,()=>callScreen(g,a,t,close));
  a.oval(grip[0],grip[1],19*k,21*k,ink);
  if(palm)a.oval(palm[0],palm[1],14,13,ink)
}

function smile(a,t){
  const E=(x,y)=>ramp(t,x,y);
  const hear=E(31.34,32.14),clasp=E(31.82,32.63),turn=E(32.73,33.69);
  const lift=beat(t,32.26,.25);
  const scale=1.35+.29*hear-.14*turn;
  const x=326-108*hear+76*turn,y=443-82*hear+46*clasp-26*lift;
  const hands=side=>a.arm([54*side,-293],[(89-19*clasp)*side,-232-13*lift],
    [side*(74-64*clasp),-172-100*clasp-11*lift]);
  a.person('isko',x,y,scale,t<31.88?'smile':t<32.5?'smugsmile':'hope',{
    still:true,crop:true,headTilt:-13+9*hear+15*turn,look:-.6+1.48*turn,
    blink:abs(t-31.63)<.054||abs(t-33.16)<.048,L:hands(-1),R:hands(1)
  });
  a.glow(x-130,y+51,183,'#ffcc701e')
}

export function supper(g,art,act,key,t){
  switch(key){
    case 'rosa':case 'serve':return prepare(g,art,t,key==='rosa');
    case 'ham':return ham(g,art,t);
    case 'food':return food(g,art,t);
    case 'place':return place(art,t);
    case 'photo':case 'saudi':case 'years':return memory(g,art,t,key);
    case 'call':case 'watch':case 'promise':return call(g,art,t,key);
    case 'smile':return smile(art,t)
  }
}
