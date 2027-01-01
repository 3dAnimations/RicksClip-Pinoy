// Project Zero · The mansion bride
// The two costumes share a skeleton. Artwork is in the reference sheet's
// coordinates, with y=0 at the crown and y=494 at the floor. No bitmap layers.
import { clamp, D2R, drawContactShadow, lerp } from './rig_kit.js';

const BLACK = {
  ink:'#0b0a14', deep:'#10101b', dark:'#1b1b28', mid:'#30303e', lit:'#474653',
  edge:'#767885', trim:'#aba9ad', mesh:'#77717b', shade:'#080915a0',
  silk:'#d6dcff29', gauze:'#1b1b29a6', rim:'172,146,253', eye:'#e2d5ff',
};
const IVORY = {
  ink:'#292738', deep:'#51566d', dark:'#9398ac', mid:'#d9dbe1', lit:'#fffdf4',
  edge:'#faf5e6', trim:'#fffff6', mesh:'#d3cfd4', shade:'#34345368',
  silk:'#fffffc90', gauze:'#e1e6f192', rim:'178,223,255', eye:'#cbf3ff',
};
const INK = '#0c0a16';
const TAU = 2 * Math.PI;

export function drawWhiteLady(g, opts = {}) {
  drawBlackLady(g, { ...opts, costume: 'white' });
}

