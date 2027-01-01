// UL-001. Kardo's wardrobe and first-person shots share the same cloth, skin and watch.
import { rick } from '../../../../ricks-clip/characters/rick.js';
import { assertNotJoshClone } from '../../../../ricks-clip/characters/josh_brand.js';

const ink = '#2b1f1c', hair = '#2a2526', navy = '#162d48';
const mint = '#d9f0e7', piping = '#62938a', skin = '#c98259', skinSh = '#a86440', skinLine = '#8e5138';
const outfit = { name: 'Mang Kardo', top: mint, pants: '#263243', hairStyle: 'short', hair };
assertNotJoshClone(outfit, outfit.name);

function paint(g, p, fill, border, weight = 1) {
  if (typeof p === 'string') p = new Path2D(p);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (border) { g.strokeStyle = border; g.lineWidth = weight; g.stroke(p); }
  return p;
}
function stroke(g, path, color, w = 1) { paint(g, path, null, color, w); }
function oval(g, x, y, rx, ry, color, border, w) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  paint(g, p, color, border, w);
}
function box(g, x, y, w, h, r, color, border, lw) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  paint(g, p, color, border, lw);
}
function ramp(g, x, y, x1, y1, ...colors) {
  const grad = g.createLinearGradient(x, y, x1, y1);
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
  return grad;
}

// Simple Ricks-style steel bracelet and navy dial. Local +y runs back toward the elbow.
function watch(g, y, scale, minutes) {
  g.save();
  g.translate(0, y);
  g.scale(scale, scale);
  box(g,-28,-10,56,22,7,'#96a5b0',ink,4.8);
  stroke(g,'M-18 -9 V11 M18 -9 V11',ink,2.4);
  box(g,15,-4,6,8,2,'#a4b3be',ink,3.0);
  oval(g,0,0,19,19,'#cfd8df',ink,4.8);
  oval(g,0,0,13.5,13.5,'#233344',ink,2.6);
  for (let i=0; i<4; i++) {
    stroke(g,'M0 -9.5 V-12','#edf6f7',2.2);
    g.rotate(Math.PI/2);
  }
  for (const [period,size] of [[720,6.5],[60,10]]) {
    g.save();
    g.rotate(minutes*2*Math.PI/period);
    stroke(g,`M0 0 V${-size}`,'#f3fafb',2.5);
    g.restore();
  }
  oval(g,0,0,2.2,2.2,'#ff9468');
  stroke(g,'M-9 -6 Q-4 -11 3 -10','#f8ffff',2.4);
  g.restore();
}

function trousers(g) {
  for (const s of [-1,1]) {
    g.save();
    g.scale(s,1);
    paint(g,'M4 -262 L56 -257 Q51 -213 46 -150 L51 -115 L48 -41 L53 -22 H17 L16 -112 Q6 -171 4 -262Z',
      ramp(g,8,0,52,0,'#172330','#35465a','#232d3d'),ink,5);
    stroke(g,'M41 -223 L33 -142 L43 -130 M24 -115 L38 -108 M21 -44 L44 -38','#526177',2.3);
    paint(g,'M15 -25 H49 Q69 -24 76 -13 Q79 -8 77 -3 Q54 0 14 -3 Z','#262732',ink,4);
    stroke(g,'M18 -8 H74 M49 -20 L45 -15 M56 -18 L52 -14','#7c858a',2);
    g.restore();
  }
}

