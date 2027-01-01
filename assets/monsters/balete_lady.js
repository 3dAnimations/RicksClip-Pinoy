// White Lady of Balete Drive, UL-001. Based on references/balete_lady_turnaround_ref.png.
// Ground-centered, 862 units tall. The drawing coordinates start at the veil's crown.
import { clamp, D2R, drawContactShadow, drawDustPuff, lerp, sampleCubic } from './rig_kit.js';

const ink = '#17232d', hair = '#10161b', piping = '#6f6150', bone = '#283941';
const tau = Math.PI * 2;
function laceMotif() {
  const petal = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6;
    const x = 1.65 * Math.cos(a), y = 1.65 * Math.sin(a);
    petal.moveTo(x * 1.85, y * 1.85);
    petal.ellipse(x, y, 1.4, .72, a, 0, tau);
  }
  return petal;
}

// Repeat a stitched flower at even distances, including around tight curves.
function stitches(controls, spacing, fn) {
  let p = controls[0], remaining = spacing / 2;
  for (let i = 0; i + 3 < controls.length; i += 3) {
    for (const q of sampleCubic(...controls.slice(i, i+4), 32)) {
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      while (remaining <= len) {
        fn(p[0]+dx*remaining/len, p[1]+dy*remaining/len, Math.atan2(dy,dx));
        remaining += spacing;
      }
      remaining -= len;
      p = q;
    }
  }
}

