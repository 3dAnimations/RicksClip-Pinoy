import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, FPS, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const QS = new URLSearchParams(location.search);
const RS = Math.min(1, Math.max(0.25, parseFloat(QS.get('res') || '1')));
const W = Math.round(1080 * RS), H = QS.get('h') ? parseInt(QS.get('h')) : Math.round(1920 * RS);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => {
  const d = new Uint8Array([95, 95, 95, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const matC = (c) => toon({ color: c });
const texC = (fn, seed, rx_ = 1, ry_ = 1, col) => toon({ map: P.tex(fn(seed), rx_, ry_), color: col ?? '#ffffff' });
const M = {
  trunk: toon({ color: '#6b4931' }), cypress: toon({ color: '#3f7238' }), pine: toon({ color: '#5b8f42' }), bush: toon({ color: '#6ea248' }),
  stone: texM(P.stone(4), 1, 1), plaster: texM(P.plaster(8), 1, 1), wood: toon({ color: '#8a5d3b' }),
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 45, 520);

// ---------- world: "Assurance vs. Reassurance" — 6 Pinoy 3D Sets along +x ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const SETS = {};
function mkSet(name, x) { const g = new THREE.Group(); g.position.x = x; world.add(g); SETS[name] = g; return g; }

const ANIM = { fans: [], clocks: [], curtains: [], plants: [], steam: [], motes: [], banderitas: [], trike: null, blocks: [] };

const signTex = (txt, bg = '#f8eed9', fg = '#2b211d', sub = '', border = '') => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 192);
  g.strokeStyle = border || fg; g.lineWidth = 11; g.strokeRect(12, 12, 488, 168);
  g.fillStyle = fg; g.textAlign = 'center'; let s = 54; g.font = `900 ${s}px Arial`;
  while (g.measureText(txt).width > 440 && s > 18) { s -= 3; g.font = `900 ${s}px Arial`; }
  g.fillText(txt, 256, sub ? 92 : 118);
  if (sub) {
    let ss = 30; g.font = `700 ${ss}px Arial`;
    while (g.measureText(sub).width > 440 && ss > 14) { ss -= 2; g.font = `700 ${ss}px Arial`; }
    g.fillText(sub, 256, 148);
  }
  return P.tex(c);
};
const mkSign = (txt, w, h, bg, fg, sub = '', border = '') => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: signTex(txt, bg, fg, sub, border), gradientMap: grad }));
  m.castShadow = false; return m;
};

const chatWaitTex = (() => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 560; const g = c.getContext('2d');
  g.fillStyle = '#182230'; g.fillRect(0, 0, 320, 560);
  g.fillStyle = '#263649'; g.fillRect(0, 0, 320, 74);
  g.fillStyle = '#e9f2fb'; g.font = '900 28px Arial'; g.textAlign = 'center'; g.fillText('Hiring Team', 160, 48);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(28, 110, 264, 310, 18); g.fill();
  g.fillStyle = '#3fae6a'; g.beginPath(); g.arc(160, 196, 44, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(138, 198); g.lineTo(154, 216); g.lineTo(184, 178); g.stroke();
  g.fillStyle = '#22303c'; g.font = '900 36px Arial'; g.fillText('Natanggap', 160, 288); g.fillText('ka na!', 160, 330);
  g.fillStyle = '#7a8a9a'; g.font = '700 22px Arial'; g.fillText('Welcome aboard, Bea!', 160, 372);
  g.font = '400 20px Arial'; g.fillText('Start date: next week', 160, 402);
  return P.tex(c);
})();

function mkClock(parent, x, y, z, r, off = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); parent.add(grp);
  add(new THREE.TorusGeometry(r, r * 0.13, 8, 28), matC('#4a3428'), 0, 0, 0, grp);
  const face = add(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.05, 28), matC('#faf4e6'), 0, 0, -0.02, grp); face.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(box(0.025, r * 0.15, 0.02), matC('#7d6d5d'), Math.sin(a) * r * 0.72, Math.cos(a) * r * 0.72, 0.04, grp, { cast: false }).rotation.z = -a; }
  const hour = new THREE.Group(), min = new THREE.Group(); hour.position.z = 0.06; min.position.z = 0.09; grp.add(hour, min);
  add(box(r * 0.15, r * 0.52, 0.02), matC('#2b211d'), 0, r * 0.2, 0, hour, { cast: false });
  add(box(r * 0.1, r * 0.78, 0.02), matC('#2b211d'), 0, r * 0.3, 0, min, { cast: false });
  add(new THREE.SphereGeometry(r * 0.12, 10, 8), matC('#c94a42'), 0, 0, 0.1, grp, { cast: false });
  ANIM.clocks.push({ hour, min, off }); return grp;
}

