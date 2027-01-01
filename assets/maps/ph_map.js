// Pinoy Urban Legends • offline locator in 540 × 960 logical units.
// Source data and attribution in SOURCES.md. Caller handles the wipe into the set.
import { coast, ncr, qc, districts, places } from './ph_earth.js';
import { water, main, second, side, lane, balete } from './ph_streets.js';

const clamp = v => Math.min(1, Math.max(0, v));
function smooth(a, b, t) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
// Dim windows along local street vertices. One deterministic scatter per page load.
const lights = [...(main+side+lane).matchAll(/M?([-.\d]+) ([-.\d]+)/g)]
  .map(([,dx,dy],i) => [Number(dx),Number(dy),Math.sin(i*2.98),Math.cos(i*117.1)]);
const paths = new Map();
function path(data) {
  if (!paths.has(data)) paths.set(data, new Path2D(data));
  return paths.get(data);
}

export function drawPhilippinesMap(g, {
  progress = 0, lat = 14.6167, lon = 121.0398,
  label = 'Balete Drive', subLabel = 'New Manila · Quezon City',
} = {}) {
  const t = clamp(progress);
  const isBalete = Math.abs(lat - 14.6167) < .001 && Math.abs(lon - 121.0398) < .001;
  g.save(); g.resetTransform();
  const metro = isBalete || g.isPointInPath(path(ncr), (lon-121)*1e4, (14-lat)*1e4);
  g.restore();
  const zoom = smooth(.045, .955, t) ** 1.68;
  const sy = 39 * ((isBalete ? 41500 : 365) / 39) ** zoom;
  const sx = sy * Math.cos(mix(12.89, lat, zoom) * Math.PI / 180);
  const pan = smooth(0, .53, t);
  const px = 270 + (lon - 121.79) * 38.02 * (1 - pan);
  const py = mix(459 + (12.89 - lat) * 39, 480, pan) + (isBalete ? 77 * smooth(.67, .96, t) : 0);
  const x = lng => px + (lng - lon) * sx;
  const y = latitude => py + (lat - latitude) * sy;
  const overview = 1 - smooth(48, 87, sy);
  const streets = isBalete ? smooth(1350, 3600, sy) : 0;
  const local = isBalete ? smooth(9000, 24000, sy) : 0;
  const reveal = smooth(31500, 39700, sy);
  g.save();
  g.beginPath(); g.rect(0, 0, 540, 960); g.clip();
  g.lineCap = g.lineJoin = 'round';
  g.textBaseline = 'middle'; g.textAlign = 'center';
  const view = g.getTransform();

  function fade(a, draw) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; draw(); g.restore();
  }
  function glow(cx, cy, r, color) {
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, color); grad.addColorStop(1, color.slice(0,7)+'00');
    g.fillStyle=grad; g.fillRect(cx-r, cy-r, 2*r, 2*r);
  }
  function circle(cx, cy, r, ink, border, width = 1) {
    g.beginPath(); g.arc(cx, cy, r, 0, TAU);
    if (ink) { g.fillStyle=ink; g.fill(); }
    if (border) { g.strokeStyle=border; g.lineWidth=width; g.stroke(); }
  }
  function line(d, color, width = 1) {
    g.strokeStyle=color; g.lineWidth=width; g.stroke(new Path2D(d));
  }
  function text(s, cx, cy, size, color, tracking=1, family='sans-serif', max=476) {
    g.save(); g.translate(cx,cy);
    g.font = 'bold '+size+'px '+family;
    g.letterSpacing = tracking+'px';
    g.shadowColor='#010b15'; g.shadowBlur=size*.4;
    g.fillStyle=color; g.fillText(s, tracking/2,0,max);
    g.restore();
  }
  // Coordinates are stored in 10^-4 degrees relative to 121° E, 14° N.
  function project() {
    g.translate(x(121),y(14)); g.scale(sx/1e4,sy/1e4);
  }
  function layer(geometry, fill, color, width) {
    const p = path(geometry);
    g.save(); project();
    if (fill) { g.fillStyle=fill; g.fill(p,'evenodd'); }
    if (color) { g.strokeStyle=color; g.lineWidth=width*1e4/sy; g.stroke(p); }
    g.restore();
  }

  // Ocean shelf and a repeating geographical grid with overlapping scale bands.
  g.fillStyle='#040e1a'; g.fillRect(0,0,540,960);
  glow(269,440,545,'#0c354f');
  const landOnly = isBalete && sy > 7200;
  if (!landOnly) {
    for (const width of [45, 26, 11, 4]) layer(coast,null,'#34c1ed0a',width);
  }
  g.save();
  if (!landOnly) { project(); g.clip(path(coast),'evenodd'); g.setTransform(view); }
  g.fillStyle='#12303e'; g.fillRect(0,0,540,960);
  glow(px,py,344,'#26716c');
  fade(streets, () => { g.fillStyle='#0c2432'; g.fillRect(0,0,540,960); });
  if (metro) {
    fade(1 - streets, () => {
      layer(ncr,'#f3ac6a91','#f8c88a',1.5);
      fade(smooth(790,1530,sy), () => layer(districts,null,'#8cccde70',.7));
      layer(qc,'#ed573cb8','#ffd5ac',1.1);
    });
  }

  // Stylized light clusters anchored to Natural Earth populated places.
  fade(1-streets, () => {
    let seed=839;
    const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for (const [dx,dy,pop] of places) {
      const cx=x(121+dx/1e4), cy=y(14-dy/1e4);
      const r=Math.min(92,Math.pow(pop,.34)*Math.sqrt(sy/30));
      glow(cx,cy,r*1.9,'#ffc24b88');
      for (let i=0;i<55;i++) {
        const a=rnd()*TAU, d=rnd()**1.7*r;
        circle(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.75,.3+rnd()*.65,'#ffdfa39e');
      }
    }
  });
  fade(streets, () => {
    layer(water,null,'#041321',1.4+local*10);
    layer(water,null,'#386a82',.5+local*4);
    const alpha = g.globalAlpha;
    for (const [dx,dy,j,k] of lights) {
      const cx=x(121+(dx+j*3)/1e4), cy=y(14-(dy+k*3)/1e4);
      if (cx < -4 || cy < 0 || cx>544 || cy>960) continue;
      const d = Math.hypot(dx-398,dy+6167);
      g.globalAlpha=alpha*(.3+.7*local)*(1-.68*smooth(70,145,d));
      if (k>.8) glow(cx,cy,8,'#ffbb5e44');
      circle(cx,cy,.75+j*.52,k>0?'#f5ca829b':'#a6fff460');
    }
    g.globalAlpha=alpha;
    fade(smooth(6100,16400,sy), () => layer(side,null,'#4f8392',.9+local*.94));
    fade(smooth(13000,26800,sy), () => layer(lane,null,'#396372',1.1));
    fade(smooth(3000,6600,sy), () => layer(second,null,'#65a5ac',1+local*1.85));
    layer(main,null,'#355c69',2.8+local*4);
    layer(main,null,'#98cac7',1.05+local*1.25);
  });
  g.restore();
  if (!landOnly) layer(coast,null,'#83d6dfc4',1);
  for (const step of [2,1,.5,.2,.1,.05,.02,.01,.005,.002,.001]) {
    const spacing=step*sy;
    fade(.13*smooth(28,66,spacing)*(1-smooth(88,175,spacing)), () => {
      for (let i=Math.floor((lon-px/sx)/step);x(i*step)<540;i++) {
        line('M'+x(i*step)+' 0v960','#82c8db',.65);
      }
      for (let i=Math.floor((lat-(960-py)/sy)/step);y(i*step)>0;i++) {
        line('M0 '+y(i*step)+'h540','#82c8db',.65);
      }
    });
  }
  fade(local, () => {
    layer(balete,null,'#ed43302b',21);
    layer(balete,null,'#ec473d7b',10);
    layer(balete,null,'#ff6256',5);
    layer(balete,null,'#ffecba',1.6);
    for (const [lng,latitude] of [[121.03512,14.62427],[121.04061,14.61522]]) {
      circle(x(lng),y(latitude),5,'#fc5f47','#fff0bc',1.75);
    }
  });
  const edge=g.createRadialGradient(270,450,138,270,455,535);
  edge.addColorStop(0,'#02081300'); edge.addColorStop(.65,'#03091452'); edge.addColorStop(1,'#020813ee');
  g.fillStyle=edge; g.fillRect(0,0,540,960);
  const shade=g.createLinearGradient(0,0,0,960);
  for (const [u,c] of [[0,'#020914e6'],[.22,'#02091400'],[.76,'#02091400'],[.86,'#020914bb'],[1,'#02091491']]) shade.addColorStop(u,c);
  g.fillStyle=shade; g.fillRect(0,0,540,960);

  fade(overview, () => {
    text('LUZON',x(124.85),y(16.75),15,'#a2c7cf',2.8);
    text('VISAYAS',x(127.05),y(10.8),14,'#a2c7cf',2);
    text('MINDANAO',x(124.59),y(5.07),14,'#a2c7cf',2);
    if (metro) {
      line('M'+(px-12)+' '+(py+9)+'l-28 24h-117','#ecc8aa',1);
      text('METRO MANILA',px-103,py+19,12,'#ffdfb3',1.1);
    }
  });
  if (metro) fade(smooth(105,260,sy)*(1-smooth(1450,4200,sy)), () => {
    const bayX=x(120.81), bayY=y(14.57);
    if (bayX>58) text('Manila Bay',bayX,bayY,14,'#99c2d5',1,'serif');
    if (x(121.24)<480 && y(14.34)<755) text('Laguna de Bay',x(121.24),y(14.34),12,'#99c2d5',.5,'serif');
  });
  if (isBalete) fade(smooth(.47,.55,t)*(1-smooth(.63,.69,t)), () => {
    line('M'+(px+14)+' '+(py-14)+'l50 -58h124','#ffe3bf',1);
    text('QUEZON CITY',px+126,py-86,14,'#fff4de',1);
  });
  fade(reveal, () => {
    function road(title,lng,latitude,angle) {
      g.save(); g.translate(x(lng),y(latitude)); g.rotate(angle);
      text(title,0,-13,13,'#d7ebed',.5); g.restore();
    }
    road('E. RODRIGUEZ SR. AVE.',121.0396,14.62461,-.07);
    road('AURORA BLVD.',121.0364,14.61493,-.53);
    road('N. DOMINGO ST.',121.03872,14.61304,-.9);
  });

  // The pin's tip stays fixed to the projected coordinate, including during the pan.
  const wave=(t*3.5)%1;
  g.save(); g.translate(px,py);
  glow(0,0,53,'#ff382b80');
  fade(1-wave, () => circle(0,0,11+wave*47,null,'#ffa28a',1.8));
  circle(0,0,12,null,'#ffc8acaa');
  circle(0,0,4,'#fff0cc','#ff4834',2);
  g.scale(1+.28*local,1+.28*local);
  const pin=new Path2D('M0 -5 C-4 -13 -15 -21 -15 -32 A15 15 0 0 1 15 -32 C15 -21 4 -13 0 -5Z');
  g.shadowColor='#ee231bbb'; g.shadowBlur=15;
  g.fillStyle='#e64338'; g.fill(pin); g.lineWidth=1.5; g.strokeStyle='#ffd6bb'; g.stroke(pin);
  circle(0,-32,5.7,'#ffecd1'); g.restore();

  const country=1-smooth(.27,.33,t);
  const region=smooth(.33,.38,t)*(1-smooth(.63,.685,t));
  const end=smooth(.685,.735,t);
  function title(name,subtitle) {
    text(name.toUpperCase(),270,79,33,'#fff6de',3.2,'serif',462);
    text(subtitle.toUpperCase(),270,118,14,'#a9dddd',2,'sans-serif',429);
  }
  fade(country, () => title('Pilipinas',''));
  fade(region, () => title(metro?'Metro Manila':label,metro?'Luzon  ·  Pilipinas':subLabel));
  fade(end, () => title(label,subLabel));
  text('N',492,150,13,'#d8eef1',0);
  line('M492 160L484 186L492 180L500 186Z','#c3e3e6',1);
  g.fillStyle='#d3eef0'; g.fill(new Path2D('M492 160L484 186L492 180Z'));
  const km=[200,100,50,20,10,5,2,1,.5,.2,.1].find(k=>k*sy/111<92);
  const len=km*sy/111;
  line('M32 776v6h'+len+'v-6','#c5d7dc',1.5);
  text(km<1?Math.round(km*1000)+' m':km+' km',32+len/2,764,12,'#d6e2e1',.4);
  fade(reveal, () => text(lat.toFixed(4)+'° N   '+lon.toFixed(4)+'° E',370,776,13,'#dfcbaa',1,'monospace'));
  fade(smooth(1320,1490,sy), () => text('© OpenStreetMap contributors  ·  openstreetmap.org/copyright',270,911,11,'#abcdcf',0));
  g.restore();
}
