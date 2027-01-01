// UL-001. The approved taxi reflection is shared by the character test and episode.
const streets = new WeakMap();
const portraits = new WeakMap();
const water = new Map();
function smooth(a, b, x) {
  const u = Math.max(0, Math.min(1, (x-a)/(b-a)));
  return u*u*(3-2*u);
}

// Rasterize only the portion of the original rig visible in the cab glass.
// The lids are distinct rig poses. Glass movement and eye light stay continuous.
const portraitScale = 2.4;
function portrait(draw, shot, lid) {
  let poses = portraits.get(draw);
  if (!poses) portraits.set(draw, poses = new Map());
  const key = shot*4 + lid;
  if (!poses.has(key)) {
    const layer = document.createElement('canvas');
    layer.width=900; layer.height=720;
    const ctx=layer.getContext('2d');
    ctx.translate(layer.width/2,layer.height/2+767*portraitScale);
    draw(ctx,shot,{t:0,scale:portraitScale,shadow:false,eyeOpen:lid/3,eyeFlare:0});
    poses.set(key, layer);
  }
  return poses.get(key);
}

// Reuse the two small lenses lit by the amber street lamp and blue sky.
function droplet(warm) {
  if (!water.has(warm)) {
    const layer=document.createElement('canvas');
    layer.width=18; layer.height=32;
    const ctx=layer.getContext('2d');
    const lens=ctx.createLinearGradient(0,0,0,32);
    lens.addColorStop(0,'#97d8ed40');
    lens.addColorStop(.4,'#0209147f');
    lens.addColorStop(.8,'#18374c55');
    lens.addColorStop(1,'#bef4ffb8');
    ctx.fillStyle=lens;
    ctx.beginPath();ctx.ellipse(9,16,8,15,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=warm?'#ffe2a8ba':'#c0f5ffbb';
    ctx.beginPath();ctx.ellipse(6,9,3,2,-.8,0,Math.PI*2);ctx.fill();
    water.set(warm,layer);
  }
  return water.get(warm);
}

export function paintMirror(canvas, drawLadyShot, { shot=20, t=1.2, scale=1.96, seats, streetPlate, fog=0, episodeTime } = {}) {
  const { width:w, height:h } = canvas;
  const g = canvas.getContext('2d');
  // Shared reflection canvas: a previous wetReflection/mirror paint may have
  // leaked clip/filter/alpha state (or stale pixels) into this context.
  // Reset + clear so every mirror paint starts from a clean slate.
  g.reset(); g.clearRect(0,0,w,h);
  const live = Number.isFinite(episodeTime);
  const time = live ? episodeTime : 0;
  const reveal = shot===20 ? 95.699 : shot===3 ? 13.33 : shot===26 ? 122.759 : Infinity;
  const dt = time-reveal;
  const hit = dt < 0 ? 0 : Math.exp(-dt*5);
  const sway = Math.sin(time*2.2);
  const glimmer = Math.exp(-(((dt+3.33)/.22)**2));
  // The drive and the final warning share a beat. The second time she stays.
  const presence = shot===20 ? smooth(-3.4,-.9,dt)
    : smooth(-.10,.09,dt)*(shot===3 ? (1-smooth(2.76,3.22,dt)) : 1);
  let seed = 12043;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function ramp(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  const sky = (y, z, ...colors) => ramp(g.createLinearGradient(0,y,0,z), colors);
  const halo = (x,y,r,...colors) => ramp(g.createRadialGradient(x,y,0,x,y,r), colors);
  function fill(p, ink, stroke, size=1) {
    if (typeof p === 'string') p = new Path2D(p);
    if (ink) { g.fillStyle = ink; g.fill(p); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = size; g.stroke(p); }
    return p;
  }
  function dot(x,y,r,ink,ry=r) {
    const p = new Path2D();
    p.ellipse(x,y,r,ry,0,0,Math.PI*2);
    fill(p,ink);
  }
  function light(x,y,r,hue,core) {
    g.save();
    g.globalCompositeOperation = 'screen';
    dot(x,y,r*7,halo(x,y,r*7,hue+'ec',hue+'3a',hue+'0e',hue+'00'));
    dot(x,y,r,halo(x,y,r,core,core+'f5',hue+'dc'));
    dot(x,y,r*3.6,hue+'43',1.5);
    g.restore();
  }
  function rain(l,t,width,height,count) {
    for (let i=0;i<count;i++) {
      const x=l+width*rnd(), y=t+height*rnd(), r=.6+7.5*rnd()**5, b=r*(1+1.65*rnd());
      g.save(); g.translate(x,y); g.rotate(.23*rnd());
      if (r>6 && rnd()<.25) fill('M0 0 Q-3 -24 -1 -47 T1 -110',null,sky(-110,0,'#a1dfef00','#a1dfef45'),r*.45);
      dot(0,0,r,sky(-b,b,'#97d8ed40','#02091477','#18374c44','#bef4ff77'),b);
      dot(-r*.3,-b*.5,r*.37,x<330?'#ffe2a8aa':'#c0f5ff99',r*.24);
      g.restore();
    }
  }

  function movingRain(l, top, width, height, count) {
    // The same drops cling to the glass across cuts. A few grow heavy and run.
    const warm=droplet(true), cool=droplet(false);
    g.fillStyle='#daefff4a';
    for(let i=0;i<count;i++){
      const x=l+rnd()*width, y=top+rnd()*height, size=rnd()**4;
      const speed=4+98*size, slide=speed*time+size*12*Math.sin(2*time+i);
      const cy=top+(y-top+slide) % (height+48)-24;
      const cx=x+size*2*Math.sin(cy*.03+i);
      const r=.7+size*5.7;
      if(r<1.45)g.fillRect(cx,cy,r,1.4*r);
      else g.drawImage(cx<330?warm:cool,cx-r,cy-r*1.75,2*r,3.5*r);
      if(r>4.4 && i%3===0)g.fillRect(cx,cy-10*r,1.4,8.6*r);
    }
  }

  // A shallow-focus street plate. Long reflections break into ripples below each lamp.
  function paintRoad() {
    const street = document.createElement('canvas');
    street.width=w; street.height=h;
    const s = street.getContext('2d');
    g.fillStyle = sky(190,1235,'#030911','#15455c','#416571','#204367','#4794a3');
    g.fillRect(0,0,w,h);
    fill('M-40 1190V258Q84 629 291 610Q175 655 102 624L115 956Q168 987 234 939L220 1116L388 1142L388 1250H0Z M1120 225Q950 431 642 420Q705 495 920 451Q1033 563 939 893L886 850L838 1000L816 1219H1100Z','#06131f');
    for (let i=0;i<410;i++) {
      const x=rnd()*w, y=190+rnd()*(380+Math.abs(x-540)*.75);
      dot(x,y,10+80*rnd(),i%2?'#030c1cbf':'#0d2332c9');
      if (i%13===0) fill('M'+x+' '+y+'q-14 130 1 '+(125+rnd()*262),null,'#07151e',3+6*rnd());
    }
    fill('M-10 847Q560 609 1100 132 M0 879Q610 614 1100 166 M248 258Q700 467 1085 462',null,'#071320',5);
    g.fillStyle=sky(1217,1760,'#2c5d74','#0d2135','#142738','#030b18');
    g.fillRect(0,1217,w,703);
    fill('M0 1240L441 1217L0 1395Z M1080 1248L758 1217L1080 1384Z','#070e1d');
    fill('M0 1413L444 1216 M1080 1399L756 1217',null,'#a4f3ff88',9);
    for (const [x,y,r,hue,core] of [
      [206,419,37,'#f88821','#ffefba'],[978,1032,32,'#ed6f20','#fff1b9'],
      [190,1085,16,'#f68425','#fff3b1'],[761,1125,11,'#f3812c','#ffe4b4'],
      [425,1174,9,'#f2963b','#fffde2'],[643,1193,6,'#44e3b3','#eaffdb'],
      [343,1234,21,'#59d7ff','#ffffff'],[454,1234,21,'#61cbff','#ffffff'],
      [695,1247,16,'#fc2811','#ff774f'],[822,1247,16,'#fc2811','#ff8054'],
    ]) {
      if (y<1200) fill('M'+x+' '+y+'h'+(x<540?-1:1)*r*3+'v'+(1230-y),null,'#0a1b29',r*.6);
      light(x,y,r,hue,core);
      for (let j=0;j<230;j++) {
        const u=rnd(), a=r*(.5+u*3);
        g.fillStyle=hue+(j%4?'33':'68');
        g.fillRect(x+(rnd()-.6)*a*2.7+(x-560)*u*.6,1254+u*(245+6*r),rnd()*a,2+6*rnd());
      }
    }
    if(streetPlate) {
      g.globalAlpha=.46;
      g.drawImage(streetPlate,-110,-70,1300,2300);
      g.globalAlpha=1;
    }
    s.drawImage(canvas,0,0);
    g.filter='blur(9px)'; g.drawImage(street,0,0); g.filter='none';
    return street;
  }
  if (live) {
    const key=streetPlate || drawLadyShot;
    let plate=streets.get(key);
    if (!plate || plate.width!==w || plate.height!==h) {
      plate=paintRoad();
      plate.getContext('2d').drawImage(canvas,0,0);
      streets.set(key,plate);
    }
    // Perspective closes toward the vanishing point as the cab advances.
    seed=51213;
    const z=1.12+.047*Math.sin(time*1.32)+.022*sway;
    const dx=20*sway, dy=6*Math.sin(time*3.3);
    g.drawImage(plate,540*(1-z)+dx,1220*(1-z)+dy,w*z,h*z);
    const pass=(time*.42)%1;
    const lamps=530-495*pass, road=1186+160*pass*pass;
    g.save();
    g.globalAlpha=.8*Math.sin(pass*Math.PI);
    for(const x of [lamps,lamps+52+115*pass]) {
      light(x,road,8+21*pass,'#66c8ec','#f7fdff');
      dot(x-30,road+112,60,halo(x-30,road+112,65,'#a3dfff88','#75dfff00'),155);
    }
    g.restore();
    // Streaks fan away from the horizon independently of the wet windshield.
    g.beginPath();
    for (let i=0;i<300;i++) {
      const x=rnd()*1340-50, y=240+(rnd()*1430+time*(950+470*rnd()))%1430;
      const len=12+rnd()*48;
      g.moveTo(x,y); g.lineTo(x-len*.18,y+len);
    }
    g.strokeStyle='#cef3ff35';g.lineWidth=1.6;g.stroke();
  } else paintRoad();
  dot(216,437,445,halo(216,437,445,'#ffcc783a','#ff854218','#ff854200'));
  if(live) movingRain(0,160,w,1490,1560);
  else rain(0,160,w,1490,2350);
  fill('M-30 1558L785 1394L750 1415L-10 1582Z M1120 1583L624 1513L663 1532L1120 1601Z','#06101a','#526571',2);

  // Cab roof, mirror stem, dash and a dim arc of the instrument cluster.
  fill('M-2 302Q530 216 1082 298V-1H-2Z',sky(0,300,'#030512','#101929','#03070d'),'#516775',5);
  fill('M-5 228L313 210Q349 209 345 154L341 -3M715 -3L710 167Q708 212 734 213L1083 229',null,'#040914',12);
  fill('M404 231Q530 160 676 224L630 418L611 454L604 634H474L488 441L443 411Z',sky(250,500,'#030610','#14202e','#040712'),'#040a11',11);
  fill('M450 410Q534 439 630 417 M485 460H607',null,'#2e4353',5);
  fill('M-2 1714Q501 1505 1082 1649V1922H-2Z',sky(1588,1888,'#273748','#070f1d','#030714'),'#44535b',4);
  fill('M-30 1820Q185 1546 547 1797L635 1935H-30Z','#030815','#162a39',17);
  for(let i=0;i<=38;i++){
    const a=Math.PI*(1+i/38);
    g.save(); g.translate(227,1955); g.rotate(a);
    g.fillStyle = i>31?'#ff633c':'#4bc7d7';
    g.fillRect(178,-2,i%4?12:24,4); g.restore();
  }
  fill('M-41 1806Q287 1490 665 1960',null,'#03060d',66);
  fill('M-41 1775Q287 1458 689 1940',null,'#526073',4);

  // The rosary is attached behind the housing. Its chain catches the streetlamp.
  g.save(); g.translate(857,827);
  const recoil=hit ? .12*hit*Math.sin(dt*24) : 0;
  g.rotate(live ? .105+.118*Math.sin(time*3.46)+.04*sway+recoil : .115);
  fill('M-13 0Q-23 170 0 324Q22 160 13 0M0 324V452',null,'#9c7548',4);
  for(let j=0;j<17;j++) {
    const y=115+j*20, x=Math.max(0,(324-y)*.085);
    for(const dx of x>4?[-x,x]:[0]) {
      dot(dx,y,9,halo(dx-3,y-5,12,'#ecbc72','#724731','#0b0910'),10);
    }
  }
  fill('M-7 450H7V478H35V492H7V548H-7V492H-35V478H-7Z',sky(450,548,'#bc8047','#49281d','#925734','#221820'),'#f1b269',2);
  g.restore();

  // Slight cant on the mirror. Draw the seat and window behind the actual shot rig.
  g.save(); g.translate(540,750); g.rotate(-.058+.004*sway);
  const glass = new Path2D('M-464 -125Q-463 -162 -414 -166Q-7 -198 419 -166Q475 -162 472 -104L447 132Q443 164 400 169Q-34 200 -407 168Q-453 165 -461 123Z');
  g.lineJoin='round';
  g.shadowColor='#010412e6'; g.shadowBlur=live?14:28; g.shadowOffsetY=21;
  fill(glass,'#101824','#070a11',79);
  g.shadowBlur=g.shadowOffsetY=0; g.shadowColor='transparent';
  fill(glass,null,sky(-219,212,'#5f8393','#0b121f','#182d3e','#030610','#202e3e'),65);
  fill(glass,null,'#060c12',46);
  fill('M-56 188L-46 226Q-45 238 -27 239H35Q49 237 50 225L53 190Z',sky(193,241,'#121923','#01040a'),'#314453',2);
  fill(glass,null,'#718a98',6);
  g.clip(glass);
  g.fillStyle=sky(-188,185,'#020917','#275570','#0c2133','#020511');
  g.fillRect(-500,-210,1000,420);
  for (let y=-120;y<125;y+=32) fill('M-480 '+y+'q500 -19 960 0',null,'#0a142581',2);
  g.save();
  if(live)g.translate(93*Math.sin(time*1.42),9*sway);
  light(-282,-38,19,'#fe8834','#ffdda2');
  light(-220,-29,8,'#fb5125','#fff0c3');
  light(321,-85,32,'#59a3dd','#e0feff');
  g.restore();
  if(live) movingRain(-480,-181,960,340,360);
  else rain(-480,-181,960,340,510);
  if(seats) g.drawImage(seats,-488,-745,976,1735);
  else for (const flip of [-1,1]) {
    g.save(); g.scale(flip,1);
    fill('M239 200L247 66Q250 16 294 7Q394 -16 499 -5L520 202Z',sky(-10,122,'#1b3547','#091424','#050914'),flip===1?'#82bed2':'#e59154',3);
    fill('M272 187L280 55Q289 24 334 20L487 6',null,'#3c4e5c',2);
    g.restore();
  }

  if(!live) {
    g.save(); g.translate(0,11+767*scale);
    if(shot) drawLadyShot(g,shot,{t,scale,shadow:false});
    g.restore();
  } else if (presence>0) {
    const climax=shot===20;
    const approach=climax ? smooth(-3.15,-.38,dt) : smooth(-.08,1.96,dt);
    const catchLight=climax ? smooth(-1.75,-.68,dt) : 1;
    // Frame 2871 is the onset of "mata". Open across 2871, 2872 and 2873.
    const lid=climax ? Math.max(0,Math.min(3,Math.round(time*30)-Math.round(reveal*30)+1)) : 3;
    const portraitCanvas=portrait(drawLadyShot,shot,lid);
    const factor=scale*(.79+.21*approach+.065*hit);
    g.save();
    g.translate((climax?-114:62)*(1-approach)+6*sway,11+(1-approach)*22+3*Math.sin(time*3.5));
    g.rotate((1-approach)*.058+.02*Math.sin(time*1.65));
    g.scale(factor/portraitScale,factor/portraitScale);
    g.globalAlpha=presence;
    g.drawImage(portraitCanvas,-portraitCanvas.width/2,-portraitCanvas.height/2);
    if(catchLight<1) {
      // A passing cold headlight catches the veil before it reaches her eyes.
      g.globalAlpha=presence*(1-catchLight);
      dot(0,0,360,halo(0,0,360,'#020915f0','#041121cd','#08162400'));
    }
    if(hit>.003) {
      g.globalCompositeOperation='screen';
      g.globalAlpha=hit*lid/3;
      for(const side of [-1,1]){
        const eye=side*14.7*862/497*portraitScale;
        dot(eye,-2,47,halo(eye,-2,47,'#ecfffffd','#92e4ff8f','#50ccff00'));
        dot(eye,-2,80,'#b6f7ff8c',1.8);
      }
    }
    g.restore();
  }
  g.fillStyle=halo(0,17,496,'#082b4a0b','#0422402d','#030816aa');
  g.fillRect(-500,-220,1000,440);
  fill('M-427 -190L-116 -190L-383 211H-467Z M-84 -190L-65 -190L-321 211H-343Z','#c9eeff0b');
  if(live) {
    const phase=(time*.44)%1;
    const x=-640+phase*1280;
    g.save();
    g.globalAlpha=.10+.28*glimmer;
    fill(glass,halo(x,-40,300,'#e9feff','#aacde05f','#bcdeed00'));
    if(glimmer>.005){
      g.globalAlpha=glimmer;
      light(-104+30*sway,-8,8,'#85dfff','#e7ffff');
    }
    g.restore();
    fog=shot===9 ? .59+.12*sway : .07+.05*sway+.16*(1-presence);
  }
  if (fog) {
    g.globalAlpha=fog;
    fill(glass, halo(-65,21,541,'#acd8e133','#b6e4ecaa','#f3ffffef'));
    g.globalAlpha=1;
  }
  fill(glass,null,'#03061692',16);
  g.restore();

  // Vignette and restrained film grain bind the vector highlights to the glass.
  g.fillStyle=halo(543,815,1240,'#02051200','#03061600','#010210a8');
  g.fillRect(0,0,w,h);
  if(live) return;
  const pixels=g.getImageData(0,0,w,h);
  for(let i=0;i<pixels.data.length;i+=4) {
    const noise=(rnd()+rnd()-1)*10;
    for(let c=i;c<i+3;c++) pixels.data[c]+=noise;
  }
  g.putImageData(pixels,0,0);
}
