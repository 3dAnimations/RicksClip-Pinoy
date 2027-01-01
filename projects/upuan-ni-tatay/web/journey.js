// Focus on the point of contact. Arms are solved back from the joined hands,
// votive and slippers. The head, knees and shoulders can then move independently.
import {rick} from './toon.js';
import {CAST} from '../upuan-ni-tatay_cast.js';
import {ramp} from './acting.js';

const {sin,cos,PI,hypot}=Math;
const ink='#2b1f1c';
const mix=(a,b,u)=>a+(b-a)*u;
const blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
const blink=(t,...cues)=>cues.some(c=>Math.abs(t-c)<.052);
const beat=(t,center,width)=>Math.exp(-(((t-center)/width)**2));

// Feet operate in ground space. All upper-body targets use shoulder space.
function rig(g,art,id,x,ground,k,{lean=0,sway=0,bend=0,stride=0,travel=0,side=0,kneel=0}={}){
  const kid=id==='isko', pelvis=kid?175:255;
  const c=cos(lean),s=sin(lean),dx=sway+travel*7*cos(stride);
  const dy=-pelvis+bend+travel*10*cos(2*stride);
  const local=(u,v)=>[dx+u*c-(v+pelvis)*s,dy+u*s+(v+pelvis)*c];
  const world=(u,v)=>{
    const [px,py]=local(u,v);return [x+px*k,ground+py*k]
  };
  const body=([px,py])=>{
    const a=(px-x)/k-dx,b=(py-ground)/k-dy;
    return [a*c+b*s,-pelvis+b*c-a*s]
  };
  const stance={
    apply(ctx){ctx.translate(dx,dy);ctx.rotate(lean);ctx.translate(0,pelvis)},
    drawLegs(){
      art.oval(0,2,79+travel*13,14,'#21172342');
      for(const d of [-1,1]){
        const phase=stride+(d===1?PI:0);
        const lift=Math.max(0,-sin(phase))*travel;
        const tip=travel*cos(phase);
        const fx=d*(30+.14*bend)+side*tip*51+6*tip+6*kneel;
        const fy=-6-44*lift+tip*11*(1-Math.abs(side))-8*kneel;
        const [hx,hy]=local(d*22,-pelvis-11);
        const kneeX=mix((hx+fx)/2+d*(4+.47*bend)+lift*(d*16+side*18),14*d,kneel);
        const kneeY=mix((hy+fy)/2-12*lift,-5,kneel);
        art.line([[hx,hy],[kneeX,kneeY],[fx,fy]],ink,12.3);
        art.oval(fx+d*8+side*7,fy,21+1.9*tip,9.8+2*lift,ink,null,0,-side*lift*.45)
      }
    }
  };
  function arm(d,aim,bias=-d){
    const a=[d*(kid?54:58),kid?-293:-428],b=body(aim);
    const vx=b[0]-a[0],vy=b[1]-a[1],h=hypot(vx,vy)||1;
    const dElbow=Math.min(62,Math.sqrt(Math.max(0,78**2-h**2/4))*.73+5);
    // Bend out from the silhouette while leaving the hand at the prop.
    const normal=bias;
    const elbow=[(a[0]+b[0])*.5-normal*vy/h*dElbow,(a[1]+b[1])*.5+normal*vx/h*dElbow];
    return art.arm(a,elbow,b)
  }
  function draw(expr,opts={}){
    art.move(x,ground,k,0,()=>rick(g,CAST[id],{weight:1.12,stance,expr,...opts}))
  }
  return {world,body,draw,arm}
}

