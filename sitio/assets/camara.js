// Vértice · cámara réflex 3D (genérica, sin marcas registradas) que acompaña todo el sitio.
// Fija detrás del contenido: se mueve entre "marcadores" de cada capítulo, dispara fotos
// en "Qué hacemos" y se desarma en piezas en "Cómo lo hacemos".
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const root = document.documentElement;
const canvas = document.getElementById('cam3d');
const glow = document.getElementById('camGlow');
const flash = document.getElementById('flash');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ───────── Renderer ───────── */
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
if (!renderer || !renderer.getContext()) { root.classList.add('nogl', 'flat'); }
if (reduce) root.classList.add('flat');

const scene = new THREE.Scene();
const view = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
view.position.set(0, 0, 14);
const P = {}; // parts
let camModel, glassMat, glintMat, flashLight, lcdMat;

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  buildCamera();
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 7); scene.add(key);
  const rimV = new THREE.DirectionalLight(0x8f6bff, 3.2); rimV.position.set(-6, 3, -5); scene.add(rimV);
  const rimG = new THREE.DirectionalLight(0x4be39a, 2.4); rimG.position.set(6, -2, -4); scene.add(rimG);
  const back = new THREE.DirectionalLight(0xffffff, 0.8); back.position.set(0, 2, -8); scene.add(back);
  flashLight = new THREE.PointLight(0xffffff, 0, 30, 2); scene.add(flashLight);
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function buildCamera() {
  camModel = new THREE.Group();
  const inner = new THREE.Group(); inner.position.y = -0.32; camModel.add(inner);
  const G = name => { const g = new THREE.Group(); g.name = name; inner.add(g); P[name] = { g, meshes: [], base: new THREE.Vector3() }; return g; };
  const body = G('body'), grip = G('grip'), prism = G('prism'), dials = G('dials'), screenG = G('screen'), lens = G('lens');

  const matte = new THREE.MeshStandardMaterial({ color: 0x1c1f1d, roughness: 0.55, metalness: 0.15 });
  const leatherTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { const v = 90 + Math.random() * 90; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  leatherTex.wrapS = leatherTex.wrapT = THREE.RepeatWrapping; leatherTex.repeat.set(3, 3);
  const leather = new THREE.MeshStandardMaterial({ color: 0x121514, roughness: 0.95, metalness: 0, roughnessMap: leatherTex, bumpMap: leatherTex, bumpScale: 0.8 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9d0cc, roughness: 0.28, metalness: 1 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3a403d, roughness: 0.35, metalness: 0.9 });
  const ribTex = canvasTex(512, 32, (g, w, h) => { g.fillStyle = '#151816'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2f2c'; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 3, h); });
  ribTex.wrapS = THREE.RepeatWrapping; ribTex.repeat.set(4, 1);
  const rubber = new THREE.MeshStandardMaterial({ map: ribTex, bumpMap: ribTex, bumpScale: 1.5, roughness: 0.9, metalness: 0 });
  const green = new THREE.MeshStandardMaterial({ color: 0x4be39a, emissive: 0x4be39a, emissiveIntensity: 0.55, roughness: 0.4 });
  const violet = new THREE.MeshStandardMaterial({ color: 0x8f6bff, emissive: 0x8f6bff, emissiveIntensity: 0.35, roughness: 0.4 });

  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  // Body
  add(body, new RoundedBoxGeometry(3.0, 1.9, 1.0, 6, 0.16), matte);
  add(body, new RoundedBoxGeometry(2.6, 1.5, 1.02, 4, 0.12), leather, 0.15, -0.12, 0);
  add(body, new THREE.SphereGeometry(0.06, 16, 16), green, -0.58, 0.55, 0.52);
  add(body, new THREE.CylinderGeometry(0.12, 0.12, 0.06, 24), metal, 1.02, -0.05, 0.52).rotation.x = Math.PI / 2;
  [-1.52, 1.52].forEach(x => { const l = add(body, new THREE.TorusGeometry(0.1, 0.03, 10, 24), metal, x, 0.72, 0); l.rotation.y = Math.PI / 2; });
  add(body, new THREE.CylinderGeometry(0.98, 0.98, 0.04, 64), darkMetal, 0.2, -0.05, 0.5).rotation.x = Math.PI / 2; // mount plate
  // Grip
  add(grip, new RoundedBoxGeometry(0.85, 1.92, 1.55, 6, 0.34), leather, -1.12, -0.01, 0.22);
  // Pentaprism + eyecup
  const sh = new THREE.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0.7, 0); sh.lineTo(0.42, 0.62); sh.lineTo(-0.42, 0.62); sh.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 });
  prismGeo.translate(0, 0, -0.45);
  add(prism, prismGeo, matte, 0.2, 0.9, 0);
  add(prism, new THREE.BoxGeometry(0.52, 0.05, 0.5), metal, 0.2, 1.6, 0);
  add(prism, new THREE.BoxGeometry(0.4, 0.06, 0.42), darkMetal, 0.2, 1.65, 0);
  const plate = canvasTex(512, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#dfe7e2'; g.font = '600 64px Cinzel, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VÉRTICE', w / 2, h / 2 + 4); });
  add(prism, new THREE.PlaneGeometry(0.95, 0.18), new THREE.MeshStandardMaterial({ map: plate, transparent: true, metalness: 0.6, roughness: 0.35 }), 0.2, 1.22, 0.517);
  add(prism, new RoundedBoxGeometry(0.72, 0.5, 0.3, 4, 0.1), leather, 0.2, 1.22, -0.58);
  // Dials + shutter
  const dialTop = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1a1d1b'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2);
    const labels = ['M', 'Av', 'Tv', 'P', 'A+', '◎'];
    g.fillStyle = '#e6eee9'; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    labels.forEach((l, i) => { const a = (i / labels.length) * Math.PI * 2; g.fillText(l, Math.cos(a) * 82, Math.sin(a) * 82); });
    g.fillStyle = '#4BE39A'; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
  });
  const dialSide = new THREE.MeshStandardMaterial({ map: ribTex, roughness: 0.6, metalness: 0.3 });
  add(dials, new THREE.CylinderGeometry(0.34, 0.34, 0.18, 48), [dialSide, new THREE.MeshStandardMaterial({ map: dialTop, roughness: 0.5 }), matte], 1.05, 1.04, -0.05).rotation.y = 0.4;
  add(dials, new THREE.CylinderGeometry(0.27, 0.27, 0.12, 40), dialSide, -0.75, 1.01, 0.18);
  add(dials, new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), darkMetal, -1.15, 0.97, 0.5);
  add(dials, new THREE.CylinderGeometry(0.11, 0.11, 0.07, 32), metal, -1.15, 1.02, 0.5);
  add(dials, new THREE.CylinderGeometry(0.03, 0.03, 0.01, 16), green, -1.15, 1.06, 0.5);
  // Back screen (shows a growth curve: "revelar y medir")
  const lcd = canvasTex(512, 340, (g, w, h) => {
    g.fillStyle = '#06110c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(75,227,154,.18)'; g.lineWidth = 1; for (let y = 60; y < 300; y += 60) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
    g.strokeStyle = '#4BE39A'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 280);
    [[110, 262], [190, 244], [260, 196], [330, 158], [400, 96], [470, 52]].forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
    g.fillStyle = '#B9A6FF'; g.beginPath(); g.arc(470, 52, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#A9BCB1'; g.font = '600 22px Manrope, sans-serif'; g.fillText('REPORTE MENSUAL', 30, 34); g.fillText('1/250   f/2.8   ISO 200', 30, 324);
  });
  lcdMat = new THREE.MeshStandardMaterial({ map: lcd, emissiveMap: lcd, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.2 });
  const scr = add(screenG, new THREE.PlaneGeometry(1.75, 1.16), lcdMat, -0.2, -0.15, -0.512); scr.rotation.y = Math.PI;
  add(screenG, new RoundedBoxGeometry(1.95, 1.34, 0.06, 3, 0.03), matte, -0.2, -0.15, -0.48);

  // Lens: each element is its own group so it can fly apart
  lens.position.set(0.2, -0.05, 0.5);
  P.lens.base.copy(lens.position);
  P.lensEls = [];
  const el = () => { const g = new THREE.Group(); lens.add(g); P.lensEls.push(g); return g; };
  const cyl = (parent, rt, rb, h, mat, z, seg = 72) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.rotation.x = Math.PI / 2; m.position.z = z; parent.add(m); return m; };
  const e0 = el(); cyl(e0, 0.96, 0.96, 0.1, metal, 0.05); cyl(e0, 0.86, 0.9, 0.42, matte, 0.31);
  const e1 = el(); cyl(e1, 0.91, 0.91, 0.06, darkMetal, 0.55); cyl(e1, 0.92, 0.92, 0.55, rubber, 0.86, 96); cyl(e1, 0.88, 0.88, 0.05, green, 1.16);
  const e2 = el(); cyl(e2, 0.87, 0.87, 0.34, matte, 1.36); cyl(e2, 0.89, 0.89, 0.02, violet, 1.5); cyl(e2, 0.88, 0.85, 0.12, darkMetal, 1.58);
  const e3 = el();
  const marks = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#0c0e0d'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2);
    g.fillStyle = '#cfd8d3'; g.font = '600 17px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = 'VÉRTICE LENS · 50 mm 1:1.8 · Ø58 · VÉRTICE LENS · 50 mm 1:1.8 · Ø58 · ';
    [...txt].forEach((ch, i) => { const a = -Math.PI / 2 + (i / txt.length) * Math.PI * 2; g.save(); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, -222); g.restore(); });
  });
  const ring = new THREE.Mesh(new THREE.CircleGeometry(0.85, 64), new THREE.MeshStandardMaterial({ map: marks, roughness: 0.6 })); ring.position.z = 1.641; e3.add(ring);
  [[0.62, 0.66, 0x2c312e, 1.645], [0.44, 0.47, 0x3a403d, 1.66]].forEach(([r0, r1, col, z]) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64), new THREE.MeshStandardMaterial({ color: col, metalness: 0.9, roughness: 0.3 })); m.position.z = z; e3.add(m); });
  glassMat = new THREE.MeshPhysicalMaterial({ color: 0x14302a, roughness: 0.03, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.9, iridescenceIOR: 1.6, envMapIntensity: 2.2, emissive: 0x4be39a, emissiveIntensity: 0 });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.7, 64, 32, 0, Math.PI * 2, 0, 0.64), glassMat);
  glass.rotation.x = Math.PI / 2; glass.scale.set(1, 0.3, 1); glass.position.z = 1.64; e3.add(glass);
  glintMat = new THREE.MeshBasicMaterial({ color: 0xb9a6ff, transparent: true, opacity: 0.18 });
  const glint = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), glintMat); glint.position.set(-0.22, 0.22, 1.72); e3.add(glint);

  // Anchors for labels / photo origin
  const anchor = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  P.aLens = anchor(e3, 0, 0, 1.75);
  P.aPrism = anchor(prism, 0.2, 1.6, 0.3);
  P.aShutter = anchor(dials, -1.15, 1.07, 0.5);
  P.aScreen = anchor(screenG, -0.2, 0.35, -0.55);

  // Clone materials per part so they can glow independently
  ['body', 'grip', 'prism', 'dials', 'screen', 'lens'].forEach(k => {
    P[k].g.traverse(o => {
      if (!o.isMesh) return;
      const cl = m => { const c = m.clone(); c.userData.baseEm = c.emissiveIntensity || 0; c.userData.hasMap = !!c.emissiveMap; return c; };
      o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material);
      P[k].meshes.push(o);
      if (o.material === glassMat) glassMat = o.material;
    });
  });
  // keep references to the cloned glass/glint/lcd materials
  glassMat = glass.material; glintMat = glint.material; lcdMat = scr.material;
  scene.add(camModel);
}

