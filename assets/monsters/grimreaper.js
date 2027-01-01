// Project Zero · Grim Reaper, Elmsworth Cemetery
// Hand-inked Canvas rig. Ground center is (0, 0), the hood is 892 units tall.
// Shapes inside the character use y=0 at the crown. The weapon and fingers
// share a grip transform, so the blade can swing without slipping in the hand.
import { clamp, D2R, drawContactShadow } from './rig_kit.js';

const INK = '#060811', VOID = '#02040c';
const BONE = '#ddd7c5', SHADE = '#696979', GLINT = '#fcf2db';
const TRIM = '#94afc0', STEEL = '#45546a', EDGE = '#7995af', ICE = '#9ffaff';
const TAU = Math.PI * 2;

function brushes(g, rim) {
  function path(d, fill, outline = INK, w = 3) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (outline) { g.strokeStyle = outline; g.lineWidth = w; g.stroke(p); }
    return p;
  }
  const wash = (d, color) => path(d,color,null);
  const line = (d, color, w=1.5) => path(d,null,color,w);
  function oval(x,y,rx,ry,fill,outline=null,w=1.5,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,TAU);
    path(p,fill,outline,w);
  }
  function shade(gr, colors) {
    colors.forEach((c,i) => gr.addColorStop(i/(colors.length-1),c));
    return gr;
  }
  const grad = (x,y,x2,y2,...colors) => shade(g.createLinearGradient(x,y,x2,y2),colors);
  const spot = (x,y,r,...colors) => shade(g.createRadialGradient(x,y,0,x,y,r),colors);
  const metal = (a,b) => grad(a,0,b,0,'#243041','#90aaba','#eefaff','#53667e','#202435');
  const silk = (a,b) => grad(a,0,b,0,'#0a0e1c','#293648','#151e31','#0c1020','#35425a','#0a0e19');
  const bone = (a,b) => grad(a,0,b,0,SHADE,BONE,GLINT,'#a69f95','#4c5060');
  function glow(d,width=2.4) {
    if (!rim) return;
    g.save();
    g.shadowBlur = 13 * rim;
    g.shadowColor = '#48e6ff';
    line(d,'rgba(107,227,254,' + rim*.82 + ')',width);
    g.restore();
  }
  function mirror(fn) {
    for (const s of [-1,1]) { g.save(); g.scale(s,1); fn(s); g.restore(); }
  }
  function gem(x,y,r) {
    g.save(); g.translate(x,y); g.scale(r,r);
    path('M0 -1.65 L1 0 L0 1.65 L-1 0Z',metal(-1,1),INK,.17);
    path('M0 -1.36 L.7 0 L0 1.36 L-.7 0Z',grad(0,-1,0,1,'#133148','#25bed6','#0d485b'),INK,.12);
    wash('M0 -1.2 L0 .66 L-.54 0Z',ICE);
    oval(-.16,-.3,.2,.2,'white');
    g.restore();
  }
  return {g,path,wash,line,oval,grad,spot,metal,silk,bone,glow,mirror,gem};
}