function doorstep(g,a,act,key,t){
  const r=(start,end)=>ramp(t,start,end);
  if(key==='look'){
    // Four steps, then Isko lowers the slippers toward the threshold.
    const u=r(33.69,35.52),kneel=r(35.44,36.45);
    const step=2*PI*(t-34.09)/.87;
    const travel=(1-r(35.35,35.6))*r(33.57,33.92);
    const x=130+237*u,ground=814-29*u,k=.89-.065*u;
    const boy=rig(g,a,'isko',x,ground,k,{
      lean:.125*travel-.32*kneel,sway:6*travel-11*kneel,bend:106*kneel,
      stride:step,travel,side:1
    });
    const center=blend(boy.world(-73+17*sin(step)*travel,-159+15*cos(step)*travel),[275,731],kneel);
    const angle=-.29+.21*sin(step)*travel+.29*kneel;
    function grip(d){
      return [center[0]+d*26*cos(angle)+12*sin(angle),center[1]+d*26*sin(angle)-12*cos(angle)]
    }
    boy.draw(t<35.44?'hope':'wait',{
      look:1-1.85*r(35.19,35.67),headTilt:7*travel-11*kneel+2*sin(2*step)*travel,
      L:boy.arm(-1,grip(-1)),R:boy.arm(1,grip(1)),blink:blink(t,34.68,35.54)
    });
    a.move(...center,1,angle,()=>a.shoes(0,0,.79));
    for(const d of [-1,1])a.oval(...grip(d),10,10,ink);
    return
  }
  if(key==='shoes'){
    // The first slipper lands on the first tap. Turn its mate inward on the second.
    const down=1-r(36.28,36.65),put=r(36.73,37.66),release=r(37.68,38.45);
    const d=act.slipper()||{x:0,y:0,r:.07};
    const origin=[270+17*down,558-94*down];
    a.oval(270,607,145,39,'#3312192a');
    a.shoes(...origin,1.85,true);
    const left=[origin[0]-68,origin[1]-14];
    const right=[origin[0]+1.85*(36+d.x)+12*sin(d.r),origin[1]+1.85*d.y+6];
    const free=r(36.67,37.19);
    const lh=blend(left,[-68,164],free),rh=blend(right,[615,271],release);
    a.hand(-120,135,...lh,1.48);a.hand(668,211+26*put,...rh,1.49);
    return
  }
  if(key==='hall'){
    const rise=r(38.61,39.44),hear=r(39.42,39.97),pause=beat(t,39.49,.18);
    a.shoes(270,744,.78);
    const boy=rig(g,a,'isko',391,792,.835,{
      lean:-.31*(1-rise)-.14*hear,sway:-15+19*rise,bend:101*(1-rise)+9*pause
    });
    const grasp=boy.world(-17,-235);
    const lh=blend([292,710],grasp,r(38.65,39.57));
    const rh=blend(boy.world(73,-170),boy.world(16,-231),r(38.94,39.89));
    boy.draw(t<39.48?'hope':'wait',{headTilt:7-19*hear,blink:blink(t,39.21),
      look:-.9-.34*hear,L:boy.arm(-1,lh),R:boy.arm(1,rh)});
    return
  }
  if(key==='still'){
    const listen=r(52.68,53.54),relax=r(53.83,54.92);
    const boy=rig(g,a,'isko',286,1046,1.55,{lean:.058-.163*listen+.143*relax,bend:12*listen-9*relax});
    const ear=boy.world(-122,-398);
    const lh=blend(boy.world(-20,-232),ear,listen-.92*relax);
    const rh=blend(boy.world(60,-174),boy.world(-23,-241),r(53.48,54.48));
    const elbow=boy.world(-99-26*(listen-relax),-223-72*(listen-relax));
    boy.draw(t<54.12?'wait':'hope',{look:-1.03+.46*relax,headTilt:-3-9*listen+19*relax,
      L:a.arm([-54,-293],[-99-26*(listen-relax),-223-72*(listen-relax)],
        blend([-20,-232],[-122,-398],listen-.92*relax)),R:boy.arm(1,rh),blink:blink(t,53.17,54.05)});
    // A curved palm cups his ear as he listens at the door.
    a.line([elbow,lh],ink,17);
    a.oval(...lh,17,17+8*(listen-relax),ink,null,0,-.24);
    return
  }
  // A street light sweeps across the closed door, then away. No one enters.
  const sweep=r(94.12,96.04),x=-339+1216*sweep;
  g.save();
  g.translate(x,374);g.rotate(-.41);
  const slant=g.createLinearGradient(-202,0,202,0);
  for(const [off,v] of [[0,0],[.31,.11],[.37,.23],[.49,.06],[.59,.1],[.68,.2],[1,0]]){
    slant.addColorStop(off,'rgba(255,205,129,'+v+')')
  }
  a.box(-202,-500,404,1200,2,slant);g.restore();
  const intensity=sin(PI*sweep);
  if(intensity>.01){
    g.save();g.globalAlpha=intensity;
    a.glow(382,343,102,'#ffe499bb');
    a.oval(270,622,133,4,'#ffcb8070');a.glow(270,630,191,'#ffd38177');
    for(const d of [-1,1]){
      const sx=270+d*33;
      a.oval(sx-(x-270)*.06,731,24,54,'#210e1e77',null,0,(x-270)*.0017)
    }
    g.restore()
  }
  a.shoes(270,705,.91)
}