function glowPart(k, v) {
  if (!P[k]) return;
  P[k].meshes.forEach(o => (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
    if (!('emissiveIntensity' in m) || m.userData.hasMap || m === glassMat) return;
    if (m.userData.baseEm === 0) { m.emissive.setHex(0x4be39a); m.emissiveIntensity = v * 0.22; }
  }));
}

/* ───────── Keyframes from markers ───────── */
let W = innerWidth, H = innerHeight, portrait = W / H < 0.9;
let markers = [];
function readMarkers() {
  markers = [...document.querySelectorAll('[data-cam]')].map(el => {
    const r = el.getBoundingClientRect();
    const k = JSON.parse((portrait && el.dataset.camM) || el.dataset.cam);
    return { y: r.top + scrollY, k };
  }).sort((a, b) => a.y - b.y);
}
const KEYS = ['x', 'y', 's', 'yaw', 'pitch', 'roll'];
function keyAt(ref) {
  if (!markers.length) return { x: 0, y: 0, s: 1, yaw: 0, pitch: 0, roll: 0 };
  if (ref <= markers[0].y) return markers[0].k;
  const last = markers[markers.length - 1];
  if (ref >= last.y) return last.k;
  for (let i = 0; i < markers.length - 1; i++) {
    const a = markers[i], b = markers[i + 1];
    if (ref >= a.y && ref <= b.y) {
      const t = easeInOut((ref - a.y) / Math.max(1, b.y - a.y));
      const o = {}; KEYS.forEach(n => { o[n] = lerp(a.k[n] ?? 0, b.k[n] ?? 0, t); }); return o;
    }
  }
  return last.k;
}