export function drawScythe(g, handPt, angle, opts={}) {
  const {len=840,handleOffset=420,flip=1,rim=0,slashAlpha=0,bladeScale=1} = opts;
  const {path,wash,line,oval,grad,metal,glow,gem} = brushes(g,clamp(rim));
  g.save(); g.translate(...handPt); g.rotate(angle); g.scale(flip,1);
  g.lineJoin = g.lineCap = 'round';
  const top = handleOffset-len, foot = handleOffset;
  // Ebon ash pole, cut grain and a bound leather grip.
  g.save(); g.translate(0,top); g.scale(1,len/900);
  const haft = 'M-13 0 L12 0 C16 170 4 325 11 424 Q12 688 14 782 L9 899 L-8 899 L-11 806 Q-6 705 -10 460 C-17 347 -2 180 -13 0Z';
  glow(haft,1.7);
  path(haft,grad(-11,0,12,0,'#1c1420','#644a3c','#936c51','#432e29','#170f1a'));
  line('M-6 20 Q4 195 -6 302 L-2 413 M1 144 Q8 221 1 293 M5 601 Q10 771 5 834 M-4 671 L-3 866','#251d21',2.4);
  line('M7 112 L6 222 M-6 306 L-6 396 M2 525 Q0 717 4 799','#d0a67d90',1.2);
  g.restore();
  function band(y,w,h) {
    path('M-'+w+' '+(y-h)+' q'+w+' 3 '+2*w+' 0 v'+h+' q-'+w+' 4 -'+2*w+' 0Z',metal(-w,w),INK,2);
    line('M'+(2-w)+' '+(y-h+2)+' q'+(w-2)+' 3 '+(2*w-4)+' 0','#f4faffaa',1);
  }
  for(let y=-61;y<=63;y+=13) {
    path('M-12 '+y+' l24 -7 v13 l-24 8Z',grad(-12,0,12,0,'#131926','#534546','#191524'),INK,1.5);
  }
  for(const y of [-61,75,foot-62,foot-49,foot-12]) band(y,14,7);
  g.save(); g.translate(0,foot-8);
  path('M-14 -4 L14 -4 L16 7 L0 36 L-16 7Z',metal(-16,16),INK,2.5);
  gem(0,7,6);
  g.restore();

  g.translate(0,top);
  g.save(); g.scale(bladeScale,1);
  if(slashAlpha>0) {
    g.save(); g.globalAlpha*=clamp(slashAlpha);
    wash('M25 -12 C115 -214 350 -191 406 227 Q204 -50 25 -12Z',
      grad(30,-115,20,51,'#6cecff00','#64deff24','#8bf6ff87'));
    line('M401 205 Q363 -75 160 -108 M385 155 C344 9 250 -66 116 -68','#89f6ff95',3);
    g.restore();
  }
  // Hollow-ground blade with a polished bevel, dark fuller and two edge chips.
  const blade = 'M-11 -4 C98 -53 285 -35 396 227 C303 87 208 57 155 50 L145 37 L142 48 Q76 39 -8 69Z';
  glow(blade,4);
  path(blade,grad(22,-11,360,169,'#33445c','#68859a','#34455c','#c7e0eb','#445970','#1d2a3e'),INK,4.5);
  wash('M0 45 C130 8 270 26 396 227 Q275 67 155 50 L145 37 L142 48 Q66 40 0 66Z',
    grad(12,13,363,184,'#638caa','#f0fdff','#91d6ea','#fff','#88c8df'));
  wash('M3 -3 C120 -41 253 -19 360 155 C254 22 154 -10 3 31Z',grad(0,0,260,25,'#141b2b','#293e54','#141e30'));
  line('M12 0 C135 -37 272 1 371 180','#cbf7ff',2.1);
  line('M14 42 Q216 -18 366 181','#20283c',2);
  line('M15 59 Q97 38 139 46 M158 48 Q286 68 395 226',ICE,1.9);
  for(let j=0;j<6;j++) {
    g.save(); g.translate(67+j*26,7+Math.pow(j-1,2)*1.3); g.rotate((j-1)*.105);
    line('M-8 3 L-2 -3 L4 2 L-2 8Z M4 2 L12 2','#85bacf',1.2);
    g.restore();
  }
  wash('M110 -17 L131 -16 L97 40 L83 42Z M142 -15 L148 -14 L113 37 L108 38Z','#eaffff2e');
  g.restore();
  // The three ferrules are functional joints, with a small hooked counterweight.
  path('M-5 -6 Q-36 -25 -60 -2 Q-36 -4 -27 20 L-43 35 Q-24 29 -8 44Z',metal(-60,0),INK,3);
  path('M-19 -14 L5 -26 L31 -6 L49 -3 L33 8 L27 51 L10 78 L-17 68Z',metal(-23,36),INK,3);
  path('M-13 -7 L3 -18 L25 0 L19 46 L6 62 L-12 48Z','#172536',INK,2);
  gem(4,19,14);
  for(const y of [76,91,106]) band(y,19,11);
  line('M-12 119 L0 146 L10 118','#debe8b',2.5);
  g.restore();
}

// Skull inside the hood. Three-quarter turns compress the far socket and
// offset the nasal cavity and jaw. A true profile is drawn separately.
function skull(b,turn,pulse,open) {
  const {g,path,wash,line,oval,grad,spot,mirror} = b;
  g.save();
  g.translate(turn ? 17 : 0,51);
  if (turn) g.scale(.91,1);
  const ivory = spot(-12,76,86,'#fff4da','#c9c6b9','#858798','#303344');
  const dome = 'M-60 55 C-68 14 -44 -5 -1 -6 C46 -6 65 18 61 55 L56 71 L62 82 Q59 93 46 94 L36 109 L32 121 L-34 121 L-36 106 L-46 94 Q-60 94 -63 82 L-55 71Z';
  path(dome,ivory,INK,3.6);
  wash('M-55 53 Q-39 30 -13 48 L-4 53 L2 47 L8 51 Q42 29 56 57 Q54 2 5 -2 Q-57 -2 -55 53Z',
    grad(0,5,0,55,'#080a16f7','#1a253598','#20263400'));
  mirror(s=>{
    wash('M47 81 L44 68 L59 49 L54 74 L61 82 L47 91 L31 94 L26 105 L20 100 L28 87Z','#5c5960');
    wash('M53 85 L44 94 L39 110 L31 103 L34 94Z','#242535');
    line('M30 87 C44 82 49 92 59 80 M51 87 L41 87','#faf1de',1.7);
    line('M54 75 L56 82 L50 83 M39 99 L29 95 L31 102 L25 106','#3b3c44',1.3);
    g.save();
    if(turn) { g.translate(s*9,0); g.scale(s===1?.81:1.04,1); }
    const socket = 'M10 62 Q20 56 37 47 C56 36 57 56 52 69 C48 79 35 86 20 80 Q10 78 10 62Z';
    path(socket,spot(28,70,28,'#051827','#050814','#01030a'),'#484c59',3.4);
    line('M10 63 C22 57 39 40 50 44 M17 79 Q28 88 43 80','#070b15',2);
    wash('M5 58 Q21 51 38 37 Q48 31 56 42 L48 40 Q38 43 33 49 L12 61Z',
      grad(23,34,27,59,'#63697c','#e2dccc','#8f9093'));
    line('M9 56 Q26 48 31 42 M42 39 L51 40 M16 82 Q34 90 47 80',GLINT,1.6);
    // Each light has a sharp core, hot bloom and a cold reflection on bone.
    g.save(); g.globalCompositeOperation='screen';
    oval(31,66,30,25,spot(31,66,27*pulse,'#37fbffed','#1ab2ec5e','#1477bf00'));
    glowEye(b,31,66,pulse);
    g.restore();
    g.restore();
  });
  g.translate(turn ? 13 : 0,0);
  wash('M-10 73 L-18 95 L-7 99 L-5 109 L-22 103 L-26 87Z M12 72 L22 86 L18 103 L6 102 L7 94 L15 91Z','#55556385');
  path('M-1 67 Q3 67 9 82 L13 92 L9 96 L1 92 L0 86 L-3 93 L-12 96 L-13 90Z',INK,'#55545b',1.6);
  line('M-3 66 L-15 89 M3 71 L10 83 M-8 99 L-3 98 M5 99 L10 99','#fcf4db',1.5);
  line('M-29 9 L-17 23 L-24 29 L-11 40 L-12 47 L-4 51 M-17 23 L-4 20 L0 25 M-24 29 L-35 30 L-39 35 M33 21 L29 30 L34 32 L29 43','#343744',1.55);
  line('M-26 29 L-13 40 M-17 25 L-21 29','#e4dbc5',.85);
  // Visible sockets between the maxilla and mandible, and individual teeth.
  wash('M-39 98 Q0 111 39 98 L33 130 Q0 149 -33 130Z',VOID);
  g.save(); g.translate(0,open);
  path('M-47 93 Q-40 89 -37 100 L-28 119 Q0 132 28 119 L38 98 L47 91 L44 112 Q38 132 22 139 Q0 150 -23 139 Q-43 128 -47 93Z',
    grad(-40,92,36,150,'#494755','#aba9a2','#d6ceba','#5a5966'),INK,2.6);
  line('M-26 131 L-16 134 L-6 133 L1 137 L9 134 L20 134 M27 125 L36 115','#64616a',1.4);
  for(let i=-5;i<5;i++) {
    const dx=i+.5;
    g.save(); g.translate(dx*6.2,119-6*(dx/5)**2);
    g.rotate(-dx*.06);
    path('M-3 7 L-2 -2 Q0 -4 3 -2 L3 7Z',grad(0,-3,0,7,'#ded7c6','#847f7d'),INK,1.3);
    g.restore();
  }
  g.restore();
  for(let i=-5;i<5;i++) {
    const dx=i+.5;
    g.save(); g.translate(dx*6.6,105-5*(dx/5)**2); g.rotate(-dx*.065);
    const tip = Math.abs(dx)===2.5 ? 16 : 11;
    path('M-3 -1 L3 -1 L3 9 L0 '+tip+' L-3 10Z',grad(0,-3,0,12,'#756f70','#ddd7c6','#f8efda'),INK,1.3);
    g.restore();
  }
  g.restore();
}