function uniform(g, t) {
  paint(g,'M-77 -406 Q-77 -456 -35 -462 L40 -461 Q73 -455 76 -407 L72 -344 L77 -289 Q12 -277 -77 -290 L-72 -343Z',
    ramp(g,-70,-445,63,-284,'#f7fff3',mint,'#8bb2ad'),ink,5.5);
  paint(g,'M-71 -386 Q-54 -376 -47 -334 L-12 -314 L-39 -314 L-7 -296 L63 -308 L72 -294 Q1 -282 -72 -292Z','#5e848640');
  paint(g,'M-34 -455 Q-3 -411 34 -455 L8 -405 H-7Z','#89553d',ink,3);
  for (const s of [-1,1]) {
    g.save(); g.scale(s,1);
    paint(g,'M3 -410 L28 -460 L44 -445 L36 -399 L19 -418Z',mint,ink,3.4);
    stroke(g,'M38 -437 L34 -407 L21 -420',piping,2.4);
    g.restore();
  }
  stroke(g,'M-3 -409 V-294 M-67 -304 L-29 -298 M17 -308 L57 -326','#638581',2.5);
  for (const y of [-392,-362,-332,-302]) oval(g,2,y,3,3,'#f2fff5','#486562',1.8);
  // Polo pocket and retractable pen on the opposite side from the towel.
  box(g,-54,-405,7,44,2,'#294c79',ink,2);
  box(g,-53,-410,5,7,1,'#cbd0d3',ink,1.5);
  paint(g,'M-62 -387 H-20 V-352 L-41 -344 L-62 -352 Z',mint,'#4b6c69',2.6);
  stroke(g,'M-61 -380 H-21',piping,3);
  stroke(g,'M-51 -396 H-47 V-374','#c29452',3.8);
  // Left shoulder bimpo. Two cobalt woven stripes and loose fringe.
  g.save();
  g.translate(55,-452);
  g.rotate(.036*Math.sin(t*2.3));
  paint(g,'M-22 1 Q6 -18 23 6 Q30 18 25 61 L31 116 Q11 123 -18 117 L-22 92 Q-14 54 -22 1Z',
    ramp(g,-18,0,27,0,'#d6e3e8','#fffaf0','#ece9df','#a2b6c7'),ink,3.7);
  stroke(g,'M-4 10 Q-7 31 -3 60 T-5 96 M16 19 L12 79','#bec8c7',2.2);
  stroke(g,'M-17 100 Q10 106 28 99','#275381',6);
  stroke(g,'M-17 110 Q10 116 29 109','#477cac',3);
  for (let i=-15;i<30;i+=4) stroke(g,`M${i} ${118-0.004*(i-6)**2} l1 4`,'#e1e6e4',2.4);
  g.restore();

  stroke(g,'M-31 -445 L-10 -359 L1 -347 L14 -359 L32 -445',navy,9);
  stroke(g,'M-31 -445 L-10 -359 M14 -359 L32 -445','#386184',2.2);
  g.save();
  g.translate(1,-347);
  g.rotate(-.06+.04*Math.sin(2.6*t));
  box(g,-25,5,50,37,4,'#e6f1ef',navy,3.8);
  box(g,-7,-3,14,10,2,'#a1b8be',ink,2);
  box(g,-20,11,15,20,1,'#7b989f');
  oval(g,-12.5,18,5,5,'#f2e3cd');
  paint(g,'M-20 31 Q-12 15 -5 31Z',navy);
  stroke(g,'M0 15 H18 M0 21 H12 M0 27 H16',navy,2);
  stroke(g,'M-20 36 H20','#c95d35',2.8);
  g.restore();
  box(g,-75,-288,150,47,8,'#263243',ink,4);
  box(g,-73,-285,146,18,4,'#382f2d',ink,3);
  box(g,-15,-286,30,19,3,'#a2a7a7',ink,3);
  box(g,-10,-282,20,11,1,'#403b3c');
  stroke(g,'M-56 -286 V-264 M52 -286 V-264','#5a687c',7);
}

function sleeve(g, points, left, minutes) {
  const [[sx,sy],[ex,ey],[hx,hy]]=points;
  const path = `M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`;
  // Chunky Ricks-style rounded tube arms matching rick.js/josh_brand.js
  stroke(g,path,ink,34);
  stroke(g,path,skin,22);
  g.save();
  g.translate(sx,sy);
  g.rotate(Math.atan2(sx-ex,ey-sy));
  paint(g,'M-16 -12 Q0 -26 16 -15 L26 -3 L27 49 Q0 56 -26 50 L-25 16Z',
    ramp(g,-25,0,25,0,'#b6d2cc',mint,'#b8d4cc'),ink,6);
  stroke(g,'M-22 39 Q-1 45 23 39',piping,5);
  stroke(g,'M-19 47 Q0 52 22 47','#ecfff4',2.8);
  g.restore();
  if (hy < ey) {
    // Raised forearm crosses cleanly in front of cuff when gripping steering wheel
    const raised=`M${ex} ${ey} L${hx} ${hy}`;
    stroke(g,raised,ink,36);
    stroke(g,raised,skin,24);
  }
  if (left) {
    g.save(); g.translate(hx,hy); g.rotate(Math.atan2(ex-hx,hy-ey));
    watch(g,hy<ey ? -30:-22,.56,minutes);
    g.restore();
  }
}

