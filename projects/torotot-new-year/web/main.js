// Ricks Clip x Filipino New Year. Compose on a logical 540x960 stage at 2x.
import {act,family} from './toon.js';
import {TOTAL,shots,panels,performanceAt,ease,pulse} from './story.js';
import {box,label,star,ink,paper,gold,path,circle,confetti,phone,torotot,phoneInsert,burst,shock,ornaments} from './props.js';
const canvas=()=>Object.assign(document.createElement('canvas'),{width:1080,height:1920});
const begin=c=>{const g=c.getContext('2d');g.reset();g.scale(2,2);g.lineCap=g.lineJoin='round';return g};
function shadow(g,x,y,rx,ry,alpha=.36){
 g.save();g.translate(x,y);g.scale(rx,ry);
 const fade=g.createRadialGradient(0,0,.1,0,0,1);
 fade.addColorStop(0,'rgba(30,7,30,'+alpha+')');fade.addColorStop(1,'#22001200');
 g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore();
}
function actor(g,id,x,y,z,props={}){
 const {pose='stand',headTilt=0,tilt=0,open=0,expr='neutral',floor=true,stretch=0,...opts}=props;
 const sit=pose==='sit',h=sit?287:542;
 if(floor)shadow(g,x,y+z*h,112*z,29*z,.55);
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(z*(1-stretch),z*(1+stretch));g.translate(0,h);
 act(g,id,{pose,expr,headTilt,weight:1.13,...opts},open);
 g.restore();
}
function castSheet(){
 const c=canvas(),g=begin(c);
 g.fillStyle='#fcf0d0';g.fillRect(0,0,540,960);
 box(g,0,0,540,116,0,'#173840');
 label(g,'TOROTOT RA?',270,48,53,gold);label(g,'BISPERAS   /   ANG PAMILYA',270,91,17,paper);
 star(g,55,48,13);star(g,485,48,13);
 const profiles=[
  ['kit','Kit','#f7ba53','nervous','hold','hold',.47],
  ['mama','Mama','#9ed7ba','think','hip','holdUp',.46],
  ['ate','Ate','#eaa0a1','smirk','hip','point',.46],
  ['dong','Dong','#89c9de','laugh','up','hold',.46]];
 profiles.forEach(([id,name,col,expr,L,R,s],i)=>{
  const x=143+(i%2)*254,y=135+405*Math.floor(i/2);
  box(g,x-121,y,242,388,19,col,2.5,ink);
  for(let j=0;j<7;j++)star(g,x+(j%2?1:-1)*(80+j*4),y+33+j*41,3+j%4,'#fff8d8');
  const opt={expr,L,R,headTilt:i%2?6:-6,look:i%2?-.63:.75};
  if(id==='mama')opt.propR=(q,a,b)=>phone(q,a,b,.25);
  if(id==='kit')opt.propR=(q,a,b)=>torotot(q,a,b,-.55,0,1.14);
  actor(g,id,x,y+83,s,opt);
  box(g,x-65,y+342,130,34,17,ink);label(g,name,x,y+360,23,paper);
 });return c;
}
function drawScene(c,shot,f,photo,v,card=false){
 const g=begin(c),{id,a,b,room}=shot,t=f/30,u=ease(a,b,f),age=(f-a)/30;
 const wave=(hz,offset=0)=>Math.sin(hz*t+offset),jolt=pulse(t,15.33,.52)+.74*pulse(t,16.04,.45);
 const q=ease(15.33,15.53,t),tilt=.009*wave(1.9)+.042*jolt*wave(38);
 const zoom=1.046+.076*([1,4,9,11].includes(shots.indexOf(shot))?1-u:u)+.073*jolt;
 const shift=id==='burst'?4*wave(2.31)+6*jolt*wave(31):8*wave(2.31);
 g.save();
 if(!card){
   g.translate(270+shift,480+7*wave(2.8));g.rotate(tilt);g.scale(zoom,zoom);g.translate(-270,-480);
   g.drawImage(photo,0,0,540,960);
 }
 if(room!=='table'){
   const x=room==='sofa'?459:400;
   for(let j=0;j<2;j++){
     const p=(t*.7+j*.58)%1;
     g.save();g.globalAlpha=Math.sin(p*Math.PI)*.91;
     burst(g,x+j*33,314+j*72,12+51*p,t,j?'#99fff0':'#ffc86f');g.restore();
   }
 }
 // Hold the phone with its camera facing us, independently of the eyes.
 const mobile=(ctx,x,y)=>phone(ctx,x,y,.12+.18*wave(3.7)-.29*pulse(t,6.35)+.21*pulse(t,19.87));
 const folded=()=>({a:'hold',b:'cross',t:.45+.23*wave(4)});
 function play(who,x,y,s,expr,opts={}){
   const phase=Object.keys(family).indexOf(who)*.79;
   const laughing=who==='dong'&&expr==='laugh';
   const wobble=laughing?v.laugh:0;
   const lip=laughing?0:v.open[who]||0;
   const isKit=who==='kit';
   const speed=isKit?2.7:4.5;
   const emphasis=(isKit?pulse(t,8.12)+pulse(t,11.07)+pulse(t,15.33)+pulse(t,24.29):
     who==='mama'?pulse(t,4.42)+pulse(t,6.34)+pulse(t,9.79)+pulse(t,13.4)+pulse(t,17.16)+pulse(t,20.22):
     who==='ate'?pulse(t,7.72)+pulse(t,14.26)+pulse(t,14.82)+pulse(t,25.24):
       pulse(t,1.7)+pulse(t,2.54)+pulse(t,21.45)+pulse(t,22.9)+pulse(t,25.62));
   const bend=card?Math.sin((t*5.4+phase))*2.5+5*lip+5.5*emphasis:0;
   const p={pose:isKit?'sit':'stand',open:lip,expr,vowel:v.vowel[who],
     blink:!v.open[who]&&((t+.3+phase)%3.62<.093),
     swing:wave(3.1)*.052-jolt*.091,
     stretch:.008*wave(speed,phase)-.065*wobble+.026*emphasis,
     ...opts,headTilt:(opts.headTilt||0)+2.4*wave(speed,phase)+lip*2+bend*(who==='ate'?-1:1)};
   const stride=(opts.pose||p.pose)==='sit'?287:542;
   if(card){
     // Shift weight at the hips, keeping the foot or seat contact in place.
     const lean=.027*wave(5.3,phase)+.018*wave(3.7,-phase)+.038*emphasis*(who==='dong'?-1:1);
     p.tilt=(opts.tilt||0)+lean;
     x+=Math.sin(lean)*stride*s;
     y-=s*stride*p.stretch;
     if(typeof p.look==='number')p.look+=.15*wave(9.4,phase);
     if(isKit)p.swing+=.064*wave(7.5,phase)+.089*emphasis;
     if(who==='mama'&&p.R==='holdUp')p.R={a:'staff',b:'holdUp',t:.64+.26*wave(6.2)+.10*lip};
     if(who==='dong'&&p.L==='chin')p.L={a:'hold',b:'chin',t:.65+.34*wave(6.5)};
     if(who==='ate'&&p.L==='cross')p.L={a:'hold',b:'cross',t:.75+.24*wave(6.3)};
     if(who==='ate'&&p.R==='hip'&&id==='sisters')p.R={a:'hold',b:'hip',t:.5+.5*wave(4.45)};
     if(who==='dong'&&id==='hoy')p.R={a:'mouth',b:'chin',t:.5+.47*wave(6.8)};
     if(who==='mama'&&p.L==='chin')p.L={a:'hold',b:'chin',t:.69+.31*wave(5.6)};
     if(isKit&&p.R==='hold'){
       const h=p.pose==='sit'?0:-255;
       const dy=10*wave(6.1)+4*wave(9.3)-6*emphasis;
       p.R={front:true,points:[[58,h-173],[87,h-69+dy*.5],[28+6*wave(5),h-107+dy]]};
     }
   }
   actor(g,who,x+3*wave(speed*.8,phase),y+4*wave(speed,phase)-lip*3-14*wobble,s,p);
 }
 function kit(x,y,s,expr,angle=-.29,bend=0,opts={}){
   play('kit',x,y,s,expr,{look:t<8?-.7:.82,L:folded(),R:'hold',headTilt:3.7*wave(3.1),
     propR:(ctx,a,b)=>torotot(ctx,a,b,angle+.046*wave(5),bend,1.09),...opts});
 }
 function ma(x,y,s,expr,opts={}){
   play('mama',x,y,s,expr,{L:'hip',R:'holdUp',propR:mobile,look:.88,headTilt:4,floor:false,...opts});
 }
 const lift=ease(10.9,11.49,t),cold=ease(24.28,24.61,t);
 switch(id){
  case 'quiet':
   kit(246+5*u,330,1.13,t<.53?'bored':'think',-.5+.28*u-.24*Math.sin(6*age),0,{look:-.72+1.49*u});
   break;
  case 'question':
   play('mama',111,468,.57,'think',{look:1,R:'hold',propR:mobile,L:'hip'});
   play('ate',423,462,.60,'stern',{look:-1,L:'cross',R:'cross'});
   play('dong',273+10*u,292,.93,t<2.27?'smirk':'think',{L:'chin',R:'hip',look:-1,headTilt:-9+u*17});
   break;
  case 'scroll':
   ma(249-27*u,358,1.23,t<4.38?'think':t<5?'stern':'sly',{L:{a:'chin',b:'hip',t:u},
      R:{a:'hold',b:'holdUp',t:.42+.43*u},headTilt:12-17*u});
   break;
  case 'phone':
   ma(217,274,.93,'grin',{R:'hold',propR:null,L:'hip',headTilt:-6});
   play('dong',392,345,.72,'smirk',{look:-1,L:'chin',headTilt:-8});
   break;
  case 'sisters':
   kit(167,412,.82,t<8.18?'bored':'nervous',.01,.49,{headTilt:-8,swing:-.32});
   play('ate',393-24*u,326,.92,t<8.45?'stern':'angry',{look:-1,L:'cross',R:'hip',headTilt:6});
   break;
  case 'reading':
   ma(244,364,1.15,'stern',{L:'hip',headTilt:-8+9*u});
   break;
  case 'horn':
   kit(248,314,1.16,t<11.42?'think':'nervous',.18-.81*lift,0,{look:1,headTilt:9-14*u});
   if(lift>.04)shock(g,440,390,t,lift*.85);
   break;
  case 'fireworks':
   play('mama',111,466,.57,'grin',{look:1,L:'hip',R:'holdUp',propR:mobile});
   play('ate',427,457,.59,'sly',{look:-1,R:'hip',L:'chin'});
   kit(260,290,.90,'nervous',-1.12,0,{pose:'stand',headTilt:-4,swing:-.61});
   break;
  case 'ask':
   ma(236,350,1.28,'think',{look:-1,headTilt:-12,L:'chin'});
   label(g,'?',431,226,100,gold,10);break;
  case 'answer':
   kit(131,467,.63,'nervous',.37,.12,{look:1,swing:-.5});
   play('ate',345-22*u,326,.984+.037*u,t<14.68?'sly':'smirk',
     {headTilt:10-17*u,look:-.93,L:{a:'chin',b:'hip',t:u},R:'hip'});
   if(t>14.78)shock(g,444,184,t,.88);
   break;
  case 'burst':{
   const gasp=t>15.8&&t<16.036;
   play('ate',422,460,.585,'smugsmile',{look:-1,L:'cross',R:'cross'});
   play('dong',132+5*wave(10),431+16*u,.658,gasp?'shock':'laugh',
     {headTilt:gasp?-10:11,tilt:.05+.09*v.laugh,R:gasp?'mouth':'hold',L:gasp?'hip':'holdUp'});
   const arm={points:[[58,-428],[87,-347],[26,-267-17*q]],front:true};
   kit(271,291,.916,gasp?'nervous':'shock',.31-.21*q,1.62*q+.125*wave(17),
     {pose:'stand',look:-.8,headTilt:4,swing:-.52,R:arm});
   shock(g,377,198,t,.7+.18*v.laugh);break;
  }
  case 'point':
   play('dong',394,368,.74,'laugh',{look:-1,R:'hold',L:'mouth',headTilt:14});
   ma(197,343,1.09,'stern',{look:1,R:'holdUp',propR:null,L:'holdUp',propL:mobile,headTilt:-5});
   break;
  case 'repeat':
   ma(254,355,1.19,t<19.79?'think':'smirk',{look:t<20.2?.95:-.96,L:'chin',headTilt:13-21*u});
   break;
  case 'peek':
   play('dong',112+23*u,356,.74,'grin',{look:1,R:'chin',L:'hip',headTilt:10});
   kit(340,390,.91,'bored',-.57,1.83,{headTilt:8,look:1,swing:-.5});
   break;
  case 'hoy':
   play('mama',416,453,.60,'think',{look:-1,R:'hip',L:'hold',propL:mobile});
   play('ate',119,481,.56,'angry',{look:1,R:'hip',L:'cross'});
   play('dong',265,294,.94,'sly',{headTilt:-13+17*u,R:'chin',L:'hold',look:.8});
   break;
  case 'stare':
   kit(250,312,1.21,t<24.29?'bored':'stern',-.32,1.76,{headTilt:6-12*cold,look:1-2*cold});
   if(cold>.05)shock(g,424,213,t,cold);
   break;
  case 'end':
   play('ate',411,303,.63,'angry',{headTilt:8,L:'cross',R:'hip',look:-1});
   play('dong',128,307,.63,'grin',{look:1,L:'hip',R:'chin',headTilt:-8});
   kit(265,435,.84,t<25.79?'stern':'bored',-.38,1.81+.55*ease(25.85,26.23,t),{headTilt:-4,look:-.6,swing:-.26});
   break;
 }
 if(room==='table'){
   // Preserve the real table edge and plates in front of the speakers.
   g.save();g.clip(new Path2D('M0 624H119V779H290Q302 677 397 709Q450 709 454 779H540V960H0Z'));
   g.drawImage(photo,0,0,540,960);g.restore();
   if(id==='phone'){
     g.save();g.translate(0,460*(1-ease(-.08,.38,age))+340*ease(7.31,7.69,t));
     phoneInsert(g,t);g.restore();
   }
 }
 g.restore();
 if(card)ornaments(g,t,room,shots.indexOf(shot)*.82);
 confetti(g,t,id==='burst'||id==='fireworks'?1:.53);
 for(let j=0;j<9;j++)star(g,36+j*60,96+45*Math.sin(j*.42+t*.63),2.8+2.1*wave(5,j*3.2),'#fffaab');
 const shade=g.createLinearGradient(0,720,0,960);shade.addColorStop(0,'#1d0b2300');shade.addColorStop(1,'#140f2494');
 g.fillStyle=shade;g.fillRect(0,720,540,240);
}
export async function createFilm(words,envelope,castOnly=false,production=false){
 const font=new FontFace('Lilita One','url('+new URL('../../../tools/fonts/LilitaOne.ttf',import.meta.url)+')');
 document.fonts.add(await font.load());await document.fonts.ready;
 if(castOnly)return {cast:castSheet};
 const images={};
 await Promise.all(['table','sofa','wide'].map(async name=>{
   const pic=new Image();pic.src=new URL((production?'room-final/':'room/')+name+'.jpg',import.meta.url).href;await pic.decode();
   if(pic.width!==1080||pic.height!==1920)throw Error('Plate resolution: '+name);
   images[name]=pic;
 }));
 const out=canvas(),first=canvas(),second=canvas();
 function frame(f,captions=true){
   if(!Number.isInteger(f)||f<0||f>=TOTAL)throw RangeError('Outside movie');
   const g=begin(out),t=f/30,v=performanceAt(words,envelope,t);
   const i=shots.findLastIndex(s=>s.a<=f+3);
   const shot=shots[i],blend=[14.23,15.33].some(x=>Math.round(x*30)===shot.a)?(f<shot.a?0:1):ease(-3,3,f-shot.a);
   const draw=(c,s,alpha)=>{drawScene(c,s,f,images[s.room],v);g.globalAlpha=alpha;g.drawImage(c,0,0,540,960);g.globalAlpha=1};
   if(blend<1&&i)draw(first,shots[i-1],1);
   if(blend>0||!i)draw(second,shot,i?blend:1);
   const cap=v.caption;
   if(captions&&cap){
     const zoom=.89+.11*ease(0,.078,t-cap.s);
     label(g,cap.w,270,832,57*zoom,'#ffffff',10,470);
   }
   return out;
 }
 function card(i,f){
   const state=performanceAt(words,envelope,f/30),shot=shots[i];
   drawScene(first,shot,f,images[shot.room],state,true);
   return first;
 }
 return {frame,card,cast:castSheet,panels,shots,TOTAL};
}