function glowEye(b,x,y,pulse) {
  const {g,wash,oval,spot} = b;
  g.save(); g.translate(x,y); g.scale(pulse,pulse);
  oval(0,0,15,9,spot(0,0,13,'white','#00ebffb8','#26baff00'));
  wash('M-11 1 Q0 -3 10 -8 Q9 8 -11 1Z','#77fcff');
  oval(1,0,3.2,4.2,'white');
  g.restore();
}


// In profile only the near eye is visible beyond the rim of the hood.
function profileSkull(b,pulse,open) {
  const {g,path,wash,line,oval,grad,spot} = b;
  path('M-13 76 Q20 36 57 68 Q82 79 79 105 L84 111 L80 121 L91 141 L84 143 L88 154 L79 170 L42 172 L5 145Z',
    grad(26,74,73,168,'#232834','#8d9195','#ded9c9','#898588'));
  wash('M52 146 L78 151 L88 155 L83 170 L57 176 L37 156Z',VOID);
  path('M31 133 Q45 131 48 148 Q53 168 82 165 L80 '+(177+open)+' Q64 '+(188+open)+' 39 171 L26 154Z',
    grad(35,142,73,183,'#525461','#c4bcb0','#777582'),INK,2.8);
  for(let j=0;j<5;j++) {
    const x=59+j*5.4;
    oval(x,153+j*.6,3.2,6.7,BONE,INK,1.25);
    oval(x,164+j*.35+open*.5,2.7,4.4,'#aea99d',INK,1.2);
  }
  path('M50 98 Q64 110 81 110 L76 130 Q68 137 54 127 L45 116Z',VOID,STEEL,2.5);
  line('M49 95 Q65 104 83 107 M53 130 L64 137 L75 135 M83 143 L85 150',GLINT,2.5);
  wash('M80 123 L90 140 L81 138 L78 143Z',INK);
  line('M68 78 L64 90 L72 94 L70 102 M53 130 L57 137 L48 148',STEEL,1.5);
  oval(69,118,26,22,spot(69,118,23,'#01eafa','#17c8f263','#13a6e700'));
  g.save(); g.translate(69,118); g.scale(-.75,1); glowEye(b,0,0,pulse); g.restore();
}