function hairAndFeatures(g, mood, look, tilt, blink, pupilY=-6.5) {
  g.save();
  g.translate(0,-452);
  g.rotate(tilt*Math.PI/180);
  g.translate(0,-90);
  // Receding temples, silver sideburns and a side part above Rick's brow animation.
  paint(g,'M-100 7 Q-125 -75 -81 -104 Q-66 -121 -35 -119 L-43 -127 Q18 -140 63 -108 Q92 -102 102 -60 Q112 -37 101 9 L87 6 Q85 -49 62 -61 L48 -81 Q-5 -76 -28 -88 Q-65 -83 -72 -56 Q-89 -40 -87 5 Z',
    ramp(g,0,-135,0,1,'#453d39',hair,'#504d4e'),ink,6);
  paint(g,'M-88 -84 Q-52 -124 14 -116 Q34 -113 57 -98 Q10 -111 -26 -101 L-19 -109 Q-53 -107 -88 -84','#605550');
  stroke(g,'M-98 -54 Q-89 -110 -31 -115 M-27 -124 Q12 -128 51 -104','#a2bfc4',2.8);
  for (const s of [-1,1]) {
    g.save(); g.scale(s,1);
    paint(g,'M82 -65 Q94 -44 101 -41 L96 0 L89 1 Q91 -34 82 -65','#7b7875');
    stroke(g,'M93 -49 Q97 -35 96 -20 M86 -46 Q92 -28 91 -11','#c0b9aa',2.4);
    g.restore();
  }
  if (!blink) {
    for (const s of [-1,1]) {
      g.save(); g.translate(1.2*(27*s+8*look),-10.4); g.scale(s,1);
      if (mood==='scared') {
        oval(g,0,0,17,17,'#fffef9');
        oval(g,look*7*s,pupilY,7,8,ink);
        oval(g,look*7*s-2,pupilY-2.5,2.2,2.2,'#fff');
        stroke(g,'M7 28 Q19 27 24 20','#a28072',2.4);
      } else {
        const dy=mood==='tired'?4:0;
        stroke(g,`M-10 ${dy+14} Q1 ${dy+24} 17 ${dy+12}`,'#9d796a',2.8);
      }
      stroke(g,'M27 3 l8 3 M29 -4 l9 -1','#b7a092',2.2);
      g.restore();
    }
  }
  g.translate(look*5.76,0);
  if (mood==='relieved') {
    stroke(g,'M-25 43 Q1 65 25 43',hair,6);
  }
  paint(g,'M0 25 Q-11 18 -24 23 Q-34 26 -42 39 Q-28 38 -25 34 L-28 39 Q-8 38 0 33 Q9 39 29 40 L25 35 L42 39 Q25 14 0 25Z',hair,ink,3.5);
  stroke(g,'M-31 32 L-26 28 M-23 33 L-16 28 M23 30 L28 34 M15 29 L21 33','#8a8079',2.4);
  stroke(g,'M-18 69 Q0 75 17 69','#ab9486',2);
  g.restore();
}

function ease(a,b,t) {
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}

/** Radians for the wheel drawn in front of the seated driver, shared by both grips. */
export function kardoSteer(t) {
  if(!Number.isFinite(t)) return 0;
  const correction=ease(82.12,82.45,t)-ease(82.55,83.24,t);
  const tremor=ease(83.9,84.23,t)*.016*Math.sin(27*t);
  return .084*Math.sin(2.32*t)+.04*Math.sin(4.41*t)+.15*correction+tremor;
}