// Project a couple approaching the viewer. Their inside arms share a single
// moving hand target, while the outside arms oppose the leading leg.
function procession(g,a,key,t){
  const church=key==='church',leaving=key==='together';
  const start=church?42.13:leaving?51.1:40.62;
  const u=ramp(t,start-.13,church?43.09:leaving?52.77:42.31);
  const m=2*PI*(t-(leaving?51.16:40.69))/(leaving?1.08:1.046);
  const c=m-PI/2;
  const moving=church?1-ramp(t,42.29,42.79):1;
  const size=church?.59+.112*u:leaving?.79+.19*u:.615+.321*u;
  const ground=church?718+52*u:leaving?736+64*u:694+99*u;
  const x=church?234-63*u:leaving?210-81*u:132+55*u;
  const ix=x+size*242,iy=ground+9;
  const mom=rig(g,a,'rosa',x,ground,size,{lean:.045*cos(m)+.019,sway:4*cos(m),stride:m,travel:moving,side:leaving?-.41:.25});
  const boy=rig(g,a,'isko',ix,iy,size*.88,{lean:.044*cos(c)-.02,sway:5*cos(c),stride:c,travel:moving,side:leaving?-.41:.25});
  const common=[mix(x,ix,.494)+size*6*cos(m),ground-size*(232-16*sin(m))];
  const freeHand=mom.world(-84-64*sin(m)*moving,-285-37*(1-cos(m))*moving);
  const point=church?ramp(t,42.23,42.76):0;
  const raised=mom.world(-126,-514);
  const momLook=leaving?-.17+.92*u:.9-1.46*point;
  mom.draw(leaving&&u<.59?'hurt':church?'kind':'hope',{
    L:mom.arm(-1,blend(freeHand,raised,point),1-2*point),
    R:mom.arm(1,common,1),look:momLook,blink:blink(t,41.27,51.93),
    headTilt:2+6*sin(t*5.6)+5*point
  });
  const hand=boy.world(91+49*sin(c)*moving,-158-32*(1-cos(c))*moving);
  boy.draw(church||leaving?'hope':'wait',{
    L:boy.arm(-1,common,-1),R:boy.arm(1,hand),
    headTilt:-5+4*sin(c)-6*point,look:-.4-.6*u,blink:blink(t,41.73,42.36,51.54)
  });
  a.oval(...common,13*size,12*size,ink)
}

