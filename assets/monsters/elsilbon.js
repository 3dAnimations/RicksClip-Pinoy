// El Silbón • Project Zero. Draft against Josh's 1344 × 756 turnaround.
// Local drawing units match the reference at 1:1. Ground at y=680, hat at 156.
// The public rig uses the same feet origin and two units per pixel as the cast.
import { D2R, drawContactShadow, drawDustPuff, solveIK2 } from './rig_kit.js';

export const HEIGHT = 1048;
const ink='#201c1c', shadow='#695847', cream='#f6ead1', edge='#fff3d7', bone='#d8c9a9';
const tau=Math.PI*2;
function grad(g,x,y,u,v,...colors) {
  const f=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
}
function path(g,d,f,s=ink,w=1.45){
  const p=new Path2D(d);
  if(f){g.fillStyle=f;g.fill(p);}
  if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p);}
  return p;
}
function line(g,d,c=ink,w=1){path(g,d,null,c,w);}
function dot(g,x,y,a,b,c,s=null,w=1,r=0) {
  g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fillStyle=c;g.fill();
  if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke();}
}
function at(g,x,y,r,fx,fy,draw){g.save();g.translate(x,y);g.rotate(r);g.scale(fx,fy);draw();g.restore();}
function rand(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);}
// Small abrasions follow the folds instead of a screen-space noise filter.
function wear(g,x,y,w,h,angle=-.8){
  const next=rand(3601);
  at(g,x,y,angle,1,1,()=>{
    for(let i=0;i<54;i++){
      const u=(next()-.5)*w,v=(next()-.5)*h;
      line(g,'M'+u+' '+v+' l'+(next()*w*.43)+' -.7',i%4?'#301b153a':'#ffedc036',.4+next());
    }
  });
}
export function looseBone(g,x,y,len,angle=0,w=1){
  at(g,x,y,angle,w,len/40,()=>{
    path(g,'M-4 -12 Q-12 -14 -8 -19 Q-5 -23 -1 -20 Q4 -25 8 -20 Q11 -15 4 -12 Q2 0 4 12 Q12 14 8 20 Q5 24 0 20 Q-5 25 -9 20 Q-12 15 -4 12 Q-2 1 -4 -12Z',
      grad(g,-8,2,8,-1,'#7e6c54','#efe1c2','#d8c8a6','#928067'),ink,1.15);
    line(g,'M-6 -17 Q-5 -20 -2 -18 M0 -14 Q-1 -2 0 10 M-6 17 Q-3 14 0 16',cream,1.5);
    line(g,'M1 -19 L2 -17 L4 -16 M1 19 L3 17',shadow,.8);
  });
}
function seam(g,x,y,angle,length,bow){
  at(g,x,y,angle,1,1,()=>{
    line(g,'M0 0 q'+length/2+' '+bow+' '+length+' 0','#513021',1.1);
    for(let u=3;u<length;u+=5){
      const v=2*bow*u/length*(1-u/length);
      line(g,'M'+(u-1)+' '+(v-2.2)+'l2 4.5','#382219',1.1);
    }
  });
}
// Rim-centred. Both the shoulder prop and the dropped sack use this mesh.
export function drawSack(g,x,y,{scale=1,angle=0,flip=1,open=true}={}){
  at(g,x,y,angle,scale*flip,scale,()=>{
    const bag=path(g,'M-35 3 Q-29 17 -41 28 C-60 52 -74 96 -65 120 Q-65 153 -40 164 Q-17 188 26 171 Q59 147 58 91 Q51 43 36 7Z',
      grad(g,-55,54,43,100,'#796047','#b3966e','#a5825e','#614935','#493829'));
    g.save();g.clip(bag);
    path(g,'M-62 61 Q-64 130 -18 150 L-31 149 Q13 163 44 118 L53 169 L-39 193 L-87 145Z','#36201752',null);
    path(g,'M-62 86 Q-49 32 -19 33 Q-38 61 -45 106 Q-19 126 -2 122 Q-19 140 -45 125 Q-63 115 -62 86','#edd5a237',null);
    path(g,'M-30 19 Q-26 40 15 17 Q-12 47 -44 36 M44 48 Q9 61 8 109 Q25 76 56 66','#381d1548',null);
    const next=rand(183);
    for(let i=-170;i<235;i+=2.4){
      line(g,'M-94 '+i+'l240 116','#38211427',.47);
      line(g,'M'+i+' -32l-114 255','#ffedb332',.48);
    }
    for(let i=0;i<500;i++) dot(g,-70+next()*130,next()*184,.5+next(),.35,'#42291d42');
    seam(g,-25,162,-.52,66,19);seam(g,-51,57,1.69,41,7);
    line(g,'M-37 24 Q-26 30 2 13 M-60 110 Q-57 123 -43 126 M14 153 L31 141','#674332');
    g.restore();
    if(open){
      dot(g,1,0,39,12,'#3d3027',ink,1.6,-.09);
      dot(g,0,-.5,36,9,'#281d17','#d5b587',2.3,-.09);
      for(const [bx,by,l,r,s] of [[-26,-9,47,-.49,1.04],[-12,-5,28,-.27,.77],[-2,-12,38,-.08,.74],[8,-9,29,.32,.69],[21,-8,40,.46,.98],[26,-1,30,.89,.74]]){
        looseBone(g,bx,by,l,r,s);
      }
      path(g,'M-40 -1 C-37 16 14 1 38 -7 L40 10 Q0 21 -19 19 Q-49 20 -40 -1',
        grad(g,-29,5,-23,21,'#8e674a','#cead7e','#755437'));
      line(g,'M-35 4 Q-17 14 32 -2','#f2d9a1',1.9);
      line(g,'M-35 9 Q-19 17 8 8 M-18 12 L-6 13','#553925',.85);
    } else {
      path(g,'M-36 9 L-15 -9 L-20 -30 L-4 -24 L5 -32 L17 -27 L13 -7 L37 8 Q-4 27 -36 9Z','#a98860');
      line(g,'M-10 -23 L3 -4 L22 5 M-20 9 L-4 -8 L-4 -20','#624730',2);
      for(let i=0;i<3;i++) line(g,'M-17 '+(-10+i*2)+' q12 5 33 -2',i===1?'#dcc698':ink,2);
    }
    for(const [u,v,r] of [[-52,60,-1.22],[-44,140,-2.25]]){
      at(g,u,v,r,1,1,()=>{
        path(g,'M-8 7 L-4 0 L-9 -6 L-2 -4 L8 -8 L6 -2 L9 2 L3 2 L2 8 L-1 3Z','#281c18');
        g.save();g.beginPath();g.rect(-16,-34,32,35);g.clip();looseBone(g,0,-9,32,.04,.91);g.restore();
        line(g,'M-10 2 L-4 -2 L-3 3 L0 1 L6 4 L10 1','#473223',1.4);
      });
    }
  });
}