function mkPlant(parent, x, z, s = 1, flowers = '') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.24 * s, 0.18 * s, 0.38 * s, 10), matC('#b8603a'), 0, 0.19 * s, 0, g);
  const fol = new THREE.Group(); fol.position.y = 0.38 * s; g.add(fol);
  const r = P.rng(((x * 19 + z * 7) | 0) + 11);
  for (let i = 0; i < 6; i++) {
    const b = add(new THREE.SphereGeometry((0.22 + r() * 0.15) * s, 10, 8), matC(i % 2 ? '#4d823b' : '#659e48'), (r() - 0.5) * 0.48 * s, (0.22 + r() * 0.46) * s, (r() - 0.5) * 0.45 * s, fol);
    b.scale.y = 1.2;
  }
  if (flowers) {
    for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.07 * s, 8, 6), matC(flowers), (r() - 0.5) * 0.55 * s, (0.35 + r() * 0.42) * s, (r() - 0.5) * 0.45 * s, fol, { cast: false });
  }
  ANIM.plants.push(fol); return g;
}

function mkTree(parent, x, z, h = 2.6, col = '#4f853b') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.14, 0.22, h * 0.6, 8), M.trunk, 0, h * 0.3, 0, g);
  const top = new THREE.Group(); top.position.y = h * 0.62; g.add(top);
  add(new THREE.SphereGeometry(0.95, 12, 9), matC(col), 0, 0.3, 0, top).scale.set(1.15, 0.9, 1.0);
  add(new THREE.SphereGeometry(0.68, 10, 8), matC('#69a34c'), -0.55, 0.15, 0.25, top);
  add(new THREE.SphereGeometry(0.65, 10, 8), matC('#3e6f30'), 0.52, 0.2, -0.2, top);
  ANIM.plants.push(top); return g;
}

function mkLampPost(parent, x, z, h = 2.8, glowCol = '#ffe3a3') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 10), matC('#2f3542'), 0, 0.12, 0, g);
  add(new THREE.CylinderGeometry(0.055, 0.075, h, 8), matC('#2f3542'), 0, h / 2, 0, g);
  add(box(0.45, 0.06, 0.08), matC('#2f3542'), 0, h, 0, g);
  add(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshBasicMaterial({ color: glowCol }), 0, h + 0.16, 0, g, { cast: false });
  return g;
}

function mkBanderitas(parent, x0, x1, y, z, count = 11) {
  const grp = new THREE.Group(); parent.add(grp);
  const cols = ['#e05347', '#f0b63a', '#3d9970', '#3d7cc9', '#e87ca8'];
  for (let i = 0; i <= count; i++) {
    const t = i / count, x = x0 + (x1 - x0) * t, sag = -Math.sin(t * Math.PI) * 0.42;
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 3), toon({ color: cols[i % cols.length] }));
    flag.position.set(x, y + sag, z); flag.rotation.z = Math.PI; grp.add(flag);
  }
  const rope = add(box(x1 - x0, 0.03, 0.03), matC('#3a2a22'), (x0 + x1) / 2, y - 0.12, z, grp, { cast: false });
  ANIM.banderitas.push(grp); return grp;
}

function mkBench(parent, x, z, col = '#9c683e', ironCol = '#2c3544') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (let i = 0; i < 3; i++) add(box(2.5, 0.065, 0.16), matC(col), 0, 0.47, -0.18 + i * 0.19, g);
  for (let i = 0; i < 2; i++) add(box(2.5, 0.15, 0.055), matC(col), 0, 0.84 + i * 0.28, -0.40, g).rotation.x = -0.14;
  for (const s of [-1, 1]) {
    add(box(0.10, 0.47, 0.54), matC(ironCol), s * 1.12, 0.235, 0, g);
    add(box(0.10, 0.72, 0.10), matC(ironCol), s * 1.12, 0.78, -0.40, g);
  }
  return g;
}

function mkFan(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.19, 0.23, 0.06, 12), matC('#3d434e'), 0, 0.03, 0, g);
  add(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), matC('#697180'), 0, 0.58, 0, g);
  const head = new THREE.Group(); head.position.set(0, 1.25, 0); g.add(head);
  add(new THREE.TorusGeometry(0.32, 0.03, 8, 22), matC('#8e96a3'), 0, 0, 0.04, head);
  const blades = new THREE.Group(); head.add(blades);
  for (let i = 0; i < 3; i++) {
    const holder = new THREE.Group(); holder.rotation.z = i * Math.PI * 2 / 3; blades.add(holder);
    add(box(0.12, 0.28, 0.02), matC('#7eb8d6'), 0, 0.16, 0, holder, { cast: false });
  }
  add(new THREE.SphereGeometry(0.07, 10, 8), matC('#2f3542'), 0, 0, 0.06, head);
  ANIM.fans.push(blades); return g;
}

