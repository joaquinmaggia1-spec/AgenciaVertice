// Vértice · cámara réflex 3D genérica (sin marcas registradas) que dispara fotos con el scroll.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const root = document.documentElement;
const wrap = document.getElementById('top');
const stage = document.getElementById('stage');
const canvas = document.getElementById('cam3d');
const heroCopy = document.getElementById('heroCopy');
const shots = [...document.querySelectorAll('.shot')];
const flash = document.getElementById('flash');
const hudNum = document.getElementById('hudNum');
const hudTitle = document.getElementById('hudTitle');
const hudDesc = document.getElementById('hudDesc');
const hud = document.getElementById('hud');
const cue = document.getElementById('cue');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── Timeline (0..1 across the pinned section) ───────── */
const INTRO_END = 0.17;
const SHOT_AT = shots.map((_, i) => 0.21 + i * 0.1);
const FLIGHT = 0.075;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ───────── Renderer ───────── */
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
if (!renderer || !renderer.getContext()) { root.classList.add('nogl'); }

const scene = new THREE.Scene();
const view = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
view.position.set(0, 0, 14);

let camModel, glassMat, glintMat, flashLight, lensTip;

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

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = inner) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  // Body + grip
  add(new RoundedBoxGeometry(3.0, 1.9, 1.0, 6, 0.16), matte);
  add(new RoundedBoxGeometry(2.6, 1.5, 1.02, 4, 0.12), leather, 0.15, -0.12, 0);
  add(new RoundedBoxGeometry(0.85, 1.92, 1.55, 6, 0.34), leather, -1.12, -0.01, 0.22);
  // Pentaprism
  const sh = new THREE.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0.7, 0); sh.lineTo(0.42, 0.62); sh.lineTo(-0.42, 0.62); sh.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 });
  prismGeo.translate(0, 0, -0.45);
  add(prismGeo, matte, 0.2, 0.9, 0);
  add(new THREE.BoxGeometry(0.52, 0.05, 0.5), metal, 0.2, 1.6, 0); // hot shoe
  add(new THREE.BoxGeometry(0.4, 0.06, 0.42), darkMetal, 0.2, 1.65, 0);
  // Brand plate (Vértice, no registered marks)
  const plate = canvasTex(512, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#dfe7e2'; g.font = '600 64px Cinzel, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VÉRTICE', w / 2, h / 2 + 4); });
  add(new THREE.PlaneGeometry(0.95, 0.18), new THREE.MeshStandardMaterial({ map: plate, transparent: true, metalness: 0.6, roughness: 0.35 }), 0.2, 1.22, 0.517);
  // Top dials + shutter
  const dialTop = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1a1d1b'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2);
    const labels = ['M', 'Av', 'Tv', 'P', 'A+', '◎'];
    g.fillStyle = '#e6eee9'; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    labels.forEach((l, i) => { const a = (i / labels.length) * Math.PI * 2; g.fillText(l, Math.cos(a) * 82, Math.sin(a) * 82); });
    g.fillStyle = '#4BE39A'; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
  });
  const dialSide = new THREE.MeshStandardMaterial({ map: ribTex, roughness: 0.6, metalness: 0.3 });
  const modeDial = add(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 48), [dialSide, new THREE.MeshStandardMaterial({ map: dialTop, roughness: 0.5 }), matte], 1.05, 1.04, -0.05);
  modeDial.rotation.y = 0.4;
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.12, 40), dialSide, -0.75, 1.01, 0.18);
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), darkMetal, -1.15, 0.97, 0.5);
  add(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 32), metal, -1.15, 1.02, 0.5);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 16), green, -1.15, 1.06, 0.5);
  // AF assist lamp, lugs, release button
  add(new THREE.SphereGeometry(0.06, 16, 16), green, -0.58, 0.55, 0.52);
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 24), metal, 1.02, -0.05, 0.52).rotation.x = Math.PI / 2;
  [-1.52, 1.52].forEach(x => { const l = add(new THREE.TorusGeometry(0.1, 0.03, 10, 24), metal, x, 0.72, 0); l.rotation.y = Math.PI / 2; });
  // Back: eyecup + screen
  add(new RoundedBoxGeometry(0.72, 0.5, 0.3, 4, 0.1), leather, 0.2, 1.22, -0.58);
  const lcd = canvasTex(512, 340, (g, w, h) => {
    g.fillStyle = '#06110c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4BE39A'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 280);
    [[110, 260], [190, 240], [260, 190], [330, 150], [400, 90], [470, 50]].forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
    g.fillStyle = '#B9A6FF'; g.beginPath(); g.arc(470, 50, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#A9BCB1'; g.font = '600 22px Manrope, sans-serif'; g.fillText('1/250   f/2.8   ISO 200', 30, 320);
  });
  const screen = add(new THREE.PlaneGeometry(1.75, 1.16), new THREE.MeshStandardMaterial({ map: lcd, emissiveMap: lcd, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.2 }), -0.2, -0.15, -0.512);
  screen.rotation.y = Math.PI;

  // Lens
  const lens = new THREE.Group(); lens.position.set(0.2, -0.05, 0.5); inner.add(lens);
  const cyl = (rt, rb, h, mat, z, seg = 72) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.rotation.x = Math.PI / 2; m.position.z = z; lens.add(m); return m; };
  cyl(0.96, 0.96, 0.1, metal, 0.05);
  cyl(0.86, 0.9, 0.42, matte, 0.31);
  cyl(0.91, 0.91, 0.06, darkMetal, 0.55);
  cyl(0.92, 0.92, 0.55, rubber, 0.86, 96);
  cyl(0.88, 0.88, 0.05, green, 1.16);
  cyl(0.87, 0.87, 0.34, matte, 1.36);
  cyl(0.88, 0.85, 0.12, darkMetal, 1.58);
  cyl(0.89, 0.89, 0.02, violet, 1.5);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.85, 64), new THREE.MeshStandardMaterial({ color: 0x0c0e0d, roughness: 0.7 })); ring.position.z = 1.641; lens.add(ring);
  const marks = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#0c0e0d'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2);
    g.fillStyle = '#cfd8d3'; g.font = '600 17px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = 'VÉRTICE LENS · 50 mm 1:1.8 · Ø58 · VÉRTICE LENS · 50 mm 1:1.8 · Ø58 · ';
    const rr = 222; [...txt].forEach((ch, i) => { const a = -Math.PI / 2 + (i / txt.length) * Math.PI * 2; g.save(); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, -rr); g.restore(); });
  });
  ring.material = new THREE.MeshStandardMaterial({ map: marks, roughness: 0.6 });
  ring.geometry = new THREE.CircleGeometry(0.85, 64);
  ring.geometry.attributes.uv && ring.geometry.computeBoundingBox();
  [[0.62, 0.66, 0x2c312e, 1.645], [0.44, 0.47, 0x3a403d, 1.66]].forEach(([r0, r1, col, z]) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64), new THREE.MeshStandardMaterial({ color: col, metalness: 0.9, roughness: 0.3 })); m.position.z = z; lens.add(m); });
  glassMat = new THREE.MeshPhysicalMaterial({ color: 0x14302a, roughness: 0.03, metalness: 0.35, clearcoat: 1, iridescence: 0.9, iridescenceIOR: 1.6, sheen: 0, clearcoatRoughness: 0.02, envMapIntensity: 2.2, emissive: 0x4be39a, emissiveIntensity: 0 });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.7, 64, 32, 0, Math.PI * 2, 0, 0.64), glassMat);
  glass.rotation.x = Math.PI / 2; glass.position.z = 1.64 - 1.1 * Math.cos(0.64) + 0.0; glass.scale.set(1, 0.3, 1);
  glass.position.z = 1.64; lens.add(glass);
  glintMat = new THREE.MeshBasicMaterial({ color: 0xb9a6ff, transparent: true, opacity: 0.18 });
  const glint = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), glintMat); glint.position.set(-0.22, 0.22, 1.72); lens.add(glint);
  lensTip = new THREE.Object3D(); lensTip.position.z = 1.75; lens.add(lensTip);

  scene.add(camModel);
}

