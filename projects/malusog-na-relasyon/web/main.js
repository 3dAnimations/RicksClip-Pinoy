import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, FPS, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const QS = new URLSearchParams(location.search); const RS = Math.min(1, Math.max(0.25, parseFloat(QS.get('res') || '1'))); const W = Math.round(1080 * RS), H = Math.round(1920 * RS);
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
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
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
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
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
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ---------- (Malusog-na-Relasyon sets, one flight path along +x; replaced 2026-12-22)
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const matC = (c) => toon({ color: c });
const texC = (fn, seed, rx = 1, ry = 1, col) => toon({ map: P.tex(fn(seed), rx, ry), color: col ?? '#ffffff' });
const ANIM = { fans: [], clocks: [], curtains: [], plants: [], steam: [], tokens: [], pans: [], tarps: [], trike: null, boat: null };
const signTex = (txt, bg = '#f6ead2', fg = '#2b211d', sub = '') => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 192); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(12, 12, 488, 168);
  g.fillStyle = fg; g.textAlign = 'center'; let s = 60; g.font = `900 ${s}px Arial`;
  while (g.measureText(txt).width > 452 && s > 20) { s -= 4; g.font = `900 ${s}px Arial`; }
  g.fillText(txt, 256, sub ? 94 : 120);
  if (sub) { g.font = '700 36px Arial'; g.fillText(sub, 256, 152); }
  return P.tex(c);
};
const mkSign = (txt, w, h, bg, fg, sub) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: signTex(txt, bg, fg, sub), gradientMap: grad }));
  m.castShadow = false; return m;
};
function makeClock(parent, x, y, z, r, off = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); parent.add(grp);
  add(new THREE.TorusGeometry(r, r * 0.13, 8, 28), matC('#3a2a22'), 0, 0, 0, grp);
  const face = add(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.05, 28), matC('#f8f3e6'), 0, 0, -0.02, grp); face.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(box(0.03, r * 0.16, 0.02), matC('#8a7a68'), Math.sin(a) * r * 0.72, Math.cos(a) * r * 0.72, 0.04, grp, { cast: false }).rotation.z = -a; }
  const hour = new THREE.Group(), min = new THREE.Group(); hour.position.z = 0.06; min.position.z = 0.09; grp.add(hour, min);
  add(box(r * 0.17, r * 0.55, 0.02), matC('#2b211d'), 0, r * 0.22, 0, hour, { cast: false });
  add(box(r * 0.12, r * 0.82, 0.02), matC('#2b211d'), 0, r * 0.33, 0, min, { cast: false });
  add(new THREE.SphereGeometry(r * 0.14, 10, 8), matC('#b8322f'), 0, 0, 0.11, grp, { cast: false });
  ANIM.clocks.push({ hour, min, off }); return grp;
}
function mkPlant(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.26 * s, 0.2 * s, 0.4 * s, 10), matC('#b85c38'), 0, 0.2 * s, 0, g);
  const fol = new THREE.Group(); fol.position.y = 0.4 * s; g.add(fol);
  const r = P.rng((x * 13 + 7) | 0);
  for (let i = 0; i < 6; i++) { const b = add(new THREE.SphereGeometry((0.24 + r() * 0.18) * s, 10, 8), matC(i % 2 ? '#5d8a3a' : '#6c9a42'), (r() - 0.5) * 0.55 * s, (0.25 + r() * 0.5) * s, (r() - 0.5) * 0.5 * s, fol); b.scale.y = 1.25; }
  ANIM.plants.push(fol); return g;
}
function mkChair(parent, x, z, ry, col = '#7a5434') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  add(box(0.52, 0.06, 0.5), matC(col), 0, 0.55, 0, g);
  add(box(0.52, 0.65, 0.06), matC(col), 0, 0.95, -0.24, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.06, 0.55, 0.06), matC('#4a3520'), sx * 0.22, 0.275, sz * 0.2, g);
  return g;
}
function mkLamp(parent, x, z, h = 1.7, shadeCol = '#e8b44a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 12), matC('#3a2a22'), 0, 0.03, 0, g);
  add(new THREE.CylinderGeometry(0.03, 0.03, h, 8), matC('#3a2a22'), 0, h / 2, 0, g);
  const sh = add(new THREE.CylinderGeometry(0.16, 0.3, 0.34, 14, 1, true), toon({ color: shadeCol, side: THREE.DoubleSide }), 0, h + 0.12, 0, g);
  add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe2a8' }), 0, h + 0.05, 0, g, { cast: false });
  return g;
}
function mkFan(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.2, 0.24, 0.06, 12), matC('#3a2a22'), 0, 0.03, 0, g);
  add(new THREE.CylinderGeometry(0.035, 0.035, 1.15, 8), matC('#5a4a3a'), 0, 0.6, 0, g);
  const head = new THREE.Group(); head.position.set(0, 1.3, 0); g.add(head);
  add(new THREE.TorusGeometry(0.34, 0.035, 8, 24), matC('#8a8f96'), 0, 0, 0.04, head);
  const blades = new THREE.Group(); head.add(blades);
  for (let i = 0; i < 3; i++) { const b = add(box(0.13, 0.3, 0.02), matC('#b8c4cc'), 0, 0.17, 0, blades, { cast: false }); const holder = new THREE.Group(); holder.rotation.z = i * Math.PI * 2 / 3; blades.add(holder); holder.add(b); b.position.set(0, 0.17, 0); }
  add(new THREE.SphereGeometry(0.07, 10, 8), matC('#3a2a22'), 0, 0, 0.06, head);
  ANIM.fans.push(blades); return g;
}
// ground + path (always visible)
const ground = add(new THREE.PlaneGeometry(170, 42), texC(P.grass, 6, 60, 14), 56, -0.03, 2, world, { cast: false }); ground.rotation.x = -Math.PI / 2;
const path = add(new THREE.PlaneGeometry(160, 3.4), texC(P.dirt, 7, 40, 2), 54, -0.015, 0.9, world, { cast: false }); path.rotation.x = -Math.PI / 2;
// backdrop houses (north row, always visible) + transit dressing along the flight path (lamps/planters in the gaps between sets)
{ const r = P.rng(123); const cols = ['#d8c8a8', '#a8c8b8', '#e0b8c8', '#b8c8e0', '#f0dcb8', '#c8d8a8'];
  for (let x = -10; x < 124; x += 7.5) { if (x > 96) continue;
    const hh = 2.6 + r() * 1.2;
    add(box(5.4, hh, 2.2), matC(cols[(r() * cols.length) | 0]), x, hh / 2, -8.2 - r() * 1.5, world, { cast: false });
    const rf = add(new THREE.ConeGeometry(3.9, 1.3, 4), matC('#8c5a48'), x, hh + 0.65, -8.2, world, { cast: false }); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.42;
    for (let wI = 0; wI < 2; wI++) add(box(0.7, 0.85, 0.08), matC('#2b3442'), x - 1.4 + wI * 2.8, hh * 0.62, -7.05 - r() * 0.4, world, { cast: false });
  }
  for (let x = -8; x < 100; x += 8.5) { const hh = 2.5 + r() * 1.1;
    add(box(5.6, hh, 2.2), matC(cols[(r() * cols.length) | 0]), x, hh / 2, 8.4 + r() * 1.2, world, { cast: false });
    const rf2 = add(new THREE.ConeGeometry(4.0, 1.25, 4), matC('#8c5a48'), x, hh + 0.62, 8.4, world, { cast: false }); rf2.rotation.y = Math.PI / 4; rf2.scale.z = 0.42;
    for (let wI = 0; wI < 2; wI++) add(box(0.7, 0.85, 0.08), matC('#2b3442'), x - 1.4 + wI * 2.8, hh * 0.62, 7.25 + r() * 0.4, world, { cast: false });
  }
  const inGap = (x) => (x > 7 && x < 13) || (x > 23 && x < 29) || (x > 39 && x < 45) || (x > 55 && x < 61) || (x > 71 && x < 77) || (x > 99 && x < 108);
  for (let x = -6; x < 100; x += 4.4) { const s = ((x / 4.4) | 0) % 2 ? -1 : 1;
    if (!inGap(x)) continue;
    mkLamp(world, x, s * 3.3, 2.0, '#f0c98a');
    if ((((x / 4.4) | 0) % 3) === 0) mkPlant(world, x + 1.4, -s * 3.1, 0.95);
  }
}
// sea (bench set, animated by waterU)
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>\n varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;\n #include <fog_vertex>\n }`,
  fragmentShader: `#include <fog_pars_fragment>\n uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;\n float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }\n float noise(vec2 p){ vec2 i=floor(p), f=fract(p); return mix(mix(hash(i),hash(i+1.),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x), f.y); }\n void main(){ vec2 p = vW.xz*vec2(.35,.12) + vec2(0., -t*.25);\n  float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4; float edge = smoothstep(10., 17., abs(vW.x-112.));\n  vec3 c = mix(deep, shal, .35 + .4*n + .4*edge);\n  float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.09) + vec2(0., -t*.6))) * (1.-edge*.5);\n  c = mix(c, glint, streak*.75);\n  gl_FragColor = vec4(c,1.);\n  #include <fog_fragment>\n }`,
});
// scattered trees between sets (parallax + living street)
{ const r = P.rng(77);
  for (let x = -8; x < 124; x += 6.5) { const s = (x % 13 < 6) ? -1 : 1; if (Math.abs(x % 16) < 5) continue; if (x > 83 && x < 104) continue;
    const g = new THREE.Group(); g.position.set(x + (r() - 0.5) * 2, 0, s * (4.2 + r() * 1.6)); world.add(g);
    add(new THREE.CylinderGeometry(0.14, 0.2, 1.1, 7), M.trunk, 0, 0.55, 0, g);
    const c1 = add(new THREE.SphereGeometry(0.85 + r() * 0.4, 10, 8), r() > 0.5 ? M.cypress : M.pine, 0, 1.7 + r() * 0.5, 0, g); c1.scale.y = 1.3; ANIM.plants.push(c1);
    add(new THREE.SphereGeometry(0.5, 8, 6), M.bush, 0.55, 0.4, 0.2, g).scale.y = 0.7;
  }
}
// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 10; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 500 + r() * 300; m.position.set(56 + Math.cos(a) * d, 90 + r() * 90, Math.sin(a) * d); m.scale.setScalar(150 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
const SETS = {};
function mkSet(name, x) { const g = new THREE.Group(); g.position.x = x; world.add(g); SETS[name] = g; return g; }
const chatTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#1d2733'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#2c3a48'; g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#8fd0a8'; g.font = '700 26px Arial'; g.textAlign = 'center'; g.fillText('Ben', 128, 42);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(18, 96, 220, 118, 18); g.fill();
  g.fillStyle = '#22303c'; g.font = '700 27px Arial'; g.textAlign = 'left';
  g.fillText('Kumain ka', 36, 140); g.fillText('na?', 36, 176); g.fillText('Mag-ingat ka', 36, 230);
  g.fillStyle = '#9fb2c0'; g.font = '400 20px Arial'; g.fillText('palagi. ♥', 36, 262);
  return P.tex(c);
})();
function mkPhone(parent, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.rotation.x = 0.95; parent.add(g);
  add(box(0.14, 0.035, 0.26), matC('#14161c'), 0, 0, 0, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.23), new THREE.MeshBasicMaterial({ map: chatTex })); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.02; g.add(scr);
  return g;
}
function mkSofa(parent, x, z, col = '#2f7f7a', cushion = '#e8b44a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(box(2.7, 0.5, 1.05), matC(col), 0, 0.3, 0, g);
  const back = add(box(2.7, 0.85, 0.3), matC(col), 0, 0.92, -0.42, g); back.rotation.x = 0.1;
  for (const s of [-1, 1]) add(box(0.32, 0.62, 1.05), matC(col), s * 1.22, 0.58, 0, g);
  for (const s of [-1, 1]) add(box(1.05, 0.14, 0.8), matC(cushion), s * 0.58, 0.62, 0.08, g);
  add(box(0.5, 0.5, 0.16), matC('#c25a7a'), -0.85, 0.88, -0.25, g).rotation.x = 0.25;
  return g;
}
// ---- SET sala (x=0) ----
{ const g = mkSet('sala', 0);
  add(tbox(11, 0.14, 9, 2), texC(P.planks, 3), 0, -0.07, 1, g, { cast: false });
  add(box(11, 3.6, 0.24), texC(P.plaster, 8), 0, 1.8, -3.1, g);
  add(box(11, 0.9, 0.06), matC('#2f7f7a'), 0, 0.45, -2.96, g, { cast: false });
  // window + curtains (left)
  add(box(1.9, 1.7, 0.1), matC('#4a3520'), -2.6, 2.1, -2.95, g);
  const win = add(new THREE.PlaneGeometry(1.6, 1.45), new THREE.MeshBasicMaterial({ color: '#bfe0f2' }), -2.6, 2.1, -2.89, g, { cast: false });
  for (const s of [-1, 1]) { const cur = add(box(0.42, 1.8, 0.06), matC('#c96f4a'), -2.6 + s * 0.85, 2.1, -2.82, g); cur.geometry.translate(0, -0.9, 0); cur.position.y = 3.0; ANIM.curtains.push(cur); }
  makeClock(g, 2.75, 2.55, -2.92, 0.42, 0);
  const sign = mkSign('PAHINGA MUNA', 1.5, 0.56, '#f6ead2', '#7a4a2a'); sign.position.set(1.15, 2.2, -2.9); g.add(sign);
  mkSofa(g, 0, -0.9);
  add(box(1.6, 0.09, 0.75), matC('#7a5434'), 0, 0.52, 0.75, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.5, 0.07), matC('#4a3520'), sx * 0.7, 0.26, 0.75 + sz * 0.3, g);
  mkPhone(g, 0.34, 0.59, 0.82, -0.5);
  add(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 10), matC('#c25a7a'), -0.4, 0.62, 0.7, g); // mug
  add(box(1.1, 0.5, 0.7), matC('#7a5434'), 2.5, 0.25, -1.2, g);
  add(box(0.34, 0.06, 0.26), matC('#b8322f'), 2.45, 0.54, -1.2, g).rotation.y = 0.3;
  mkLamp(g, 2.15, -1.9); mkFan(g, -2.9, 0.9); mkPlant(g, -3.4, -1.6, 1.2); mkPlant(g, 3.6, 1.6, 0.9);
  const rug = add(new THREE.PlaneGeometry(4.4, 3), matC('#b85c48'), 0, 0.015, 0.5, g, { cast: false }); rug.rotation.x = -Math.PI / 2;
}
// ---- SET toxic (x=16) ----
{ const g = mkSet('toxic', 16);
  add(tbox(11, 0.14, 9, 2), texC(P.planks, 21, 1, 1, '#8fa3b8'), 0, -0.07, 1, g, { cast: false });
  add(box(11, 3.6, 0.24), texC(P.plaster, 18, 1, 1, '#9fb6cc'), 0, 1.8, -3.1, g);
  // blinds window
  add(box(2.0, 1.8, 0.12), matC('#33424f'), -2.2, 2.2, -2.93, g);
  for (let i = 0; i < 7; i++) { const sl = add(box(1.8, 0.14, 0.04), matC('#cfe0ee'), -2.2, 2.85 - i * 0.22, -2.85, g, { cast: false }); sl.rotation.x = 0.5; }
  // door
  add(box(1.15, 2.5, 0.12), matC('#5d4a38'), 2.9, 1.25, -2.94, g);
  add(new THREE.SphereGeometry(0.06, 10, 8), matC('#e5c158'), 2.45, 1.25, -2.84, g);
  makeClock(g, 0.4, 2.7, -2.92, 0.5, 40);
  const sign = mkSign('WALA PA RING REPLY...', 2.2, 0.62, '#e8eef4', '#33424f'); sign.position.set(-0.4, 1.95, -2.9); g.add(sign);
  add(box(2.2, 0.1, 1.0), matC('#6b5a48'), 0, 0.74, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.09, 0.72, 0.09), matC('#4a3520'), sx * 0.95, 0.37, sz * 0.4, g);
  mkPhone(g, -0.55, 0.81, 0.15, 0.4);
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14), matC('#7a4a2a'), -1.1, 0.55, 0.55, g);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), matC('#3a2a22'), -1.1, 0.27, 0.55, g);
  add(new THREE.CylinderGeometry(0.26, 0.3, 0.06, 12), matC('#3a2a22'), -1.1, 0.03, 0.55, g);
  mkChair(g, -3.8, 1.2, 2.6);
  mkLamp(g, 3.4, -1.8, 1.6, '#8fa3b8'); mkPlant(g, -3.6, -1.4, 1.1);
  add(box(1.2, 0.5, 0.7), matC('#5d6a78'), -3.2, 0.25, 1.4, g);
}
// ---- SET brain (x=32) ----
{ const g = mkSet('brain', 32);
  add(tbox(11, 0.14, 9, 2), texC(P.planks, 31, 1, 1, '#9aa78f'), 0, -0.07, 1, g, { cast: false });
  add(box(11, 3.8, 0.24), texC(P.plaster, 28, 1, 1, '#b8c8b0'), 0, 1.9, -3.2, g);
  // bookshelf with colorful books
  add(box(4.6, 2.9, 0.4), matC('#5d4a38'), -1.6, 1.55, -2.95, g);
  { const r = P.rng(5); const cols = ['#b8322f', '#2f7f7a', '#e8a33d', '#4f5f8f', '#6c9a42', '#c25a7a', '#8a4f7d'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) add(box(0.16, 0.62, 0.3), matC(cols[(r() * cols.length) | 0]), -3.55 + i * 0.38 + (r() - 0.5) * 0.05, 0.75 + row * 0.85, -2.72, g, { cast: false }); }
  const bsign = mkSign('BAKIT GANOON?', 1.7, 0.6, '#f3e9c8', '#5d3a1a'); bsign.position.set(2.6, 2.85, -3.05); g.add(bsign);
  // desk + brain on pedestal
  add(box(3.6, 0.14, 1.3), matC('#7a5434'), 0.4, 0.95, -0.7, g);
  for (const sx of [-1, 1]) add(box(0.14, 0.9, 1.1), matC('#5d4030'), 0.4 + sx * 1.6, 0.46, -0.7, g);
  add(new THREE.CylinderGeometry(0.34, 0.42, 0.5, 14), matC('#3a3f52'), 0.2, 1.27, -0.8, g);
  const brain = new THREE.Group(); brain.position.set(0.2, 1.95, -0.8); g.add(brain);
  const bmain = add(new THREE.SphereGeometry(0.58, 20, 14), matC('#e89bb4'), 0, 0, 0, brain); bmain.scale.set(1.05, 0.78, 0.88);
  { const r = P.rng(9); for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, ph = r() * Math.PI * 0.85, rr = 0.5;
    const b = add(new THREE.SphereGeometry(0.13 + r() * 0.09, 8, 6), matC(r() > 0.5 ? '#d97b9c' : '#f2b8cc'), Math.cos(a) * Math.sin(ph) * rr * 1.05, Math.cos(ph) * rr * 0.78 + 0.05, Math.sin(a) * Math.sin(ph) * rr * 0.88, brain); b.scale.y = 0.7; } }
  // token machine
  const mach = new THREE.Group(); mach.position.set(2.1, 0, -0.7); g.add(mach);
  add(box(1.0, 1.5, 0.75), matC('#2f8f86'), 0, 0.75, 0, mach);
  add(box(0.62, 0.22, 0.06), matC('#1d222b'), 0, 0.95, 0.4, mach, { cast: false });
  const msign = mkSign('GANTIMPALA', 1.25, 0.46, '#ffe9a8', '#7a4a12'); msign.position.set(0, 1.72, 0.1); mach.add(msign);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), matC('#8a8f96'), 0.62, 1.1, 0, mach).rotation.z = 0.7;
  add(new THREE.SphereGeometry(0.09, 10, 8), matC('#b8322f'), 0.78, 1.3, 0, mach);
  for (let i = 0; i < 5; i++) { const tk = add(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 16), matC('#e8c158'), 2.1, 2.1, -0.22, g, { cast: false }); tk.rotation.x = Math.PI / 2; ANIM.tokens.push(tk); }
  // stool + lamp
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14), matC('#b8322f'), -2.3, 0.62, 1.25, g);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), matC('#3a2a22'), -2.3, 0.3, 1.25, g);
  mkLamp(g, 3.9, -1.9, 1.5, '#7fb8a8'); mkPlant(g, 3.8, -1.8, 1.2);
  makeClock(g, 3.4, 2.9, -3.05, 0.38, 120);
}
// ---- SET kusina (x=48) ----
{ const g = mkSet('kusina', 48);
  add(tbox(11, 0.14, 9, 2), texC(P.stone, 41), 0, -0.07, 1, g, { cast: false });
  add(box(11, 3.6, 0.24), texC(P.plaster, 44, 1, 1, '#f0dcb8'), 0, 1.8, -3.1, g);
  add(box(11, 0.9, 0.06), matC('#b85c38'), 0, 0.45, -2.96, g, { cast: false });
  // counter + stove + pot
  add(box(4.8, 0.95, 0.85), matC('#2f7f7a'), -0.4, 0.48, -1.9, g);
  add(box(5.0, 0.1, 1.0), matC('#e8dcc4'), -0.4, 1.0, -1.9, g);
  add(box(1.1, 0.08, 0.8), matC('#1d222b'), -1.1, 1.08, -1.9, g, { cast: false });
  const pot = new THREE.Group(); pot.position.set(-1.1, 1.12, -1.9); g.add(pot);
  add(new THREE.CylinderGeometry(0.34, 0.3, 0.34, 16), matC('#8a8f96'), 0, 0.17, 0, pot);
  add(new THREE.SphereGeometry(0.09, 10, 8), matC('#3a2a22'), 0, 0.4, 0, pot);
  for (let i = 0; i < 6; i++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })); sm.position.set(-1.1, 1.6, -1.9); g.add(sm); ANIM.steam.push(sm); }
  // hanging rail + pans
  add(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 8), matC('#5a4a3a'), 0.8, 2.45, -2.6, g).rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const pg = new THREE.Group(); pg.position.set(-0.2 + i * 1.1, 2.45, -2.6); g.add(pg);
    add(box(0.05, 0.3, 0.03), matC('#3a2a22'), 0, -0.15, 0, pg, { cast: false });
    add(new THREE.CylinderGeometry(0.26, 0.22, 0.09, 14), matC('#9aa2ac'), 0, -0.42, 0, pg); ANIM.pans.push(pg); }
  // fridge + notes
  add(box(1.05, 2.15, 0.85), matC('#f0e6d2'), 3.1, 1.08, -2.2, g);
  add(box(0.06, 0.5, 0.05), matC('#8a8f96'), 2.68, 1.35, -1.74, g);
  const note = mkSign('ULAM NA!', 0.85, 0.34, '#fff6d8', '#b8322f'); note.position.set(2.95, 1.8, -1.76); g.add(note);
  for (let i = 0; i < 5; i++) add(box(0.09, 0.09, 0.03), matC(['#b8322f', '#2f7f7a', '#e8a33d', '#4f5f8f', '#6c9a42'][i]), 2.75 + (i % 3) * 0.22, 1.45 - ((i / 3) | 0) * 0.22, -1.76, g, { cast: false }).rotation.z = i;
  // table + bowls
  add(box(2.6, 0.1, 1.1), matC('#7a5434'), 0.4, 0.78, 0.9, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.09, 0.76, 0.09), matC('#4a3520'), 0.4 + sx * 1.15, 0.38, 0.9 + sz * 0.42, g);
  for (const [bx, col] of [[-0.4, '#e8873a'], [0.3, '#6c9a42'], [1.0, '#c25a7a']]) {
    add(new THREE.CylinderGeometry(0.19, 0.1, 0.11, 14), matC('#f6ead2'), bx, 0.89, 0.85, g);
    const food = add(new THREE.SphereGeometry(0.15, 10, 8), matC(col), bx, 0.95, 0.85, g); food.scale.y = 0.45;
  }
  mkLamp(g, -3.4, -1.6, 1.6, '#e8b44a'); mkPlant(g, 3.9, 0.8, 1.0);
  const ksign = mkSign('KAIN NA TAYO', 1.9, 0.55, '#f6ead2', '#2f7f7a'); ksign.position.set(-2.8, 2.7, -2.95); g.add(ksign);
}
// ---- SET movie (x=64) ----
{ const g = mkSet('movie', 64);
  add(tbox(11, 0.14, 9, 2), texC(P.planks, 51, 1, 1, '#8a6a72'), 0, -0.07, 1, g, { cast: false });
  add(box(11, 3.6, 0.24), texC(P.plaster, 54, 1, 1, '#7a6a8c'), 0, 1.8, -3.1, g);
  mkSofa(g, 0, -1.1, '#8c4a6e', '#e8e0f0');
  add(box(1.7, 0.09, 0.8), matC('#4a3520'), 0, 0.5, 0.55, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.48, 0.07), matC('#33241a'), sx * 0.75, 0.25, 0.55 + sz * 0.3, g);
  const bowl = add(new THREE.CylinderGeometry(0.24, 0.14, 0.16, 14), matC('#c25a7a'), -0.25, 0.63, 0.55, g);
  for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.055, 8, 6), matC('#fff3d8'), -0.25 + (Math.sin(i * 7.3) * 0.13), 0.73, 0.55 + Math.cos(i * 5.1) * 0.1, g, { cast: false });
  // TV on stand facing sofa (screen -z), camera behind TV sees actors
  add(box(2.2, 0.55, 0.5), matC('#4a3520'), 0, 0.28, 2.3, g);
  const tv = new THREE.Group(); tv.position.set(0, 1.3, 2.3); tv.rotation.y = Math.PI; g.add(tv);
  add(box(2.1, 1.2, 0.09), matC('#14161c'), 0, 0, 0, tv);
  const tsh = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 288; const gr = c.getContext('2d');
    const grd = gr.createLinearGradient(0, 0, 0, 288); grd.addColorStop(0, '#f7b267'); grd.addColorStop(0.6, '#f4845f'); grd.addColorStop(1, '#37505e');
    gr.fillStyle = grd; gr.fillRect(0, 0, 512, 288); gr.fillStyle = '#ffe9a8'; gr.beginPath(); gr.arc(256, 150, 52, 0, 7); gr.fill();
    gr.fillStyle = '#2b4a5e'; gr.beginPath(); gr.moveTo(0, 288); gr.lineTo(150, 170); gr.lineTo(300, 288); gr.closePath(); gr.fill();
    gr.beginPath(); gr.moveTo(200, 288); gr.lineTo(370, 190); gr.lineTo(512, 288); gr.closePath(); gr.fill();
    return P.tex(c); })();
  const tvs = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.05), new THREE.MeshBasicMaterial({ map: tsh })); tvs.position.z = 0.055; tv.add(tvs);
  const psign = mkSign('SINE SA BAHAY', 1.9, 0.6, '#f3e9c8', '#5d3a6e', 'FRIDAY NIGHT'); psign.position.set(-2.9, 2.5, -2.95); g.add(psign);
  mkLamp(g, 2.4, -1.9, 1.6, '#e8a0b4'); mkFan(g, -3.3, 0.8); mkPlant(g, 3.7, 1.2, 1.0);
  makeClock(g, 3.3, 2.8, -2.92, 0.36, 200);
}
// ---- SET walk / eskinita (x=80..97) ----
{ const g = mkSet('walk', 80);
  const houseCols = ['#e8b44a', '#7fb8a8', '#e88ca0', '#a8c8e8', '#f0dcb8', '#b8d88a'];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const hx = i * 3.1, hz = s * 3.4;
    add(box(2.9, 2.7 + (i % 2) * 0.5, 1.8), matC(houseCols[(i + (s > 0 ? 2 : 0)) % houseCols.length]), hx, 1.35 + (i % 2) * 0.25, hz, g);
    const roof = add(new THREE.ConeGeometry(2.3, 1.1, 4), matC('#8c4a38'), hx, 3.2 + (i % 2) * 0.5, hz, g); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.55;
    add(box(0.62, 0.8, 0.08), matC('#2b3442'), hx - 0.7, 1.75, hz - s * 0.94, g, { cast: false });
    add(box(0.62, 0.8, 0.08), matC('#2b3442'), hx + 0.75, 1.75, hz - s * 0.94, g, { cast: false });
    if (i === 1 && s < 0) { const sg = mkSign('SARI-SARI', 1.7, 0.55, '#ffd23e', '#7a2a1a'); sg.position.set(hx, 2.45, hz + 0.95); g.add(sg);
      for (let k = 0; k < 5; k++) add(box(0.16, 0.24, 0.05), matC(['#e8873a', '#6c9a42', '#c25a7a', '#4f8fb8', '#e8a33d'][k]), hx - 0.6 + k * 0.3, 1.35, hz + 0.93, g, { cast: false }); }
    if (i === 4 && s > 0) { const sg = mkSign('KARINDERYA', 1.9, 0.55, '#2f7f7a', '#ffffff'); sg.position.set(hx, 2.45, hz - 0.95); sg.rotation.y = Math.PI; g.add(sg); }
    if (i === 2 && s > 0) { const tarp = add(new THREE.PlaneGeometry(1.7, 1.1), toon({ color: '#e86a4a', side: THREE.DoubleSide }), hx + 1.2, 2.2, hz - s * 0.8, g); tarp.rotation.x = 0.25; ANIM.tarps.push(tarp); }
  }
  // tricycle (animated across)
  const trike = new THREE.Group(); g.add(trike); ANIM.trike = trike;
  add(box(1.0, 0.55, 0.85), matC('#2f7fb8'), -0.5, 0.62, 0, trike);
  add(box(0.85, 0.5, 0.8), matC('#f0e6d2'), 0.55, 0.58, 0.62, trike);
  add(box(1.1, 0.08, 0.95), matC('#b8322f'), 0.55, 1.05, 0.62, trike).rotation.z = 0.06;
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14), matC('#1d222b'), -0.75, 0.3, 0, trike).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14), matC('#1d222b'), 0.55, 0.3, s * 0.55, trike).rotation.x = Math.PI / 2;
  add(box(0.5, 0.45, 0.05), matC('#9fd4ff'), -1.08, 0.85, 0, trike).rotation.z = -0.25;
  trike.position.set(2, 0, 1.6);
  // parked jeepney far end
  const jeep = new THREE.Group(); jeep.position.set(15.5, 0, -1.9); jeep.rotation.y = 0.12; g.add(jeep);
  add(box(3.4, 1.15, 1.25), matC('#c25a2f'), 0, 0.95, 0, jeep);
  add(box(3.5, 0.28, 1.3), matC('#2f4a7a'), 0, 1.62, 0, jeep);
  for (let i = 0; i < 5; i++) add(box(0.42, 0.55, 0.06), matC('#f6ead2'), -1.35 + i * 0.68, 1.25, 0.65, jeep, { cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 14), matC('#1d222b'), sx * 1.25, 0.34, sz * 0.62, jeep).rotation.x = Math.PI / 2;
  mkPlant(g, 1.2, 2.4, 1.1); mkPlant(g, 9.5, -2.4, 0.9); mkPlant(g, 13.5, 2.3, 1.2);
}
// ---- SET bench / baywalk (x=112) ----
{ const g = mkSet('bench', 112);
  add(tbox(20, 0.16, 14, 2), texC(P.stone, 61), 0, -0.08, 1, g, { cast: false });
  add(box(20, 0.85, 0.9), texC(P.stone, 63), 0, 0.42, 5.2, g); // seawall behind camera side (sea at +z)
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), waterMat); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.35, 13); sea.userData.nd = waterNd; g.add(sea);
  // bench facing +z (camera/sea side) so faces read
  const bench = new THREE.Group(); bench.position.set(0, 0, 0); g.add(bench);
  for (let i = 0; i < 3; i++) add(box(2.6, 0.07, 0.16), matC('#9c6a42'), 0, 0.48, -0.18 + i * 0.2, bench);
  for (let i = 0; i < 2; i++) add(box(2.6, 0.16, 0.06), matC('#9c6a42'), 0, 0.85 + i * 0.3, -0.42, bench).rotation.x = -0.18;
  for (const s of [-1, 1]) { add(box(0.12, 0.48, 0.55), matC('#2b3442'), s * 1.15, 0.24, 0, bench); add(box(0.12, 0.75, 0.12), matC('#2b3442'), s * 1.15, 0.8, -0.42, bench); }
  // arch sign behind bench
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.09, 0.11, 3.1, 10), matC('#7a4a2a'), s * 2.4, 1.55, -2.6, g);
  add(box(5.2, 0.18, 0.18), matC('#7a4a2a'), 0, 3.05, -2.6, g);
  const bsign = mkSign('BAYWALK', 3.2, 0.85, '#2f7f7a', '#ffffff', 'PINOY SUNSET'); bsign.position.set(0, 2.55, -2.48); g.add(bsign);
  for (const s of [-1, 1]) mkLamp(g, s * 3.4, 1.8, 2.0, '#f0c98a');
  mkPlant(g, -3.2, -1.6, 1.3); mkPlant(g, 3.3, -1.8, 1.15);
  // trees behind
  for (const [tx, tz] of [[-5, -3.5], [5.2, -3.8], [-8, -2]]) { add(new THREE.CylinderGeometry(0.16, 0.22, 1.5, 8), M.trunk, tx, 0.75, tz, g); const c1 = add(new THREE.SphereGeometry(1.15, 12, 9), M.pine, tx, 2.3, tz, g); c1.scale.y = 1.2; ANIM.plants.push(c1); }
  // distant boat on the sea
  const boat = new THREE.Group(); boat.position.set(4.5, -0.15, 11); g.add(boat); ANIM.boat = boat;
  add(box(1.9, 0.42, 0.55), matC('#8c4a38'), 0, 0.2, 0, boat);
  add(new THREE.CylinderGeometry(0.035, 0.045, 1.7, 8), matC('#5d4030'), 0, 1.1, 0, boat);
  { const shp = new THREE.Shape(); shp.moveTo(0, 0); shp.lineTo(0, 1.35); shp.lineTo(0.85, 0.08); shp.closePath();
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(shp), toon({ color: '#f6ead2', side: THREE.DoubleSide })); sail.position.set(0.05, 0.35, 0); boat.add(sail); }
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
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
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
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
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  const t = f / 30;
  for (const k in SETS) SETS[k].visible = !S.near || S.near.includes(k);
  ANIM.fans.forEach((b) => { b.rotation.z = t * 20; });
  ANIM.clocks.forEach((c) => { c.min.rotation.z = -(t * (Math.PI / 30) + c.off); c.hour.rotation.z = -(t * (Math.PI / 360) + c.off / 12); });
  ANIM.curtains.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.07; });
  ANIM.plants.forEach((pl, i) => { pl.rotation.z = Math.sin(t * 0.8 + i * 1.7) * 0.03; });
  ANIM.steam.forEach((sm, i) => { const ph = (t * 0.45 + i / 6) % 1; sm.position.y = 1.55 + ph * 1.15; sm.position.x = -1.1 + Math.sin(ph * 9 + i) * 0.08 + ph * 0.18; const sc = 0.6 + ph * 1.6; sm.scale.set(sc, sc, sc); sm.material.opacity = 0.5 * (1 - ph); });
  { const ph = t % 5, idx = Math.floor(ph), loc = ph - idx;
    ANIM.tokens.forEach((tk, i) => { if (i === idx && loc < 0.85) { tk.visible = true; tk.position.set(2.1, 2.05 - loc * 0.85, -0.22); } else tk.visible = false; }); }
  ANIM.pans.forEach((pg, i) => { pg.rotation.x = Math.sin(t * 1.4 + i * 2.1) * 0.09; });
  ANIM.tarps.forEach((tp, i) => { tp.rotation.x = 0.25 + Math.sin(t * 1.1 + i) * 0.09; });
  if (ANIM.trike) ANIM.trike.position.x = -3 + ((t * 1.7) % 27);
  if (ANIM.boat) { ANIM.boat.position.y = -0.15 + Math.sin(t * 0.9) * 0.08; ANIM.boat.rotation.z = Math.sin(t * 0.7) * 0.045; }
  waterU.t.value = t;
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
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.FPS = FPS;
window.SHOTS = SHOTS;
window.ready = true;