function mkStringLights(parent, x0, x1, y, z, n = 9) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = x0 + (x1 - x0) * t, sag = -Math.sin(t * Math.PI) * 0.28;
    pts.push(new THREE.Vector3(x, y + sag + 0.08, z));
    add(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffe59c' : '#fff4cf' }), x, y + sag, z, parent, { cast: false });
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.014, 6, false), matC('#262120'));
  wire.castShadow = false; parent.add(wire);
}

function mkTrike(parent, x, z) {
  const tr = new THREE.Group(); tr.position.set(x, 0, z); parent.add(tr);
  add(box(1.5, 0.9, 1.05), matC('#d96638'), 0.4, 0.85, 0, tr);
  add(box(1.6, 0.14, 1.15), matC('#2b4a78'), 0.4, 1.38, 0, tr);
  add(box(0.95, 0.52, 0.35), matC('#2f3542'), -0.65, 0.62, 0, tr);
  add(box(0.45, 0.42, 0.05), matC('#9fd4ff'), -1.05, 0.9, 0, tr).rotation.z = -0.25;
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 14), matC('#1d222b'), -0.78, 0.28, 0, tr).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 14), matC('#1d222b'), 0.45, 0.28, s * 0.56, tr).rotation.x = Math.PI / 2;
  return tr;
}

// Continuous ground strip connecting all 6 sets
const ground = add(new THREE.PlaneGeometry(260, 260), texC(P.grass, 6, 78, 78), 45, -0.025, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
const walkway = add(new THREE.PlaneGeometry(130, 3.6), texC(P.dirt, 7, 36, 2), 45, -0.005, 0.6, world, { cast: false });
walkway.rotation.x = -Math.PI / 2;

// Clouds (painted soft billboards, no ink, no fog)
const clouds = [];
{
  const r = P.rng(42);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 480 + r() * 280;
    m.position.set(45 + Math.cos(a) * d, 95 + r() * 85, Math.sin(a) * d); m.scale.setScalar(140 + r() * 120);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  }
}