function hat(g,side,back){
  // Low crown and wide handwoven palm brim, turned slightly in profile.
  const angle=side?-.224:0;
  at(g,0,-13,angle,1,1,()=>{
    const straw=grad(g,-70,-12,65,14,'#876542','#d1ae74','#e5c98c','#a58152');
    path(g,'M-33 -5 L-25 -31 Q-21 -45 -10 -44 L0 -42 L11 -45 Q22 -46 25 -33 L32 -6Z',straw);
    line(g,'M-24 -29 Q-16 -45 -5 -41 Q5 -38 17 -43 M-22 -28 Q-13 -38 0 -35 M22 -32 L24 -22','#805e3f',.92);
    for(const k of [-1,1])at(g,0,0,0,k,1,()=>{
      for(let j=0;j<6;j++) line(g,'M'+(22+j*.7)+' '+(-32+j*2.4)+' l-10 5','#62452a90',.8);
    });
    path(g,'M-29 -16 Q-2 -24 29 -16 L32 -7 L-31 -6Z','#593925',ink,1.3);
    line(g,'M-26 -14 Q-2 -21 26 -14','#b4834c',1.5);
    const brim=path(g,'M-73 1 Q-69 -5 -50 -9 L-53 -12 L-36 -11 Q-18 -16 27 -12 L48 -12 L45 -10 L58 -9 L55 -7 Q71 -4 74 0 Q66 16 24 18 L-19 19 Q-60 18 -73 1Z',
      back?straw:grad(g,0,-14,2,19,'#e4c587','#c0985d','#675039','#493424'),ink,1.6);
    g.save();g.clip(brim);
    for(let j=0;j<9;j++){
      g.beginPath();g.ellipse(0,2,33+j*5,7+j*1.44,0,0,tau);
      g.strokeStyle=j%3?'#44251083':'#f2d4998f';g.lineWidth=.7;g.stroke();
    }
    for(let j=0;j<92;j++){
      const a=j*tau/92;
      line(g,'M'+(57*Math.cos(a))+' '+(14*Math.sin(a))+'l'+(15*Math.cos(a))+' '+(3.7*Math.sin(a)),'#482f1d73',.65);
    }
    g.restore();
    if(back) path(g,'M-29 -17 Q-3 -12 29 -17 L31 -5 Q1 6 -31 -5Z','#49301d');
    else {
      path(g,'M-72 1 Q-61 -7 -25 -10 Q28 -14 71 0 Q38 -6 0 -4 Q-43 -4 -72 1',straw,'#482d20',.95);
      line(g,'M-70 0 Q-42 -12 26 -10 L43 -8','#ffe6ab',1.3);
    }
    line(g,'M-65 -3 l-10 1 M-55 -7 l-12 -2 M57 -5 l14 .4 M61 -3 l7 -3','#614527',.84);
  });
}
function eye(g,x,y,w,h,slant,rim){
  at(g,x,y,slant,1,1,()=>{
    dot(g,0,-.7,w+1.3,h+1.7,'#6d6051');
    dot(g,0,.35,w,h,'#211b19','#3f342d',1.28);
    dot(g,0,1,w*.82,h*.75,'#100f0e');
    g.shadowColor='#ffd991'; g.shadowBlur=4+rim*7;
    dot(g,.5,.7,2.9,2.8,'#ffebb7');dot(g,.5,.7,1.65,1.8,'#fffeec');
  });
}
function head(g,profile,back,rim,t,whistling){
  const b=grad(g,-25,0,29,0,'#7a7062','#d1c0a3','#efe4c8','#cbba9c','#89755a');
  path(g,'M-31 -16 Q-31 6 -41 24 L-33 19 L-38 38 L-26 26 L-29 46 L-20 33 L-17 51 L-6 39 L4 44 L12 36 L23 48 L21 28 L34 43 L29 19 L40 33 Q32 13 32 -22Z',
    grad(g,-32,-6,32,24,'#19191b','#4a4038','#17171a','#3e3731'));
  for(let i=-30;i<33;i+=5){
    const dx=i/5+Math.sin(t*3+i)*2;
    line(g,'M'+i+' -13 q0 23 '+dx+' '+(40+7*Math.cos(i)),i%2?'#151518':'#b8a88a46',1.15);
  }
  hat(g,profile,back);
  if(back)return;
  if(profile){
    path(g,'M-11 -21 Q20 -29 26 -8 L26 -3 L32 6 L29 9 L28 19 L25 22 L26 37 L29 40 Q27 50 19 46 L4 35 L-2 22 L-10 27 L-13 12 L-8 0Z',b);
    path(g,'M0 12 L5 29 L17 38 L11 27 L18 14 L9 17Z','#665547',ink,.82);
    path(g,'M19 27 L21 16 L27 14 L26 22Z','#473527',ink,.85);
    line(g,'M7 5 Q7 -9 22 -11 M3 9 Q5 14 17 14 M4 19 L13 32 L22 43','#5b493b',1.3);
    line(g,'M6 -3 L12 -8 L23 -9 M4 12 Q12 19 21 13 M16 20 L15 28',edge,1.5);
    eye(g,16,1,6,8,.23,rim);
    path(g,'M26 5 L28 10 L26 12 L24 10Z','#201c1b');
    path(g,'M23 21 L29 22 L26 28 L19 30Z','#271f1c');
    for(let i=0;i<4;i++)line(g,'M'+(21+i*2)+' 21 l-.5 '+(7-i*.74),bone,.94);
    path(g,'M-27 -19 L5 -19 Q-5 1 1 17 L-6 8 L-9 28 L-12 15 L-24 35 L-21 22 L-37 26 Q-18 11 -27 -19','#332f2c',ink,1);
    line(g,'M-7 -10 Q-12 6 -23 14 M-15 1 L-24 15 M-4 -9 L-2 3','#706256',1.4);
  } else {
    path(g,'M-25 -18 C-33 -1 -27 6 -26 12 L-28 15 L-23 19 L-18 19 L-15 34 L-7 45 Q0 51 7 45 L15 34 L18 19 L23 19 L28 15 L26 11 Q32 -9 22 -19Z',b,ink,1.65);
    for(const k of [-1,1])at(g,0,0,0,k,1,()=>{
      path(g,'M17 14 L24 12 L16 18 L13 31 L8 36 L8 25 L12 21 L10 13Z','#685341',null);
      path(g,'M22 17 L12 17 L9 25 L9 32 L14 26 L16 19Z','#342b24',null);
      path(g,'M11 34 L14 26 L16 22 L13 35 L4 43Z','#a08c72',null);
      line(g,'M2 -8 Q15 -17 25 -6 L25 4 M4 1 L4 4 M10 12 L21 10 L25 5 M10 19 L12 15 L21 14 M3 42 L11 35','#65503c',1);
      line(g,'M3 -4 Q11 -11 20 -7 M10 12 Q18 9 23 11 M18 19 L15 31 L10 38',cream,1.5);
      eye(g,12.6,-.2,9,7.9,-.21,rim);
      path(g,'M24 -19 Q36 -14 29 5 Q28 17 35 30 L27 22 L25 36 L21 22 L26 15 Q29 -1 24 -19Z','#2b2926',ink,.93);
    });
    path(g,'M0 3 Q-3 5 -5 13 L-3 15 L0 13 L3 15 L5 13 Q3 5 0 3Z','#1f1c19',ink,.68);
    path(g,'M-10 23 Q-3 26 0 24 Q4 26 10 23 L7 31 Q0 36 -7 31Z','#302820',ink,1);
    for(let i=-3;i<4;i++){
      const u=i*2.3, v=24.3-.24*Math.abs(u);
      line(g,'M'+u+' '+v+'l.4 3.4 m0 1.4 l-.3 3.7',i%2?bone:cream,1.6);
    }
    if(whistling)dot(g,.7,27.6,3.4,4.5,'#1b1613','#96836b',.83);
    line(g,'M-6 37 Q0 39 6 37 M-3 43 L1 44','#8e7e65',1.1);
  }
  // Rear brim behind the skull, narrow leading edge over the brow.
  g.save();
  g.rotate(profile?-.224:0);
  g.clip(new Path2D('M-75 -71 H78 V-8 Q4 -23 -75 -8Z'));
  g.rotate(profile?.224:0);hat(g,profile,false);g.restore();
}

