import {direction,ramp} from './acting.js';
import {illustrator,ink,gold} from './art.js';
import {supper} from './supper.js';
import {journey} from './journey.js';
import {emotion} from './emotion.js';
import {lights} from './lights.js';
import {foreground} from './foreground.js';
const {PI,sin,cos,abs,exp}=Math;
const stages={};
for(const [fn,names] of [
 [supper,'rosa ham food serve place photo saudi years call watch promise smile'],
 [journey,'look shoes hall walk church candle prayer please mother together still dawn home'],
 [emotion,'shock secret shield seat truth cry know embrace memory']
])for(const key of names.split(' '))stages[key]=fn;
const hit=(t,c,w)=>exp(-(((t-c)/w)**2));
const depths={sala:4.52,pinto:4.52,mesa:3.57,handa:3.57,simbahan:21,eskinita:13};

function inserts(g,a,act,key,t) {
  const {move,oval,line,arc,hand,glow,phone,photo,person,helmet,calendar,clock,host,clip}=a;
  const at=(x,y)=>ramp(t,x,y),s=sin((act.u-.5)*PI);
  switch(key){
    case 'host':
      host(232+39*at(-.22,.62),770+15*at(.08,.52),.938,'smile','wave');
      return;
    case 'close':case 'follow':{
      const point=at(103.89,104.54);
      host(280-34*point,864+94*point,1.065+.18*point,'smile','hang','pocket');
      return
    }
    case 'feast':case 'empty':case 'visitor':case 'china':
      // Let the viewer follow the china to the back of the chair.
      return;
    case 'dec':{
      const hang=at(56.48,57.22);
      move(270+41*s,443-314*(1-hang),1.51-.14*s,.08*s+.23*(1-hang),()=>{
        calendar(0,0,1);
        const day=act.december(),n=Math.min(24,Math.floor(day));
        const dest=d=>[-101+((d-1)%7)*34,-31+Math.floor((d-1)/7)*31];
        const [x,y]=dest(n),[x1,y1]=dest(n+1);
        const p=ramp(day-n,.53,.99);
        const tx=x+10-19*sin(p*PI)+(x1-x)*p,ty=y-9+17*sin(p*PI)+(y1-y)*p;
        const up=at(58.68,59.15);
        move(tx+224*up,ty+235*up,1,.63-.15*sin(14*t),()=>{
          line([[0,0],[8,13],[0,22],[-8,13],[0,0]],'#563330',3);
          a.box(-8,13,16,104,3,'#aa372a',ink,2);
          a.box(-8,89,16,12,0,'#ffe4a7');
          hand(360,179,0,49,1.12)
        })
      });return
    }
    case 'nights':{
      const grief=at(59.3,60.56),x=453-50*grief;
      clip(-240,-188,1140,767,0,()=>{
        person('rosa',x,315+52*grief,1.03,grief<.4?'hurt':'grieve',{
          still:true,headTilt:-2-12*grief,look:-.86,L:'cross',R:'hold',blink:abs(t-59.52)<.059})
      });
      const contact=at(59.23,59.78),release=at(59.95,60.72);
      hand(x-58,443+52*grief,352-52*contact+57*release,548+54*contact-64*release,1.1);
      return
    }
    case 'clock':{
      const v=hit(t,63.56,.11)+hit(t,64.56,.11)+hit(t,65.56,.11);
      move(270-48*s,436-60*s,1.05+.29*s+.02*v,-.093*s,()=>{
        clock(0,0,1.39);
        const r=at(63.59,65.68);
        clip(-120,-117,249,236,80,()=>line([[-310+470*r,150],[-95+470*r,-165]],'#ffffff4a',26))
      });return
    }
    case 'ring':{
      const beat=(t-65.79+.85)%.85;
      const power=1-ramp(beat,.09,.66);
      const pick=at(66.84,67.6);
      const x=275+power*7*sin(t*56)-pick*68,y=484+power*6*cos(t*48)-pick*137;
      hand(697,880,x+129+313*(1-at(66.49,67.02)),y+76+176*(1-at(66.49,67.02)),1.4);
      phone(x,y,1.06+.19*pick,.165+.036*power*sin(65*t)-.17*pick,'ring');
      for(const d of [-1,1])for(let i=0;i<2;i++){
        const j=x+d*(172+20*i+29*beat);
        g.save();g.globalAlpha=power;arc(j,y-82-i*24,j+43*d,y,j,y+87+i*24,gold,7);g.restore()
      }return
    }
    case 'agency':{
      const show=at(69.39,69.98),x=216+54*show,y=585-179*show;
      glow(x,y,322,'#6bdfcf87');
      phone(x,y,1.13+.46*show,-.18+.2*show,'agency');
      hand(-217,997,x-141-72*show,y+111,2.3);return
    }
    case 'jan':{
      const sr=at(70.53,71.48),fold=at(71.55,72.48);
      calendar(252-89*sr,414-127*sr,1.33-.4*sr,true);
      photo(402-112*sr,815-346*sr,1.19+.34*fold,.31-.19*sr-.1*fold,t>=71.57);
      hand(734,990,512-78*sr,863-295*sr,1.5);
      return
    }
    case 'helmet':{
      const fall=at(72.41,73.06),bounce=hit(t,73.24,.12)+.24*hit(t,73.59,.085);
      photo(269+43*s,374-38*s,1.29-.13*s,.11-.078*s,true);
      oval(259,706,151*fall,19*fall,'#1b13217c');
      helmet(203+144*fall-132*at(72.93,74.58),-96+732*fall-62*bounce,1.58,1.25*(1-fall)-.18+.16*bounce+.14*at(73.07,73.62));
      return
    }
    case 'reach':{
      const touch=at(86.36,86.99),away=at(87.75,88.87);
      const x=620-206*touch+29*at(87.02,87.59)+183*away;
      const y=765-276*touch+16*at(87.09,87.62)+161*away;
      hand(713,803-150*touch+179*away,x,y,1.68);
      arc(x+9,y-6,x-18,y-27,x-24+22*away,y-7,ink,12);
      glow(300,433,177,'#ffefb325');return
    }
    case 'question':
      oval(110,602,66,8,'#28132055');
      photo(111,532,.536,-.096);glow(126,521,124,'#ffde9316');return
    default:throw Error('No blocking for '+key)
  }
}
export async function castLayer(volume){
  document.fonts.add(await new FontFace('Lilita One','url('+new URL('../../../tools/fonts/LilitaOne.ttf',import.meta.url).href+')').load());
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1920;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.lineCap=g.lineJoin='round';g.imageSmoothingQuality='high';
  const act=direction(g,volume),a=illustrator(g,act);
  return (shot,f,c)=>{
    const {name,key}=shot,t=f/30;
    g.save();g.clearRect(0,0,1080,1920);
    act.start(shot,f);
    const plane=depth=>{
      const mag=c.f/(depth-c.z);
      g.setTransform(2,0,0,2,0,0);g.translate(c.cx,c.cy);g.rotate(c.roll);
      g.translate(-c.x*mag,-c.y*mag);g.scale(mag*depth/c.base,mag*depth/c.base);g.translate(-270,-480);
      return g.getTransform();
    };
    plane(depths[name]);lights(g,name,t,c.blur,plane);
    if(['feast','china','question','visitor'].includes(key)){
      plane(1.9);
      // Thin wisps of steam lift from the two hot dishes and unwind.
      for(let j=0;j<11;j++){
        const u=((t*.47+.128*j)%1+1)%1,x=(j%2?82:332)+39*cos(2*j)+17*sin(7*u+j),y=(j%2?752:799)-156*u;
        g.globalAlpha=.24*sin(u*PI);a.glow(x,y,15+29*u,'#fff9eba0');
      }
      g.globalAlpha=1
    }
    g.setTransform(2,0,0,2,0,0);g.save();g.translate(270+c.sx,480+c.sy);g.rotate(c.roll);
    g.scale(c.scaleActor,c.scaleActor);g.translate(-270,-480);
    (stages[key]||inserts)(g,a,act,key,t);
    g.restore();
    foreground(g,act,shot);
    g.restore();
    return canvas
  };
}