function hood(b,s) {
  const {g,path,wash,line,grad,spot,silk,glow,mirror} = b;
  const {side,turn,back,tilt,loom,slash,pulse} = s;
  g.save();
  g.translate(side ? 14 : turn ? 20 : 0, 168);
  g.rotate(tilt*D2R);
  g.translate(0,-168);
  if(side) {
    const cowl = 'M-94 188 Q-81 97 -68 59 Q-49 6 8 1 Q52 -6 88 33 Q76 64 79 97 L70 166 L94 205 L16 235 L-112 205Z';
    glow(cowl);
    path(cowl,silk(-93,80));
    path('M83 38 Q49 62 37 147 L83 200 Q45 161 83 38Z',VOID);
    profileSkull(b,pulse,loom ? 6 : 0);
    path('M87 33 C42 57 51 170 31 174 Q47 195 89 202 L20 232 L-116 198 Q-68 178 -59 128 Q-44 46 17 19 Q63 10 87 33Z',
      grad(-47,60,37,157,'#404e65','#182237','#283349','#101524','#20293e'));
    wash('M58 39 Q6 61 -2 121 L-47 181 Q17 133 13 111 L9 151 L-16 197 Q42 131 32 107Z','#050913aa');
    line('M86 31 Q42 51 33 127 L20 176 L75 204 M68 27 Q16 36 -14 110 M33 187 L-14 213',EDGE,2.2);
    line('M80 29 Q37 49 27 124 L13 178 L66 207','#0b0f1b',5);
    line('M81 30 Q37 49 27 124 L13 178 L66 207',TRIM,1.1);
    line('M-80 110 Q-60 9 4 5 Q54 -5 86 31','#95b8cc',2);
  } else {
    const cowl = 'M0 0 C-84 11 -102 83 -101 138 L-116 199 L-69 224 L0 238 L72 219 L113 197 L101 136 C102 73 76 9 0 0Z';
    glow(cowl);
    path(cowl,grad(-94,50,107,85,'#333e53','#121729','#47536a','#171c2a','#253043','#111725'));
    if(back) {
      wash('M0 3 C-45 60 -89 112 -71 179 L0 236 L77 174 Q82 116 0 3Z',
        grad(-79,40,82,124,'#171d2e','#435169','#151c2a','#273449','#101727'));
      mirror(()=>{
        wash('M4 31 Q55 82 52 128 L63 160 L20 211 Q52 138 38 112Z','#080c1873');
        line('M2 8 C34 34 76 104 78 164 L0 224 M89 134 L101 184 L66 202',EDGE,1.5);
      });
      line('M0 9 Q-2 138 0 214',INK,4); line('M2 12 Q0 138 2 214',EDGE,1.3);
    } else {
      if(turn) { g.translate(8,0); g.transform(1,0,-.034,1,0,0); }
      const hollow='M0 24 Q-62 40 -74 121 L-73 169 L-46 198 L0 212 L53 195 L75 159 C79 93 54 39 0 24Z';
      path(hollow,spot(0,139,95,'#18364c','#040813','#01030b'),INK,8);
      g.save(); g.clip(new Path2D(hollow));
      skull(b,turn,pulse,loom ? 11 : slash ? 5 : 0);
      wash(hollow,grad(0,35,0,112,'#020513fb','#12172888','#11172700'));
      g.restore();
      mirror(sign => {
        const fold = 'M0 1 Q71 9 92 102 L100 152 L113 192 L70 219 L5 228 Q60 191 67 145 Q73 62 0 36Z';
        wash(fold,grad(6,41,108,179,'#38465c','#1e2b41','#0a0e1b','#242d3d','#0d1425'));
        wash('M4 13 Q88 32 81 129 L94 166 L80 152 L70 186 Q92 92 4 13Z','#8699bd34');
        wash('M62 41 L78 57 Q99 114 87 132 Q89 96 62 41Z','#07091285');
        line('M1 4 Q84 20 98 129 L106 166',sign<0?'#98b9d0':'#5c738d',2.5);
        line('M0 28 Q79 55 74 148 Q68 185 38 202',INK,8);
        line('M0 25 Q81 51 77 150 Q69 190 39 205 M0 32 Q73 58 70 145 Q65 180 36 199',EDGE,1.65);
        line('M18 20 Q68 46 74 81 M84 133 Q92 171 61 197','#536988',1.4);
        for(let j=0;j<9;j++) {
          g.save(); const a=j*.145;
          g.translate(72*Math.sin(a),29+103*(1-Math.cos(a))+9*Math.sin(a));
          g.rotate(a+.38);
          line('M-3 1 L0 -2 L3 1 L0 3Z','#a6c5d2',1.15); g.restore();
        }
      });
    }
  }
  g.restore();
}

// Alternating narrow and broad steel links following a flexible catenary.
function chain(b,x,y,X,Y,sag,n) {
  const {g,oval,metal,line} = b;
  const spacing=Math.hypot(X-x,Y-y)/n;
  for(let i=0;i<=n;i++) {
    const u=i/n, r=spacing*.76;
    g.save();
    g.translate(x+(X-x)*u,y+(Y-y)*u+4*sag*u*(1-u));
    g.rotate(Math.atan2(Y-y+4*sag*(1-2*u),X-x));
    const h=r*(i%2?.32:.68);
    oval(0,0,r,h,null,INK,5.7);
    oval(0,0,r,h,null,metal(-r,r),3.2);
    line('M-'+r*.68+' '+(-h*.7)+' l'+r*.66+' '+(-h*.27),'#f7fff8bf',1.1);
    g.restore();
  }
}