// ---- SET 1: kwartho (x=0) — Intro Josh + Scene 1 Cozy Pinoy Bedroom ----
{
  const g = mkSet('kwartho', 0);
  // Warm narra wood floor + mint-cream plaster walls
  add(tbox(10, 0.16, 8, 2), texC(P.planks, 11, 2, 2, '#b9895b'), 0, -0.08, 0, g, { cast: false });
  add(tbox(10, 4.6, 0.25, 2), texC(P.plaster, 12, 3, 2, '#e8efe6'), 0, 2.3, -3.2, g);
  add(tbox(0.25, 4.6, 8, 2), texC(P.plaster, 13, 3, 2, '#d8e3da'), -4.9, 2.3, 0, g);
  add(tbox(0.25, 4.6, 8, 2), texC(P.plaster, 14, 3, 2, '#d8e3da'), 4.9, 2.3, 0, g);
  // Warm wood baseboard trim
  add(box(10, 0.18, 0.3), matC('#6b462b'), 0, 0.09, -3.05, g);
  // Window looking out to dusk sky + teal swaying curtains
  add(box(2.8, 1.85, 0.08), new THREE.MeshBasicMaterial({ color: '#4f73a8' }), 0.2, 2.25, -3.05, g, { cast: false });
  for (const dx of [-1.4, 0, 1.4]) add(box(0.1, 1.95, 0.12), matC('#6b462b'), 0.2 + dx, 2.25, -3.02, g);
  add(box(3.0, 0.1, 0.16), matC('#6b462b'), 0.2, 1.32, -3.0, g);
  add(box(3.0, 0.1, 0.16), matC('#6b462b'), 0.2, 3.18, -3.0, g);
  for (const s of [-1, 1]) {
    const cur = new THREE.Group(); cur.position.set(0.2 + s * 1.48, 3.16, -2.86); g.add(cur);
    add(box(0.65, 2.1, 0.06), matC('#3e8490'), 0, -1.05, 0, cur);
    ANIM.curtains.push(cur);
  }
  // Cozy Pinoy bed (low backless wooden frame so Mica's face stays 100% clear)
  add(box(2.5, 0.28, 1.55), matC('#7d5131'), 0.5, 0.22, -0.55, g);
  add(box(2.38, 0.22, 1.42), matC('#f2eee5'), 0.5, 0.44, -0.55, g);
  add(box(1.55, 0.24, 1.44), matC('#567ca8'), 0.92, 0.45, -0.55, g);
  add(box(0.55, 0.14, 0.72), matC('#e8a33d'), -0.32, 0.60, -0.62, g);
  // Nightstand + glowing lamp + big readable phone screen
  add(box(0.75, 0.62, 0.58), matC('#7a5030'), -1.15, 0.31, -0.75, g);
  add(new THREE.CylinderGeometry(0.14, 0.22, 0.28, 12), matC('#f0c05a'), -1.15, 0.85, -0.82, g);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 8), matC('#4a3428'), -1.15, 0.69, -0.82, g);
  // Decorative framed poster sign (clear left of window curtain!) + clock + standing fan + plant
  const poster = mkSign('TIWALA LANG', 1.24, 0.54, '#f8eed9', '#2b211d', 'DISYEMBRE', '#c4515c');
  poster.position.set(-2.36, 2.48, -3.02); g.add(poster);
  mkClock(g, 2.85, 2.55, -3.02, 0.38, 1.2);
  mkFan(g, -3.5, 1.2);
  mkPlant(g, -3.2, -1.9, 1.05, '#e87ca8');
  mkPlant(g, 3.25, -2.0, 0.95);
  // Warm floating phone prop showing "Seen 10:42 PM" chat beside Mica (never blocking her face!)
  const ph = new THREE.Group(); ph.position.set(-0.42, 1.24, 0.18); ph.rotation.set(-0.10, 0.22, 0.03); g.add(ph);
  add(box(0.42, 0.72, 0.055), matC('#1d2028'), 0, 0, 0, ph);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.64), new THREE.MeshBasicMaterial({ map: chatWaitTex }));
  scr.position.z = 0.031; ph.add(scr);
  ANIM.phone = ph;
  // Soft floor rug under Josh intro spot
  add(box(2.2, 0.03, 1.4), matC('#d98c66'), -1.45, 0.02, 0.8, g, { cast: false });
  // Desk with two calendars (Scene 4 psychology: old repetitive calendar vs new blank one)
  add(box(2.2, 0.09, 0.95), matC('#7a5030'), 2.5, 0.78, -2.15, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.09, 0.78, 0.09), matC('#5d3a22'), 2.5 + sx * 0.95, 0.39, -2.15 + sz * 0.36, g);
  const calTex = (checks) => { const cc = document.createElement('canvas'); cc.width = 256; cc.height = 320; const gg = cc.getContext('2d');
    gg.fillStyle = '#f8f3e6'; gg.fillRect(0, 0, 256, 320);
    gg.fillStyle = '#b8322f'; gg.fillRect(0, 0, 256, 54);
    gg.strokeStyle = '#9a8a7a'; gg.lineWidth = 3;
    for (let rI = 0; rI < 5; rI++) for (let cI = 0; cI < 4; cI++) gg.strokeRect(14 + cI * 58, 70 + rI * 48, 50, 40);
    if (checks) { gg.strokeStyle = '#3fae6a'; gg.lineWidth = 6; gg.lineCap = 'round';
      for (let rI = 0; rI < 5; rI++) for (let cI = 0; cI < 4; cI++) { const x0 = 28 + cI * 58, y0 = 84 + rI * 48; gg.beginPath(); gg.moveTo(x0, y0); gg.lineTo(x0 + 10, y0 + 10); gg.lineTo(x0 + 24, y0 - 9); gg.stroke(); } }
    return P.tex(cc); };
  const calOld = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshToonMaterial({ map: calTex(true), gradientMap: grad }));
  calOld.position.set(2.16, 1.28, -2.34); calOld.rotation.x = -0.16; g.add(calOld);
  const calNew = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshToonMaterial({ map: calTex(false), gradientMap: grad }));
  calNew.position.set(2.92, 1.28, -2.30); calNew.rotation.set(-0.16, -0.12, 0); g.add(calNew);
}

