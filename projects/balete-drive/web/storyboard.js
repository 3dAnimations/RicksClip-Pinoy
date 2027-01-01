// UL-001, R1. Original board times are retained for stills. episode.js drives the film.
// Each row specifies a still inside the planned shot, its spoken word and review label.
import { drawJosh, narratorStateAt } from '../../../../ricks-clip/characters/josh_brand.js';
import { drawPhilippinesMap } from '../../../assets/maps/ph_map.js';
import { drawKardo, drawArm, kardoSteer } from './cast.js';
import { drawLadyShot } from './lady.js';
import { paintMirror } from './mirror.js';
import { cabExterior } from './taxi.js';

export const panels = [
  ['01',1.1,'Josh','Si Josh sa Balete Drive'],
  ['02a',3.0,'White','Mula sa Pilipinas'],
  ['02b',4.4,'Drive','Papalapit sa Maynila'],
  ['02c',5.8,'City','Balete Drive, QC'],
  ['03a',7.2,'pumara','Bakante ang likod'],
  ['03b',9.8,'mirror','Isang iglap sa salamin'],
  ['04',12.3,'gabi','Pasok ng taxi'],
  ['05',16.4,'mansyon','Sa likod ng bakal'],
  ['06',21.0,'naka-puti','Babae sa ilalim ng balete'],

  ['07',23.6,'Tatlong','Sa waiting shed'],
  ['08',27.2,'hihinto','Unang bilin'],
  ['09',31.5,'rearview','Pangalawang bilin'],
  ['10',34.8,'tatanungin','Pangatlong bilin'],
  ['11',39.5,'laman','Naiwang bukas ang pinto'],
  ['12a',42.2,'Kardo','Night shift ni Mang Kardo'],
  ['12b',44.6,'wiper','Sa manibela'],
  ['13',48.1,'Nakayuko','Sa kanto ng balete'],
  ['14',53.0,'aircon','Biglang lumamig'],

  ['15',56.9,'dumilim','Anino sa likurang salamin'],
  ['16a',59.9,'bente-siyete','Nakaangat ang lock'],
  ['16b',62.7,'pumindot','Kusang sumara'],
  ['17a',64.0,'Bumigat','Bumigat ang taxi'],
  ['17b',65.8,'Tumakbo','Pabilis ang metro'],
  ['17c',67.5,'metro','Talon ng pamasahe'],
  ['18a',69.3,'sinilip','Diretso ang tingin'],
  ['18b',72.5,'dulo','May bumulong'],
  ['19',76.5,'poste','Sa gitna ng daan'],

  ['20a',79.3,'belo','Basang belo'],
  ['20b',79.4,'mata','Pagmulat sa salamin'],
  ['21a',83.9,'lock','Pindot sa lock'],
  ['21b',86.1,'manibela','Kapit sa manibela'],
  ['22',90.6,'Domingo','Palabas ng N. Domingo'],
  ['23',95.9,'gasolinahan','Liwanag ng umaga'],
  ['24',101.2,'tao','Walang pasahero'],
  ['25',108.5,'lace','Limang daliri at isang hibla'],
  ['26',115.6,'mirror','Bumalik sa babala'],
].map(([id,time,word,label])=>({id,time,word,label,shot:parseInt(id,10)}));

async function loadPhotos(folder) {
  const photos={};
  await Promise.all(['balete_entry','mansion_gate','balete_tunnel','waiting_shed','n_domingo_exit',
    'dawn_gas_station','taxi_fpv_windshield','taxi_meter_door','taxi_rearview','taxi_dawn'].map(async key=>{
    const img=new Image();
    img.src=new URL('./'+folder+'/bg_'+key+(key.startsWith('taxi')?'.png':'.jpg'),import.meta.url);
    await img.decode(); photos[key]=img;
    if(folder==='bg-hd' && (img.naturalWidth!==1080 || img.naturalHeight!==1920))
      throw Error('Expected full resolution plate: '+key);
  }));
  const font=new FontFace('Lilita One','url('+new URL('../../../../ricks-clip/tools/fonts/LilitaOne.ttf',import.meta.url)+')');
  document.fonts.add(await font.load());
  await document.fonts.ready;
  return photos;
}

export async function prepare() {
  const photos=await loadPhotos('bg');
  return i=>paint(panels[i],photos);
}

export async function prepareMotion(words) {
  const photos=await loadPhotos('bg-hd');
  const target=canvas(), reflection=canvas();
  const speech=words.slice(0,9).map(({w,s,e})=>({w,start:s,end:e}));
  const beats=[{t:0,preset:'wave',expr:'smile',L:'hang',R:'wave'},
    {t:1.32,preset:'explain',expr:'curious'}, {t:2.36,preset:'pointLeft',expr:'concern',lookX:-.65}];
  return (shot,frame)=>paint({...shot,time:frame/30},photos,{target,reflection,speech,beats});
}