function worship(g,a,key,t){
  const r=(s,e)=>ramp(t,s,e);
  if(key==='candle'){
    const lift=r(42.89,44.22);
    const x=332-84*lift-26*sin(PI*lift),y=724-243*lift+11*cos(t*5);
    const k=2.85+.32*lift;
    a.move(x,y,k,.102*(1-lift)-.024*lift,()=>{
      a.candle(0,0);a.hand(-163,157,-8,0,.77);a.hand(161,170,9,7,.81);
      a.glow(0,-79,104+8*sin(11*t),'#ffc35469')
    });
    return
  }
  const childOnly=key==='please',wide=key==='prayer',mom=key==='mother';
  // Lower the hips first, then the head. Isko brings the candle toward his
  // chest without tipping the flame over when he bows.
  const kneel=r(44.74,45.88),bow=r(45.22,46.41)-r(48.32,49.18);
  const breath=sin(t*4.08);
  const shift=r(47.12,48.79);
  const x=wide?278:childOnly?279:378;
  const k=wide?.97:childOnly?1.76:1.01;
  const h=wide?787:childOnly?879:785;
  const boy=rig(g,a,'isko',x,h,k,{
    sway:6*breath,lean:-.065*bow+.045*shift+.027*breath,bend:110*kneel+3*breath,kneel
  });
  const lift=wide?r(44.49,45.26):1;
  const [cx,cy]=boy.world(-40*(1-lift)+5*sin(t*3.8),-193-31*lift+7*bow+3*breath);
  let comfort;
  if(mom){
    const reach=r(49.07,50.38),drawIn=r(50.23,51.06);
    const rosa=rig(g,a,'rosa',143,871,1.06,{
      lean:.018+.115*reach,sway:-5*drawIn,bend:56*reach
    });
    const left=blend(rosa.world(-85,-286),rosa.world(-31,-388),r(49.34,50.4));
    const shoulder=boy.world(-55,-291);
    const right=blend(rosa.world(74,-291),shoulder,reach);
    comfort=[rosa.world(104,-312-44*reach),right];
    rosa.draw(t<49.84?'hurt':drawIn>.53?'love':'tears',{
      look:.86-.36*drawIn,headTilt:1+7*reach-6*drawIn,
      R:a.arm([58,-428],[104,-312-44*reach],rosa.body(right)),
      L:rosa.arm(-1,left),blink:blink(t,49.72)
    })
  }
  const openEyes=wide&&t<45.32;
  const speak=childOnly&&t<48.65;
  g.roundVowel=t>47.51&&t<47.77;
  const prayerFace=openEyes?'hope':speak?'whisper':mom&&t>50.71?'hope':'pray';
  const grip=[cx-10*k,cy],support=[cx+10*k,cy+5*k];
  boy.draw(prayerFace,{
    headTilt:-10*bow+2*breath+6*sin(shift*PI)-8*r(50.59,51.18),
    look:mom?-.85:.2,blink:blink(t,45.27),
    L:boy.arm(-1,grip),R:boy.arm(1,support)
  });
  const scale=k*(.801+.022*sin(t*3.7));
  a.oval(cx+4*k,cy+10*k,28*k,13*k,'#40110e26');
  a.candle(cx,cy,scale);
  a.oval(...grip,11*k,11*k,ink);a.oval(...support,11*k,11*k,ink);
  a.glow(cx,cy-100*scale,(143+9*sin(t*14))*scale,'#ffb54573');
  if(comfort){
    a.line(comfort,ink,13);a.oval(...comfort[1],13,12,ink);
  }
}

// Small groups emerge from the church doors as the night gives way to dawn.
function dawn(g,a,t){
  const f=ramp(t,54.87,56.77);
  const figures=[
    [306,254,.19,'#408274',0],[326,402,.225,'#b75b39',2.6],
    [217,57,.304,'#85445f',1],[264,111,.215,'#b99352',4.1],
    [422,584,.358,'#1a4f67',3]
  ];
  for(const [start,end,size,top,offset] of figures){
    const x=mix(start,end,f);
    const y=565+322*size+f*135*size;
    const phase=t*.94+offset;
    const k=size*(.79+.29*f);
    const outfit={top,pants:'#223752',hairStyle:offset>1?'hair':'bun',hair:'#392e2e',outfit:'tee'};
    a.move(x,y,k,0,()=>{
      a.oval(0,3,106,20,'#241c2e44');
      const tilt=sin(phase*PI*2);
      g.translate(8*tilt,0);
      rick(g,outfit,{expr:'hope',look:Math.sign(end-start),headTilt:4*tilt,walk:phase,
        weight:1.1,squash:.012*cos(phase*PI*4),L:'hold',R:'hang'});
      a.candle(-37,-360,.8);
      a.oval(-39,-359,12,12,ink)
    })
  }
  for(let i=0;i<4;i++){
    const x=-40+536*f-49*i,y=251-143*f+i*14+sin(i+t*4)*6;
    const flap=11*sin(t*20+i*2);
    for(const d of [-1,1])a.arc(x,y,x+d*5,y-7,x+d*14,y+flap,'#172039',2.8)
  }
  a.glow(534-84*f,403-135*f,238+91*f,'#ffbc5461')
}

export function journey(g,art,act,key,t){
  g.save();
  g.lineJoin=g.lineCap='round';
  if(key==='walk'||key==='church'||key==='together')procession(g,art,key,t);
  else if(key==='candle'||key==='prayer'||key==='please'||key==='mother')worship(g,art,key,t);
  else if(key==='dawn')dawn(g,art,t);
  else doorstep(g,art,act,key,t);
  g.restore()
}