export function drawBlackLady(g, opts = {}) {
  const {
    view = 'front', pose = 'idle', scale = 1, flip = 1, headTilt = null,
    eyeFlare = 0, reachWeight = 1, lanternOnly = false,
    shadow = true, lantern = true, lightDir = -1, dust = false,
    costume = 'black', rimGlow = 0,
  } = opts;
  const side = view === 'side', back = view === 'back', turned = view === 'stalk';
  const gliding = pose === 'stalk', frozen = pose === 'freeze';
  const reach = pose === 'reach', loom = pose === 'loom';
  const ivory = costume === 'white';
  const c = ivory ? IVORY : BLACK;
  const t = frozen ? 0 : (opts.t ?? 0);
  const phase = frozen ? 0 : (opts.walkPhase ?? t * .5) * TAU;
  const bob = Math.sin(Math.PI * t / 2);
  const drift = Math.sin(phase) * (gliding ? 6 : 1);
  const sway = frozen ? 0 : Math.sin(t * Math.PI / 2 + .7) * 3 + drift;
  const tilt = headTilt ?? (loom ? -12 : reach ? 8 : (turned ? 4 : 0) + 1.4 * bob);
  const rim = clamp(rimGlow);
  const edge = 'rgba(' + c.rim + ',' + rim * .9 + ')';

  // Small drawing vocabulary for the hand-inked contours and ornamental lace.
  function paint(p, fill, stroke, w) {
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(p); }
  }
  function path(d, fill, stroke = c.ink, w = 1.25) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    paint(p, fill, stroke, w);
    return p;
  }
  const fill = (d, color) => path(d, color, null);
  const line = (d, color, w = .75) => path(d, null, color, w);
  function oval(x, y, rx, ry, color, stroke, w = .6, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, TAU);
    paint(p, color, stroke, w);
  }
  function stops(gr, colors) {
    colors.forEach((col, i) => gr.addColorStop(i / (colors.length - 1), col));
    return gr;
  }
  const grad = (x, y, X, Y, ...colors) => stops(g.createLinearGradient(x, y, X, Y), colors);
  const spot = (x, y, r, ...colors) => stops(g.createRadialGradient(x, y, 0, x, y, r), colors);
  const sheen = (x, X) => grad(x, 0, X, 0, c.dark, c.lit, c.mid, c.dark, c.deep);
  function mirror(fn) {
    for (const sign of [1,-1]) {
      g.save(); g.scale(sign,1); fn(sign); g.restore();
    }
  }
  function clipped(p, fn) {
    g.save(); g.clip(p); fn(); g.restore();
  }
  function halo(d, amount = 1) {
    if (!rim) return;
    g.save();
    g.shadowColor = edge;
    g.shadowBlur = 12 * rim * amount * Math.abs(scale);
    line(d, edge, 1.4 * amount);
    g.restore();
  }

  function jewel(x, y, r, color = c.trim) {
    oval(x, y, r, r * 1.25, grad(x-r,y-r,x+r,y+r,color,c.dark,c.deep), c.ink, .7);
    oval(x-r*.29,y-r*.43,r*.36,r*.36,'#fff9e7cd');
  }
  function embroidery(x,y,size) {
    g.save(); g.translate(x,y); g.scale(size,size);
    line('M0 -11 Q1 -6 5 -3 Q2 -1 0 5 Q-2 -1 -5 -3 Q-1 -6 0 -11 Z M0 -6 L0 1', c.edge, .6);
    mirror(() => {
      line('M0 6 Q3 1 6 0 C11 -2 7 -8 6 -5 Q5 -3 8 -3 M2 6 Q6 2 9 2',c.edge,.55);
      oval(4,-8,.7,.7,c.trim);
    });
    g.restore();
  }

  // One curve supplies the skirt's cut edge, its piping and every stitch.
  // The left hem sweeps backwards in profile, but the waist stays on the hips.
  function skirt() {
    const turn = side ? 1 : turned ? .5 : 0;
    const width = loom ? 1.1 : 1;
    const seams = [
      [209, 28, 3, 46], [310, 61, -45, 55], [364, 78, -63, 61],
      [416, 91, -80, 65], [477, 104, -131, 72],
    ];
    function point(k, f) {
      const [y, w, train, front] = seams[k];
      const spread = 1 + (width - 1) * k / 4;
      const x = (k === 0 && turned) ? lerp(-20,27,f) : lerp(w * (2*f-1), lerp(train,front,f), turn);
      const flute = Math.cos(f * 10 * Math.PI);
      const drop = k === 0 ? 0 : (k === 4 ? 7 : 5) * (1 - (2*f-1)**2);
      const lift = turn * ((1-f)**3 * (k === 4 ? 13 : 20) + 2 - 12 * f*f);
      return [x * spread + (sway - (gliding ? 9 : 0)) * (k/4)**2,
        y + drop + (k ? lift - flute * 2.2 + Math.sin(f * 11 + phase) * (gliding ? 1.8 : .4) : 0)];
    }
    for (let k=4;k>=1;k--) {
      const [a,b] = point(k-1,0), [z,h] = point(k-1,1);
      const [l,y] = point(k,0), [r,v] = point(k,1);
      const panel = new Path2D();
      panel.moveTo(a,b-2); panel.lineTo(z,h-2); panel.quadraticCurveTo((z+r)/2-2,(h+v)/2,r,v);
      for(let i=100;i>=0;i--) panel.lineTo(...point(k,i/100));
      const train = k === 4 && turn > 0;
      if (side && k === 1) {
        panel.bezierCurveTo(-32,271,-42,235,3,b-2);
      } else {
        panel.bezierCurveTo(l + (train ? 29*turn : 5), y-(train ? 4 : 20), a-5, b+20, a,b-2);
      }
      panel.closePath();
      halo(panel,.7);
      path(panel,grad(l,y,r,v,c.deep,c.mid,c.dark,c.mid,c.deep));
      clipped(panel,() => {
        for (let i=0;i<10;i++) {
          const f = i/10;
          const [x0,y0] = point(k-1,f), [x1,y1] = point(k,f);
          const d = (r-l) / 10;
          const fold = new Path2D();
          fold.moveTo(x0,y0-9);
          fold.quadraticCurveTo((x0+x1)/2+3,(y0+y1)/2,x1,y1+4);
          fold.lineTo(x1+d+1,y1+4);
          fold.quadraticCurveTo((x0+x1)/2+d*.8,(y0+y1)/2,x0+d*.6,y0-9);
          fold.closePath();
          const glint = (i%2 === 0) !== (lightDir>0);
          const sideLight = glint ? [c.shade, '#00000000', c.silk, '#00000000'] :
            [c.silk,'#00000000',c.shade,c.shade];
          fill(fold,grad(x1,y1,x1+d,y1+(x0-x1)*d/Math.max(35,y1-y0),...sideLight));
          if (k===4 && !(i%2)) {
            g.save(); g.globalAlpha *= .5; embroidery(x1+d*.48,y1-12,.79); g.restore();
          }
        }
        fill(panel,grad(a,b-2,a,b+32,c.shade,'#00000000'));
        if (k===2 && !side) {
          mirror(() => line('M0 368 C45 366 24 334 14 348 C8 359 33 372 57 353',c.trim,.95));
        }
      });
      // Openwork scallops over a gathered backing, including the lower hem.
      const count = Math.round((r-l)/7);
      const tape = new Path2D(), scallops = new Path2D(), thread = new Path2D();
      for (let i=0;i<count;i++) {
        const [x0,y0] = point(k,i/count), [x1,y1] = point(k,(i+1)/count);
        const x=(x0+x1)/2, yy=(y0+y1)/2;
        tape.moveTo(x0,y0); tape.lineTo(x1,y1);
        scallops.moveTo(x0,y0); scallops.lineTo(x0,y0+5);
        scallops.quadraticCurveTo(x,yy+10,x1,y1+5); scallops.lineTo(x1,y1);
        thread.moveTo(x0,y0+2); thread.lineTo(x1,y1+5); thread.quadraticCurveTo(x,yy+9,x0,y0+5);
        thread.lineTo(x1,y1+2); thread.moveTo(x,yy+2); thread.lineTo(x,yy+6.5);
      }
      path(scallops,c.dark,c.ink,.65);
      line(thread,c.edge,.52);
      line(tape,c.deep,3.8); line(tape,c.trim,1.5);
    }
  }

  function bodice() {
    if (side) {
      const shape = 'M9 117 Q18 107 23 88 L39 82 Q33 109 42 118 C49 129 66 154 56 169 Q49 188 52 227 Q33 207 10 218 Q-8 226 -30 244 Q-19 223 0 203 C13 182 -14 128 9 117Z';
      path(shape,grad(0,150,60,155,c.deep,c.mid,c.dark,c.mid,c.deep));
      line('M36 116 Q60 150 50 176 L46 218 M2 205 Q24 198 49 218 M39 113 L49 130',c.edge,1);
      line('M-22 236 Q15 207 31 210 M43 119 Q51 127 51 139',c.ink,1);
      return;
    }
    g.save();
    if (turned) { g.translate(4,0); g.scale(.87,1); }
    const torso = 'M-53 130 Q-46 117 -18 111 L-13 88 L13 88 L18 111 Q46 117 53 130 L38 172 Q28 196 31 214 L0 235 L-31 214 Q-28 196 -38 172Z';
    path(torso,grad(-40,160,40,160,c.deep,c.mid,c.lit,c.mid,c.deep));
    mirror(() => {
      fill('M0 156 Q13 144 36 141 L32 209 L0 230Z',grad(0,145,12,225,c.shade,c.mid,c.dark));
      line('M10 149 Q13 183 9 226 M25 144 Q18 197 22 219',c.deep,2);
      line('M11 149 Q14 183 10 225 M26 144 Q19 197 23 218',c.edge,.55);
      line('M0 231 L31 211 M0 234 L32 214',c.ink,1.6);
      line('M0 232 L31 212',c.edge);
    });
    line('M0 142 L0 229',c.deep,5);
    for(let i=0;i<7;i++) jewel(0,155+i*10.6,1.28);
    // Fine diamond net over the yoke, scalloped lace edging and a high collar.
    const mesh = path('M-37 124 L-14 105 L14 105 L37 124 L32 137 Q20 137 0 151 Q-20 137 -32 137Z',grad(0,110,0,147,c.dark,c.mesh,c.lit),c.ink,1.4);
    clipped(mesh,() => {
      const net = new Path2D();
      for(let i=-80;i<70;i+=6) {
        net.moveTo(i,108); net.lineTo(i+39,151);
        net.moveTo(i,108); net.lineTo(i-39,151);
      }
      line(net,c.deep,.56);
      for(let x=-27;x<30;x+=9) for(let y=114;y<150;y+=10) {
        oval(x,y,1,1.6,c.dark); oval(x,y,1.65,.6,c.dark);
      }
    });
    mirror(() => {
      for(let x=0;x<30;x+=4) oval(x,152-.7*x+.007*x*x,2.4,2.2,c.dark,c.ink,.5);
      line('M0 149 Q14 139 32 135',c.edge,1);
    });
    path('M-13 90 Q0 99 13 90 L16 113 L0 121 L-16 113Z',sheen(-15,15));
    for(let x=-12;x<=12;x+=3) oval(x,101-0.02*x*x,1.6,2.5,c.dark,c.edge,.45);
    line('M-14 111 Q0 121 14 111 M0 120 L0 139',c.ink,1);
    for(const [y,r] of [[110,3.7],[125,1.5],[134,2.1]]) jewel(0,y,r,'#f5e3c2');
    g.restore();
  }


  // The sockets are recessed under curved brows. The hairline fractures and
  // wet edges are separate from the pupils, so they survive changes in glow.
  function eye(sign) {
    const far = turned && sign > 0;
    g.save(); g.translate(turned ? (far ? 19 : 12) : 15.2,53.7);
    g.scale(far ? .66 : .94,.89); g.rotate(-.12);
    oval(0,0,15,14,spot(0,0,14,'#191323','#554961b3','#68607a00'));
    fill('M-11 -2 Q-6 -14 5 -10 Q11 -8 13 -4 Q6 -8 2 -6 Q-5 -6 -11 -2','#41354974');
    fill('M-11 -5 Q-6 -14 5 -12 L10 -10 Q-3 -13 -11 -5','#332c3bc9');
    path('M-9 2 C-7 -8 4 -10 10 -2 L12 -4 L10 0 Q8 8 -1 7 L-7 5Z',
      spot(0,2,10,'#06050d','#0a0811','#231d32'),INK,1);
    line('M-9 1 Q-4 -10 10 -3 L13 -6 M6 -4 L9 -8 M10 -1 L14 -2',INK,.97);
    line('M-7 6 Q-1 11 7 7','#766b7e',.58);
    fill('M1 6 L5 5 Q3 10 5 15 L2.5 12 L1.6 20 L0 11 L-2 9Z','#342940a8');
    line('M1 6 L2 13 L-1 18 L0 22 L-3 26 L-2 32 M0 22 L4 19 M2 12 L6 15 L5 21 M-3 26 L-7 27', '#2a2036',.63);
    oval(0,0,5.6,5.6,spot(0,0,5.6,ivory?'#81ceff9c':'#bd92ff7c','#ab74ff00'));
    oval(-.5,0,1.4,1.05,c.eye); oval(-.75,-.25,.71,.65,'white');
    line('M-6 4 Q-4 5 -3 5','#bab4d26e',.6);
    if (eyeFlare > 0) {
      g.globalAlpha *= clamp(eyeFlare);
      oval(0,0,33,30,spot(0,0,33,'#ffffff','#b985ffae','#9c47ff00'));
      oval(0,0,9,5,'#fff');
      oval(0,0,48,.55,'#fff9');
    }
    g.restore();
  }

  function face() {
    g.save();
    if (turned) { g.translate(7,0); g.scale(.94,1); }
    const skin = 'M-29 47 Q-29 10 -1 10 Q27 9 29 39 C30 56 24 75 14 87 Q5 98 0 98 Q-6 98 -15 87 C-24 76 -28 63 -29 47Z';
    const mask = path(skin,spot(lightDir*6,48,51,'#fffefc','#f0eef1','#d3d0dc','#827d92'),INK,1.45);
    clipped(mask,() => {
      mirror(sign => {
        fill('M28 48 Q28 61 12 73 L18 72 Q22 75 9 89 Q25 84 31 58Z','#6a677d68');
        fill('M9 66 Q14 64 21 64 L13 77 L19 78 Q9 83 5 91 L12 77Z','#928da148');
        line('M28 42 L19 34 L20 30 L15 23 L14 16 M19 34 L15 37 L14 42 M19 30 L23 26','#4b4559',.53);
        line('M21 18 Q18 26 25 48 M23 27 Q13 29 18 39','#2c2331',.5);
        eye(sign);
      });
      if (turned) g.translate(5,0);
      // Onyx forehead inlay, nose planes, upper lip and the lower lip's reflection.
      fill('M0 22 L3 33 L0 42 L-3 34Z', INK);
      fill('M0 24 L0 38 L-2 33Z','#655f72');
      line('M0 18 L0 24 M0 41 L0 46',INK,.56);
      fill('M-5 51 Q-1 55 -1 62 L-4 70 L0 73 L5 71 Q0 70 1 57 L4 53 L1 65 L6 71 Q-1 80 -6 70Z','#958fa4a6');
      fill('M-6 70 Q-2 69 0 72 Q3 69 6 70 L1 74 L-1 74Z','#514a5e');
      line('M-2 68 L0 60 M1 68 L2 68','#ffffffcf',.86);
      if (loom) {
        path('M-10 81 Q0 75 10 81 Q5 82 4 89 Q0 97 -5 88 Q-5 83 -10 81Z',INK,'#65596b',.7);
        line('M-6 82 L-3 82 L-2 84 L0 82 L3 82 L4 84 L6 81','#c2b2be',1);
      } else {
        fill('M-9 83 C-6 82 -4 77 0 80 Q3 77 7 82 L9 83 Q7 82 5 85 Q0 89 -5 85Z',INK);
        line('M-6 82 Q-1 83 6 82','#826b80',.6);
        line('M-3 84 Q-1 85 1 84','#cdb1c5',.6);
      }
      line('M-3 89 Q0 90 3 89','#91899e',.69);
    });
    g.restore();
  }

  function frontVeil() {
    const shape = 'M-54 127 C-47 99 -42 68 -38 37 C-35 12 -21 0 0 0 C23 0 35 16 38 38 Q44 84 54 127 L32 151 L23 52 L0 14 L-23 52 L-32 151Z';
    halo(shape);
    path(shape,grad(-45,40,45,40,c.deep,c.mid,c.lit,c.mid,c.deep));
    path('M-32 49 C-33 18 -23 9 -1 7 Q35 7 31 51 L26 94 Q0 113 -26 93Z','#13121f',INK,1);
    face();
    mirror(sign => {
      const offset = sway * sign;
      // Bend each strand with the head turn without splitting the center part.
      if (turned) g.transform(1,0,sign*.049,1,0,0);
      // Soft center part and two tapered, separately shaded locks.
      const lock = path('M0 11 Q13 5 25 19 C40 38 28 103 35 145 Q36 169 42 181 L' +
        (32+offset)+' 202 Q26 220 '+(36+offset)+' 232 Q'+(38+offset)+' 242 32 254 C33 237 19 226 26 206 C34 179 21 171 24 136 Q25 113 27 78 C28 62 30 45 25 38 Q6 27 0 11Z',
        grad(22,54,39,54,'#080812','#353443','#141522','#080811'),INK,1.2);
      clipped(lock,() => {
        fill('M0 10 Q17 6 28 28 Q7 18 0 10', '#77758752');
        for(let i=0;i<7;i++) {
          const a=26+i*1.24;
          line('M0 '+(9+i)+' C19 '+(11+i*3)+' '+a+' 27 '+a+' 52 Q'+(a-5)+' 131 '+(a+1)+' '+(142+i*10),
            i%2 ? '#080815c0' : '#a0a4c14f',.57);
        }
      });
      line('M0 12 C6 31 24 33 28 50 M2 15 C12 42 24 31 22 51','#241f2f',.75);
      line('M30 64 Q28 105 29 122 M28 175 Q33 195 27 204','#a5a8c160',.6);
      const panel = 'M0 0 C28 -1 38 20 39 53 C43 104 55 125 53 144 L' +
        (48+offset)+' 209 L'+(39+offset)+' 228 L'+(34+offset)+' 277 L'+(27+offset)+
        ' 287 Q'+(33+offset)+' 272 '+(27+offset)+' 259 L'+(36+offset)+' 234 L'+(31+offset)+
        ' 212 Q41 193 39 166 L33 74 Q38 8 0 8';
      path(panel,c.gauze,c.ink,.91);
      line('M0 3 Q35 4 36 43 C37 87 39 100 45 133 L'+(45+offset)+' 196 L'+(36+offset)+' 227',c.edge,.64);
      line('M1 7 Q25 4 32 30 Q36 52 35 82',c.deep,1);
      line('M3 5 Q33 5 34 43 M39 59 Q41 95 50 110', c.silk,2.4);
      if (rim) line('M1 1 C31 0 36 27 38 49 L47 101',edge,.92);
      for(let j=0;j<12;j++) {
        const angle=j*.125;
        oval(Math.sin(angle)*34.7,41-36*Math.cos(angle),.6,1.36,c.trim,null,0,Math.PI/2+angle);
      }
    });
  }

  function backVeil() {
    const hair = 'M-36 48 C-42 9 -13 2 0 3 Q38 3 37 50 L40 184 L32 201 L33 248 L24 238 L0 260 L-22 241 L-31 249 L-36 224Z';
    path(hair,grad(-40,62,40,62,'#0e0e17','#282735','#0f0f1a','#353545','#090a11'),INK);
    mirror(() => {
      for(let j=0;j<7;j++) {
        const x=3+j*4.4;
        line('M0 15 Q'+x+' 21 '+x+' 73 Q'+(x-5)+' 128 '+(x+3)+' '+(250-j*2),'#9296b144',.6);
      }
    });
    const hood = 'M0 0 Q34 0 38 42 Q43 87 54 122 L45 150 L0 169 L-45 150 L-54 122 Q-42 88 -38 42 Q-34 0 0 0Z';
    halo(hood);
    path(hood,grad(0,6,0,164,c.mid,c.gauze,c.dark,c.gauze),c.ink,1.45);
    mirror(() => {
      fill('M32 28 Q34 83 49 126 L30 141 Q29 113 25 97 Q25 120 18 142 L8 146 Q26 103 32 28Z',grad(29,27,29,148,'#ffffff00',c.silk));
      line('M0 165 L43 146 L53 120 M0 161 Q11 144 43 142 L50 118',c.edge,.92);
      line('M0 154 Q21 134 22 118 Q23 147 41 127 M0 149 L13 129 L11 144',c.edge,.7);
      line('M0 4 Q33 5 35 43 L49 120 L38 130 L34 87',c.silk,2);
      line('M0 256 L22 238 L30 245 L35 212', '#8c8da781',.7);
      if (rim) line('M0 0 Q35 0 38 42 Q43 87 54 122',edge);
    });
    embroidery(0,139,1.68);
  }

  function profile() {
    const head = 'M28 9 C51 4 68 23 68 43 L66 51 Q66 56 72 66 Q73 69 65 70 L65 74 L62 77 L64 79 L61 82 Q63 92 57 93 Q48 92 39 85 L22 73Z';
    halo(head);
    path(head,spot(58,45,42,'#fffdf8','#e3e0e8','#858297'),INK,1.3);
    fill('M44 58 L55 66 L49 70 L59 90 L42 83 L38 61Z','#817a955e');
    line('M55 23 L57 33 L60 36 L58 42 M59 32 L64 29 M67 61 L71 67 L66 68','#514a63',.62);
    fill('M61 69 Q64 66 67 69 L64 71Z','#322c3a');
    line('M57 79 L65 74 M59 78 L64 78 M60 81 L63 80',INK,1.15);
    oval(55,51,11,14,spot(55,52,12,'#120e1b','#3f354eca','#47436700'));
    fill('M48 47 Q56 41 61 48 L61 55 Q57 61 52 55 L46 49 L51 51Z',INK);
    line('M48 42 Q53 37 61 43 M52 48 L47 45 M53 55 L52 64 L55 68 L53 76 M52 63 L49 69', '#352e41',.74);
    oval(58,51,1,1.2,c.eye);
    path('M8 22 Q44 -14 58 13 Q59 25 39 39 Q34 50 37 79 L47 126 L27 114 L17 79Z',sheen(18,46),INK);
    fill('M29 21 Q44 8 56 12 Q55 22 37 34Z','#191926');
    line('M56 13 Q54 23 34 33 M52 14 Q49 21 40 25','#666679',.71);
    const veil = 'M54 8 C47 -3 7 -4 -6 19 C-18 35 -11 58 -25 108 L-36 161 L-31 182 L-48 260 L-40 281 L-35 268 L-25 252 L-23 234 Q-8 207 -11 186 Q-9 146 -1 130 L24 103 Q37 24 54 8Z';
    halo(veil);
    path(veil,grad(-31,136,12,148,c.deep,c.mid,c.gauze,c.dark));
    fill('M-7 31 Q-10 87 -26 137 L-17 124 Q9 72 9 38 L5 90 L25 29Z',grad(0,30,0,120,'#ffffff00',c.silk));
    line('M46 5 Q23 25 14 96 L-32 157 M51 8 C31 24 26 84 19 101 L-36 164 M-33 171 Q-25 206 -45 259 L-28 249 M-43 263 L-39 270',c.edge,.84);
    for(let i=0;i<13;i++) {
      const a=i/12, x=46-51*a+23*a*a, y=10+a*88;
      line('M'+x+' '+y+' l1.1 4 -4 3 -1 -5Z',c.edge,.54);
    }
    if (rim) line('M52 6 C45 -1 7 -3 -6 19 C-18 35 -11 58 -25 108',edge,1);
  }


  function lamp() {
    const flicker = .94 + .06 * Math.sin(phase * 7) * Math.cos(phase * 2);
    const brass = grad(-13,0,13,0,'#34212a','#b97a3e','#ffdf97','#8c4f2c','#312031');
    const iron = '#271924';
    line('M-7 20 Q-13 -2 -2 0 Q10 -3 7 20',iron,2.9);
    line('M-7 20 Q-13 -2 -2 0 Q10 -3 7 20',brass,1.35);
    oval(0,34,69,69,spot(0,34,69,'#ffbe60c9','#ff972d41','#ff7b1400'));
    path('M-11 23 L11 23 L13 48 L-13 48Z',grad(-11,20,9,45,'#ffac4f','#fff5bd','#e77a26'),iron,1);
    fill('M-3 46 L-3 35 L3 35 L3 46Z','#fff2ca');
    oval(0,33,11,16,spot(0,33,14,'#fffffc','#fff7b6a9','#ffe69b00'));
    oval(Math.sin(phase*4),32,2.4,6*flicker,'#fffef0');
    for (const x of [-10,-5,5,10]) {
      g.beginPath(); g.moveTo(x,22); g.lineTo(x*1.2,48);
      g.strokeStyle = '#532d20'; g.lineWidth = Math.abs(x)>6 ? 2 : 1; g.stroke();
    }
    path('M-14 23 L-11 20 L-5 17 L-4 13 L4 13 L5 17 L11 20 L14 23 L12 26 L-12 26Z M-14 47 L14 47 L13 51 L9 52 L9 54 L-9 54 L-9 52 L-13 51Z',brass,iron,1.15);
    line('M-10 22 L8 22 M-10 49 L8 49','#ffdc9a',1);
    oval(0,34,47*flicker,47*flicker,spot(0,34,47*flicker,'#ffdb7d57','#ffbc4800'));
  }

  // Free the lantern from the wrist for shots in which it leaves her hand.
  if (lanternOnly) {
    g.save(); g.scale(scale,scale); g.translate(0,-34); lamp(); g.restore();
    return;
  }

  function hand(open, holding) {
    const bone = grad(-11,5,12,5,'#958da0','#e3dfe4','#fffef6','#a9a2b0');
    const width = open ? 1.35 : 1;
    path('M-8 -2 L6 -3 L10 13 L9 25 Q0 30 -10 24 L-10 14Z',bone,INK,1.2);
    for (let j=0;j<4;j++) {
      const finger = j-1.5, x = finger * 5.4;
      g.save();
      g.translate(x,24-Math.abs(finger)*1.45);
      g.rotate(-finger*(open ? .19 : .065) + (holding ? .03 : .08));
      g.scale(1, [1.03,1.08,1,.84][j]);
      line('M0 0 L'+(-x*.65)+' -19','#696477',.82);
      line('M1.2 -2 L'+(-x*.65+1.2)+' -13','#fffdfa',.71);
      const len = open ? 15 : 13;
      for (let joint=0;joint<3;joint++) {
        const height = joint===0 ? len+1 : joint===1 ? 10 : 8;
        const r = 2.65 - joint*.36;
        const d = 'M-'+r+' 1 Q0 -1.4 '+r+' 1 L'+(r-.65)+' '+(height-1)+' Q0 '+(height+2)+' -'+(r-.65)+' '+(height-1)+'Z';
        path(d,grad(-r,0,r,0,'#9a94a7','#fffef1','#cac3c9'),INK,.94);
        oval(0,1,r-.38,1.1,bone,'#554953',.5);
        g.translate(0,height);
        g.rotate((j === 3 ? .075 : -.012) + (open ? .115 : .015));
      }
      g.scale(1,width);
      path('M-1.8 -2 L1.8 -2 Q2.8 4 -1 12 Q.2 6 -1.8 -2Z','#2c2336',INK,.78);
      line('M-.8 0 L.1 6','#93829c',.52);
      g.restore();
    }
    g.save();
    g.translate(-7,6); g.rotate(open ? .77 : .49);
    path('M-2 -2 Q4 -1 3 7 L2 16 L0 25 Q-2 27 -4 24 L-4 14 L-6 9Z',bone,INK,1.12);
    line('M-4 14 L2 15',INK);
    fill('M-4 23 L0 24 L-3 34Z',INK);
    g.restore();
  }

  // Both arm segments rotate about their own joints. The lamp follows the
  // grip position, but hangs vertically even while the elbow is raised.
  function arm(sign, far = false) {
    const lead = side ? !far : (turned ? sign===1 : sign===-1);
    const carrying = lantern && (side ? (reach ? far : !far) : !lead);
    const active = lead && (reach || loom);
    const wristSwing = (gliding ? Math.sin(phase) * 9 : 1.5 * bob) * sign;
    const extension = active ? clamp(reachWeight) : 0;
    const a = lerp((side ? -6 : -4) + wristSwing*.4, reach ? -49 : -65, extension);
    const b = lerp(carrying && loom ? -61 : (side ? -19 : 3) + wristSwing,
      reach ? -87 : -144, extension);
    g.save();
    g.scale(sign,1);
    g.translate(side ? (far ? 31 : 17) : turned ? (lead ? 39 : 33) : 47, 136);
    g.rotate(a*D2R);
    const puff = 'M-12 -1 Q-11 -18 3 -15 Q20 -11 14 16 Q10 32 19 52 Q22 63 9 73 L-9 72 Q-18 66 -14 52 Q-8 32 -12 -1Z';
    halo(puff);
    path(puff,sheen(-13,17));
    fill('M-10 18 C-5 28 0 46 -8 60 L-3 53 L8 69 Q-12 64 -10 55Z',c.shade);
    line('M10 20 C4 35 14 47 13 57 Q13 61 10 63 M-7 56 L-4 63',c.silk,1.75);
    const cap = 'M-16 12 Q-15 -11 -5 -16 Q12 -23 20 12 Q12 20 0 23Z';
    path(cap,grad(-12,-10,12,17,c.lit,c.mid,c.dark));
    line('M-14 9 Q3 26 18 10 M-13 7 Q4 22 18 8',c.edge,.65);
    embroidery(2,10,.46);
    g.translate(0,73);
    oval(0,0,9,7,c.mesh,c.ink,1.15);
    g.rotate((b-a)*D2R);
    const sleeve = 'M-10 3 Q-3 -1 10 2 Q12 20 7 62 L8 74 L-8 74 L-7 62 Q-12 21 -10 3Z';
    halo(sleeve,.74);
    path(sleeve,sheen(-10,10));
    line('M6 6 Q7 20 4 55 M-8 11 L-6 43',c.silk,1.4);
    for (const y of [2,62,74]) {
      const w = y===2 ? 10 : 8;
      path('M-'+w+' '+(y-1)+' q'+w+' -5 '+(2*w)+' 0 v4 q-'+w+' -3 -'+(2*w)+' 0Z',c.dark,c.ink,.9);
      for(let j=-w+1;j<w;j+=3) oval(j,y-1+j*j*.023,1.1,1.15,c.mesh,c.edge,.45);
    }
    g.translate(0,80);
    g.rotate(-b*D2R);
    if (carrying) {
      g.save(); g.translate(12,13); g.rotate((frozen ? 0 : drift * 1.1)*D2R); lamp(); g.restore();
    }
    g.rotate(lerp((side ? 5 : 9) + wristSwing*.27, reach ? -62 : -107, extension)*D2R);
    hand(active,carrying);
    g.restore();
  }

  g.save();
  g.scale(flip*scale,scale);
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (shadow) drawContactShadow(g,185,21,.36);
  g.scale(862/494,862/494);
  g.translate(0,-494 + bob*(gliding ? 5 : 1.5) - (loom ? 10 : 0));
  if (!side) {
    const drape = 'M-35 42 L-55 169 L'+(-90+sway)+' 397 Q0 342 '+(90+sway)+' 397 L55 169 L35 42Z';
    path(drape,c.gauze,c.ink,.95);
  }
  skirt();
  bodice();
  if (side && reach) arm(1,true);
  if (!side) arm(-1);
  arm(1);

  g.save();
  g.translate(side ? 32 : 0,88);
  g.rotate(tilt * D2R);
  g.translate(side ? -32 : 0,-88);
  if (side) profile();
  else if (back) backVeil();
  else frontVeil();
  g.restore();

  if (dust || gliding) {
    for(let j=0;j<6;j++) {
      const x = Math.cos(phase+j*4.7)*92, y=481+Math.sin(phase+j)*10;
      g.save(); g.translate(x,y); g.scale(1,.18);
      oval(0,0,70,70,spot(0,0,70,'rgba('+c.rim+',.23)','rgba('+c.rim+',0)'));
      g.restore();
    }
  }
  g.restore();
}