function hourglass(b,x,y,scale) {
  const {g,path,line,oval,metal,gem,grad,wash,mirror} = b;
  g.save(); g.translate(x,y); g.scale(scale,scale);
  path('M0 -51 L12 -33 L30 -28 L21 0 L30 28 L11 34 L0 51 L-11 34 L-30 28 L-21 0 L-30 -28 L-12 -33Z',
    metal(-35,35),INK,2.8);
  path('M0 -44 L10 -28 L25 -26 L17 0 L25 26 L10 28 L0 44 L-10 28 L-25 26 L-17 0 L-25 -26 L-10 -28Z','#0a101d',INK,2);
  path('M-14 -21 H14 Q13 -9 2 0 Q13 9 14 21 H-14 Q-13 9 -2 0 Q-13 -9 -14 -21Z',
    grad(-15,0,14,0,'#36556e','#0c1c30','#28435a'),TRIM,1.8);
  wash('M-9 -13 H9 L0 -2Z M-10 18 Q0 9 10 18Z','#72efff');
  line('M0 -4 L0 10',ICE,1.6);
  mirror(()=>{ line('M18 -23 L18 23 M21 -23 L25 -22 M19 24 L24 24',TRIM,1.7); });
  for (const dy of [-23,23]) { oval(0,dy,18,2,metal(-18,18),INK,1); gem(0,dy*1.42,3.6); }
  g.restore();
}

function torso(b,s) {
  const {g,path,wash,line,grad,metal,mirror,silk,glow} = b;
  const {side,back,turn,sway}=s;
  g.save();
  if (side) { g.translate(12,0); g.scale(.64,1); }
  if (turn) { g.translate(7,0); g.scale(.91,1); }
  path('M-147 215 Q-110 179 -49 180 L40 180 Q127 188 143 234 L99 323 L82 423 L-85 423 L-103 334Z',silk(-108,114));
  if(!back) {
    g.save();
    if(side) { g.translate(80,2); g.scale(.4,1); }
    if(turn) { g.translate(24,0); g.scale(.86,1); }
    path('M-84 231 L77 231 Q88 340 26 410 L-26 410 Q-81 339 -84 231Z',VOID);
    // Each rib curves down and in, behind the two edges of the robe.
    mirror(()=>{
      for(let j=0;j<6;j++) {
        const y=254+j*23, w=76-j*j*1.55;
        g.save(); g.translate(0,y); g.scale(w/73,1);
        const rib='M5 0 C33 4 54 -16 70 -7 L79 15 Q59 2 38 10 Q20 17 5 13 L-1 8Z';
        path(rib,grad(0,-5,1,15,'#4c4f60','#d2cdbf','#8a8992','#3f4355'),INK,2.2);
        line('M14 4 Q36 4 49 -2','#fff6d9a3',1.8);
        line('M47 1 L43 8 M35 10 L32 12','#515365',1.1);
        g.restore();
      }
    });
    path('M-13 255 L-6 249 L0 257 L10 248 L16 258 L10 282 L8 340 L0 375 L-8 341 L-10 280Z',
      grad(-12,0,12,0,'#444253','#c5c1af','#efe5cf','#585869'),INK,2.8);
    line('M-7 279 L6 284 M-6 307 L6 309 M-5 331 L5 334',SHADE,1.2);
    g.restore();
    mirror(sign=>{
      g.save();
      if(turn) g.translate(14*sign,0);
      const lapel='M81 206 L133 231 Q96 265 92 333 Q83 395 49 418 L21 413 C55 363 60 287 81 206Z';
      path(lapel,grad(53,299,100,311,'#0b1121','#364155','#0d1224','#273347'));
      line('M81 240 Q61 366 29 411 M93 252 Q77 365 42 406',TRIM,1.8);
      line('M83 260 L78 304 L72 313 M78 314 L68 346 L61 350',STEEL,2);
      g.restore();
    });
  }
  const belt='M-92 388 Q-4 413 91 388 L94 418 Q0 447 -95 418Z';
  glow(belt,1);
  path(belt,grad(0,398,0,439,'#4d3630','#30232a','#17171f'));
  line('M-88 395 Q0 419 89 395 M-88 413 Q0 438 89 413','#ad9471',1.6);
  const cx=side ? 65 : turn ? 23 : 0;
  for (const sign of [-1,1]) {
    const x=sign*90;
    chain(b,cx,408,x,401,19,Math.max(4,Math.round(Math.abs(x-cx)/11)));
    if(sign<0) chain(b,cx-8,418,x,413,38,Math.round((cx+84)/11));
  }
  if(!back) {
    chain(b,cx,424,cx+sway*.72+8,520,3,9);
    hourglass(b,cx+sway*.72+8,541,.67);
    path('M'+cx+' 388 l24 22 -24 25 -24 -25Z',metal(cx-20,cx+22),INK,3);
    b.gem(cx,410,11);
  }
  g.restore();
}