/** Feet at (x,y), height includes hair and shoes. The front view places his left on screen right. */
export function drawKardo(g,{ x=0,y=0,height=600,mood='tired',t=0,flip=1,driving=false,minutes=14,episodeTime }={}) {
  const live = driving && Number.isFinite(episodeTime);
  if(live) t=episodeTime;
  const scared = mood==='scared';
  const expr = ({tired:'stern',scared:'shock',relieved:'neutral',alert:'think'})[mood] ?? 'neutral';
  let tilt = (({tired:4,scared:-5,relieved:2,alert:-2})[mood] ?? 0) + Math.sin(2.5*t)*.72;
  let look = (scared ? .76 : mood==='relieved' ? -.35 : .25) + .08*Math.sin(t*3.2);
  let blink = !scared && (t+.65)%3.5<.10;
  let bob=Math.sin((scared?4.4:2.4)*t)*(scared?2.5:1.6);
  let sway=0, pupilY=-6.5;
  let exprBlend=mood==='tired' ? {from:'nervous',t:.51} : null;
  if(live){
    // His gaze darts toward the side glass, then returns to the road. He
    // resists looking up into the mirror until the later reveal.
    const jolt=ease(83.86,84.02,t)-ease(84.08,84.78,t);
    const glance=ease(82.26,82.40,t)-ease(82.58,82.77,t);
    const nod=ease(55.13,55.85,t)-ease(55.91,56.43,t);
    const scan=ease(56.68,56.85,t)-ease(57.35,57.72,t);
    if(scared) {
      look=.13+.64*glance-.69*ease(83.92,84.08,t)+.4*ease(84.43,84.74,t);
      tilt=-2.6+3.4*glance-5*jolt+1.2*Math.sin(4.6*t);
      blink=t>82.81 && t<82.91;
      pupilY=1.4-3.1*glance-3*jolt;
      bob+=2.8*Math.sin(7.3*t)-9*jolt;
      sway=3.6*Math.sin(3.8*t)-6*jolt;
      exprBlend={from:'nervous',t:.58+.4*ease(83.76,84.1,t)};
    } else {
      look=.28-.86*scan+.08*Math.sin(3.2*t);
      tilt+=3.1*nod-5*scan;
      blink=(t>55.79&&t<55.98)||(t>57.58&&t<57.68);
      bob+=6*nod+1.2*Math.sin(7.1*t);
      sway=3.1*Math.sin(2.1*t)-2.2*scan;
      exprBlend={from:'nervous',t:.54+.38*nod+.1*scan};
    }
  }
  const arms=[-1,1].map(s => driving
    ? [[s*65,-426],[s*117,-332],[s*89,-406+Math.sin(t*4)*2]]
    : [[s*65,-426],[s*96,-347],[s*(scared?112:89),-267]]);
  const steer=live?kardoSteer(t):0;
  if(live) {
    // The wheel rim is fixed in cab space. Cancel torso motion at both
    // wrists and absorb the changing reach at the elbows.
    const r=680*.143, cy=-680*.597+.41*r;
    for(const arm of arms) {
      const a=Math.sign(arm[2][0])*1.15+steer;
      arm[2]=[r*Math.sin(a)-sway,cy-r*Math.cos(a)-bob];
      arm[1][0]+=.42*(arm[2][0]-Math.sign(arm[2][0])*89);
      arm[1][1]+=.48*(arm[2][1]+406);
    }
  }
  g.save();
  g.translate(x,y); g.scale(flip*height/680,height/680);
  g.lineJoin=g.lineCap='round';
  const stance={ drawLegs:trousers, apply:ctx=>ctx.translate(sway,bob) };
  rick(g,outfit,{
    stance, headTilt:tilt, expr, look, blink,
    exprBlend,
    L:{points:arms[0],front:true}, R:{points:arms[1],front:true},
    propL(ctx){uniform(ctx,t); sleeve(ctx,arms[0],false,minutes);},
    propR(ctx){sleeve(ctx,arms[1],true,minutes);},
  });
  stance.apply(g);
  hairAndFeatures(g,mood,look,tilt,blink,pupilY);
  for (const arm of arms) {
    g.save(); g.translate(...arm[2]);
    if(live) g.rotate(steer);
    const size=driving ? .58 : .46;
    g.scale(-Math.sign(arm[2][0])*size,driving ? size : -size);
    grip(g); g.restore();
  }
  g.restore();
}

