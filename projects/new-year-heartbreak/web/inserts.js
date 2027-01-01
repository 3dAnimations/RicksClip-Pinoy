import { drawPhone } from './phone.js';

const ink='#2a1926', honey='#ffc451', light='#fff5ba', skin='#ffe2c2', blush='#ed9982';
const limit=x=>Math.max(0,Math.min(1,x));
function pen(g){
  function path(d,fill,stroke=ink,width=4.5){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function line(d,color=ink,width=3){path(d,null,color,width)}
  function rect(x,y,w,h,r,c,s=ink,l=4){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
    if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke()}
  }
  function gradient(x,y,X,Y,...colors){
    const f=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
  }
  function star(x,y,r,c=honey,s=ink){
    g.save();g.translate(x,y);g.scale(r,r);
    path('M0 -1.2Q.12 -.14 1 0Q.12 .14 0 1.2Q-.12 .14 -1 0Q-.12 -.14 0 -1.2Z',c,s,3/r);
    g.restore()
  }
  function bracelet(x,y,a=0,scale=1){
    g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);
    const d='M-51 -9Q-9 18 47 -9';
    line(d,ink,13);line(d,'#d38330',8);line(d,honey,5);line('M-39 -4L-27 0M24 -1L32 -4',light,3);
    star(-13,11,23);star(-14,8,9,light,null);g.restore()
  }
  return {path,line,rect,gradient,star,bracelet}
}

// Positive x is outwards from the phone on each side.
function grip(g,b,left){
  const {gradient,path,line,bracelet}=b;
  g.save();if(left)g.scale(-1,1);
  path('M96 570L129 304Q126 270 88 247L89 32Q112 -7 145 -25Q168 -33 176 -14Q182 1 164 22Q191 8 198 36Q201 47 184 68Q208 58 213 81Q216 92 203 111Q230 107 223 146L217 202Q212 240 214 277L266 570',
    gradient(123,115,224,108,blush,skin,'#ffddbb','#e0917a'));
  if(left)path('M132 306Q166 330 216 301L219 314Q181 340 131 324Z',blush,null);
  line('M164 22L146 39M184 68L148 91M203 111Q170 120 148 157',ink,3.5);
  line('M153 -21Q177 -21 170 -4M180 25Q194 26 191 39M202 75Q211 83 203 94','#fff2d4',5);
  path('M99 568L119 356Q170 383 233 344L283 568',gradient(109,372,254,389,'#8c163c','#d93846','#a31d42'));
  line('M123 370Q175 394 231 362','#ff8676',5);
  if(left)bracelet(173,315,-.11,.92);
  g.restore()
}

function target(key=''){
  const k=(key??'').toUpperCase();
  if(k==='BACKSPACE')return [112,165];
  if(k==='SPACE'||k===' ')return [0,209];
  if(k==='RETURN')return [100,209];
  for(const [i,row] of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].entries()){
    if(k.length===1&&row.includes(k))return [(row.indexOf(k)-(row.length-1)/2)*26,76.5+44*i]
  }
  return [102,162]
}
function thumb(g,b,left,kind,t,o){
  const {path,line,gradient}=b;
  g.save();if(left)g.scale(-1,1);
  const [keyX,keyY]=target(o.key),typing=kind==='type'||kind==='contacts';
  const reach=typing&&left===(keyX<0)?limit(o.press??0):0;
  const restX=(typing?124:135)+3*Math.sin(t*2),restY=(typing?134:97)+4*Math.sin(t*2.3+left);
  const x=restX+(Math.abs(keyX)-restX)*reach, y=restY+(keyY-restY)*reach;
  const cx=166,cy=225, len=Math.hypot(cx-x,cy-y)+reach*9;
  g.translate(cx,cy);g.rotate(Math.atan2(x-cx,cy-y));
  // Articulate the pad independently so a longer reach never stretches the nail.
  const pad=Math.min(1,len/107),base=len/pad-130;
  g.scale(1+.04*reach,pad);g.translate(0,-base);
  path(`M-12 ${base+31}Q-44 ${base+16} -39 ${base-16}Q-32 ${base/2-46} -29 -71L-26 -108C-24 -145 21 -145 24 -109L28 -66Q48 ${base+2} 24 ${base+24}`,
    gradient(-40,0,37,0,'#ffcbad',skin,skin,'#e68e7b'));
  line('M-25 -64L-21 -103Q-19 -125 -4 -126','#e1fff4',5);
  path('M-15 -91L-14 -107Q-13 -119 0 -119Q13 -119 14 -108L15 -91Q1 -85 -15 -91Z','#ffb7ab','#b87065',2);
  line('M-9 -105Q-8 -114 -2 -113','#fff3e7',4);
  line('M-12 -70Q0 -66 12 -70M-6 -63L5 -63','#cf846e',2.5);
  g.restore()
}
function handset(g,b,kind,t,o){
  g.translate(270+3*Math.sin(t*1.34),424+3*Math.sin(t*2.43));
  g.rotate(o.angle??(-.035+.012*Math.sin(t*1.8)));g.scale(1.14,1.14);
  for(const left of [true,false])grip(g,b,left);
  drawPhone(g,0,0,1,0,{...o,mode:kind,t});
  for(const left of [true,false])thumb(g,b,left,kind,t,o)
}