// Cut the cape silhouette once, then shade through it. The waist is stationary
// while the wind bends the hem and the panels trailing behind the shoulders.
function drapery(b,s) {
  const {g,path,wash,line,grad,glow,mirror,silk}=b;
  const {side,turn,back,sway,slash,loom}=s;
  g.save();
  const wind = (side ? -78 : turn ? -43 : 0) + sway - (slash ? 38 : 0);
  const xScale= side ? .74 : loom ? 1.1 : 1;
  g.transform(xScale,0,wind/660,1,-wind*205/660,0);
  const cape='M-127 206 Q-181 239 -174 370 C-187 494 -226 554 -202 640 L-224 604 Q-238 668 -208 718 L-210 690 Q-180 722 -226 803 Q-181 783 -167 720 Q-171 779 -196 852 Q-136 811 -134 744 L-118 791 L-89 742 L-61 843 L-42 791 L-20 860 L15 794 L41 842 L71 737 L92 802 L140 736 Q139 810 184 842 L172 797 L198 814 Q172 771 187 713 Q195 761 223 777 L211 743 L241 767 C199 692 235 635 208 559 L208 603 C200 499 165 420 174 342 Q178 250 127 210Z';
  glow(cape,3.5);
  const silhouette=path(cape,grad(0,245,0,839,'#1e2d42','#080b14','#1a2539','#070914'),INK,4);
  g.save(); g.clip(silhouette);
  mirror(sign=>{
    wash('M144 274 Q181 433 131 555 Q84 696 135 763 Q107 678 159 577 Q197 471 144 274Z',
      grad(103,616,184,652,'#050914','#31435a','#101727'));
    wash('M157 370 Q159 572 131 648 Q111 767 191 863 L161 774 C218 648 153 696 193 479Z',silk(121,216));
    wash('M193 510 Q206 629 164 730 Q209 703 225 791 L257 625Z',grad(190,659,227,668,'#0d1323','#38485f','#10182b'));
    line('M173 423 Q209 570 164 684 L159 722 M184 786 Q216 739 192 690 Q187 654 206 602','#8da7c269',2);
    line('M162 815 Q132 709 156 655 L152 709 L173 682 M160 767 L149 726','#030612',5);
    if (back || side && sign<0) {
      wash('M7 235 Q30 467 90 592 L116 787 Q157 612 120 442 L106 252Z',silk(0,142));
      line('M82 260 Q70 466 119 550 L105 538 Q153 640 114 761',STEEL,2.5);
    }
  });
  g.restore();
  line('M-175 381 C-189 496 -227 559 -205 636 M-222 628 Q-232 680 -214 702 M-190 821 Q-163 767 -168 703 M199 517 Q216 605 211 658',EDGE,2.2);
  if (!side && back) {
    path('M-124 239 Q-117 439 -146 596 Q-160 663 -112 798 L-97 725 L-87 787 L-62 753 L-33 837 L-21 792 L0 854 L30 774 L61 824 L56 739 L111 786 L116 710 L143 754 Q112 434 137 242Z',silk(-121,134));
    mirror(()=>{
      wash('M80 302 Q83 496 100 587 L73 521 L83 752 L47 632Z','#070b18ac');
      line('M25 378 Q30 451 44 523 L39 504 L70 723 M81 361 Q80 498 103 556',STEEL,2.3);
      line('M0 762 L35 661 L55 726 L103 686 M0 775 L34 683 L50 745 L106 698','#7d9aa2',1.6);
    });
    hourglass(b,0,435,1.43);
  } else {
    // Underskirt with individual, uneven pleats and a long embroidered stole.
    // Keep the upper edge centered beneath the belt as the train blows back.
    g.transform(1,0,0,1,-wind*200/(660*xScale),0);
    const skirt='M-89 390 Q-106 583 -150 806 L-116 767 L-118 844 L-79 794 L-70 860 L-35 802 L-4 868 L11 809 L47 855 L64 797 L80 839 L89 792 L140 830 L126 781 L151 800 Q104 579 90 390Z';
    glow(skirt);
    const cloth=path(skirt,grad(0,396,0,860,'#080a15','#263047','#080914'));
    g.save(); g.clip(cloth);
    for(let j=-4;j<5;j++){
      g.save();g.translate(j*21,409);
      g.transform(1,0,j*.034,1,0,0);
      wash('M-10 0 Q5 172 -19 355 L-34 477 L18 477 Q32 239 11 0Z',grad(-19,0,17,2,'#030610','#1b2334','#33405a','#11172a','#070b16'));
      line('M0 4 Q10 278 -15 423','#8092ae64',1.8);
      g.restore();
    }
    wash(skirt,grad(0,403,0,500,'#020413ca','#07091c00'));
    g.restore();
    path('M-34 410 L32 410 C26 579 53 624 46 739 L0 816 L-42 745 Q-20 598 -34 410Z',
      grad(-38,596,49,598,'#242b42','#0e1224','#1c263b','#090e1d','#2a3951'));
    mirror(()=>{
      line('M27 446 Q30 637 38 737 L0 801 M19 448 Q25 654 30 733 L0 784',EDGE,1.6);
      line('M0 765 L17 723 L0 683 M0 750 L10 723 L0 706 M0 680 L10 654 L0 627',STEEL,2);
      line('M11 711 Q23 702 17 684 Q11 673 20 645',TRIM,1.2);
    });
    b.gem(0,722,6);
    line('M-144 790 L-116 741 L-111 799 M66 782 L80 810 L86 765 L134 810 M-66 819 L-34 773',EDGE,1.4);
  }
  g.restore();
}