// ---------- Ricks-Clip / Josh-Option-A rounded chibi hands (zero nails, zero veins/wrinkles!) ----------
// In hand space fingers extend toward -Y and the left-hand thumb sits on +X.

function pillFinger(g, x, y, len, rad, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  box(g, -rad, -len, rad * 2, len + rad, rad, skin, ink, 5.2);
  g.restore();
}

function grip(g) {
  // Chunky rounded cartoon fist/mitten wrapping cleanly around wheel or flashlight
  // Plump thumb tucked neatly on inner +X side
  g.save();
  g.translate(22, 6);
  g.rotate(0.45);
  oval(g, 0, -9, 10.5, 16, skin, ink, 5.4);
  g.restore();
  // Smooth rounded mitten palm
  oval(g, 0, 2, 27, 25, skin, ink, 5.6);
  // Three soft plump curled knuckle nubs (thick dark outline, zero fingernails!)
  for (const [fx, fy, rx, ry] of [[-16, -15, 9.2, 10.5], [0, -18, 9.8, 11], [15, -14, 9.0, 10]]) {
    oval(g, fx, fy, rx, ry, skin, ink, 5.0);
  }
  // Clean inner palm cover so knuckle lower outlines dissolve smoothly into palm
  oval(g, 0, 1, 22.8, 20.5, skin, null);
  // Seamless wrist bridge so forearm flows cleanly into the palm (no dark wrist cut line!)
  box(g, -20.5, 10, 41, 24, 6, skin, null);
  // Soft inner cel-shade continuation along left edge to match forearm shade
  box(g, -20.5, 12, 9.5, 22, 3, skinSh + '55', null);
  // Minimal gentle finger-crease ticks
  stroke(g, 'M-8 -10 Q-7 -3 -8 2 M7 -10 Q8 -3 7 2', skinLine, 2.8);
}

function openHand(g, action) {
  const wide = action === 'flinch';
  const point = action === 'point' || action === 'press';

  if (point) {
    // Extended plump rounded index pill finger (aligned to `to` pin at tip)
    pillFinger(g, 16, -14, 46, 8.8, 0.04);
    // Cute rounded thumb tucked softly beside palm
    g.save();
    g.translate(25, 12);
    g.rotate(0.68);
    oval(g, 0, -10, 9.5, 15, skin, ink, 5.2);
    g.restore();
    // Main rounded palm
    oval(g, 0, 3, 25, 22, skin, ink, 5.6);
    // Curled side fingers as soft compact chibi nubs
    for (const [fx, fy] of [[-16, -12], [-3, -15]]) {
      oval(g, fx, fy, 8.5, 9.5, skin, ink, 4.8);
    }
    oval(g, 0, 3, 21.8, 18.8, skin, null);
    // Dissolve index base stroke + seamless wrist bridge into forearm
    oval(g, 15, -8, 7.2, 9.5, skin, null);
    box(g, -20.5, 10, 41, 24, 6, skin, null);
    box(g, -20.5, 12, 9.5, 22, 3, skinSh + '55', null);
    stroke(g, 'M-10 -5 Q-10 3 -9 7 M2 -6 Q2 2 3 6', skinLine, 2.8);
    return;
  }

  if (action === 'wipe') {
    // Compact flat rounded mitten palm with 4 cozy grouped pill fingers pressing rag
    for (const [fx, fy, len, r, rot] of [
      [-18, -12, 26, 7.6, -0.08],
      [-6, -16, 33, 8.0, -0.02],
      [7, -16, 34, 8.0, 0.03],
      [19, -12, 27, 7.5, 0.09],
    ]) {
      pillFinger(g, fx, fy, len, r, rot);
    }
    g.save();
    g.translate(25, 6);
    g.rotate(0.62);
    oval(g, 0, -11, 9.2, 16, skin, ink, 5.2);
    g.restore();
    oval(g, 0, 2, 26, 22, skin, ink, 5.6);
    oval(g, 0, 0, 23, 20, skin, null);
    box(g, -20.5, 10, 41, 24, 6, skin, null);
    box(g, -20.5, 12, 9.5, 22, 3, skinSh + '55', null);
    stroke(g, 'M-12 -13 V-4 M0 -16 V-5 M12 -13 V-4', skinLine, 2.6);
    return;
  }

  // Open / flinch chibi hand (4 plump rounded fingers + thumb, zero nails!)
  const fSpecs = wide
    ? [[-21, -12, 32, 7.8, -0.44], [-8, -16, 40, 8.2, -0.14], [7, -17, 42, 8.2, 0.12], [20, -12, 34, 7.6, 0.42]]
    : [[-19, -12, 28, 7.8, -0.22], [-7, -16, 35, 8.2, -0.06], [6, -16, 37, 8.2, 0.06], [18, -12, 30, 7.6, 0.22]];
  for (const [fx, fy, len, r, rot] of fSpecs) {
    pillFinger(g, fx, fy, len, r, rot);
  }
  g.save();
  g.translate(24, 6);
  g.rotate(wide ? 0.88 : 0.65);
  oval(g, 0, -12, 9.8, 17, skin, ink, 5.2);
  g.restore();
  oval(g, 0, 2, 27, 23, skin, ink, 5.6);
  oval(g, 0, 0, 23.6, 20.6, skin, null);
  box(g, -20.5, 10, 41, 24, 6, skin, null);
  box(g, -20.5, 12, 9.5, 22, 3, skinSh + '55', null);
}