// Draw along the axis of a bone so cuffs and skin always follow their joints.
function between(g,a,b,unit,draw){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  at(g,a[0],a[1],-Math.atan2(dx,dy),1,Math.hypot(dx,dy)/unit,draw);
}
function bonePair(g,a,b,width=1){
  between(g,a,b,80,()=>at(g,0,0,0,width,1,()=>{
    const f=grad(g,-9,0,9,0,'#70604c',bone,cream,'#8a775e');
    path(g,'M-8 2 Q-5 -9 2 -5 Q12 -6 8 6 L5 15 Q3 59 8 73 Q11 84 -1 83 Q-11 84 -8 74 Q-4 62 -6 17Z',f);
    path(g,'M-4 9 Q-1 30 -2 70 L2 72 Q0 41 4 9 Q0 14 -4 9Z','#44352a','#785d46',.8);
    line(g,'M-4 5 Q1 11 5 4 M-4 73 L1 75 L4 73 M-5 78 L6 78',shadow,.95);
    line(g,'M-4 14 L-4 60 M4 17 L3 57',cream,1.15);
  }));
}
function foot(g,x,y,side,back,sign){
  at(g,x,y,0,side?1:sign,1,()=>{
    if(back){path(g,'M-7 -3 L7 -3 L10 12 L20 19 Q22 24 9 24 L-6 24 Q-13 22 -7 11Z',bone);
      line(g,'M-6 2 Q2 8 8 3 M-5 18 Q0 22 10 21',shadow);return;}
    const dx=side?19:0;
    path(g,'M-8 -3 Q-1 -7 7 -3 Q10 8 '+(19+dx)+' 13 L'+(24+dx)+' 21 L1 21 L-10 15Z',
      grad(g,0,0,7,20,cream,'#a18d72',shadow));
    for(let j=4;j>=0;j--){
      const u=22-j*1.7+dx;
      const d='M'+(5-j*2)+' 6 Q'+(9-j)+' 11 '+(u-6-j*3.1)+' '+(16+j*.6)+' l8 4';
      line(g,d,ink,5.75); line(g,d,bone,3.7);
      dot(g,u+2-j*3.1,20+j*.6,3,2.4,'#b59f7f',ink,.76);
      line(g,'M'+(u-6-j*3.1)+' '+(15+j*.6)+'l-1 3',shadow,.85);
    }
    dot(g,0,2,9,5,bone,ink,1);
    line(g,'M-6 1 L0 4 L5 0',shadow,1.25);
  });
}
function leg(g,s,profile,back,phase,motion,bend,rim){
  const hip=[s*(profile?10:21),420+bend], stride=Math.cos(phase)*motion;
  const lift=motion*Math.max(0,Math.sin(phase))*36;
  const end=[(profile?13:32)*s+stride*62,655-lift];
  const mid=[(hip[0]+end[0])*.5+(profile?30:7*s)+lift*.73,535+bend*.5-lift*.56];
  const calf=[mid[0]*.46+end[0]*.54,mid[1]*.46+end[1]*.54];
  bonePair(g,calf,end,.98); foot(g,...end,profile,back,s);
  const f=grad(g,-18,0,22,1,'#211e1d','#554a40','#423b34','#211b19');
  between(g,hip,mid,112,()=>{
    path(g,'M-18 -18 Q-30 8 -20 40 L-21 62 L-17 60 L-14 106 Q-10 122 12 115 L16 90 L22 68 L19 56 L22 -7Z',f);
    path(g,'M-16 13 L16 5 L-7 19 L15 17 L-10 24 L-13 53 L-16 20Z','#16141780',null);
    line(g,'M-16 1 L-14 39 L-12 52 M-17 11 L3 6 M9 68 L10 87','#95816a',.85);
    line(g,'M-20 6 L-18 25 L-14 84 M15 80 L8 102','#cfbf9e70',1.2);
    if(!back)at(g,0,0,0,s,1,()=>{
      path(g,'M18 42 L13 47 L7 39 L10 55 L6 53 L16 69 L16 60 L20 61Z','#c2b597',ink,1.1);
      line(g,'M11 48 L15 54 L16 63','#797062',1);
    });
  });
  between(g,mid,calf,64,()=>{
    path(g,'M-14 -1 Q-9 -6 14 -2 L13 15 L17 63 L10 57 L8 70 L2 58 L-4 60 L-8 50 L-15 67 L-14 54 L-19 58 L-15 22Z',
      grad(g,-14,0,20,6,'#292522','#564a41','#342c27','#161515'),ink);
    path(g,'M-12 -2 L7 8 L-6 7 L12 19 L-10 11 L-12 43 L-14 9Z','#2a231e',null);
    line(g,'M-10 8 L3 16 M-15 46 L-12 24 M10 18 L13 49','#8f7f69',.89);
    if(s<0&&!back){
      path(g,'M-12 -1 L-6 -14 L3 -21 L6 -10 L12 -5 L6 2 L5 12 L0 9 L-3 16 L-9 4Z','#dbc9a7');
      line(g,'M-8 -2 L-4 3 L2 5 L6 1 M-3 -11 L1 -15','#70604b');
    }
    if(rim)line(g,'M-15 1 L-15 11 L-18 53','#e9fff775',1.2);
  });
}
function waist(g,back,profile){
  const c=grad(g,-42,0,45,0,'#2b2622','#584f46','#433c36','#2a211e');
  path(g,'M-39 -26 Q-47 1 -39 17 Q-36 27 -25 23 Q-17 19 -9 27 L6 26 Q15 18 27 24 Q34 25 38 20 Q47 10 38 -24Z',c,null);
  line(g,'M-40 -22 Q-46 -5 -42 17 M40 -21 Q46 -4 41 14 M-7 24 L5 25',ink,1.4);
  line(g,'M-39 6 Q-23 13 -7 12 M-26 18 L-14 16 M17 19 L36 12 M25 -4 L39 -1','#231e1a',1.25);
  if(back){
    for (const s of [-1,1]) at(g,0,0,0,s,1,()=>{
      path(g,'M12 -5 L37 -6 L36 13 L22 19 L11 14Z','#52493e',ink,.9);
      line(g,'M14 -3 L35 -4 M14 0 L13 13 L22 16 L34 12','#837259',.87);
    });
  }
  if(!back)line(g,'M-7 0 L-4 21 Q6 15 4 0 M-2 2 L1 23 M-22 3 L-24 14','#1a1816',1);
  const rope='M-43 -19 Q-14 -12 41 -17';
  line(g,rope,ink,8);line(g,rope,'#92795a',5.5);
  for(let i=0;i<22;i++){
    const y=-19+14*i/21-12*(i/21)**2;
    line(g,'M'+(-42+i*3.9)+' '+(y-2.1)+'l3 4.3','#423328',1.4);
    line(g,'M'+(-41+i*3.9)+' '+(y-2.1)+'l3 4.3','#d7bb88',1);
  }
  if(back)return;
  const k=profile?23:21;
  for(const a of [.09,-.23])at(g,k,-16,a,1,1,()=>{
    const end=a>0?42:63;
    line(g,'M0 0 L0 '+end,ink,5.1);line(g,'M0 0 L0 '+end,'#b69665',3.4);
    for(let j=0;j<end;j+=4) line(g,'M-2 '+j+' l4 3','#463526',.84);
  });
  dot(g,k,-16,5,5,'#a28255',ink,1.45);line(g,'M'+(k-4)+' -17 l6 5 m-3 -8 l5 5',ink,1);
}
function torso(g,side,back){
  const cloth=grad(g,-61,0,54,28,'#897863','#dfccb0','#f1e8d3','#d0bea0','#a49174');
  const tunic=path(g,'M-30 0 L-59 16 L-50 35 L-53 43 L-41 66 L-38 110 L-44 134 Q-48 148 -35 147 Q-8 151 37 146 L44 136 L39 120 L45 70 L55 25 L60 20 L54 18 L55 12 L18 -2Z',cloth);
  g.save();g.clip(tunic);
  path(g,'M-53 30 L-24 86 L-32 79 Q-25 101 4 115 L-39 98 Q-24 123 18 122 L-23 128 L3 141 L-45 138Z','#5c4c3a66',null);
  path(g,'M46 33 L10 104 L35 77 Q34 102 1 118 L27 111 L10 125 L27 122 L16 132 L34 129 L23 147 L46 142Z','#58492e58',null);
  line(g,'M-40 119 Q-31 126 -15 128 M-34 102 Q-26 109 -16 110 M17 117 L33 106 M15 132 L35 126 M-31 137 L-18 140','#655640',1);
  line(g,'M-30 111 Q-10 127 20 119 M-29 131 L-9 136 M17 113 L31 105 M23 100 L36 83',edge,2);
  wear(g,-27,87,24,10);wear(g,26,65,29,9);wear(g,21,128,19,6);
  if(!back&&!side){
    path(g,'M-29 -3 L-12 31 L-2 63 L13 30 L30 3Z','#a08b6e');
    path(g,'M-30 0 L-16 3 L-4 59 L-24 29 L-32 41Z',cream,ink,1.3);
    path(g,'M23 2 L30 0 L33 37 L23 28 L0 58 L12 24Z','#eddfc5',ink,1.2);
    line(g,'M0 55 Q-6 82 0 145 M-9 44 L-3 53 M4 37 L10 31','#4d4133',1.1);
    for(const y of [68,89,110,130])dot(g,2,y,1.55,1.6,'#ab9575',ink,.8);
  } else {
    line(g,'M-54 35 Q-17 25 50 34 M-23 30 L-13 37 L-11 54 M-3 42 L7 74 L3 49','#897963',1);
    path(g,'M-25 45 L-13 63 L-12 83 L-18 72 L-20 81Z','#6c5a4d',ink,.75);
  }
  g.restore();
}
function sleeve(g,a,b){
  between(g,a,b,106,()=>{
    path(g,'M-14 -2 L-18 4 Q-21 6 -17 17 L-19 40 L-14 35 L-12 72 L-16 100 L-9 94 L-8 108 L-1 101 L6 113 L10 97 L16 102 L13 68 L16 38 L14 19 Q18 -2 4 -9',
      grad(g,-18,0,17,0,'#a29073','#eee4cb','#d7c5aa','#978463'),ink,1.4);
    path(g,'M-16 18 Q-11 39 3 45 L-9 40 L1 56 L-11 49 L-6 69 L-12 61 L-10 84 L-15 75Z','#6c56465f',null);
    line(g,'M-10 71 L11 65 M-11 80 Q-1 72 9 71 M-8 96 L-4 84 L-2 96 M-12 27 L-8 38','#6c5a45',.9);
    path(g,'M9 31 L16 40 L13 42 L15 57 L7 47 L9 46 L4 36 L9 42Z','#87745d',ink,1);
    line(g,'M-6 -6 L-2 -8 M-16 10 L-18 19 M-12 2 L-16 9 M3 93 L2 98','#806e50',1);
    wear(g,2,59,17,5);
    line(g,'M10 10 L13 26 M7 82 L5 95 M-8 76 L-2 73',edge,1.45);
  });
}
function claw(g,x,y,r,mirror){
  at(g,x,y,r,mirror,1,()=>{
    path(g,'M-7 -3 L6 -3 L10 17 L6 26 L-7 23 L-10 12Z',bone,ink);
    for(let j=0;j<4;j++){
      const u=-8+j*5;
      line(g,'M'+(u*.49)+' 2 L'+u+' 21',shadow,.96);
      let x=u,y=20;
      const len=9+j%3*1.7;
      for(const a of [.18*j-.39,.32,.6]){
        const v=x-Math.sin(a)*len,w=y+Math.cos(a)*len;
        line(g,'M'+x+' '+y+'L'+v+' '+w,ink,5.2);
        line(g,'M'+x+' '+y+'L'+v+' '+w,bone,3.45);
        dot(g,x,y,2.4,2.3,'#c5b28f',ink,.77);x=v;y=w;
      }
    }
    line(g,'M-7 4 L-18 19 L-19 27',ink,5.5);line(g,'M-7 4 L-18 19 L-19 27',bone,3.6);
    dot(g,-18,19,2.2,2.2,bone,ink,.7);
    dot(g,0,0,7.8,3.2,'#c0ad8c',ink,.9);
  });
}
export function countingHand(g,x,y,scale=1,angle=.17){
  at(g,x,y,angle,scale,scale,()=>{
    bonePair(g,[0,-216],[0,0],1.15);
    claw(g,0,0,0,1);
  });
}

