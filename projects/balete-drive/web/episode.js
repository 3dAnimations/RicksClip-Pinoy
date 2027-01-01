// One performance clock for the picture. Captions are composited after dissolves.
import {prepareMotion} from './storyboard.js';

export const fps = 30;
export const frames = 3708;
const clamp = x => Math.min(1,Math.max(0,x));
export function ease(start,end,t) {
  const u=clamp((t-start)/(end-start));
  return u*u*(3-2*u);
}
export const hit=(t,at,decay=.3)=>t<at ? 0 : Math.exp((at-t)/decay);

// Word index, spoken anchor, lead in seconds, shot ID, dissolve length in frames.
// 16, 17 and 20 run continuously through their internal storyboard poses.
const plan = [
  [0,'Hi',.058,'01',0], [7,'White',.16,'02',10],
  [18,'Kapag',.14,'03',13], [41,'Alas-onse',.21,'04',9],
  [59,'Malalaking',.22,'05',12], [73,'Mula',.18,'06',12],
  [87,'Tatlong',.18,'07',9], [90,'Una',.14,'08',8],
  [99,'Pangalawa',.19,'09',10], [112,'Pangatlo',.17,'10',9],
  [120,'Ang',.15,'11',11], [135,'Alas-dose',.114,'12a',12],
  [142,'Malakas',.10,'12b',9], [148,'Sa',.12,'13',9],
  [158,'Hindi',.15,'14',12], [166,'At',.019,'15',8],
  [172,'Alas-dose',.089,'16',9], [182,'Bumigat',.12,'17',7],
  [190,'Hindi',.129,'18a',8], [199,'sa',.13,'18b',11],
  [206,'Alas-dose',.139,'19',10], [214,'Napatingin',.109,'20',7],
  [232,'Pinindot',.209,'21',7], [242,'humarurot',.01,'22',7],
  [247,'Alas-singko',.069,'23',18], [257,'Walang',.21,'24',10],
  [261,'Pero',.11,'25',11], [278,'Kaya',.119,'26',17]
];

export function timeline(words) {
  const shots=plan.map(([index,anchor,lead,id,blend])=>{
    const word=words[index];
    if (!word?.w.startsWith(anchor)) throw Error('Check audio anchor for '+id);
    return {id,shot:parseInt(id,10),start:Math.round((word.s-lead)*fps),blend};
  });
  return shots.map((shot,i)=>({...shot,end:shots[i+1]?.start??frames}));
}

// Distant lights through wet glass, canopy shadows and drifting foreground leaves.
// Everything is a function of the frame, including wind, so edits can be re-rendered out of order.
function atmosphere(g,n,t) {
  const outside=[1,4,5,6,7,8,11,13,15,19,22].includes(n);
  const dawn=n>=23&&n<=25;
  const drive=[3,4,8,9,12,16,17,18,21,22,26].includes(n);
  g.save();g.scale(2,2);
  g.globalCompositeOperation='screen';
  const x=(t*(drive?330:129)+n*69)%1180-320;
  const stripe=g.createLinearGradient(x-220,450,x+220,582);
  const rgb=dawn?'255,186,96':outside?'134,204,241':'255,189,111';
  const light=(p,v)=>stripe.addColorStop(p,'rgba('+rgb+','+v+')');
  light(0,0);light(.34,.017);light(.45,.068);light(.55,.038);light(.67,.063);light(1,0);
  g.fillStyle=stripe;g.fillRect(0,0,540,960);
  for(let i=0;i<14;i++){
    const ph=t*(drive?.54:.22)+i*2.317;
    const d=ph%1;
    const side=i%2?1:-1;
    const r=4+17*d+8*Math.sin(i)**2;
    const x=270+side*(175+176*d+42*Math.sin(t*1.6+i));
    const y=248+(i*197)%518+90*d*Math.cos(i*3.5)+22*Math.sin(ph*6.28);
    const b=g.createRadialGradient(x,y,r*.44,x,y,r);
    b.addColorStop(0,i%3?'#a2e4ff17':'#ffc5782f');b.addColorStop(.79,i%3?'#9ad2ff26':'#ffe7ac3b');b.addColorStop(1,'#ffecc000');
    g.fillStyle=b;g.globalAlpha=Math.sin(d*Math.PI)*.8;g.fillRect(x-r,y-r,2*r,2*r);
  }
  if(outside){
    g.globalCompositeOperation='source-over';
    for(let i=0;i<16;i++){
      const p=(t*(.14+(i%4)*.046)+i*.618)%1;
      const y=p*1160-135,side=i%2?1:-1;
      const x=270+side*(247+89*Math.sin(p*8+i*3.18)+52*Math.cos(t*1.27+i));
      g.save();g.translate(x,y);g.rotate(3.65*p+i+Math.sin(t*3+i));
      const r=(11+(i%5)*4)*(1+.49*Math.sin(t*5.2+i));
      g.scale(r,r*.42);g.globalAlpha=.78*Math.sin(p*Math.PI);
      g.beginPath();g.moveTo(-1.45,0);g.bezierCurveTo(-.25,-1.6,1,-.72,1.45,0);
      g.quadraticCurveTo(-.14,1.19,-1.45,0);
      g.fillStyle=i%3?'#03141b':'#486257';g.fill();
      g.strokeStyle='#6a8b83';g.lineWidth=.06;g.stroke();g.restore();
    }
  }
  g.restore();
}