export function drawBaleteLady(g, opts = {}) {
  const petal = laceMotif();
  const {
    view = 'front', pose = 'idle', scale = 1, flip = 1, shadow = true,
    eyeFlare = 0, eyeOpen = 1, rimGlow = 0, lightDir = -1, dust = false,
  } = opts;
  const side = view === 'side', back = view === 'back', turned = view === 'stalk';
  const frozen = pose === 'freeze', gliding = pose === 'stalk', looming = pose === 'loom';
  const t = frozen ? 0 : (opts.t ?? 0);
  const phase = frozen ? 0 : tau * (opts.walkPhase ?? t / 2);
  const breath = Math.sin(t * Math.PI / 2), drift = Math.sin(phase);
  const reach = pose === 'reach' ? clamp(opts.reachWeight ?? 1) : 0;
  const tilt = opts.headTilt ?? (looming ? -7 : turned ? 3 : 0) + breath * 1.3;
  const sway = frozen ? 0 : Math.sin(t * Math.PI / 2 + .5) * 2 + drift * (gliding ? 5 : .8);
  const rim = clamp(rimGlow);
  const edge = 'rgba(186,234,255,' + rim * .88 + ')';

  function paint(shape, color, stroke = ink, w = 1) {
    const p = typeof shape === 'string' ? new Path2D(shape) : shape;
    if (color) { g.fillStyle = color; g.fill(p); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(p); }
    return p;
  }
  const fill = (p,c) => paint(p,c,null);
  const line = (p,c,w=.6) => paint(p,null,c,w);
  function ellipse(x,y,rx,ry,c,stroke=null,w=.6,a=0) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,a,0,tau);
    paint(p,c,stroke,w);
  }
  function stops(gr,colors) {
    colors.forEach((col,i) => gr.addColorStop(i/(colors.length-1),col));
    return gr;
  }
  const grad = (x,y,X,Y,...cs) => stops(g.createLinearGradient(x,y,X,Y),cs);
  const glow = (x,y,r,...cs) => stops(g.createRadialGradient(x,y,0,x,y,r),cs);
  const silk = (x,X) => grad(x,0,X,0,'#b7ac99','#eee6d6','#fffcef','#f1e9d8','#b4a794');
  const skin = (x,X) => grad(x,0,X,0,'#8b9fa4','#d1e2e2','#e1eceb','#9eafb1');
  function both(fn) {
    for (const s of [1,-1]) { g.save(); g.scale(s,1); fn(s); g.restore(); }
  }
  function clip(p,fn) { g.save(); g.clip(p); fn(); g.restore(); }
  function rimLight(p,w=1.25) {
    if (!rim) return;
    g.save(); g.shadowColor = edge; g.shadowBlur = rim * scale * 10;
    line(p,edge,w); g.restore();
  }
  function flower(x,y,size,thread,angle=0) {
    g.save(); g.translate(x,y); g.rotate(angle); g.scale(size,size);
    line(petal,thread,.48);
    ellipse(0,0,.63,.63,thread);
    g.restore();
  }
  function lace(points, width=1, sheer=false) {
    const thread = sheer ? '#faffffef' : '#fff8e7eb';
    const shade = sheer ? '#58606a9e' : '#92806caa';
    const seam = new Path2D();
    seam.moveTo(...points[0]);
    for (let k=1;k<points.length;k+=3) seam.bezierCurveTo(...points[k],...points[k+1],...points[k+2]);
    line(seam,shade,width*2.6); line(seam,thread,width*1.4);
    stitches(points,5.4*width,(x,y,a) => {
      g.save(); g.translate(x,y); g.rotate(a); g.scale(width,width);
      line('M-3 0Q0 5.6 3 0M-3 0Q0 -5.6 3 0',shade,.95);
      flower(0,0,1,thread);
      line('M-3 -.4Q0 -6.5 3 -.4 M-3 0Q0 6.5 3 0',thread,.58);
      g.restore();
    });
  }

  // The silk and both rows of lace follow the same fluted hem. Only the back
  // of the profile flares into a train. The waist stays pinned as she drifts.
  function skirt() {
    const trailing = gliding ? -6 : 0;
    const dx = sway + trailing;
    const center = side ? 14 : 0;
    const folds = side ? 7 : 6;
    function hem(f) {
      const depth = Math.sin(f*Math.PI);
      const ruffle = Math.cos(f*tau*folds);
      return [(side ? lerp(-133,69,f) : lerp(-102,102,f)) + dx,
        (side ? 488 + depth*5 : 473 + depth*20) - 3*ruffle + (gliding ? Math.sin(phase+f*9)*1.4 : 0)];
    }
    const [x0,y0] = hem(0), [x1,y1] = hem(1);
    const p = new Path2D();
    p.moveTo(side ? center+1 : center-28,205); p.lineTo(center+26,205);
    if (side) p.bezierCurveTo(62,261,x1-18,448,x1,y1);
    else p.bezierCurveTo(52,242,68+dx,375,x1,y1);
    for (let j=160;j>=0;j--) {
      const [x,y] = hem(j/160);
      p.lineTo(x,y+Math.sin(j*Math.PI/4)**2*1.8);
    }
    if (side) p.bezierCurveTo(x0+92,y0-30,-54+dx,245,center+1,205);
    else p.bezierCurveTo(-68+dx,375,-52,242,center-28,205);
    p.closePath(); rimLight(p); paint(p,silk(x0,x1),piping,1.15);
    clip(p,() => {
      // Narrow ridges catch a warm light between the cool shadows.
      for (let j=0;j<=folds;j++) {
        const f=j/folds, [x,y]=hem(f), top=center+(f-.5)*41;
        const bend = side ? 17*(1-f) : 0;
        const crease = new Path2D();
        crease.moveTo(top-4,212);
        crease.bezierCurveTo(top-5,294,x-14+bend,418,x-14,y+8);
        crease.lineTo(x+12,y+8);
        crease.bezierCurveTo(x+3+bend,390,top+7,300,top+7,212);
        const k=(x-top)/275;
        fill(crease,grad(x-14,y,x+12,y-26*k,'#79685200','#9986726b','#5a4d4293','#f3ebd8b0','#fffbeb33'));
        line('M'+top+' 215 Q'+(x*.68+top*.32+bend)+' 399 '+x+' '+(y+3),'#62534389',.65);
      }
      for (const h of [0,24,27]) {
        const seam = new Path2D();
        for (let j=0;j<=120;j++) {
          const [x,y]=hem(j/120);
          seam.lineTo(x,y-h);
        }
        line(seam,h ? '#927d669a' : '#796b58',h ? .72 : 1);
      }
      for (let j=1;j<38;j++) {
        const [x,y]=hem(j/38);
        flower(x,y-7,1.14,'#fff9ebac');
        flower(x-2,y-15,.72,'#fef1dcbb');
      }
      fill(p,grad(0,330,0,444,'#6b594653','#75644c00'));
    });

    // The center split is only visible from the front.
    g.save(); g.transform(1,0,dx/290,1,-dx*210/290,0);
    if (side) {
      const train = paint('M12 196 C-34 229 -29 316 -76 418 C-50 429 38 386 56 354 Q57 285 45 213Z',silk(-79,54),piping);
      clip(train,()=>{
        fill('M13 207C-18 268 -3 335 -71 428Q-19 384 13 207 M27 214Q19 320 -12 406Q10 396 27 214','#a7968048');
        line('M10 211Q-26 277 -30 370 M27 218Q19 282 11 314','#8a7b687a',.8);
      });
      lace([[-74,417],[-49,426],[38,385],[55,353]],1.14);
      line('M-72 409 C-52 417 35 377 55 344','#96836a90');
    } else {
      both(() => {
        const bottom = back ? 'C52 409 34 419 -1 425' : 'C20 384 11 344 0 233';
        const d = 'M-1 209 L28 210 C49 228 56 295 90 402 '+bottom+' L-1 209Z';
        const panel = paint(d,grad(0,306,87,291,'#fefbef','#ede4d3','#f9f2e1','#d2c4b0','#ab9e8b'),piping,.92);
        clip(panel,()=>{
          fill('M21 215Q30 247 38 309L39 276Q42 320 68 395L64 398Q33 310 21 215M8 221Q17 256 23 342L8 278Z','#ad9c863e');
          fill('M25 216C42 256 49 354 79 399L65 397Q41 337 25 216','#fffbed88');
          line('M10 219Q20 257 23 291 M20 218Q37 258 38 311','#78675065',.72);
          if (!back) {
            line('M9 234C22 330 27 383 90 393','#977f62c9',.68);
            for(let j=0;j<8;j++) flower(18+j*8,325+59*Math.sin(j/8*Math.PI/2),1.25,'#fffce699');
          }
        });
        lace(back ? [[89,402],[52,409],[34,419],[0,425]] :
          [[89,402],[20,384],[11,344],[0,233]],1.04);
      });
      if (back) {
        fill('M-10 227L-7 418Q0 423 7 418L9 227Z','#f8f1df');
        line('M-88 395Q0 433 88 395','#a9977f');
      }
    }
    g.restore();
  }

  function bead(x,y,r=1.65) {
    ellipse(x,y,r,r*1.1,grad(x-r,y-r,x+r,y+r,'#fff6c6','#c9b27c','#7d6330'),'#584323',.56);
    ellipse(x-.44*r,y-.48*r,r*.33,r*.3,'#fffae3');
  }
  function rosary() {
    g.save();
    if (turned) { g.translate(4,0); g.scale(.98,1); }
    both(() => {
      line('M20 100 C21 127 10 146 0 160','#69502b',1.4);
      stitches([[20,100],[21,127],[10,146],[0,160]],3.7,(x,y)=>bead(x,y));
    });
    g.translate(0,160); g.rotate((sway-.8*drift)*.019);
    line('M0 0V38','#735b2e',1.35);
    bead(0,0,2.45);
    for (let i=1;i<8;i++) bead(0,i*4,i===3?2.1:1.4);
    paint('M-1.4 30H1.4V34H4.6V36.4H1.4V43H-1.4V36.4H-4.6V34H-1.4Z',
      grad(-4,32,4,36,'#84693d','#dfcd98','#aa8a4d'),'#574225',.7);
    line('M-.6 31V42 M-4 34.8H4','#fff7c8',.62);
    g.restore();
  }
  function bodice() {
    if (side) {
      paint('M9 107L22 80L42 83Q36 108 45 124L33 153L8 124Z',skin(11,45),bone);
      paint('M-9 114Q10 104 33 115C41 123 66 154 54 171Q42 189 50 229Q29 206 6 205Z',silk(6,55),piping);
      line('M11 201Q31 200 48 222M40 154Q51 176 45 205','#8c7a61',.8);
      return;
    }
    paint('M-54 128L-19 111Q-12 109 -12 82L12 82Q12 109 19 111L54 128L30 167L-30 167Z',
      grad(0,87,0,145,'#789098','#b2c4c6','#f7f6ec'),bone);
    both(() => {
      fill('M13 87Q8 101 3 123Q15 92 18 111Z','#5f757c60');
      line('M3 130Q7 120 20 124','#7585899c');
    });
    const front = paint('M-49 117 Q-38 120 -18 118 L-16 141 L0 147 L16 141 L18 118 Q38 120 49 117 C41 154 40 170 32 185 Q28 205 33 215 L0 235 L-33 215 Q-28 205 -32 185C-40 170 -41 154 -49 117Z',
      silk(-38,38),piping,1.1);
    clip(front,()=>{
      fill(front,grad(0,136,0,217,'#fefae800','#ad9c815c','#f3ebd730','#dfd3bd63','#fff8e746'));
      both(()=>{
        fill('M37 161Q12 176 0 171L30 180L28 211L19 223C22 198 16 175 37 161','#a08a7040');
        line('M24 146Q8 193 19 224M0 231Q19 217 34 213','#897c666e',.84);
        line('M0 229Q18 216 34 211','#fffdef',1.12);
        for (let j=0;j<5;j++) flower(j*4,224-j*2,.96,'#fffee8bf');
      });
    });
    lace([[-18,139],[-5,145],[5,145],[18,139]],.73);
    if (!back) rosary();
  }

  // Fingers share the palm transform. Each tapers through three small joints.
  function hand(open) {
    const f = skin(-11,11);
    paint('M-6 0 Q-14 4 -11 29 Q-5 33 9 27 L8 11 L6 -1Z',f,bone,1.06);
    g.save();
    g.translate(-8,6); g.rotate(.45+open*.45);
    paint('M-2 -2Q-5 1 -4 12L-3 24Q-2 34 1 33L2.4 23L2 12L3 4Z',skin(-4,3),bone,.86);
    line('M-3 15Q-.5 17 2 15 M-3 23Q0 25 2 23',bone,.85);
    g.restore();
    for (let j=0;j<4;j++) {
      const x=-9.2+j*5.4, y=26+Math.sin(j*1.09)*2;
      line('M'+x+' '+y+'L'+(x*.54)+' 6','#465358ae',.95);
      line('M'+(x+.8)+' '+y+'L'+(x*.54+1)+' 7','#faffffe0',.91);
      g.save(); g.translate(x,y);
      g.rotate((1.5-j)*(.054+open*.2)-.02);
      g.scale(1,[.94,1.06,1,.78][j]);
      for (const [k,len] of [15,11,10].entries()) {
        const r=2.65-k*.39;
        paint('M-'+r+' 0Q0 -1 '+r+' 0L'+(r-.48)+' '+len+'Q0 '+(len+2)+' -'+(r-.48)+' '+len+'Z',
          skin(-r,r),bone,.82);
        ellipse(0,0,r-.25,1.4,'#c3d3d5',bone,.55);
        if (k===2) line('M-1 6V3Q0 1 1 3V6','#68757a',.48);
        g.translate(0,len); g.rotate(.036+.035*open);
      }
      g.restore();
    }
    ellipse(0,0,6.9,3,skin(-6,7),bone,1);
  }

  function sleeve() {
    const sleeve = 'M-18 -2Q-5 -26 6 -25Q17 -23 18 7C20 25 30 47 35 59Q9 74 -16 68Q-16 58 -14 48C-9 26 -17 9 -18 -2Z';
    rimLight(sleeve);
    const puff=paint(sleeve,grad(-16,5,23,0,'#d6cab6','#fffdee','#f3eddd','#fffbec','#bbae98'),piping,1.05);
    clip(puff,()=>{
      fill('M-21 -11 Q-3 -21 3 -3 L-14 -10 Q13 4 -10 5 Q-4 11 -5 27 L-16 14Z','#9a8c7652');
      fill('M9 -22Q13 10 22 31L11 18L17 42L6 32Z','#b3a59069');
      line('M-12 -14Q-4 -16 2 -4Q-10 -9 -12 -14 M-10 -3Q-5 -6 1 0Q-1 3 -10 -3 M-10 25Q-12 8 -3 6','#aa9883',.8);
      fill('M-20 42Q-7 56 7 24Q11 45 36 38L38 80H-22Z','#b9a98d47');
      for (let j=0;j<5;j++) {
        const x=j*9-12, y=55-Math.sin(j*.82)*3;
        line('M'+(x-4.5)+' '+y+'q4 6 9 -1','#8d7b6691',.65);
        flower(x,y-3,1.42,'#fff8e3');
        flower(x,y-3,.94,'#b19f87');
        flower(x+4,y-8,.65,'#fff8e3');
      }
      for (let i=0;i<4;i++) {
        flower(8,27+i*5,.87,'#fff7de');
        flower(8-i*4,31+i*4,.82,'#b19f87');
        flower(8+i*4,31+i*4,.82,'#b19f87');
      }
      line('M-15 59Q-4 65 7 56Q19 63 32 50M-16 61Q-4 67 7 58Q19 65 33 52','#9e8d76',.71);
    });
    lace([[-15,67],[-7,70],[0,70],[9,65],[18,69],[26,62],[34,59]],.91);
  }
  function arm(sign) {
    const extend = sign > 0 ? reach : 0;
    const swing = sign * (gliding ? drift*5 : breath*.65);
    const upper = lerp((side ? -1 : 0)+swing*.32,-45,extend);
    const lower = lerp((side ? -22 : back ? -12 : 4)+swing,-87,extend);
    const wrist = lerp((side ? 5 : back ? -5 : 10)+swing*.4,-67,extend);
    const offset = side ? 10 : turned ? (sign>0?49:42) : 52;
    g.save(); g.scale(sign,1); g.translate(offset,131); g.rotate(upper*D2R);
    if (side) g.scale(1.13,1);
    paint('M-11 47L-9 82Q0 91 10 82L11 45Z',skin(-10,9),bone);
    ellipse(0,82,9,7,skin(-9,9),bone,.94);
    g.save();
    g.translate(0,82); g.rotate((lower-upper)*D2R);
    paint('M-9 1Q-5 -4 0 1Q4 4 9 -1C12 13 9 35 6 73L6 77L-6 77C-7 53 -13 17 -9 1Z',
      skin(-9,10),bone,1.04);
    line('M-7 9Q-8 22 -4 61 M-6 74Q0 70 6 74','#effcfc',.9);
    line('M7 5L4 39L4 67','#647982a8',.57);
    g.translate(0,75); g.rotate((wrist-lower)*D2R);
    if (side) g.scale(.82,1);
    if (back) g.scale(.68,.91);
    hand(extend);
    g.restore();
    // A butterfly sleeve hangs vertically even when the arm lifts.
    g.rotate(-upper*.28*D2R);
    sleeve();
    g.restore();
  }

  function eye(s) {
    g.save();
    const far = turned && s > 0;
    g.translate(turned ? (far ? 16 : 11.7) : 14.7,54);
    g.scale(far ? .76 : 1,1); g.rotate(-.04);
    ellipse(0,1,17,18,glow(0,1,17,'#0d131be8','#24313ad6','#7080885b','#52606900'));
    fill('M-11 -1Q-6 -12 3 -9Q12 -8 13 0Q7 -5 0 -5Q-7 -4 -11 -1','#40505a80');
    fill('M-11 -9Q-4 -14 4 -11L11 -8Q-1 -12 -11 -8','#283338bc');
    line('M-10 -4C-2 -11 7 -8 10 -5','#4b575b',.59);
    fill('M-8 4Q1 10 11 -2L6 8L5 15L3 10L1 18L0 11L-1 13L-3 8Z',
      grad(0,4,0,18,'#1c282fcf','#47565d0a'));
    line('M5 6L4 11L3 17 M-4 6L-2 13L-4 16 M7 4Q6 11 5 13','#30444f77',.56);
    line('M-8 6Q-3 11 5 7','#7a85877f',.69);
    g.save();
    g.scale(1,Math.max(.045,clamp(eyeOpen)));
    paint('M-10 2C-7 -6 1 -9 8 -4L12 -6L10 -2Q9 6 1 6Q-6 6 -10 2Z',
      glow(0,1,11,'#1e2932','#0a0f17','#171e26'),hair,.92);
    line('M-10 1Q-3 -9 8 -5L11 -7 M6 -4L8 -8 M10 -2L13 -4',hair,1);
    line('M-8 4Q-5 7 1 6','#9aa8afb9',.54);
    const fl=clamp(eyeFlare);
    ellipse(0,.7,9,9,glow(0,.7,9,'#e4ffffd1','#a6cfef4d','#c2faff00'));
    ellipse(-.5,.6,2.54+fl*.83,1.87+fl*.49,'#effaff','#cbdbdf',.42);
    ellipse(-1,.28,1.55,1.33,'#fff');
    if (fl > 0) {
      g.globalAlpha *= fl;
      ellipse(0,1,14,14,glow(0,1,14,'#f5ffffd9','#d7f7ff46','#a0edf700'));
    }
    g.restore(); g.restore();
  }

  function face() {
    g.save();
    if (turned) { g.translate(6,0); g.scale(.94,1); }
    const head = paint('M-27 46Q-28 16 0 14Q29 16 27 46C27 69 16 86 7 94Q0 100 -7 94C-17 86 -27 70 -27 46Z',
      glow(5*lightDir,57,45,'#f8f8f1','#e9eeea','#cbd7d7','#829397'),ink,1.24);
    clip(head,()=>{
      both(s=>{
        fill('M27 41C28 56 19 62 13 71L19 68Q17 87 6 94L20 88L34 53Z','#73838966');
        fill('M4 87Q13 81 17 73Q11 81 7 80Z','#8a9b9e55');
        line('M21 54Q19 72 13 75','#84919565',.72);
        eye(s);
      });
      if (turned) g.translate(5,0);
      fill('M-4 51Q0 63 -5 70L-2 73L0 74L6 71Q1 68 4 52Q2 58 2 66Q3 69 0 70Q-3 70 -2 65Q-1 59 -4 51',
        grad(0,52,0,73,'#788c939a','#717f8839','#627078ae'));
      fill('M-5.5 70Q-3 69 -1 71Q0 72 2 70L5 70L1 73H-1Z','#535d65');
      line('M-1 69Q0 68 1 69M-.5 61L-.65 66','#fffdf7',1.15);
      line('M-1 75L-1 77 M2 77L1 76','#9ca7a7',.5);
      fill('M-9 83Q-7 82 -3 80Q-1 79 0 80Q2.5 78 6 81L9 83C5 83 4 87 0 86Q-4 87 -6 83Z',
        grad(0,79,0,86,'#48434a','#29232c','#99858a'));
      line('M-9 83Q-5 81 0 82Q3 81 9 83','#1c1d24',.65);
      line('M-4 83Q-1 84 3 83','#d8ccbc',.79);
      line('M-3 89Q0 90 3 89','#7c898b',.74);
    });
    g.restore();
  }

  function veilTail() {
    // Lower veil behind the elbows. The rear view has a second translucent
    // layer over the hair and skirt, painted after the body.
    both(s=>{
      const edgeX = 89+s*sway;
      const d = 'M24 13 C46 33 38 66 64 114 C71 133 75 198 '+edgeX+' 252 Q'+
        (edgeX+2)+' 263 76 272 Q81 290 65 307 L30 264 L16 89Z';
      rimLight(d);
      paint(d,grad(31,110,85,110,'#b6c9cc6b','#f8f9ea81','#bfd1d564','#ffffff1a'),'#56666d',.73);
      fill('M49 86Q80 203 69 247Q85 254 73 281L59 252Q73 214 49 86','#fffaf277');
      line('M59 122C71 175 65 238 82 264Q75 269 76 277 M67 181Q68 240 64 261','#eff5efc4',1);
      lace([[edgeX-1,249],[edgeX+4,261],[73,271],[76,277],[78,287],[70,297],[65,304]],.86,true);
    });
  }
  function hairBack() {
    const h = 'M-40 92C-41 31 -39 5 0 5C46 6 38 54 41 91Q50 165 42 207L40 192Q36 207 43 223Q29 212 27 188Q30 225 7 246L8 231Q7 254 -6 260C4 239 -17 230 -14 207L-16 234Q-24 224 -25 197Q-31 221 -39 227Q-27 210 -42 177Z';
    paint(h,grad(-43,0,42,0,'#0f141a','#30363c','#10151b','#2e363d','#0d1015'),hair);
    clip(new Path2D(h),()=>{
      both(()=>{
        for(let i=0;i<9;i++) {
          const x = 3+i*4.8;
          line('M0 11C'+x+' 30 '+(x+6)+' 54 '+x+' 97S'+(x+13)+' 183 '+(x-11)+' 254',i%2?'#848d9491':'#06090d',.57);
        }
        fill('M0 25L4 32L6 24L11 36L13 28L20 32L24 23L21 41L17 35L11 40L8 34L6 39L0 29Z M4 157Q10 213 21 181L23 162Q26 219 14 224Q18 194 13 206Z','#aab8b92e');
      });
    });
  }
  function frontHair() {
    face();
    both(s=>{
      const tip=31+s*sway;
      // The part follows the skull, while each lock swings independently at its tip.
      if (turned) g.transform(1,0,-s*.027,1,s*6,0);
      const lock=paint('M0 11Q17 2 30 24C45 50 32 105 37 142C44 171 '+(tip-6)+' 180 '+
        tip+' 212C'+(tip-12)+' 188 34 173 26 142Q27 158 22 175C26 148 15 125 21 95C30 55 30 51 13 34Q5 26 0 18Z',
        grad(21,0,38,0,'#0c1219','#343942','#0c1117','#262c34','#0b1015'),hair,1.14);
      clip(lock,()=>{
        for (let i=0;i<8;i++){
          const x=19+i*2.35;
          line('M0 '+(10+i)+'C'+(12+i*3)+' 22 '+(x+12)+' 37 '+x+' 95Q'+(x-6)+' 122 '+(x+2)+' '+(154+i*5),
            i%2?'#a4afb743':'#04080caf',.65);
        }
        fill('M3 11Q13 27 30 37L25 28L34 33L24 18L27 29L12 12Z','#c2d3df20');
      });
      line('M.5 18C6 32 20 38 20 55 M2 15C15 31 10 37 18 47 M30 55C14 111 19 123 17 132','#1b2129',.71);
      line('M23 108Q23 131 26 150 M34 140Q38 157 31 176','#9aa9b66b',.74);
    });
    both(s=>{
      // Anchor the ends at the shoulder seams while the head turns.
      const a = -s * tilt * D2R;
      const pin = (x,y) => [x*Math.cos(a)-(y-86)*Math.sin(a),86+x*Math.sin(a)+(y-86)*Math.cos(a)];
      const outer = 'M0 0C27 0 37 17 42 54Q46 79 '+pin(61,107);
      const band = outer+'L'+pin(46,116)+'Q37 90 34 57C30 20 24 11 0 7';
      rimLight(outer);
      paint(band,grad(28,5,41,60,'#edf3f0ce','#a8b6b7b9','#f0f8efad','#cbdddf44'),'#4b595e',.73);
      line('M0 2Q30 1 37 44C42 71 44 81 '+pin(56,105),'#fffff6e6',1.18);
      lace([[0,6],[21,9],[31,21],[34,56],[36,80],[40,96],pin(45,113)],.96,true);
    });
  }
  function backHood() {
    const train = 'M-58 107Q-81 178 -79 229C-82 248 -58 253 -46 272Q-22 285 -16 305L0 322L16 305Q22 285 46 272C58 253 82 248 79 229Q81 178 58 107Q43 115 36 136Q19 144 0 165Q-19 144 -36 136Q-43 115 -58 107Z';
    paint(train,grad(-75,170,75,170,'#f3f9f7a8','#ecf2eb4d','#eff3f34a','#ecf2eb4d','#f3f9f7a8'),'#637074a6',.7);
    const hood = 'M0 0C39 0 34 37 45 72L58 108Q43 115 36 136Q19 144 0 165Q-19 144 -36 136Q-43 115 -58 108L-45 72C-34 37 -39 0 0 0Z';
    rimLight(hood); paint(hood,grad(0,0,0,156,'#e8f5f2cc','#bac3cb55','#b5bac247','#e9f3f257'),'#53616a',.86);
    both(()=>{
      line('M0 3C35 3 32 37 41 71L54 105M43 91L35 127','#f4faf8',1);
      fill('M27 31Q35 99 24 126L33 111Q28 94 27 31M36 74Q46 109 35 134L48 108Z','#e5f0f159');
      lace([[0,162],[17,143],[23,143],[35,134],[36,125],[50,110],[57,107]],1,true);
      lace([[0,156],[15,140],[25,139],[32,132]],.77,true);
      lace([[0,319],[5,314],[14,313],[23,294],[40,278],[43,269],[57,263],[74,249],[75,240],[78,229]],1.05,true);
      flower(8,303,1.6,'#fff9edcb');
    });
  }

  function profile() {
    const profileFace='M25 12C52 0 70 16 69 40Q64 51 66 56L71 66Q73 70 65 70L65 75L62 77L63 80L60 82Q62 94 56 93Q45 92 34 82L20 61Z';
    rimLight(profileFace);
    paint(profileFace,glow(59,49,42,'#fffdf6','#e3eae7','#8d9fa4'),ink,1.2);
    fill('M36 51Q38 79 56 92Q38 88 34 82Z','#5e717987');
    line('M66 60L70 68L65 69 M61 70L65 70 M60 81L63 80','#495760',.75);
    fill('M55 79L64 74L64 77L61 79L63 80L58 80Z','#323038');
    ellipse(54,52,12,16,glow(54,51,13,'#10151c','#304049d3','#46535b00'));
    fill('M50 54L53 71L54 62L58 57Z','#2837438f');
    line('M48 43Q56 37 62 43','#253038',1);
    g.save(); g.translate(55,53); g.scale(1,Math.max(.05,clamp(eyeOpen)));
    fill('M-9 -4Q-4 0 -5 -4C2 -11 6 -5 6 2Q0 9 -9 -4',hair);
    ellipse(1.7,0,2+eyeFlare,2+eyeFlare,'#ddfbff');
    g.restore();
    paint('M-20 91C-14 27 -12 4 30 4Q71 2 69 40Q61 23 61 17C50 43 34 52 46 104C53 139 44 162 47 178Q32 155 37 88Q27 64 28 115Q18 103 0 110L-22 157Z',
      grad(17,0,58,0,'#303741','#0c1016','#313a40','#0c1015'),hair);
    line('M61 15C55 46 35 42 45 128 M58 13Q54 24 47 33 M47 117Q56 128 52 140',hair,1.04);
    line('M54 14Q45 31 40 48 M47 15Q36 47 41 92Q43 120 43 166 M34 36Q24 68 29 87','#93a0a573',.75);
    const v = 'M51 7C23 -5 -8 -4 -14 36C-21 86 -36 111 -54 166L-47 175C-50 199 -65 241 -72 268Q-73 276 -64 278L-66 308Q-44 296 -49 282Q-42 259 -25 249L-31 224Q-20 185 -18 143Q-2 120 5 108C31 93 18 46 51 7Z';
    rimLight(v);
    paint(v,grad(-52,106,32,134,'#edf3ef92','#b6c4cc69','#ebefef62','#edf4f22e'),'#4c5d65',.79);
    line('M48 7C14 -6 -6 10 -11 39C-17 79 -38 137 -51 163L-18 144 M-48 175L-66 266Q-53 253 -53 271L-63 302','#ffffffd9',1);
    fill('M14 24Q3 66 -37 151L-25 119L-45 150Q-15 94 14 24 M-23 166Q-38 224 -33 239L-45 251Z','#fbffff52');
    lace([[48,7],[20,38],[27,97],[5,106],[-12,122],[-10,142],[-51,165]],1.18,true);
    lace([[-28,230],[-22,258],[-48,248],[-51,280],[-53,293],[-57,294],[-66,305]],.89,true);
  }

  g.save();
  g.scale(flip*scale,scale);
  g.lineJoin='round'; g.lineCap='round';
  if (shadow) drawContactShadow(g,192,19,.37);
  g.scale(862/497,862/497);
  g.translate(0,-497 + breath*(gliding ? 4 : 1.25) - (looming ? 6 : 0));
  if (!side && !back) veilTail();
  if (side) {
    paint('M-13 51Q-22 123 -35 155Q-44 219 -26 246L-21 233L-19 246Q9 212 20 152L30 76Z',
      grad(-42,0,16,0,'#0c1015','#394047','#090e13'),ink);
    line('M-30 131Q-41 210 -26 238 M-4 149L-15 227','#79848e94');
  } else if (!back) hairBack();
  skirt(); bodice();
  if (!side) arm(-1);
  arm(1);
  g.save();
  const pivot = side ? 34 : 0;
  g.translate(pivot,86); g.rotate(tilt*D2R); g.translate(-pivot,-86);
  if (side) profile();
  else if (back) { hairBack(); backHood(); }
  else frontHair();
  g.restore();
  if (dust) {
    for (let j=0;j<4;j++) {
      drawDustPuff(g,Math.cos(phase+j*4.7)*92,485+Math.sin(phase+j)*6,.14,1.25,'191,217,228');
    }
  }
  g.restore();
}