// ---- SET 2: park (x=18) — Scene 2 Luneta-style grand plaza (fountain + gazebo + kalesa + obelisk; redesigned 2026-12-23 per Josh: different Pinoy background, not the barangay walkway) ----
{
  const g = mkSet('park', 18);
  add(tbox(18, 0.14, 10, 2), texC(P.stone, 21, 5, 3, '#ddd4c4'), 0, -0.07, 0.6, g, { cast: false });
  add(box(18, 0.07, 2.4), matC('#6fae56'), 0, 0.0, -4.6, g, { cast: false });
  add(box(18, 0.07, 2.0), matC('#65a04e'), 0, 0.0, 4.3, g, { cast: false });
  // Fountain (center-back, animated water arcs)
  const fg = new THREE.Group(); fg.position.set(0, 0, -4.3); g.add(fg); ANIM.fountain = fg;
  add(new THREE.CylinderGeometry(1.7, 1.85, 0.55, 20), texC(P.stone, 23, 3, 1, '#cfc4ae'), 0, 0.28, 0, fg);
  add(new THREE.TorusGeometry(1.68, 0.09, 8, 28), matC('#b8ab90'), 0, 0.56, 0, fg).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(1.45, 1.45, 0.07, 20), new THREE.MeshBasicMaterial({ color: '#7fc4e8' }), 0, 0.52, 0, fg, { cast: false });
  add(new THREE.CylinderGeometry(0.2, 0.3, 1.5, 10), texC(P.stone, 24, 1, 2, '#cfc4ae'), 0, 1.1, 0, fg);
  add(new THREE.CylinderGeometry(0.58, 0.34, 0.2, 16), matC('#b8ab90'), 0, 1.82, 0, fg);
  add(new THREE.SphereGeometry(0.17, 10, 8), matC('#8a7a5c'), 0, 2.08, 0, fg);
  const waterMat = new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.55 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
    const cone = add(new THREE.SphereGeometry(0.11, 8, 6), waterMat, Math.cos(a) * 0.62, 1.18, Math.sin(a) * 0.62, fg, { cast: false });
    cone.scale.set(0.55, 3.4, 0.55); cone.rotation.set(Math.sin(a) * 0.62, 0, -Math.cos(a) * 0.62); }
  // Gazebo / bandstand (left)
  const gz = new THREE.Group(); gz.position.set(-4.6, 0, -3.4); g.add(gz);
  add(new THREE.CylinderGeometry(1.9, 2.0, 0.2, 8), texC(P.stone, 25, 2, 1, '#d8cbb2'), 0, 0.1, 0, gz);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.26; add(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 8), matC('#4a6a72'), Math.cos(a) * 1.55, 1.3, Math.sin(a) * 1.55, gz); }
  add(new THREE.TorusGeometry(1.55, 0.045, 6, 24), matC('#4a6a72'), 0, 0.95, 0, gz).rotation.x = Math.PI / 2;
  add(new THREE.ConeGeometry(2.35, 1.15, 8), matC('#2f5a66'), 0, 2.95, 0, gz);
  add(new THREE.SphereGeometry(0.16, 10, 8), matC('#e8b44a'), 0, 3.62, 0, gz);
  // Obelisk monument (center-back far)
  add(box(2.3, 0.5, 2.3), matC('#b0a48e'), 0, 0.25, -8.6, g);
  add(box(1.6, 0.5, 1.6), matC('#bfb298'), 0, 0.75, -8.6, g);
  add(new THREE.CylinderGeometry(0.4, 0.66, 3.6, 4), matC('#a89a80'), 0, 2.8, -8.6, g).rotation.y = Math.PI / 4;
  add(box(0.55, 1.0, 0.4), matC('#6e5a44'), 0, 5.05, -8.6, g);
  add(new THREE.SphereGeometry(0.3, 10, 8), matC('#6e5a44'), 0, 5.72, -8.6, g);
  // Flat-top acacia trees + round trees
  mkTree(g, -6.2, -3.5, 3.0, '#4f853b');
  mkTree(g, 5.4, -3.8, 3.1, '#3d7033');
  { const ac = new THREE.Group(); ac.position.set(3.4, 0, -5.6); g.add(ac);
    add(new THREE.CylinderGeometry(0.14, 0.24, 2.4, 8), M.trunk, 0, 1.2, 0, ac).rotation.z = 0.1;
    for (const [dx, dy, dz, r] of [[0, 2.8, 0, 1.7], [-1.2, 2.4, 0.3, 1.1], [1.2, 2.5, -0.3, 1.2]]) { const cn = add(new THREE.SphereGeometry(r, 12, 8), matC('#4d7e39'), dx, dy, dz, ac); cn.scale.y = 0.38; } }
  // Kalesa (horse carriage, parked right side)
  const ka = new THREE.Group(); ka.position.set(5.1, 0, -2.7); ka.rotation.y = 0.14; g.add(ka);
  add(box(1.5, 0.62, 0.55), matC('#7a4a2a'), -0.9, 1.08, 0, ka); // horse body
  add(box(0.55, 0.75, 0.34), matC('#7a4a2a'), -1.8, 1.45, 0, ka).rotation.z = 0.55; // neck
  add(box(0.62, 0.3, 0.3), matC('#7a4a2a'), -2.15, 1.78, 0, ka).rotation.z = -0.35; // head
  for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.07, 0.22, 6), matC('#5d3a22'), -1.95, 2.02, s * 0.1, ka);
  add(box(0.5, 0.5, 0.1), matC('#2e211d'), -1.62, 1.62, 0, ka).rotation.z = 0.55; // mane
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.055, 0.045, 0.85, 8), matC('#5d3a22'), -0.9 + sx * 0.48, 0.43, sz * 0.2, ka);
  add(new THREE.ConeGeometry(0.12, 0.55, 8), matC('#2e211d'), -0.08, 1.05, 0, ka).rotation.z = 0.5; // tail
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), matC('#5d3a22'), 0.35, 0.72, s * 0.34, ka).rotation.z = Math.PI / 2 - 0.12; // shafts
  add(box(1.25, 0.85, 1.08), matC('#8c3a34'), 1.35, 1.12, 0, ka); // carriage cab
  add(box(1.45, 0.16, 1.25), matC('#2f5a66'), 1.35, 1.95, 0, ka).rotation.z = 0.05; // canopy
  add(box(0.9, 0.14, 0.95), matC('#e8dcc4'), 1.1, 0.82, 0, ka); // seat
  for (const s of [-1, 1]) { const wh = add(new THREE.TorusGeometry(0.52, 0.06, 8, 20), matC('#5d3a22'), 1.35, 0.52, s * 0.6, ka); wh.rotation.y = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 8), matC('#e8b44a'), 1.35, 0.52, s * 0.6, ka).rotation.x = Math.PI / 2; }
  // Flower beds along the walkway
  for (const [bx, bz] of [[-2.6, -2.7], [3.1, -3.2], [-4.2, 1.9]]) {
    add(box(2.6, 0.32, 0.7), matC('#6b4a34'), bx, 0.16, bz, g);
    for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.09, 8, 6), matC(['#e86a8a', '#f0b63a', '#e86a4a', '#fff3d8'][i % 4]), bx - 1.05 + i * 0.26, 0.42, bz + Math.sin(i * 2.7) * 0.16, g, { cast: false });
  }
  mkBench(g, 2.4, -1.65);
  add(box(1.1, 0.07, 0.7), matC('#7a5030'), 1.1, 0.55, -1.15, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.55, 0.07), matC('#5d3a22'), 1.1 + sx * 0.45, 0.27, -1.15 + sz * 0.26, g);
  add(new THREE.CylinderGeometry(0.075, 0.06, 0.12, 12), matC('#f2eee5'), 0.88, 0.65, -1.12, g);
  add(new THREE.CylinderGeometry(0.075, 0.06, 0.12, 12), matC('#b8322f'), 1.34, 0.65, -1.2, g);
  mkLampPost(g, -4.0, -2.1, 2.7);
  mkLampPost(g, 4.2, -2.1, 2.7);
  mkPlant(g, -2.4, -2.2, 1.1, '#e05347');
  mkPlant(g, 4.2, -1.9, 1.0, '#f0b63a');
}