// Single-stroke handwritten letters. The notebook works without webfonts.
const letters={
 B:[19,'M2 23L3 1M1 3C17 -5 24 8 5 11C24 7 20 25 2 23'],
 K:[19,'M2 23L3 0M17 0L3 14L17 23'],
 a:[16,'M12 12C5 2 -4 25 5 23Q11 22 13 9Q11 25 15 22'],
 b:[16,'M3 0L2 23C3 10 12 6 13 14Q13 23 3 23'],
 g:[16,'M12 12C2 2 -4 32 9 20Q11 17 13 9C12 28 12 38 1 30'],
 o:[15,'M8 9C-1 9 0 25 7 23C14 22 16 9 8 9'],
 n:[17,'M3 9L2 23Q6 9 11 10Q15 10 13 20Q13 23 16 22'],
 t:[11,'M6 4Q2 28 10 22M1 11L11 10'],
 k:[15,'M3 0L2 23M13 9L3 17L14 23'],
 l:[8,'M4 0Q0 26 6 22'],
 i:[8,'M4 10L3 22M5 3L5 3.5'],
 m:[23,'M2 9L2 23Q5 10 9 10Q12 10 10 23Q15 6 19 11Q20 12 20 22'],
 u:[16,'M3 10Q-2 36 13 9L13 22'],
 s:[13,'M12 10C4 6 -2 14 7 16C18 19 7 27 1 21'],
 y:[15,'M2 9Q1 34 13 9Q11 40 1 30'],
 '1':[13,'M1 6L8 0L7 23M2 23L12 23'],
 '.':[8,'M4 22L4 23'],',':[8,'M5 22L3 28'],' ':[8,'']
};
function write(g,b,value,x,y,s,color){
  g.save();g.translate(x,y);g.scale(s,s);g.transform(1,0,-.13,1,0,0);
  for(const [i,c] of [...value].entries()){
    const [advance,stroke]=letters[c];
    g.save();g.translate(0,Math.sin(i*2)*.84);g.rotate(.03*Math.sin(i*4));b.line(stroke,color,2.9);g.restore();
    g.translate(advance+1.5,0)
  }
  g.restore()
}
function notebook(g,b,t,o){
  const {path,line,rect,star,gradient,bracelet}=b;
  g.translate(270,445+3*Math.sin(t*2));g.rotate(o.angle??(-.061+.009*Math.sin(t*1.7)));
  path('M-348 600L-261 300Q-298 167 -249 87Q-222 46 -187 92L-92 243L-143 342L-189 600',skin);
  bracelet(-205,343,.37,1.16);
  rect(-222,-290,450,612,23,'#912548',ink,6);
  rect(-209,-278,424,589,13,'#e0a971',ink,4);
  rect(-209,-283,425,586,13,'#ffe3a8',ink,3);
  rect(-209,-290,425,583,13,gradient(-209,-270,194,283,'#ffedc4','#fffcec','#ffedc4'),ink,4);
  for(let y=-192;y<=263;y+=49)line('M-181 '+y+'H204','#acc3cf',1.5);
  line('M-161 -269V272','#ee9a8e',2);
  for(let i=0;i<15;i++){
    let y=-256+37*i;rect(-195,y-5,12,13,5,ink,null);rect(-231,y-4,44,9,4,'#ffcc62',ink,2.8)
  }
  star(156,-211,21,honey);star(126,-230,11,'#f09280');
  write(g,b,'Bagong taon,',-128,-182,1.61,'#722644');
  write(g,b,'bagong ako.',-106,-132,1.6,'#722644');
  line('M-114 -70Q21 -80 143 -71','#ffad77',5);
  g.save();g.translate(-194,-32);g.rotate(.035);
  line('M106 228C69 206 94 177 107 199C121 175 152 198 106 228Z','#ed8f81',3);
  line('M91 225Q109 220 130 225M91 232L115 230','#ed8f81',2);
  star(145,193,11,'#ffcc62',null);star(72,214,7,'#ef896c',null);
  g.restore();
  write(g,b,'1. Kalimutan siya',-138,-27,1.28,'#322941');
  path('M-240 236Q-280 197 -249 145L-214 64C-199 29 -155 46 -166 84L-179 133Q-175 205 -207 224',skin);
  path('M-203 79Q-191 46 -175 65L-182 92Q-197 95 -203 79Z','#ffb9ac','#c97a70',2);
  line('M-215 110L-198 117','#d48c79',3);
  // First lower the pencil to the page, then drag the red lead across the line.
  const action=limit(o.strike??0),p=limit((action-.07)/.93),x=-141+p*315;
  const lift=(1-limit(action/.07))*(26+4*Math.sin(t*3));
  if(p>0)line('M-141 -11L'+x+' '+(-11-p*5),'#cf3049',5);
  g.translate(x,-11-p*5+lift);g.rotate(-.04*Math.sin(Math.PI*p));
  // Right hand follows the pencil. A sharpened lead tracks the end of the stroke.
  path('M350 619L182 272Q171 250 152 244Q98 221 65 138L50 77Q59 30 114 47L212 98Q253 131 258 185Q259 208 275 227L520 560',
    gradient(144,80,191,244,skin,'#ec9075'));
  path('M81 113Q71 148 101 178Q130 210 150 168L151 106',skin);
  path('M78 69Q57 96 64 123Q70 157 107 151Q126 144 135 123L145 91',skin);
  g.save();g.rotate(.36);
  path('M0 0L43 -15H335V15H43Z','#f0bb82');
  path('M0 0L16 -5V5Z','#b22439','#b22439',2);
  rect(43,-14,291,28,2,'#e0334e',ink,3);
  line('M48 -7H316','#ff917a',5);line('M48 8H320','#9a213e',5);
  rect(334,-14,31,28,8,'#fa8c91',ink,3);rect(314,-15,25,30,3,honey,ink,3);g.restore();
  path('M181 94Q136 59 105 35Q71 14 60 35Q50 56 83 79L121 111Q120 145 157 175',
    gradient(112,64,78,115,skin,'#ec967a'));
  path('M244 133Q211 70 139 26L109 16Q78 8 79 39Q81 56 115 64L148 85',
    gradient(174,39,142,86,skin,'#ed9b82'));
  path('M85 39Q81 20 106 25L119 31L112 52Q92 47 85 39Z','#ffc3b2','#cf876e',2);
  line('M169 70L179 60M175 73L184 65','#c88373',2.5)
}