function mantle(b,s) {
  const {g,path,wash,line,grad,glow,mirror,metal,oval,gem}=b;
  g.save();
  if(s.side) { g.translate(1,0); g.scale(.74,1); }
  const drop=s.back ? 37 : 0;
  const shawl='M-101 145 L-109 160 Q-171 177 -180 259 L-166 244 L-163 279 L-141 263 L-117 275 L-78 251 L0 '+(263+drop)+' L74 251 L122 277 L138 260 L163 277 L159 244 L179 255 Q163 176 106 161 L95 142Z';
  glow(shawl,2.4);
  path(shawl,grad(0,158,0,268,'#171d2e','#465773','#111829','#0d1221'),INK,3);
  mirror(()=>{
    wash('M158 214 Q124 188 104 213 Q92 227 56 224 Q108 244 143 220 L157 246Z','#090d19');
    wash('M126 183 L95 202 L111 182 L49 211 L90 177Z','#677f975a');
    line('M155 207 Q115 184 86 211 L130 198 M149 229 Q131 245 108 243','#819cb782',2.2);
    line('M173 246 L149 235 L155 263 L136 251 L120 265 L78 244 L7 '+(254+drop),TRIM,2.5);
    line('M158 218 L140 225 L145 245 L135 239 L119 255 L83 237',STEEL,1.4);
  });
  if (s.back) {
    chain(b,-84,254,84,254,72,19);
    chain(b,-113,267,113,267,78,23);
    chain(b,0,343,0,378,0,4);
  } else {
    if(s.turn) g.translate(17,0);
    const c=s.side ? 102 : 0;
    for(const dir of [-1,1]) {
      const x=dir*110;
      if(s.side && dir===1) continue;
      chain(b,x,229,c,236,s.side?37:45,s.side?17:12);
      oval(x,229,14,14,metal(x-13,x+13),INK,2.6);
      oval(x,229,9,9,'#1f2a3b',INK,1.4); gem(x,229,5);
    }
    if(s.side) g.translate(102,0);
    path('M-39 208 Q-21 230 0 211 Q21 230 39 208 L29 238 L0 267 L-29 238Z',metal(-39,39),INK,3);
    path('M-26 224 L0 230 L26 224 L0 255Z','#121c2e',INK,2);
    gem(0,233,13);
  }
  g.restore();
}

// Map a local y-axis exactly onto a bone, even during the long reach.
function span(g,a,b,length,draw) {
  const dx=b[0]-a[0], dy=b[1]-a[1];
  g.save();g.translate(...a);g.rotate(Math.atan2(-dx,dy));
  g.scale(1,Math.hypot(dx,dy)/length);draw();g.restore();
}

function sleeve(b,shoulder,elbow,lift) {
  const {g,path,line,wash,grad,silk,glow,oval}=b;
  span(g,shoulder,elbow,143,()=>{
    const sleeve='M-48 3 Q-39 -42 9 -39 Q53 -35 53 23 Q49 78 76 157 L60 141 L50 192 L28 162 L-37 169 L-57 197 L-58 159 L-79 177 Q-60 111 -48 3Z';
    glow(sleeve,2);
    path(sleeve,silk(-63,74));
    wash('M-37 24 C-38 90 -56 110 -48 167 L-20 127 L-8 50 L-30 95Z','#091020b0');
    wash('M20 -2 L13 61 L46 149 Q22 109 28 65 L45 108Z','#53688066');
    line('M-46 34 Q-49 101 -68 147 M-20 52 L-34 124 M-3 42 Q-3 118 -13 127 M40 63 L58 131',STEEL,2.6);
    const bell = 'M-69 145 Q0 79 70 144 L62 161 Q-5 189 -65 168Z';
    path(bell,grad(0,103,0,176,'#35445e','#111627','#425474'),INK,3);
    line('M-66 146 Q-5 89 69 145 M-62 156 Q0 103 65 151',TRIM,1.8);
    oval(0,156,61,22,VOID,INK,2.8,lift*.08);
    line('M-57 165 Q0 195 56 163','#6b809a',2.1);
  });
}

function armBones(b,elbow,wrist) {
  const {g,path,bone,line,oval} = b;
  span(g,elbow,wrist,115,()=>{
    for(const dir of [-1,1]){
      g.save(); g.scale(dir,1);
      path('M0 6 Q5 -13 16 -2 L17 11 C4 33 8 84 14 102 L16 114 L1 115 L-1 104 Q7 93 4 61 L0 19Z',bone(-1,18),INK,2.6);
      line('M10 9 Q6 39 8 61 L12 101',GLINT,1.6);
      line('M4 100 L9 103 L13 99 M8 18 L16 9',SHADE,1.4);
      oval(7,115,6,6,'#98999a',INK,2);
      g.restore();
    }
  });
}

function claw(b,x,y,angle,spread) {
  const {g,path,line,bone,oval}=b;
  g.save(); g.translate(x,y); g.rotate(angle);
  for(let j=0;j<5;j++) {
    const n=j-2;
    g.save();
    g.translate(n*3.7,0);
    g.rotate(-n*(spread ? .28 : .17)+(j===0?.46:0));
    const thumb=j===0;
    g.scale(thumb?1.16:1,[.69,.96,1.05,.98,.84][j]);
    for(let k=0;k<4;k++) {
      const l=[32,23,18,14][k];
      const r=6.8-k*.67;
      path('M-'+r+' 4 Q0 -5 '+r+' 3 L'+(r*.6)+' '+l*.5+' L'+r+' '+(l-3)+' Q0 '+(l+3)+' -'+r+' '+(l-2)+' L-'+r*.56+' '+l*.42+'Z',
        bone(-r,r),INK,2);
      line('M-'+r*.55+' '+(l-5)+' q'+r*.6+' 3 '+r*1.2+' 0','#716e75',1.4);
      oval(0,2,r*.63,2.6,BONE,INK,1.1);
      g.translate(0,l);
      g.rotate((thumb?-.34:spread?.27:.17) + (k===2?.27:0));
    }
    path('M-4 -1 Q-2 11 10 17 Q7 9 4 -1Z',bone(-4,6),INK,1.5);
    g.restore();
  }
  g.restore();
}