/* ───────── Layout ───────── */
let W = 1, H = 1, portrait = false;
const SLOTS_WIDE = [[-0.37, -0.14, -7], [0.37, -0.15, 6], [-0.4, 0.2, 4], [0.395, 0.19, -5], [-0.215, 0.29, -3], [0.225, 0.3, 7]];
const SLOTS_TALL = [[-0.31, 0.16, -6], [0, 0.145, 3], [0.31, 0.16, 6], [-0.31, 0.37, 5], [0, 0.355, -3], [0.31, 0.37, -6]];

function resize() {
  W = stage.clientWidth; H = stage.clientHeight; portrait = W / H < 0.9;
  if (renderer) { renderer.setSize(W, H, false); view.aspect = W / H; view.updateProjectionMatrix(); }
  needs = true;
}

// world units visible at z=0
const visH = () => 2 * view.position.z * Math.tan(THREE.MathUtils.degToRad(view.fov / 2));

/* ───────── Interaction ───────── */
let pX = 0, pY = 0, tpX = 0, tpY = 0, drag = 0, dragV = 0, dragging = false, downX = 0, moved = 0, kick = 0, lastFire = 0;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
stage.addEventListener('pointermove', e => {
  if (fine) { const r = stage.getBoundingClientRect(); tpX = (e.clientX - r.left) / r.width - 0.5; tpY = (e.clientY - r.top) / r.height - 0.5; }
  if (dragging) { const dx = e.clientX - downX; moved = Math.max(moved, Math.abs(dx)); dragV = dx * 0.006; drag += dragV; downX = e.clientX; }
});
canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; downX = e.clientX; canvas.setPointerCapture(e.pointerId); stage.classList.add('grabbing'); });
const endDrag = () => { if (!dragging) return; dragging = false; stage.classList.remove('grabbing'); if (moved < 6) fire(true); };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', () => { dragging = false; stage.classList.remove('grabbing'); });
stage.addEventListener('pointerleave', () => { tpX = 0; tpY = 0; });
canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(true); } });