// ---- SET 3: kapehan (x=36) — Scene 3 Neighborhood Pinoy Café ----
{
  const g = mkSet('kapehan', 36);
  add(tbox(12, 0.16, 9, 2), texC(P.planks, 31, 3, 2, '#ab7d52'), 0, -0.08, 0, g, { cast: false });
  add(tbox(12, 4.6, 0.25, 2), texC(P.plaster, 32, 3, 2, '#f5ead6'), 0, 2.3, -3.1, g);
  add(tbox(0.25, 4.6, 9, 2), texC(P.plaster, 33, 3, 2, '#d5e4d7'), -5.9, 2.3, 0, g);
  add(tbox(0.25, 4.6, 9, 2), texC(P.plaster, 34, 3, 2, '#d5e4d7'), 5.9, 2.3, 0, g);
  // Sage-green lower wainscot wall
  add(box(12, 1.25, 0.3), matC('#4e7d63'), 0, 0.62, -2.96, g);
  // Café counter behind (low enough that Ate Tess's blouse & apron show clearly!)
  add(box(4.6, 0.88, 0.85), matC('#7d5030'), 0.25, 0.44, -1.75, g);
  add(box(4.78, 0.08, 0.98), matC('#efe4cf'), 0.25, 0.91, -1.75, g);
  // Menu chalkboard sign (centered cleanly above the couple)
  const csign = mkSign('KAPEHAN NI TESS', 2.35, 0.78, '#263832', '#fff8e8', 'KAPE P35 · REASSURANCE LIBRE', '#e8a33d');
  csign.position.set(0.25, 2.66, -2.92); g.add(csign);
  // Espresso pot + animated rising steam puffs!
  add(new THREE.CylinderGeometry(0.16, 0.20, 0.36, 12), matC('#b8bfc7'), -1.15, 1.13, -1.72, g);
  for (let i = 0; i < 6; i++) {
    const sm = add(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.42 }), -1.15, 1.42, -1.72, g, { cast: false });
    sm.userData.ndSkip = true; ANIM.steam.push(sm);
  }
  // Couple's wooden café table (center foreground) with two mugs + gift box + bouquet + note
  add(box(1.55, 0.08, 0.82), matC('#8e5c36'), 0.25, 0.72, 0.25, g);
  for (const sx of [-0.6, 0.6]) add(box(0.08, 0.72, 0.55), matC('#4a3520'), 0.25 + sx, 0.36, 0.25, g);
  // Two coffee cups
  for (const dx of [-0.36, 0.36]) add(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 10), matC(dx < 0 ? '#f6efe4' : '#4a7c59'), 0.25 + dx, 0.83, 0.28, g);
  // Gift box + ribbon bow ("mamahaling regalo / grand gestures")
  add(box(0.28, 0.22, 0.28), matC('#d95757'), -0.05, 0.87, 0.12, g);
  add(box(0.30, 0.05, 0.30), matC('#f2c14e'), -0.05, 0.96, 0.12, g);
  // Hanging warm pendant bulbs + plants + clock
  mkStringLights(g, -4.4, 4.4, 3.25, -0.4, 7);
  mkPlant(g, -4.2, -1.4, 1.15, '#e87ca8');
  mkPlant(g, 3.6, -1.9, 1.25);
  mkClock(g, 2.8, 2.55, -2.92, 0.36, 3.5);
  // Backless stools for Mica & Rafael (no seat-back occlusion!)
  for (const sx of [-0.65, 1.15]) {
    add(box(0.46, 0.06, 0.44), matC('#7d5030'), sx, 0.46, -0.25, g);
    for (const lx of [-0.16, 0.16]) for (const lz of [-0.16, 0.16]) add(box(0.055, 0.46, 0.055), matC('#3e2d20'), sx + lx, 0.23, -0.25 + lz, g);
  }
}