function ease(a,b,t) {
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const mix=(a,b,u)=>a+(b-a)*u;

const W=540,H=960, gold='#ffce85', ink='#050c18';
function canvas(){
  const c=document.createElement('canvas');
  c.width=W*2; c.height=H*2; return c;
}

function paint(panel,bg,live) {
  const {id,time:t,shot:n,word}=panel;
  const c=live?.target??canvas(),g=c.getContext('2d');
  const episodeTime=live?t:undefined;
  const age=live?t-panel.start/30:0, u=live?ease(panel.start,panel.end,t*30):0;
  const cue=(a,b)=>live?ease(a,b,t):0;
  const pulse=(at,decay=.3)=>live&&t>=at?Math.exp((at-t)/decay):0;
  const wave=(freq,phase=0)=>live?Math.sin(freq*t+phase):0;
  const drift=live?t:0;
  g.reset();g.clearRect(0,0,c.width,c.height);g.scale(2,2);g.imageSmoothingQuality=live?'low':'high';g.lineCap=g.lineJoin='round';
  let seed=24131+n;
  const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  function path(d,color,stroke,w=1){
    const p=typeof d==='string'?new Path2D(d):d;
    if(color){g.fillStyle=color;g.fill(p);}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p);}
    return p;
  }
  function box(x,y,w,h,r,fill,stroke,lw){
    const p=new Path2D();p.roundRect(x,y,w,h,r);return path(p,fill,stroke,lw);
  }
  function oval(x,y,r,b,col,s,w){
    const p=new Path2D();p.ellipse(x,y,r,b,0,0,Math.PI*2);return path(p,col,s,w);
  }
  function ramp(top,bottom,...colors) {
    const f=g.createLinearGradient(0,top,0,bottom);
    colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
  }
  function halo(x,y,w,h,col) {
    g.save();g.translate(x,y);g.scale(1,h/w);
    const f=g.createRadialGradient(0,0,0,0,0,w);
    f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');
    oval(0,0,w,w,f);g.restore();
  }
  function text(s,x,y,size,col='#ffffff',font='sans-serif',max=480,weight='bold'){
    g.save();g.font=weight+' '+size+'px '+font;g.textBaseline='middle';g.textAlign='center';
    g.fillStyle=col;g.fillText(s,x,y,max);g.restore();
  }
  function plate(key,zoom=1,cx=270,cy=480,shade=0){
    const x=Math.max(W-zoom*W,Math.min(0,W/2-cx*zoom)),y=Math.max(H-H*zoom,Math.min(0,H/2-cy*zoom));
    g.drawImage(bg[key],x,y,W*zoom,H*zoom);
    if(shade){g.fillStyle='rgba(1,10,24,'+shade+')';g.fillRect(0,0,W,H);}
  }
  function camera(z,x,y,a,fn) {
    g.save();g.translate(270,480);g.rotate(a);g.scale(z,z);g.translate(-x,-y);fn();g.restore();
  }
  function rain(count=350,fast=1){
    for(let i=0;i<count;i++){
      const x0=rand()*560-10,y0=rand()*990-30,len=(3+rand()*16)*fast;
      const travel=drift*(370+len*29);
      const x=live?((x0-travel*.21+30000)%600)-30:x0;
      const y=live?(y0+travel+1010)%1010-35:y0;
      g.beginPath();g.moveTo(x,y);g.lineTo(x-len*.21,y+len);
      g.lineWidth=rand()*.8+.28;g.strokeStyle=i%5?'#c4efff29':'#d7eeff68';g.stroke();
    }
  }
  function droplets(num=760) {
    for(let i=0;i<num;i++){
      const x=rand()*540,y0=rand()*960,r=.27+rand()**5*2.6,h=r*(1+rand()*1.6);
      const y=live?(y0+drift*r*r*9+9*wave(2.7,x)+980)%980-10:y0;
      if(live && r<.85){g.fillStyle='#c4efff66';g.fillRect(x,y,r*1.6,h*2);continue;}
      oval(x,y,r,h,ramp(y-h,y+h,'#b5ebff5e','#011523a6','#c3f5ff78'));
      oval(x-r*.36,y-h*.4,r*.39,r*.27,'#fffbebb8');
    }
  }
  function wipers(angle){
    for(const x of [103,372]){
      g.save();g.translate(x,555);g.rotate(angle);
      path('M0 12L1 -176L-9 -181',null,'#050d18',6);
      path('M-13 -69L-9 -302',null,'#080f19',8);
      path('M-9 -75L-6 -301',null,'#5a808c',1.5);g.restore();
    }
  }
  function lady(x,y,h,a=1,opts={}){
    g.save();g.translate(x,y);g.globalAlpha=a;
    drawLadyShot(g,n,{t:live?t:t%4,scale:h/862,...opts});g.restore();
  }
  function wetReflection(y,h,opacity,stretch,blur,rimGlow){
    // Blur the finished silhouette once. Filtering each lace stroke is very slow.
    const layer=live?.reflection??canvas(),r=layer.getContext('2d');
    r.reset();r.clearRect(0,0,layer.width,layer.height);r.scale(2,2);r.translate(270,700);
    drawLadyShot(r,n,{t:live?t:t%4,scale:h/862,shadow:false,rimGlow});
    g.save();g.translate(260,y);g.scale(1,-stretch);g.globalAlpha=opacity;
    g.filter='blur('+blur+'px)';g.drawImage(layer,-270,-700,540,960);g.restore();
  }
  function stamp(label) {
    g.save();g.shadowColor='#030b17';g.shadowBlur=10;
    box(28,54,160,42,7,'#030917d9','#d7edf56b');
    oval(46,75,4,4,'#f08961');
    text(label,115,76,21,'#fff6e5','monospace',121);
    g.restore();
  }
  function rule(num,...lines){
    const top=num===0 ? 583 : num===1 ? 265 : num===2 ? 505 : 192;
    g.save();g.shadowColor=ink;g.shadowBlur=32;
    if(live){
      const enter=ease(0,.29,age);
      g.translate(0,28*(1-enter));g.globalAlpha=enter;
    }
    box(0,top-114,540,306,0,ramp(top-114,top+192,'#01061000','#040b17da','#020715e6','#01061000'));
    g.letterSpacing='4px';text(num?'BILIN 0'+num:'BALETE DRIVE',270,top,19,gold,'sans-serif');
    g.letterSpacing='0px';
    for(let j=0;j<lines.length;j++) text(lines[j],270,top+49+45*j,num?43:57,'#fff8ec','"Lilita One"',465,'normal');
    g.restore();
  }
  function mirror(shot,zoom=1,options={}){
    const plate=live?.reflection??canvas();
    paintMirror(plate,drawLadyShot,{shot,t:1.2,episodeTime,streetPlate:bg.balete_tunnel,seats:bg.taxi_rearview,...options});
    camera(zoom,270,480-(zoom-1)*161,0,()=>g.drawImage(plate,0,0,540,960));
  }
  function cabBack(dawn) {
    plate(dawn?'dawn_gas_station':'balete_tunnel',1.09,270,503,.14);
    g.save();g.filter='blur(16px)';g.drawImage(c,-6,-6,W+12,H+12);g.restore();
    box(0,0,W,H,0,dawn?'#edb78838':'#092641a0');
    for (let y=160;y<530;y+=32) path('M0 '+y+'q289 -23 540 1',null,'#07162963',1.3);
    droplets(1140);
    plate(dawn?'taxi_dawn':'taxi_rearview');
  }

  function rosary(x,y){
    g.save();g.translate(x,y);g.rotate(.094+.12*wave(4.85)+.33*pulse(98.139,.85)*wave(11));
    path('M-6 0Q-10 38 0 90Q11 27 7 0M0 90V138',null,'#9d8054',1.9);
    for(let j=0;j<17;j++){
      const y=8*j,dx=Math.max(0,(90-y)*.095);
      for(const k of dx>2?[-dx,dx]:[0])oval(k,y,3.4,3.8,'#794729','#c5965d',.85);
    }
    path('M-2 133h4v9h9v4h-9v17h-4v-17h-9v-4h9Z','#9b6640','#f4c788',1.2);
    g.restore();
  }

  function wheel(x,y,r,angle=0) {
    g.save();g.translate(x,y);g.scale(r/154,r/154);g.rotate(angle);
    oval(0,0,154,154,null,'#030b12',30);
    oval(0,0,154,154,null,'#233447',21);
    oval(0,0,161,161,null,'#6e8c9b',2.4);
    oval(0,0,147,147,null,'#0c1c25',4);
    path('M-147 -24L-49 -26Q0 -55 49 -26L147 -24L144 18L58 26L26 149H-26L-58 26L-144 18Z',ramp(-24,123,'#32475a','#091525','#172a36'),'#07101c',5);
    path('M-134 -17L-62 -14 M134 -17L62 -14 M-35 72L-15 139H15L35 72',null,'#a3b5bf',5);
    oval(0,0,62,58,ramp(-54,48,'#2c4353','#0e1823'),ink,4);
    oval(0,-7,25,17,'#0b1421','#8da8b5',3);
    path('M-15 -4L0 -16L15 -4L0 4Z',null,'#b6c3c5',2);
    for (const s of [-1,1])for(let j=0;j<3;j++)box(s*(78+j*16)-6,-7,12,15,2,'#070e17','#5e7683',1);
    g.restore();
  }
  const arm=(side,from,to,action='grip',width=65,aim)=>drawArm(g,{side,from,to,action,width,t,aim,episodeTime,
      minutes:n>=23?308:n>=19?43:n>=16?27:14});
  function windshield(kind) {
    const fast=kind==='speed', whisper=kind==='whisper',swerve=n===21?cue(98.64,99.82):0;
    const reach=n===21?cue(97.49,98.12)*(1-cue(98.35,98.94)):0;
    const pass=wave(2.4,.22);
    plate('balete_tunnel',1.15+.23*u+swerve*.21,270+24*pass-33*swerve,579-20*u,.2);
    if(live){
      for(const side of [-1,1])for(let j=0;j<4;j++){
        const p=((t*(fast?.78:.42)+j*.25)%1)**2;
        const x=270+side*(51+253*p), y=435-283*p;
        halo(x,y,20+p*102,14+p*68,side>0?'#ffb66682':'#94f6ff7d');
        halo(x,482+p*137,14+p*53,14+p*107,side>0?'#ffad6048':'#94f6ff4c');
      }
    }
    if(fast) {
      for(let j=0;j<57;j++){
        const r=live?(.1+(rand()+3*t)%1):1;
        const x=268+(rand()*620-308)*r,y=393+(rand()*750-393)*r;
        path('M'+x+' '+y+'l'+((x-268)*.47)+' '+((y-393)*.46),null,j%3?'#d8eeff35':'#fedaab61',.5+rand()*2);
      }
    }
    rain(250,fast?3:1);droplets(965);
    wipers(live?.17+.99*Math.cos(Math.PI*(t-58.8)/.68):fast?-.34:kind==='lock'?.69:1.12);
    plate('taxi_fpv_windshield');
    // Clean opaque badge so NO SMOKING never collides with underlying plate border
    box(418,610,76,18,3,'#d7dedc','#1b2530',1.4);
    text('NO SMOKING',456,619,8,'#121824','sans-serif',66);
    text('km/h',294,721,8,'#a1d9ee');
    text('0'+(live?Math.round(39+43*swerve+2*pass):fast?'82':'39'),222,742,11,'#082538','monospace');
    box(318,172,198,78,22,ink,'#63788a',3);
    box(325,179,184,64,17,ramp(179,243,'#496877','#162a3a','#060d1b'));
    box(396,124,14,54,4,ink);
    for(const x of [331,466]) box(x,211,38,31,9,'#0a1722','#485a70',1);
    rosary(469,248);
    if(whisper) {
      // Properly mounted exterior wing mirror housing + A-pillar stalk off left edge
      path('M-18 418 L34 414 L34 466 L-18 482 Z','#0c1623','#3c5464',3);
      path('M-12 340 Q88 326 176 346 Q188 352 186 382 L179 456 Q175 480 152 484 Q56 490 -12 478 Z','#0a121e','#486375',3.2);
      path('M-8 346 Q86 333 171 352',null,'#95b8c980',1.8);
      const glass=box(-8,350,180,126,22,'#060d18','#6b889a',3.2);
      g.save();g.clip(glass);
      box(-8,350,180,126,22,ramp(350,476,'#2b4656','#112434','#060e18'));
      halo(34,394,76,58,'#ffaa579e');
      // Ghostly veiled profile/shoulder peeking past the taxi flank
      lady(102+52*(1-cue(84.93,86.24))*Number(!!live),690,408,live?.94*cue(85.0,86.22):.94,{flip:1,shadow:false,rimGlow:.74});
      path('M-8 350 L172 350 L172 396 L-8 438 Z','#b4e8ff14');
      g.restore();
      path('M2 356 Q72 346 164 356',null,'#b5d7e655',1.5);
      // Cold whisper breath curling across the dashboard near Mang Kardo's left shoulder
      for(let j=0;j<8;j++) halo(168+j*28+77*wave(2,j*.17),430+rand()*52+32*wave(3,j*.6),95,46,'#dff9ff1d');
    }
    // Independent lock button and wheel so each hand can touch its own prop.
    box(418,558,72,38,8,'#0d1522','#647897',2);
    box(447,574,15,13,2,'#ff775f');
    path('M450 574v-4a4.5 4.5 0 0 1 9 0v4',null,'#ff775f',3);
    const a=live?.08+.061*wave(4.8)-.69*swerve+.14*swerve*wave(10):fast?-.6:.08;
    if(n===21 && live){
      g.save();g.globalAlpha=pulse(98.139,.32);
      halo(454,576,115,88,'#ff6049ef');g.restore();
    }
    wheel(232,774,174,a);
    if(live){
      const grip=angle=>[232+174*Math.cos(angle+a),774+174*Math.sin(angle+a)];
      arm('left',[4,1002],grip(-2.68),'grip',71);
      const right=grip(-.59);
      arm('right',[517-54*reach,1001],[mix(right[0],455,reach),mix(right[1],575,reach)-12*Math.sin(reach*Math.PI)],
        reach>.54?'press':'grip',72);
      return;
    }
    arm('left',[4,1002],fast?[61,741]:[80,689],'grip',71);
    if(kind==='lock')arm('right',[456,1039],[455,575],'press',68);
    else arm('right',[517,1001],fast?[333,631]:[383,687],'grip',72);
  }
  function driver(scared){
    cabBack(false);
    const h=scared?1250:992, y=scared?1371:1178, x=scared?252:270;
    const hand=y-.597*h, r=h*.143;
    drawKardo(g,{x,y,height:h,t,episodeTime,mood:scared?'scared':'tired',driving:true,minutes:scared?27:14});
    wheel(x,hand+.41*r,r,kardoSteer(episodeTime));
    box(0,777,540,220,0,ramp(777,960,'#051420a6','#04101b'));
    g.save();g.globalAlpha=.44;droplets(520);g.restore();
    path('M-25 0H186L56 806H-39Z M203 0H228L100 790H79Z','#a8e2ff0a');
    halo(488+68*wave(3),405+94*wave(3),159,331,'#ffac452e');
  }

  function fare(value) {
    // Seven-segment LEDs stay sharp in the macro shots.
    box(56,410,252,60,3,'#160609dc');
    g.save();g.shadowColor='#ff240d';g.shadowBlur=11;
    text('₱',85,441,34,'#ff6551','sans-serif',30);
    const nums=String(value)+'.00';
    let x=281;
    for (const ch of [...nums].reverse()) {
      if(ch==='.'){oval(x+12,458,2.8,2.8,'#ff5a42');x-=11;continue;}
      const segs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][Number(ch)];
      g.save();g.translate(x,441);g.transform(1,0,-.09,1,0,0);
      ['M-8 -19h16','M10 -16v13','M10 3v13','M-8 19h16','M-10 3v13','M-10 -16v13','M-8 0h16'].forEach((s,i)=>{
        const on = segs.includes('abcdefg'[i]);
        g.shadowBlur = on ? 9 : 0;
        g.shadowColor = on ? '#ff240d' : 'transparent';
        path(s,null,on?'#ff6f5c':'#240808',on?4.4:3.2);
      });
      x-=32;g.restore();
    }
    g.restore();
    text('TAXIMETER',96,392,10,'#e1e6e4');
    text('FARE',271,392,10,'#fac3ae');
    for(const [i,label] of ['ON','HOLD','ADD','SET','END'].entries())text(label,86+i*48,502,8,'#0c1927');
  }
  function door(value,down=false){
    plate('mansion_gate',1.45,283,647,.2);
    g.save();g.filter='blur(10px)';g.drawImage(c,-5,-5,550,970);g.restore();
    rain(280);droplets(1250);
    plate('taxi_meter_door');
    fare(value);
    // Recessed dark door-sill grommet/socket so the lock peg sits inside the trim
    oval(436,403,18,6,'#040a13','#384d5e',1.4);
    oval(436,403,10,3.2,'#010408');
    const depth=live?(n===17?1:n===16?cue(76.36,76.45):0):Number(down);
    const tip=342+depth*49;
    box(430,tip,12,403-tip,5,ramp(tip,403,'#9bb0bc','#556b7a','#22303c'),ink,1.8);
    box(425,tip-6,22,16,5,ramp(tip-6,tip+10,'#7990a5','#152335','#030b17'),ink,1.5);
    if(depth<.6) box(430,tip+23,12,10,2,'#ed6d4d');
    else {
      g.save();
      if(live)g.globalAlpha=pulse(76.43,.19);
      halo(434,395,61,61,'#ff683c46');
      path('M417 379l-14 -17M444 369l8 -20 M452 379l19 -9',null,'#ffe6b5dc',3);
      g.restore();
    }
  }

  function rearEvidence() {
    // Translucent fogged-glass condensation handprint (soft cleared mist, no hard cartoon outline)
    g.save();g.translate(268,332);g.rotate(-.16);
    if(live)g.globalAlpha=cue(110.58,111.32);
    g.save();g.filter='blur(3.2px)';
    const smudge=(x,y,rx,ry,a=0,alpha=.68)=>{
      g.save();g.translate(x,y);g.rotate(a);
      const rg=g.createRadialGradient(0,-ry*.12,2,0,0,Math.max(rx,ry));
      rg.addColorStop(0,'rgba(222,248,255,'+alpha+')');
      rg.addColorStop(.55,'rgba(178,224,238,'+(alpha*.56)+')');
      rg.addColorStop(1,'rgba(155,205,222,0)');
      oval(0,0,rx,ry,rg);
      g.restore();
    };
    // Palm heel, metacarpal ridge, and thumb ball
    smudge(-2,10,56,48,.05,.62);
    smudge(-24,34,34,32,-.18,.58);
    smudge(24,30,30,28,.18,.52);
    smudge(0,-18,46,20,-.02,.46);
    // Five finger pads + soft mid-shaft condensation smears
    for(const [x,y,rx,ry,a] of [
      [-68,-12,13,34,-.78],
      [-41,-76,12,40,-.21],
      [-9,-98,12.5,45,-.05],
      [25,-88,12,41,.11],
      [56,-62,10.5,33,.25],
    ]){
      smudge(x,y,rx,ry,a,.64);
      smudge(x,y-ry*.48,rx*.9,ry*.42,a,.78);
    }
    g.restore();
    // Subtle dark palm crease hints showing through the wiped glass
    g.save();g.filter='blur(1.8px)';
    path('M-34 -2Q2 -16 34 -4 M-22 36Q0 18 28 12',null,'rgba(36,64,84,0.12)',2.6);
    g.restore();
    // Delicate natural condensation rivulets tapering downward (no lollipop drops)
    for(const [x,y,full,w] of [[-46,42,66,2.2],[-16,58,108,2.8],[12,62,82,2.1],[34,44,54,1.9]]){
      const len=live?full*(.1+.9*cue(111.3,113.8+w*.35)):full;
      const dg=g.createLinearGradient(x,y,x-4,y+len);
      dg.addColorStop(0,'rgba(220,247,255,0.58)');
      dg.addColorStop(.82,'rgba(210,242,255,0.34)');
      dg.addColorStop(1,'rgba(225,250,255,0.68)');
      path('M'+x+' '+y+' Q'+(x-2)+' '+(y+len*.5)+' '+(x-4)+' '+(y+len),null,dg,w);
      oval(x-4,y+len+1,w*1.15,w*1.9,'rgba(222,248,255,0.62)');
    }
    g.restore();
    // Snagged corner of ivory scalloped Filipiniana lace draped cleanly over the left headrest seam
    g.save();g.translate(132,462);g.rotate(.08+.021*wave(4));
    if(live)g.globalAlpha=cue(112.74,113.47);
    g.shadowColor='rgba(4,10,18,0.62)';g.shadowBlur=7;g.shadowOffsetY=3;
    const laceShape=new Path2D('M-34 8 Q-12 -4 14 2 Q28 24 22 52 Q16 74 4 86 Q-6 78 -12 58 Q-20 34 -34 8 Z');
    path(laceShape,ramp(-10,88,'rgba(255,250,235,0.88)','rgba(232,226,208,0.72)'),'rgba(255,253,245,0.9)',1.2);
    g.save();g.clip(laceShape);
    for(let i=-40;i<40;i+=8){
      path('M'+i+' -8 L'+(i+38)+' 92',null,'rgba(175,184,186,0.45)',.8);
      path('M'+(i+38)+' -8 L'+i+' 92',null,'rgba(175,184,186,0.45)',.8);
    }
    g.restore();
    // Scalloped trim edge along the right border of the torn lace scrap
    for(let i=0;i<6;i++){
      const sx=24-i*3.4, sy=12+i*12;
      oval(sx,sy,4.2,4.2,null,'rgba(255,252,240,0.9)',1.1);
    }
    // Two delicate wispy silk threads curling down onto the dark leather headrest
    g.shadowBlur=2;
    path('M4 86 C-2 108 10 124 2 146',null,'rgba(255,250,236,0.84)',1.25);
    path('M-3 79 C-14 102 -8 122 -18 136',null,'rgba(255,250,236,0.68)',0.95);
    g.restore();
  }

  switch(n) {
    case 1:
      plate('balete_entry',1,270,480,.18);
      rain(230);halo(265,734,265,165,'#ffc47656');
      oval(318,798,136,16,'#030c16a0');
      g.save();g.translate(316-19*u,800-8*u);g.scale(.78,.78);
      drawJosh(g,live?narratorStateAt(t,{beats:live.beats,words:live.speech,seed:1}):{expr:'smile',L:'hang',R:'wave',wavePhase:.44});g.restore();
      break;
    case 2:
      drawPhilippinesMap(g,{progress:live?Math.min(1,Math.max(0,(t-3.24)/3.89)):{'02a':0,'02b':.6,'02c':1}[id]});
      break;
    case 3: case 26:
      mirror(id==='03a'?0:n,live?1+.08*wave(1.45)*.5+.07+.13*pulse(n===3?13.33:122.759):1,{scale:1.96});break;
    case 4:
      plate('balete_entry',1.21,228,515,.1);
      cabExterior(g,{episodeTime,x:live?172+147*u:258,y:live?609+167*u:732,w:live?143+322*u:397,front:true});rain();stamp('11:55 PM');break;
    case 5:
      plate('mansion_gate',1.07,267,460,.18);
      g.save();g.translate(49*wave(1.2),0);
      if(live)g.globalAlpha=1-cue(27.82,28.22);
      path('M249 569Q250 529 267 521Q256 491 276 487Q294 492 283 518L304 571Z','#040b1482');
      g.restore();
      for(let i=0;i<3;i++)box(250+i*18,484,4,95,1,'#102432');
      halo(467,473,115,115,'#ff994741');
      if(live){g.save();g.globalAlpha=.38+.55*(pulse(27.82)+pulse(28.54)+pulse(29.05));
        halo(434,412,375,490,'#ffb46d91');g.restore();}
      rain(540);break;
    case 6:
      plate('balete_tunnel',1,270,480,.23);
      // Soft wet-asphalt reflection + contact AO right below her hem
      g.save();if(live)g.globalAlpha=cue(32.1,33.65);
      halo(260,618,44,12,'#03091499');
      wetReflection(606,178,.18*g.globalAlpha,.26+.02*wave(6),3,.38);
      lady(260,604,178,live ? .84*cue(32.1,33.65):.74);g.restore();rain(415);break;
    case 7:
      plate('waiting_shed',1,270,480,.16);rain(630);
      rule(0,'Tatlong bilin');break;
    case 8:
      plate('balete_tunnel',1.31,262,373,.18);
      cabExterior(g,{episodeTime,x:270+96*u,y:live?824-131*u:762,w:live?376-215*u:235});rain(270);rule(1,'Huwag hihinto','sa tapat ng balete.');break;
    case 9:
      mirror(live?9:0,1.16,{fog:.67+.13*wave(3)});rule(2,'Huwag tumingin','sa rearview mirror.');break;
    case 10:
      door(45);rule(3,'Huwag itanong kung','saan siya bababa.');break;
    case 11:
      camera(1.16,270,520,-.057,()=>{
        plate('mansion_gate',1,270,480,.32);
        cabExterior(g,{episodeTime,x:291,y:730,w:397,door:true});rain(400);
      });break;
    case 12:
      if(id==='12a'){driver(false);stamp('12:14 AM');}
      else windshield('steady');
      break;
    case 13:
      g.save();
      if(live)g.translate(26-59*u,0);
      plate('waiting_shed',live?1.29:1.12,287,484,.29);
      halo(372,523,155,258,'#f9da9077');
      halo(370,702,52,11,'#040a149e');
      lady(370,699,345,live?cue(62.45,63.59):1,{flip:-1,headTilt:10+cue(64.8,65.48)*7});g.restore();
      rain(440);droplets(410);
      // Interior passenger window A-pillar + door sill rim highlight (reads as cab interior, not black blob)
      path('M0 0H77L23 758Q159 708 540 763V960H0Z',ramp(706,960,'#0e1f30','#07121f','#030912'),ink,5);
      path('M28 750 Q168 712 540 765',null,'#5d83965c',3);
      path('M40 747L351 676',null,ink,8);break;
    case 14:
      camera(1.29,223,562,.035,()=>{
        door(45);
        g.save();if(live)g.globalAlpha=cue(69.5,70.39);
        for(let j=0;j<12;j++)halo(125+rand()*120+44*wave(3,j),518+rand()*222+54*wave(3,j*.4),117,88,'#b4f5ff36');
        g.restore();
        const reach=live?cue(68.52,69.98)-.24*cue(70.43,70.81):1;
        arm('right',[420,1028],[mix(321,188,reach),mix(977,619,reach)+4*wave(13)],'point',61);
      });break;
    case 15:
      plate('balete_tunnel',1.12,270,500,.34);cabExterior(g,{episodeTime,x:270-14*u,y:735-46*u,w:407-48*u,haunted:true});rain(500,1.3);break;
    case 16:
      if(live){
        const closer=cue(74.58,76.35), jolt=pulse(76.444,.18);
        camera(1.48+.24*closer+.064*jolt,346+16*closer,447-19*closer+6*jolt,.012-.05*closer,()=>door(45));
        stamp('12:27 AM');
        const recoil=cue(76.45,76.78)-.63*cue(77.25,78.72);
        arm('right',[499,1026],[340-23*recoil,1082-491*recoil+7*wave(15)],'flinch',92);
        break;
      }
      if(id==='16a'){
        camera(1.59,360,444,.012,()=>door(45));stamp('12:27 AM');
      }else{
        camera(1.75,368,433,-.048,()=>door(45,true));
        arm('right',[499,1026],[324,621],'flinch',92);
      }break;
    case 17: {
      if(live){
        const change=[80.309,80.669,81.009,81.229].filter(at=>t>=at).length;
        const value=[65,85,110,140,180][change];
        const focus=cue(78.91,81.42), fall=pulse(78.899,.31)*wave(21);
        camera(1.16+.89*focus,236-53*focus,500-69*focus+20*fall,-.025+.053*wave(2.6),()=>door(value,true));
        g.save();g.globalAlpha=cue(80.25,81.56);halo(244,504,345,170,'#ff200e41');g.restore();
        break;
      }
      const v={'17a':65,'17b':110,'17c':180}[id];
      const [z,x,y,a]=v===65?[1.19,233,490,-.023]:v===110?[1.68,178,444,.054]:[2.08,180,430,-.015];
      camera(z,x,y,a,()=>door(v,true));
      if(v===180)halo(255,515,343,122,'#ff200e33');
      break;
    }
    case 18:
      if(id==='18a')driver(true);else windshield('whisper');break;
    case 19:
      camera(1.14,265,490,-.044,()=>{
        plate('balete_tunnel',1,270,480,.39);halo(270,444,204,357,'#9eeaff75');
        const light=live ? Math.min(1,.08+.91*cue(90.58,90.77)+.6*pulse(90.069,.055)+.55*pulse(90.219,.06)):1;
        g.save();g.globalAlpha=light;
        // Wet-asphalt ambient occlusion shadow + subtle shimmering gown reflection
        halo(260,720,98,20,'#020812bb');
        wetReflection(715,496,.22*light,.22+.014*wave(7),4,.6);
        lady(260,712,496,light,{rimGlow:.88});g.restore();rain(516);
        if(live){
          g.save();g.globalAlpha=.45*(pulse(90.069,.065)+pulse(90.219,.075)+pulse(90.66,.19));
          halo(260,267,465,731,'#c8effff5');g.restore();
        }
      });
      stamp('12:43 AM');break;
    case 20:
      if(live){
        const reveal=cue(92.7,95.52);
        mirror(20,1.02+.14*reveal+.22*cue(95.64,95.84)+.075*pulse(95.7,.21),{t:age,scale:2.03});
        break;
      }
      mirror(20,id==='20a'?1.12:1.28,{t:id==='20a'?.16:.26,scale:2.03});break;
    case 21:
      if(live){
        const jerk=cue(98.55,99.87);
        camera(1.04+.11*jerk,270-7*jerk,480+11*jerk,-.072*jerk,()=>windshield(t<98.78?'lock':'speed'));
        break;
      }
      if(id==='21a')windshield('lock');
      else camera(1.12,263,486,-.092,()=>windshield('speed'));
      break;
    case 22:
      plate('n_domingo_exit',1,270,480,.14);
      // Offset left of the TAXI roof sign so she stands cleanly on the distant wet lane
      halo(210,592,28,8,'#03091499');
      lady(210,588,116,.74,{rimGlow:.68});
      cabExterior(g,{episodeTime,x:live?391-320*u:292,y:live?638+212*u:742,w:live?159+478*u:390,front:true,spray:true,flip:-1});rain(428,1.6);break;
    case 23:
      plate('dawn_gas_station');cabExterior(g,{episodeTime,x:254+253*cue(105.61,103.01),y:759+54*cue(105.61,103.01),w:327+75*cue(105.61,103.01),dawn:true,flip:-1});
      halo(206,355,445,600,'#ffb56326');stamp('05:08 AM');break;
    case 24:
      cabBack(true);
      if(live){
        const sweep=cue(107.45,108.78);
        arm('left',[55,1000],[128+47*sweep,927-234*cue(107.24,107.55)+11*wave(5)],'torch',73,
          t<107.49?[130,865]:[91+358*sweep,497-114*Math.sin(Math.PI*sweep)]);
      }else arm('left',[55,1000],[152,683],'torch',73,[359,506]);
      break;
    case 25:
      camera(1.37+.2*cue(112.68,114.2),262-69*cue(112.68,114.2),404+38*cue(112.68,114.2),-.019,()=>{
        cabBack(true);box(0,131,540,392,0,ramp(130,520,'#91cbda66','#225174b8','#52859b35'));
        rearEvidence();
      });
      if(live){
        const reach=cue(108.95,109.66),wipe=cue(109.68,110.38),back=cue(110.4,111.32);
        arm('right',[507,1006],[428-284*wipe+313*back,1037-623*reach-90*Math.sin(Math.PI*(wipe+back))+88*back+567*cue(111.91,113.11)],'wipe',66);
      }else arm('right',[507,1006],[428,542],'wipe',66);
      break;
    default: throw Error('No artwork for '+id);
  }
  if(n!==2){
    const shade=g.createRadialGradient(270,455,164,270,470,571);
    shade.addColorStop(0,'#02071000');shade.addColorStop(.74,'#0208193a');shade.addColorStop(1,'#00040eb0');
    box(0,0,W,H,0,shade);
  }
  if(live)return c; // The film uses the timed ASS after compositing.
  // Match the one-word caption's final baseline, font and safe zone.
  g.save();g.font='54px "Lilita One"';g.lineJoin='round';g.lineWidth=10;
  g.textAlign='center';g.textBaseline='middle';g.strokeStyle='#050917';
  g.shadowColor='#030719df';g.shadowBlur=11;g.shadowOffsetY=5;
  g.strokeText(word,270,840,459);g.shadowColor='transparent';
  g.fillStyle=[6,13,16,17,19,20,25].includes(n)?gold:'#fffcf4';g.fillText(word,270,840,459);
  g.restore();
  return c;
}