function cloth(g) {
  paint(g,'M-46 -51 Q-25 -61 3 -58 L39 -64 L56 -50 L52 -22 Q67 -9 58 0 L63 29 L46 51 L11 39 L-22 48 L-56 44 Q-67 36 -52 8 L-63 -21 Q-61 -29 -46 -51Z',
    ramp(g,-40,-42,48,38,'#d4e5e8','#92bac7','#6194a8','#9ec4cb'),ink,5.2);
  paint(g,'M-49 -47 L-19 -30 L-56 -19 L-31 4 L-53 20 L-18 16 L-51 39 L-12 34 L26 22 L57 31 L44 4 L54 -16 L26 -32 L40 -59 L11 -45Z','#43637655');
  g.save();
  g.setLineDash([4,4]);
  stroke(g,'M-56 -21 L-44 -47 L-15 -52 L36 -60 L52 -48 L47 -20 M-52 39 L-23 43 L12 33 L44 46 L58 30','#dff5eb',2.0);
  g.restore();
}

function torch(g, angle, distance) {
  g.save(); g.rotate(angle);
  // Flashlight frame uses +X for the optical axis. Both cone edges originate on the lens.
  const lens = 76, length = Math.max(distance-lens,0);
  if (length>0) {
    g.save();
    g.translate(lens,0); g.globalCompositeOperation='screen';
    const beam = ramp(g,0,0,length*1.12,0,'#fff8cc99','#ffdb904b','#ffd58e25','#ffdfa700');
    for (const spread of [.30,.20,.105]) {
      const end=length*1.12, w=16+spread*end;
      paint(g,`M0 -16 L${end} ${-w} V${w} L0 16 Z`,beam);
    }
    for (const [cx,r,core] of [[length,23+length*.27,'#ffe9a791'],[0,69,'#fff3c7bf']]) {
      const glow = g.createRadialGradient(cx,0,0,cx,0,r);
      glow.addColorStop(0,core); glow.addColorStop(1,'#ffe89200');
      oval(g,cx,0,r,r,glow);
    }
    g.restore();
  }
  const metal = ramp(g,0,-20,0,20,'#1e313c','#6e8b9a','#37505e','#1a2c3c','#4c626c');
  box(g,-45,-13,92,26,5,metal,ink,4.6);
  for (let x=-36;x<32;x+=8) stroke(g,`M${x} -10 v20`,'#10222e',2.0);
  paint(g,'M25 -13 L48 -21 L76 -21 V21 L48 21 L25 13Z',metal,ink,4.8);
  box(g,63,-22,8,44,2,'#d49b4a',ink,3.5);
  stroke(g,'M30 -10 L48 -17 H62','#c9dce4',2.6);
  oval(g,lens,0,5.5,19,'#fffbd7','#ffd575',2.6);
  g.restore();
}