// ---- SET 4: terrace (x=54) — Scene 4 Psychology Balcony & Labelled 3D Blocks ----
{
  const g = mkSet('terrace', 54);
  add(tbox(14, 0.18, 12, 2), texC(P.planks, 41, 3, 3, '#996c45'), 0, -0.09, 2.0, g, { cast: false });
  // Painted steel balcony railing overlooking glowing town twilight
  add(box(12, 0.08, 0.10), matC('#2f3848'), 0, 1.08, -2.6, g);
  for (let x = -5.5; x <= 5.5; x += 0.65) add(box(0.05, 1.08, 0.05), matC('#2f3848'), x, 0.54, -2.6, g);
  // Distant glowing town rooftops behind railing
  const r = P.rng(88);
  for (let i = 0; i < 8; i++) {
    const bx = -8 + i * 2.3, bh = 2.2 + r() * 3.0;
    add(box(1.9, bh, 1.4), matC(i % 2 ? '#293752' : '#354866'), bx, bh / 2 - 1.4, -7.2, g);
    for (let wy = 0; wy < 3; wy++) add(box(0.24, 0.28, 0.05), new THREE.MeshBasicMaterial({ color: '#ffd98a' }), bx - 0.35 + (wy % 2) * 0.7, 0.2 + wy * 0.65, -6.48, g, { cast: false });
  }
  mkStringLights(g, -4.8, 4.8, 3.22, -2.3, 10);
  // Cozy backless wooden bench / cushion for Mica
  mkBench(g, -0.45, -0.65, '#8a5d3b', '#333b4a');
  // Side table + framed photo
  add(box(0.65, 0.55, 0.52), matC('#7d5030'), -1.8, 0.275, -0.45, g);
  add(box(0.32, 0.38, 0.06), matC('#e8a33d'), -1.8, 0.74, -0.48, g);
  // Rulebook E27: abstract psychology concepts as physical labelled 3D blocks!
  const defs = [
    ['WORDS', '#e8a33d', '#2b211d', -1.25, 2.04, -1.7],
    ['ACTIONS', '#4e8a6b', '#ffffff', 0.0, 2.48, -1.9],
    ['TIWALA', '#3f6fb5', '#ffffff', 1.25, 2.04, -1.7],
  ];
  for (const [label, bg, fg, x, y, z] of defs) {
    const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
    add(box(1.08, 0.44, 0.24), matC(bg), 0, 0, 0, grp);
    const pl = mkSign(label, 1.02, 0.39, bg, fg, '', '#ffffff'); pl.position.z = 0.125; grp.add(pl);
    ANIM.blocks.push(grp);
  }
  mkPlant(g, -3.4, -1.9, 1.15, '#e87ca8');
  mkPlant(g, 3.2, -1.8, 1.1, '#f0b63a');
}