function memory(g,b,t,o){
  const {path,line,gradient,star,bracelet}=b, warm='#713740';
  g.translate(270,441+8*Math.sin(t*1.8));g.rotate(o.angle??(-.06+.025*Math.sin(t*1.8)));
  const halo=g.createRadialGradient(5,-13,28,5,-13,278);
  halo.addColorStop(0,'#ffbc5d9e');halo.addColorStop(1,'#ffb96400');
  g.fillStyle=halo;g.fillRect(-284,-307,576,578);
  for(let j=0;j<18;j++){
    const a=j*2.4,r=167+69*Math.sin(3.18*j+2);
    star(Math.cos(a)*r*1.5,Math.sin(a)*(r+20)-8*Math.sin(t+j),7+4*Math.sin(t*3+j),light,null)
  }
  const squeeze=.5-.5*Math.cos(2.8*t);
  // His fingers close underneath Rhea's palm. Her hand rests over his.
  const palm=gradient(200,-70,228,82,'#ffdfa0','#e3945d','#c0674c');
  path('M394 -129L172 -63Q130 -62 84 -91L16 -103Q-53 -106 -103 -57L-123 2Q-128 54 -76 82L21 119Q75 136 135 100Q184 68 205 66L397 49',
    palm,ink,6);
  line('M180 -55L330 -102','#fff0b4',7);
  path('M-391 3L-188 -15Q-143 -24 -107 -63L-60 -92Q-24 -121 38 -93L112 -57Q163 -28 135 6Q122 20 101 14Q130 47 105 63Q95 70 83 66Q97 102 60 105L47 100Q50 130 17 128L-72 91Q-140 86 -180 122L-383 185',
    gradient(-195,-60,-141,132,'#fff8ce','#ffe0a4','#f49b6a'),ink,6);
  line('M100 14L24 -28M83 66L-6 16M47 100L-26 56',warm,4);
  line('M-329 7L-186 -8Q-144 -17 -104 -57L-60 -85Q-24 -111 34 -86','#fff9d3',8);
  line('M49 -20L56 -33M21 27L27 17M-6 59L0 51','#d78d63',3);
  // The thumb crosses the joined hands at the top.
  g.save();g.translate(145,-54);g.rotate(-.038*squeeze);g.translate(-145,54);
  const thumb='M152 -51Q116 -95 66 -102Q18 -118 -15 -95L-64 -66C-94 -47 -72 -11 -40 -18Q-5 -24 26 -44Q76 -40 94 -24Q108 -13 119 10';
  line('M-62 -30Q-48 -6 23 -36Q85 -36 110 4','#ce644e70',11);
  path(thumb+'Q147 8 156 -19L164 -43',palm,null);
  line(thumb,ink,5);
  line('M119 -73Q89 -96 69 -94Q18 -111 -10 -88L-57 -61','#ffeeb5',6);
  path('M-58 -50Q-39 -65 -27 -65L-14 -42Q-54 -18 -58 -50Z','#ffc589','#a75342',2.5);
  line('M-3 -79L5 -65M4 -82L11 -70',warm,2.5);
  g.restore();
  // Hints of the curled fingertips are visible below the clasp.
  for(let i=0;i<3;i++){
    g.save();g.translate(-90+39*i,88+16*i-6*squeeze);g.rotate(-.19-.11*i+.11*squeeze);
    path('M-18 1L-20 -21C-22 -54 18 -53 19 -26L19 -3Q12 22 -9 13Q-15 9 -18 1',
      gradient(0,-41,0,13,'#fdbc7d','#ce7752'),ink,4.5);
    path('M-12 -21Q-14 -42 9 -33L12 -19Q-1 -14 -12 -21Z','#ffcf96','#b4624d',2);
    g.restore()
  }
  bracelet(-171,46,-1.88,1.37);
  star(-150,60,9,light,null)
}

// Draw over a 540 x 960 scene. t is shot-local seconds, angle is radians.
// Phone modes accept drawPhone options plus press (0..1). The notebook
// uses strike (0..1). 'memory' needs only the local time for the clasp.
export function insert(g,kind,t=0,opts={}){
  g.save();g.lineCap='round';g.lineJoin='round';
  const b=pen(g);
  if(kind==='memory')memory(g,b,t,opts);
  else if(kind==='note')notebook(g,b,t,opts);
  else handset(g,b,kind,t,opts);
  g.restore()
}