/* ───────── Pinned sequences ───────── */
const seqProgress = el => {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, el.offsetHeight - innerHeight));
};
const que = document.getElementById('que');
const como = document.getElementById('como');
const shots = [...document.querySelectorAll('.shot')];
const SHOT_AT = shots.map((_, i) => 0.12 + i * 0.12);
const FLIGHT = 0.08;
const SLOTS_WIDE = [[-0.37, -0.14, -7], [0.37, -0.15, 6], [-0.4, 0.2, 4], [0.395, 0.19, -5], [-0.215, 0.29, -3], [0.225, 0.3, 7]];
const SLOTS_TALL = [[-0.31, 0.16, -6], [0, 0.145, 3], [0.31, 0.16, 6], [-0.31, 0.37, 5], [0, 0.355, -3], [0.31, 0.37, -6]];
const shotHud = document.getElementById('shotHud');
const queHead = document.getElementById('queHead');
const steps = [...document.querySelectorAll('.xstep')];
const xlabel = document.getElementById('xlabel');
const xline = document.getElementById('xline');
const xdot = document.getElementById('xdot');
const xnum = [...document.querySelectorAll('.xnum')];

/* ───────── Interaction ───────── */
let pX = 0, pY = 0, tpX = 0, tpY = 0, drag = 0, dragV = 0, dragging = false, downX = 0, moved = 0, kick = 0, lastFire = 0;
addEventListener('pointermove', e => {
  if (fine) { tpX = e.clientX / innerWidth - 0.5; tpY = e.clientY / innerHeight - 0.5; }
  if (dragging) { const dx = e.clientX - downX; moved = Math.max(moved, Math.abs(dx)); dragV = dx * 0.006; drag += dragV; downX = e.clientX; }
});
// The canvas sits behind the content: pointer hits come from the transparent "hit" area over the camera.
const hit = document.getElementById('camHit');
hit.addEventListener('pointerdown', e => { dragging = true; moved = 0; downX = e.clientX; hit.setPointerCapture(e.pointerId); root.classList.add('grabbing'); });
const endDrag = () => { if (!dragging) return; dragging = false; root.classList.remove('grabbing'); if (moved < 6) fire(true); };
hit.addEventListener('pointerup', endDrag);
hit.addEventListener('pointercancel', () => { dragging = false; root.classList.remove('grabbing'); });
hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(true); } });
document.querySelectorAll('[data-fire]').forEach(b => b.addEventListener('click', () => fire(true)));