// ---- SET 5: gabi_park (x=72) — Scene 5 Warm Golden-Hour Garden Bench ----
{
  const g = mkSet('gabi_park', 72);
  add(tbox(16, 0.14, 10, 2), texC(P.stone, 51, 4, 3, '#d7cdbd'), 0, -0.07, 0.5, g, { cast: false });
  mkBench(g, 0, -0.5, '#99643d', '#2a3342');
  mkLampPost(g, -2.6, -1.8, 2.8, '#ffe29c');
  mkLampPost(g, 2.6, -1.8, 2.8, '#ffe29c');
  mkStringLights(g, -3.0, 3.0, 3.24, -2.45, 8);
  const gsign = mkSign('KAPAYAPAAN', 2.4, 0.72, '#3d705c', '#fff8ea', 'TIWALA & UNAWA', '#f0b63a');
  gsign.position.set(0, 2.45, -2.55); g.add(gsign);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.08, 0.1, 2.5, 8), matC('#5c3c24'), s * 1.1, 1.25, -2.55, g);
  mkPlant(g, -2.3, -0.8, 1.15, '#e05347');
  mkPlant(g, 2.3, -0.8, 1.1, '#f0b63a');
  mkTree(g, -4.6, -3.2, 3.1, '#487938');
  mkTree(g, 4.6, -3.4, 3.2, '#3b6a30');
}

// ---- SET 6: daan (x=90) — Scene 6 Sunset Promenade (walk-away finale!) ----
{
  const g = mkSet('daan', 40);
  add(tbox(24, 0.14, 12, 2), texC(P.stone, 61, 6, 3, '#ddd1bc'), 0, -0.07, 0, g, { cast: false });
  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i) < 1) continue;
    const z = i * -2.2 - 1.5;
    mkLampPost(g, -2.4, z, 2.9, '#ffd985');
    mkLampPost(g, 2.4, z, 2.9, '#ffd985');
    mkTree(g, -4.4, z - 0.5, 3.0, '#4d7e39');
    mkTree(g, 4.4, z - 0.5, 3.2, '#3e6e32');
  }
  // Distant arch sign
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.11, 0.13, 3.6, 10), matC('#6b462b'), s * 3.0, 1.8, -5.2, g);
  add(box(6.4, 0.2, 0.22), matC('#6b462b'), 0, 3.55, -5.2, g);
  const dsign = mkSign('IPARAMDAM', 3.4, 0.88, '#c4515c', '#fff8ea', 'MAHAL KITA', '#f0b63a');
  dsign.position.set(0, 2.95, -5.06); g.add(dsign);
  mkBanderitas(g, -4.8, 4.8, 4.15, -2.4, 11);
  // Warm floating sunset motes (kept to sides so arch sign stays unobstructed!)
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, mx = side * (1.75 + (i % 3) * 0.65);
    const mt = add(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe5a3' }), mx, 1.05 + (i % 4) * 0.34, -1.2 - (i % 3) * 1.4, g, { cast: false });
    mt.userData.ndSkip = true; ANIM.motes.push(mt);
  }
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      float de = smoothstep(.006, .02, (ds - d)/d);
      if (!card && dot(n, ns) > .985 && (ds - d)/d < .18) de = 0.;
      e = max(e, de);
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;

const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}
function worldState(S, f) {
  const t = f / FPS;
  for (const k in SETS) SETS[k].visible = !S.near || S.near.includes(k);
  ANIM.fans.forEach((b) => { b.rotation.z = t * 18; });
  ANIM.clocks.forEach((c) => { c.min.rotation.z = -(t * (Math.PI / 30) + c.off); c.hour.rotation.z = -(t * (Math.PI / 360) + c.off / 12); });
  ANIM.curtains.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.06; });
  ANIM.plants.forEach((pl, i) => { pl.rotation.z = Math.sin(t * 0.8 + i * 1.7) * 0.03; });
  ANIM.banderitas.forEach((bd, i) => { bd.position.y = Math.sin(t * 1.1 + i) * 0.02; });
  if (ANIM.fountain) ANIM.fountain.rotation.y = t * 0.7;
  ANIM.steam.forEach((sm, i) => {
    const ph = (t * 0.45 + i / 6) % 1;
    sm.position.y = 1.38 + ph * 0.95; sm.position.x = -1.15 + Math.sin(ph * 8 + i) * 0.07;
    const sc = 0.5 + ph * 1.2; sm.scale.setScalar(sc); sm.material.opacity = 0.44 * (1 - ph);
  });
  ANIM.blocks.forEach((bl, i) => { bl.position.y = [2.04, 2.48, 2.04][i] + Math.sin(t * 1.4 + i * 1.9) * 0.07; });
  ANIM.motes.forEach((mt, i) => { mt.position.y = 1.05 + (i % 4) * 0.34 + Math.sin(t * 1.3 + i) * 0.12; });
  if (ANIM.phone) { ANIM.phone.visible = true; ANIM.phone.position.y = 1.24 + Math.sin(t * 2.1) * 0.03; ANIM.phone.rotation.y = 0.22 + Math.sin(t * 0.9) * 0.06; }
  if (ANIM.trike) ANIM.trike.position.x = -7 + ((t * 1.5) % 14);
}
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y + (a.bobY || 0), a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};
window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.FPS = FPS;
window.SHOTS = SHOTS;
window.ready = true;