// The neck and burden rotate with the upper back. Each hand follows its own
// target, including the hand curled over the gathered cloth at the collar.
export function drawElSilbon(g,opts={}){
  const {view='front',pose='idle',t=0,scale=1,flip=1,rimGlow=0,walkPhase=.18,
    shadow:ground=true,headTilt=0,showSack=true,dust=false}=opts;
  const profile=view==='side',back=view==='back',three=view==='stalk';
  const moving=pose==='stalk', phase=tau*walkPhase, swing=moving?Math.cos(phase):0;
  const loom=pose==='loom',reach=pose==='reach',still=pose==='freeze';
  const dy=(moving?Math.cos(phase*2)*3+5:0)+(loom?20:reach?9:0);
  const lean=(profile?8:three?5:0)+(loom?9:reach?6:0)+swing*1.8;
  const load=profile?-67:three?-75:-77;
  const angle=(still?0:Math.sin(t*1.94)*.021)+swing*.09;
  const r=rimGlow;
  g.save();
  g.lineJoin=g.lineCap='round';
  g.scale(2*scale*flip,2*scale);
  if(ground)drawContactShadow(g,88,11,.51);
  if(dust)drawDustPuff(g,5,-7,.53,2);
  g.translate(0,-680);
  const motion = moving ? .92 : profile ? .79 : 0;
  const stride=profile&&!moving?0:phase;
  for(const s of [-1,1])leg(g,s,profile,back,stride+(s<0?Math.PI:0),motion,dy,r);
  g.translate(0,409+dy);
  g.scale(back?-1:1,1);
  waist(g,back,profile);
  g.rotate(lean*D2R);
  g.translate(0,-165);
  if(r){
    const glow=g.createRadialGradient(0,34,8,0,34,164);
    glow.addColorStop(0,'rgba(167,232,207,'+(.26*r)+')');
    glow.addColorStop(1,'#c6ffe300');
    dot(g,0,34,164,164,glow);
  }
  const bag=()=>drawSack(g,load,profile?6:14,{scale:profile?1.09:1,angle:angle-(profile?-.05:.13)});
  if(showSack&&!back)bag();
  function freeArm(){
    const a=profile?[-5,24]:three?[33,25]:[46,24];
    const target=reach?[191,108]:loom?[127,170]:[profile?80:82+swing*53,207-Math.abs(swing)*12];
    const [,b,c]=solveIK2(a,target,104,88,profile||reach?1:-1);
    bonePair(g,b,c,.79);
    sleeve(g,a,b);
    claw(g,c[0],c[1],reach?-1.24:profile?-.07:.03+swing*.31,1);
  }
  if(profile||three)freeArm();
  at(g,0,0,0,profile?.7:three?.93:1,1,()=>torso(g,profile,back));
  if(!profile&&!three)freeArm();
  const vx=profile?39:three?18:0;
  if(!back){
    path(g,'M-17 11 L'+(vx-17)+' -31 L'+(vx+11)+' -25 L15 19 L1 34 L-11 23Z',
      grad(g,0,-12,2,27,'#564d41','#c7b79c','#928265'),ink,1.3);
    line(g,'M-11 15 L0 25 L9 16 M-8 18 L0 30 L6 23 M-17 7 L-12 20','#544335',.8);
  }
  if(showSack){
    const a=profile?[-8,28]:[-47,26];
    const x=profile?55:three?-15:-32;
    if(!back){
      const end=profile?39:48;
      const c=[x-9,end+17];
      // Carry elbow stays below the wrist even at the peak of the stride.
      const b=[profile?4:three?-64:-83,profile?121:114];
      sleeve(g,a,b);
      bonePair(g,b,c,.83);
      const d=profile?'M-102 12 C-65 21 -13 -22 28 6 L58 37':'M-106 25 C-85 26 -72 -4 -50 2 Q'+(x-4)+' 10 '+(x+6)+' 43';
      line(g,d,ink,17);line(g,d,'#846547',14);line(g,d,'#af8b63',10);line(g,d,'#c2a37b',6);line(g,d,'#947351',1);
      line(g,'M-106 19 q17 0 31 -10 M-106 23 l14 -3','#624431',.88);
      at(g,x,33,profile?-.32:-.11,1,1,()=>{
        path(g,'M-8 0 L8 4 L11 43 L16 56 L9 55 Q4 75 -1 58 L-11 61 L-9 37Z',
          grad(g,-11,0,13,0,'#64442b','#be9d72','#6b4d37'));
        line(g,'M0 15 L-4 47 M5 29 L8 53 M-4 11 L-6 29','#513823',.87);
      });
      // Fold four individually jointed fingers over the strap.
      at(g,c[0],c[1],profile?.29:.15,1,1,()=>{
        path(g,'M-5 3 L-8 -11 L-5 -26 L4 -38 L12 -36 L9 -23 L13 -15 L6 -4 L4 4Z',bone);
        for(let i=0;i<4;i++){
          const y=-30+i*5,u=15+Math.sin(i)*3;
          const p='M'+(-3+i)+' '+(y+6)+' L5 '+y+' L'+u+' '+y+'l3 5';
          line(g,p,ink,5.8);line(g,p,i===3?bone:cream,3.6);
          line(g,'M10 '+(y-1.6)+'v3','#8d755a',.86);
        }
        line(g,'M-5 1 L-6 -8 L-3 -14 M1 1 L4 -12 M-5 -5 L-1 -4',shadow);
      });
    } else {
      bag(); seam(g,-120,77,.5,73,10);
      line(g,'M-63 12 q15 -18 56 -7 M-60 9 q12 23 -11 58 M-63 12 l12 33',ink,3.2);
      line(g,'M-63 12 q15 -18 56 -7 M-60 9 q12 23 -11 58 M-63 12 l12 33','#ad855b',1.5);
    }
  }
  const tilt=headTilt+(loom?12:0)+swing*4-(profile?6:0);
  const nod=still?0:Math.sin(t*2.15)*1.1;
  at(g,vx,-31+nod+(loom?6:0),tilt*D2R,1,1,()=>head(g,profile,back,r,t,loom||pose==='whistle'));
  g.restore();
}