export async function createEpisode(words) {
  const shots=timeline(words);
  const render=await prepareMotion(words);
  const output=document.createElement('canvas');
  output.width=1080; output.height=1920;
  const g=output.getContext('2d',{alpha:false});
  const glow=document.createElement('canvas');glow.width=180;glow.height=320;
  const light=glow.getContext('2d');
  function composite(shot,frame,alpha){
    const n=shot.shot,t=frame/fps;
    const plate=render(shot,frame);
    g.save();g.globalAlpha=alpha;
    if(n===2){g.drawImage(plate,0,0);g.restore();return;}
    const u=ease(shot.start,shot.end,frame);
    const clock=[4,12,16,19,23].includes(n),rule=n>=7&&n<=10;
    const mirror=[3,20,26].includes(n);
    const kick=hit(t,77.159,.24)+hit(t,78.899,.24)+hit(t,95.7,.19)+hit(t,98.139,.27);
    const pull=[4,8,11,14,22,23].includes(n);
    const amount=rule?.037:clock?.05:mirror?.125:n===5||n===6?.25:.106;
    const z=1.022+amount*(pull?1-u:u)+.009*Math.sin(t*2.6)**2+.035*kick;
    const roll=(clock||rule?.003:.009)*Math.sin(1.68*t+n)+kick*.012*Math.sin(42*t);
    const dx=Math.max(0,540*(z-1)-970*Math.abs(roll)-2);
    const dy=Math.max(0,960*(z-1)-555*Math.abs(roll)-2);
    const tx=Math.min(dx,clock?20:58)*(.68*Math.sin(t*1.31+n)+.27*Math.cos(t*2.7)+.05*Math.sin(t*44)*kick);
    const ty=clock?dy*.58:mirror?dy*.36+9*Math.sin(t*2.2):Math.min(dy,85)*(.57*Math.sin(t*1.24)+.23*Math.sin(t*3)+.16*Math.cos(48*t)*kick);
    g.translate(540+tx,960+ty);g.rotate(roll);g.scale(z,z);
    g.drawImage(plate,-540,-960);
    g.restore();
    // Bloom bright practicals and faces before captioning, leaving blacks intact.
    if([1,3,6,12,13,18,19,20,26].includes(n)){
      light.reset();light.clearRect(0,0,180,320);
      light.filter='brightness(.62) contrast(260%) blur(3px)';
      light.drawImage(plate,0,0,180,320);
      g.save();g.translate(540+tx,960+ty);g.rotate(roll);g.scale(z,z);
      g.globalAlpha=.4*alpha;g.globalCompositeOperation='screen';
      g.drawImage(glow,-540,-960,1080,1920);g.restore();
    }
    atmosphere(g,n,t);
  }
  return frame=>{
    g.clearRect(0,0,1080,1920);
    const index=shots.findLastIndex(s=>s.start<=frame+s.blend/2);
    const shot=shots[index];
    const mix=index===0?1:ease(-shot.blend/2,shot.blend/2,frame-shot.start);
    if(mix<1)composite(shots[index-1],frame,1);
    if(mix>0)composite(shot,frame,mix);
    return output;
  };
}