function forearm(g, length, left, minutes) {
  const cuff = Math.max(92, length * .66);
  const start = Math.max(length + 32, cuff + 52);
  // Simple chunky rounded Ricks-Clip / Josh-Option-A tube arm (uniform curve, thick warm ink!)
  const hw = 24, bw = 34;
  paint(g, `M${-hw} 6 L${-bw} ${cuff + 16} L${bw} ${cuff + 16} L${hw} 6 Z`,
    skin, ink, 5.8);
  // Subtle single cel shade band along inner edge (no muscle/vein hatching!)
  paint(g, `M${-hw + 2} 6 L${-bw + 3} ${cuff + 14} L${-bw + 16} ${cuff + 14} L${-hw + 11} 6 Z`,
    skinSh + '55', null);
  // Re-stroke side edges cleanly on top of shade edge (no top cap across wrist)
  stroke(g, `M${-hw} 6 L${-bw} ${cuff + 16} M${hw} 6 L${bw} ${cuff + 16}`, ink, 5.8);

  if (left) watch(g, 56, Math.min(1.42, .92 + 34 / cuff), minutes);

  // Oversized rounded short mint-white driver sleeve cuff matching Mang Kardo's polo 1:1
  g.save();
  g.translate(0, cuff);
  const end = start - cuff;
  paint(g, `M-52 ${end} L-48 8 Q-48 -6 -34 -6 H34 Q48 -6 48 8 L54 ${end} Z`,
    ramp(g, -50, 0, 50, 0, '#aecbc5', mint, '#c6dfd7', '#94b5b2'), ink, 6.0);
  stroke(g, 'M-46 9 Q0 16 46 9', piping, 5.2);
  stroke(g, 'M-44 1 Q0 8 44 1', '#f2fff8', 2.4);
  g.restore();
}

/** In 540×960 units, 'to' pins the grip, cloth center or fingertip.
 *  'from' is an upper-arm point outside the crop. */
export function drawArm(g,{side='left',from,to,action='grip',width=65,t=0,aim=[270,260],minutes=14,episodeTime}={}) {
  const left = side==='left', sign=left?1:-1;
  const p=width/65;
  // Move the elbow with breathing and road vibration without displacing
  // the wheel grip, button fingertip or flashlight target.
  let dx=from[0]-to[0], dy=from[1]-to[1];
  if(Number.isFinite(episodeTime)){
    t=episodeTime;
    const vibration=t<103 ? (t>=97.29?4:1.5)*Math.sin(20*t+sign) : 0;
    dx+=7*Math.sin(2.8*t+.43*sign)+vibration;
    dy+=5*Math.sin(3.55*t)+.5*vibration;
  }
  const angle=Math.atan2(-dx,dy);
  const point=action==='point'||action==='press';
  // The index starts at (16,-14) and extends 46 units at a .04 rad bend.
  const offsetY=point ? (Number.isFinite(episodeTime)?60:67) : 0, offsetX=point ? -18 : 0;
  const bend=action==='flinch' ? .12+.025*Math.sin(23*t) : 0;
  g.save();
  g.lineJoin=g.lineCap='round';
  g.translate(...to);
  g.rotate(angle);
  g.scale(sign*p,p);
  g.translate(offsetX,offsetY);
  if(action==='wipe') cloth(g);
  forearm(g,Math.hypot(dx,dy)/p-offsetY,left,minutes);
  g.translate(0,32); g.rotate(bend); g.translate(0,-32);
  if(action==='torch') {
    const ax=aim[0]-to[0], ay=aim[1]-to[1];
    const a=Math.atan2(ay,ax)-angle;
    torch(g,Math.atan2(Math.sin(a),sign*Math.cos(a)),Math.hypot(ax,ay)/p);
  }
  if(action==='grip'||action==='torch') grip(g);
  else openHand(g,action);
  g.restore();
}