function fire(manual) {
  const now = performance.now();
  kick = 1;
  if (!reduce && now - lastFire > 400) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); lastFire = now; }
  root.classList.remove('shutter'); void root.offsetWidth; root.classList.add('shutter');
  if (manual && navigator.vibrate) navigator.vibrate(12);
}
window.verticeFire = fire;

/* ───────── Resize ───────── */
function resize() {
  W = innerWidth; H = innerHeight; portrait = W / H < 0.9;
  if (renderer) { renderer.setSize(W, H, false); view.aspect = W / H; view.updateProjectionMatrix(); }
  readMarkers();
}
addEventListener('resize', resize);
addEventListener('load', readMarkers);
new ResizeObserver(() => readMarkers()).observe(document.body);
const visH = () => 2 * view.position.z * Math.tan(THREE.MathUtils.degToRad(view.fov / 2));

/* ───────── Frame ───────── */
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
let last = performance.now(), fired = 0, lastStep = -1, cur = null;
const proj = (obj) => { obj.getWorldPosition(tmp2); tmp2.project(view); return [(tmp2.x * 0.5 + 0.5) * W, (-tmp2.y * 0.5 + 0.5) * H]; };

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const flat = root.classList.contains('flat');

  // target state from markers (flat mode: lock to hero)
  const target = flat ? (markers[0] ? markers[0].k : { x: 0, y: 0, s: 1, yaw: -0.6, pitch: 0.15, roll: 0 }) : keyAt(scrollY + H * 0.5);
  if (!cur) cur = { ...target };
  KEYS.forEach(n => { cur[n] = lerp(cur[n], target[n] ?? 0, flat ? 1 : 0.14); });

  pX += (tpX - pX) * 0.06; pY += (tpY - pY) * 0.06;
  if (!dragging) { dragV *= 0.92; drag += dragV; drag *= 0.985; }
  kick = Math.max(0, kick - dt * 3.2);

  // sequences
  const pq = flat ? 1 : seqProgress(que);
  const pc = flat ? 0 : seqProgress(como);
  const inComo = !flat && como.getBoundingClientRect().top < H * 0.6 && como.getBoundingClientRect().bottom > H * 0.4;
  const ex = inComo ? easeOut(clamp(pc / 0.14)) * (1 - 0.6 * easeInOut(clamp((pc - 0.78) / 0.18))) : 0;
  const step = inComo ? Math.min(3, Math.floor(clamp((pc - 0.12) / 0.22, 0, 3.999))) : -1;
  const backTurn = inComo ? easeInOut(clamp((pc - 0.76) / 0.16)) : 0;

  const vh = visH(), vw = vh * view.aspect;
  const base = (portrait ? Math.min(vw * 0.7, vh * 0.3) : Math.min(vw * 0.36, vh * 0.58)) / 3.3;
  const offscreen = Math.abs(cur.x) > 0.75 || cur.s < 0.05;

  if (camModel && !offscreen) {
    const s = base * cur.s;
    camModel.scale.setScalar(s);
    camModel.position.set(cur.x * vw, -cur.y * vh + Math.sin(now / 1400) * 0.06 * s, -kick * 0.5 * s);
    camModel.rotation.set(cur.pitch + pY * 0.25 + kick * 0.08, cur.yaw + pX * 0.45 + drag + backTurn * 2.75, cur.roll);
    // explode
    P.lens.g.position.z = P.lens.base.z + ex * 0.7;
    P.lensEls.forEach((g, i) => { g.position.z = ex * i * 0.42; });
    P.prism.g.position.y = ex * 0.85;
    P.dials.g.position.y = ex * 1.5;
    P.screen.g.position.z = -ex * 1.1;
    P.grip.g.position.x = -ex * 0.55;
    glowPart('lens', step === 0 ? 1 : 0); glowPart('prism', step === 1 ? 1 : 0); glowPart('dials', step === 2 ? 1 : 0); glowPart('screen', step === 3 ? 1 : 0);
    lcdMat.emissiveIntensity = 0.6 + (step === 3 ? 0.6 : 0);
    glassMat.emissiveIntensity = kick * 1.4 + (step === 0 ? 0.35 : 0);
    glintMat.opacity = 0.18 + kick * 0.5;
    camModel.updateMatrixWorld(true);
    P.aLens.getWorldPosition(tmp);
    flashLight.position.set(tmp.x, tmp.y, tmp.z + 1.5);
    flashLight.intensity = kick * kick * 60;
    const [lx, ly] = proj(P.aLens);
    glow.style.transform = `translate(${lx}px, ${ly}px)`;
    canvas.style.visibility = 'visible';
    // hit area over the camera
    const hs = Math.max(160, 3.6 * s / vw * W);
    hit.style.transform = `translate(${W / 2 + cur.x * W - hs / 2}px, ${H / 2 + cur.y * H - hs * 0.4}px)`;
    hit.style.width = hs + 'px'; hit.style.height = hs * 0.8 + 'px';
    hit.style.display = flat ? 'none' : 'block';
    // shots
    if (!flat) shotsUpdate(pq, lx, ly);
    // exploded labels
    if (!flat) labelsUpdate(step, inComo, ex);
    if (renderer) renderer.render(scene, view);
  } else {
    canvas.style.visibility = 'hidden';
    hit.style.display = 'none';
    if (!flat) { shotsUpdate(pq, W / 2, H / 2); labelsUpdate(-1, false, 0); }
  }

  // fire when a step "Disparar" starts
  if (step === 2 && lastStep !== 2) fire(false);
  if (step !== lastStep) {
    lastStep = step;
    steps.forEach((s, i) => s.classList.toggle('on', i === step));
    xnum.forEach((s, i) => s.classList.toggle('on', i === step));
    if (step >= 0 && xlabel) { xlabel.querySelector('[data-k]').textContent = steps[step].dataset.k; xlabel.querySelector('[data-p]').textContent = steps[step].dataset.part; }
  }
}