function fire(manual) {
  const now = performance.now();
  kick = 1;
  // photosensitivity: at most one visible flash every 400ms
  if (!reduce && now - lastFire > 400) {
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    lastFire = now;
  }
  stage.classList.remove('shutter'); void stage.offsetWidth; stage.classList.add('shutter');
  if (manual && navigator.vibrate) navigator.vibrate(12);
}

/* ───────── Scroll progress ───────── */
let progress = 0, fired = 0, needs = true;
function readProgress() {
  if (root.classList.contains('rm')) return 0;
  const r = wrap.getBoundingClientRect();
  const total = wrap.offsetHeight - innerHeight;
  return clamp(-r.top / Math.max(1, total));
}
addEventListener('scroll', () => { needs = true; }, { passive: true });
addEventListener('resize', resize);

function setHud(i) {
  if (i < 0) { hud.classList.remove('on'); return; }
  const s = shots[i];
  hud.classList.add('on');
  hudNum.textContent = String(i + 1).padStart(2, '0');
  hudTitle.textContent = s.dataset.title;
  hudDesc.textContent = s.dataset.desc;
}

/* ───────── Frame ───────── */
const tmp = new THREE.Vector3();
let visible = true, last = performance.now(), t0 = performance.now();
new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);

function frame(now) {
  requestAnimationFrame(frame);
  if (!visible) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const p = readProgress(); progress = p;

  // shots fired
  const nowFired = SHOT_AT.filter(a => p >= a).length;
  if (nowFired > fired && !root.classList.contains('rm')) fire(false);
  if (nowFired !== fired) { fired = nowFired; setHud(fired - 1); }

  // hero copy + cue
  const introT = clamp(p / INTRO_END);
  heroCopy.style.opacity = String(1 - easeOut(clamp((p - 0.03) / 0.1)));
  heroCopy.style.transform = `translateY(${-40 * easeOut(clamp((p - 0.03) / 0.12))}px)`;
  heroCopy.style.visibility = p > 0.14 ? 'hidden' : 'visible';
  cue.style.opacity = String(1 - clamp(p / 0.04));
  const outro = easeInOut(clamp((p - 0.84) / 0.14));
  stage.style.setProperty('--outro', outro.toFixed(3));
  const isEnd = outro > 0.25;
  if (isEnd !== hud.classList.contains('end')) {
    hud.classList.toggle('end', isEnd);
    if (isEnd) { hud.classList.add('on'); hudNum.textContent = '06'; hudTitle.textContent = 'Seis formas de hacer crecer tu negocio'; hudDesc.textContent = 'Un solo equipo para la estrategia, el contenido y la publicidad.'; }
    else setHud(fired - 1);
  }

  // springs
  pX += (tpX - pX) * 0.07; pY += (tpY - pY) * 0.07;
  if (!dragging) { dragV *= 0.92; drag += dragV; drag *= 0.985; }
  kick = Math.max(0, kick - dt * 3.2);

  const vh = visH(), vw = vh * view.aspect;
  const tIntro = easeInOut(clamp((p - 0.04) / (INTRO_END - 0.04)));
  if (camModel) {
    // size
    const baseW = portrait ? Math.min(vw * 0.55, vh * 0.26) : Math.min(vw * 0.34, vh * 0.55);
    const s0 = (portrait ? Math.min(vw * 0.56, vh * 0.25) : Math.min(vw * 0.42, vh * 0.62)) / 3.3;
    const s1 = baseW / 3.3;
    const s = lerp(s0, s1, tIntro) * lerp(1, 0.82, outro);
    camModel.scale.setScalar(s);
    // position
    const x0 = portrait ? vw * 0.08 : vw * 0.22, y0 = portrait ? -vh * 0.25 : -vh * 0.02;
    const x1 = 0, y1 = portrait ? vh * 0.08 : -vh * 0.03;
    camModel.position.set(lerp(x0, x1, tIntro), lerp(y0, y1, tIntro) + Math.sin((now - t0) / 1400) * 0.06 * s, -kick * 0.5 * s);
    // rotation
    const sway = p > INTRO_END ? Math.sin((p - INTRO_END) * Math.PI * 5) * 0.16 * (1 - outro) : 0;
    const yaw = lerp(-0.62, 0, tIntro) + sway + outro * -0.45 + pX * 0.5 + drag;
    const pitch = lerp(0.2, 0.06, tIntro) + pY * 0.3 + kick * 0.08 + outro * 0.12;
    camModel.rotation.set(pitch, yaw, lerp(-0.05, 0, tIntro));
    glassMat.emissiveIntensity = kick * 1.4;
    glintMat.opacity = 0.18 + kick * 0.5;
    camModel.updateMatrixWorld(true);
    lensTip.getWorldPosition(tmp);
    flashLight.position.set(tmp.x, tmp.y, tmp.z + 1.5);
    flashLight.intensity = kick * kick * 60;
  }

  // lens on screen
  let lx = W / 2, ly = H / 2;
  if (camModel) { tmp.project(view); lx = (tmp.x * 0.5 + 0.5) * W; ly = (-tmp.y * 0.5 + 0.5) * H; }

  // photos
  const slots = portrait ? SLOTS_TALL : SLOTS_WIDE;
  if (!root.classList.contains('rm')) shots.forEach((el, i) => {
    const t = clamp((p - SHOT_AT[i]) / FLIGHT);
    if (t <= 0) { el.style.opacity = '0'; el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible';
    const e = easeOut(t);
    const [sx, sy, rot] = slots[i];
    const tx = lerp(lx, W / 2 + sx * W, e);
    const ty = lerp(ly, H / 2 + sy * H, e) - Math.sin(e * Math.PI) * H * 0.06;
    const sc = lerp(0.08, 1, e) * lerp(1, 0.94, outro);
    const r = lerp(0, rot, e) + (1 - e) * (i % 2 ? 18 : -18);
    el.style.opacity = String(clamp(t * 4));
    el.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%) rotate(${r}deg) scale(${sc})`;
    el.classList.toggle('landed', t >= 1);
  });

  if (renderer) renderer.render(scene, view);
}

/* ───────── Boot ───────── */
if (reduce) root.classList.add('rm');
resize();
requestAnimationFrame(frame);
root.classList.add('cam-ready');