function fist(b,p,ang,dir) {
  const {g,path,line,bone,grad,oval}=b;
  g.save(); g.translate(...p); g.rotate(ang); g.scale(dir,1);
  path('M-19 -21 L14 -18 Q30 0 12 21 L-16 24Z',bone(-25,19),INK,2.5);
  for(let j=0;j<4;j++) {
    g.save();g.translate(0,-16+j*11);g.rotate((j-1.5)*.07);
    const x=19-Math.abs(j-1)*2;
    path('M-16 -5 Q-27 -4 -22 5 L-8 7 Q1 4 11 7 L'+x+' 5 Q26 1 14 -5 L1 -3Z',
      grad(-2,-6,1,7,'#878582','#fff6de','#999794'),INK,2.3);
    line('M-10 -4 L-8 0 L-10 5 M7 -3 Q11 0 8 5',SHADE,1.6);
    oval(-17,0,4,3,GLINT);
    g.restore();
  }
  path('M16 -23 Q25 -25 28 -13 L26 4 L17 13 Q11 14 10 6 L15 -6 L8 -15Z',bone(10,27),INK,2.6);
  line('M14 -7 L25 -11',SHADE,1.8);
  g.restore();
}


// Pose weights are optional, so the six named poses work for stills as well
// as continuous glides and attacks. All secondary motion stops on freeze.
export function drawGrimReaper(g, opts={}) {
  const {view='front',pose='idle',scale=1,flip=1,shadow=true,mist=true,
    showScythe=true,headTilt=null,rimGlow=0} = opts;
  const back=view==='back', side=view==='side', turn=view==='stalk';
  const frozen=pose==='freeze', t=frozen?0:opts.t??0;
  const slash=frozen?0:clamp(opts.slashWeight??(pose==='slash'?1:0));
  const loom=frozen?0:Math.min(1-slash,clamp(opts.loomWeight??(pose==='loom'?1:0)));
  const reach=pose==='reach'?1:0;
  const phase=TAU*(frozen?0:opts.walkPhase??t*.5);
  const motion=turn||pose==='stalk';
  const beat=Math.sin(t*Math.PI/2);
  const wave=Math.sin(phase)*(motion?1:.23);
  const sway=wave*19+beat*7;
  const bob=(motion?8:4)*beat-loom*17;
  const tilt=headTilt??(turn?4:0)+beat*1.7+12*slash+7*reach-11*loom;
  const state={back,side,turn,slash,loom,sway,tilt,pulse:1+.11*Math.sin(t*Math.PI*2)+.18*(slash+loom)};
  const b=brushes(g,clamp(rimGlow));
  g.save();
  g.lineCap=g.lineJoin='round';
  g.scale(flip*scale,scale);
  if(shadow) drawContactShadow(g,side?164:210,22,.45);
  if(mist) {
    for(let i=0;i<6;i++) {
      g.save(); g.translate(-136+i*50+sway*Math.cos(i),-22+Math.sin(phase+2*i)*9);
      g.scale(1,.22);
      b.oval(0,0,99,99,b.spot(0,0,99,'#92cfea51','#6999c41d','#4387ad00'));
      g.restore();
    }
  }
  g.translate(0,-892+bob);
  // The full blade moves in an arc about the gripping knuckles. Shorten its
  // projected width in side view only, like the face and the rib cage.
  const sideSign=back?1:-1;
  const startX=side?168:turn?-169:sideSign*211;
  const grip=[
    startX*(1-slash)+(turn?12*wave:0)+slash*(side?139:24)+loom*(side?0:sideSign*18),
    323+wave*6+slash*93-loom*21-68*Math.sin(slash*Math.PI),
  ];
  const angle=side?-.025+slash:back?-.025-slash:.026+(turn?.025*wave:0)+1.058*slash-.071*loom;
  const elbow=[side?30:sideSign*(136-83*slash),366-24*slash-loom*28];
  const shoulder=[side?-4:sideSign*(turn?101:122),221];
  const otherShoulder=[-sideSign*(turn?97:122),224];
  const otherElbow=[-sideSign*(146+42*reach+43*loom+34*slash),351-54*reach-41*loom+wave*6+38*slash];
  const grasp=showScythe&&!side&&!back ? clamp((slash-.38)/.5) : 0;
  const palm=[-sideSign*(135+wave*13+129*reach+86*loom),460-173*reach-250*loom-31*slash+wave*12];
  const otherWrist=[
    palm[0]*(1-grasp)+(grip[0]+132*Math.sin(angle))*grasp,
    palm[1]*(1-grasp)+(grip[1]-132*Math.cos(angle))*grasp,
  ];
  const weapon=()=>{
    if(showScythe) {
      drawScythe(g,grip,angle,{len:897,handleOffset:478,flip:back?-1:1,bladeScale:side?.62:1,
        rim:rimGlow,slashAlpha:slash*.9});
      if(grasp>=1) {
        armBones(b,otherElbow,otherWrist);
        fist(b,otherWrist,angle,-1);
      }
    }
    armBones(b,elbow,grip);
    if(showScythe) fist(b,grip,angle,side?-1:-sideSign);
    else claw(b,...grip,-.55*sideSign,false);
  };
  const emptyArm=()=>{
    sleeve(b,otherShoulder,otherElbow,0);
    if(grasp>=1) return;
    armBones(b,otherElbow,otherWrist);
    claw(b,...otherWrist,sideSign*(.08+1.44*reach+2.18*loom+grasp*2.5),reach+loom>.4);
  };
  if(back) { emptyArm(); sleeve(b,shoulder,elbow,0); weapon(); }
  drapery(b,state);
  if(!back) {
    torso(b,state);
    if(!side) emptyArm();
    sleeve(b,shoulder,elbow,slash);
  }
  mantle(b,state);
  hood(b,state);
  if(!back) weapon();
  g.restore();
}