function shotsUpdate(p, lx, ly) {
  const nowFired = SHOT_AT.filter(a => p >= a).length;
  const visibleQue = que.getBoundingClientRect().top < H * 0.5 && que.getBoundingClientRect().bottom > H * 0.5;
  if (nowFired > fired && visibleQue) fire(false);
  if (nowFired !== fired) {
    fired = nowFired;
    const i = fired - 1;
    shotHud.classList.toggle('on', i >= 0);
    if (i >= 0) {
      const s = shots[i];
      shotHud.querySelector('[data-n]').textContent = String(i + 1).padStart(2, '0');
      shotHud.querySelector('[data-t]').textContent = s.dataset.title;
      shotHud.querySelector('[data-d]').textContent = s.dataset.desc;
    }
  }
  queHead.style.opacity = String(1 - clamp((p - 0.06) / 0.06));
  const slots = portrait ? SLOTS_TALL : SLOTS_WIDE;
  shots.forEach((el, i) => {
    const t = clamp((p - SHOT_AT[i]) / FLIGHT);
    if (t <= 0) { el.style.opacity = '0'; el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible';
    const e = easeOut(t);
    const [sx, sy, rot] = slots[i];
    const tx = lerp(lx, W / 2 + sx * W, e);
    const ty = lerp(ly, H / 2 + sy * H, e) - Math.sin(e * Math.PI) * H * 0.06;
    const sc = lerp(0.08, 1, e);
    const r = lerp(0, rot, e) + (1 - e) * (i % 2 ? 18 : -18);
    el.style.opacity = String(clamp(t * 4));
    el.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%) rotate(${r}deg) scale(${sc})`;
    el.classList.toggle('landed', t >= 1);
  });
}

const ANCH = () => [P.aLens, P.aPrism, P.aShutter, P.aScreen];
function labelsUpdate(step, inComo, ex) {
  if (!xlabel) return;
  const show = inComo && step >= 0 && ex > 0.5;
  xlabel.classList.toggle('on', show);
  xline.style.opacity = show ? '1' : '0';
  xdot.style.opacity = show ? '1' : '0';
  if (!camModel) return;
  const anchors = ANCH();
  anchors.forEach((a, i) => { const [x, y] = proj(a); xnum[i].style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; xnum[i].style.opacity = inComo && ex > 0.5 ? '1' : '0'; });
  if (!show) return;
  const [x, y] = proj(anchors[step]);
  const camX = W / 2 + cur.x * W;
  const right = x >= camX;
  const lw = xlabel.offsetWidth, lh = xlabel.offsetHeight;
  let bx = right ? x + 90 : x - 90 - lw;
  let by = y - lh - 40;
  bx = clamp(bx, 16, W - lw - 16); by = clamp(by, 90, H - lh - 16);
  xlabel.style.transform = `translate(${bx}px, ${by}px)`;
  const ex2 = right ? bx : bx + lw, ey2 = by + lh / 2;
  xline.setAttribute('x1', x); xline.setAttribute('y1', y); xline.setAttribute('x2', ex2); xline.setAttribute('y2', ey2);
  xdot.setAttribute('cx', x); xdot.setAttribute('cy', y);
}

/* ───────── Boot ───────── */
resize();
requestAnimationFrame(frame);
root.classList.add('cam-ready');
