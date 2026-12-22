import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { POSTERS } from './posters.js';
import { SIGN, drawSign, ease, neonAt, span } from './sign.js';

// A shopping street at night. Shops stand every STEP metres along -x; the camera walks past them.
const STEP = 8;
const mix = (a, b, k) => a + (b - a) * k;

const canvasTexture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const signTexture = (text, color, on) => canvasTexture(...SIGN, (g) => drawSign(g, text, color, on));

const WET = {
  name: 'WetRoad',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 } },
  vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vP;void main(){vU=textureMatrix*vec4(position,1.);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float time;varying vec4 vU;varying vec3 vP;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 u=vU.xy/vU.w;vec2 g=vP.xz;float puddle=smoothstep(.42,.62,n(g*.55)*.7+n(g*1.7)*.3);float r=n(g*22.)-.5;
  vec2 d=vec2(r*.008,(n(g*vec2(9.,3.)+time*.6)-.5)*.03)*(1.3-puddle);vec3 c=vec3(0.);float w=0.;
  for(int i=-3;i<=3;i++){float k=1.-abs(float(i))/4.;c+=texture2D(tDiffuse,u+d+vec2(0.,float(i)*.011*(1.25-puddle))).rgb*k;w+=k;}c/=w;
  float far=smoothstep(26.,8.,abs(vP.x-cameraPosition.x));
  gl_FragColor=vec4(vec3(.012,.016,.026)+h(floor(g*60.))*.008+c*mix(.3,.85,puddle)*mix(.6,1.,far),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`,
};

export async function createStreet(canvas, { shops, assets = '/street/', still = false, reducedMotion = false, onSlow, onShop, onIndoors }) {
  await Promise.all([document.fonts.load('800 60px Alexandria', 'اسم'), document.fonts.load('800 60px Alexandria', 'Cart')]);
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: still, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070a14');
  scene.fog = new THREE.FogExp2('#0a0f1e', 0.022);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);

  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const loader = new THREE.TextureLoader();
  const loads = [];
  const picture = (name) => {
    let t;
    loads.push(new Promise((done) => { t = loader.load(`${assets}${name}.webp`, () => { if (!still) renderer.initTexture(t); done(); }, undefined, done); }));
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  const lambert = (o) => new THREE.MeshLambertMaterial(o);
  const basic = (o) => new THREE.MeshBasicMaterial(o);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const plane = (w, h) => new THREE.PlaneGeometry(w, h);
  const put = (geometry, material, x, y, z, parent = scene) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); parent.add(m); return m; };

  // Everything that never moves is collected here and drawn as one mesh.
  const solid = [];
  const tint = (g, color) => {
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    return g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  };
  const block = (w, h, d, x, y, z, color) => solid.push(tint(box(w, h, d).translate(x, y, z), color));

  scene.add(new THREE.HemisphereLight('#7f9ae0', '#2a2c3a', 1.5));
  const moon = new THREE.DirectionalLight('#9db6f2', 0.95);
  moon.position.set(6, 14, 12);
  scene.add(moon, moon.target);
  const glowMap = canvasTexture(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    [[0, '#fff'], [0.18, '#ffffff88'], [0.5, '#ffffff1c'], [1, '#fff0']].forEach(([at, c]) => r.addColorStop(at, c));
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  const glow = (color, size, x, y, z, parent = scene) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    s.scale.set(size, size, 1); s.position.set(x, y, z); parent.add(s);
    return s;
  };

  /* Buildings */
  const PLASTER = ['#8a7f73', '#7b8288', '#93806a', '#77736e', '#86796f'];
  const facade = (base) => canvasTexture(1024, 1280, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '0,0,0' : '255,240,220'},${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 160, 2 + rnd() * 40); }
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const x = 90 + col * 310, y = 90 + row * 420, lit = rnd() > 0.55;
      g.fillStyle = '#2b2620'; g.fillRect(x - 14, y - 14, 248, 298);
      g.fillStyle = lit ? ['#ffcf83', '#ffdfae', '#bfe0ff'][Math.floor(rnd() * 3)] : '#0d1320'; g.fillRect(x, y, 220, 270);
      if (lit) { g.fillStyle = '#7a3f2255'; g.fillRect(x, y, 60 + rnd() * 50, 270); g.fillRect(x + 160, y, 60, 270); }
      else { g.fillStyle = '#4a5a4c'; for (let k = 0; k < 18; k++) g.fillRect(x, y + k * 15, rnd() > 0.5 ? 220 : 110, 9); }
      g.fillStyle = '#2b2620'; g.fillRect(x + 106, y, 8, 270);
    }
  });
  const walls = PLASTER.map((c) => lambert({ map: facade(c) }));
  const count = shops.length + 4, first = 2 * STEP, last = first - (count - 1) * STEP, middle = (first + last) / 2, length = count * STEP + 24;
  for (let i = 0; i < count; i++) {
    const x = first - i * STEP, tone = PLASTER[i % 5];
    put(plane(STEP, 10), walls[i % 5], x, 9.4, 0);
    block(STEP, 0.32, 0.5, x, 4.45, 0.1, '#6d6a66');
    block(1.4, 4.4, 0.5, x - STEP / 2 + 0.7, 2.2, -0.1, tone); block(1.4, 4.4, 0.5, x + STEP / 2 - 0.7, 2.2, -0.1, tone);
    for (const floor of [6.05, 9.3]) {
      const bx = x + (rnd() > 0.5 ? 2.2 : -2.2) * (rnd() > 0.3 ? 1 : 0);
      block(2.6, 0.14, 1, bx, floor, 0.5, '#6d6a66');
      for (let k = 0; k <= 12; k++) block(0.035, 0.85, 0.035, bx - 1.25 + k * 0.208, floor + 0.45, 0.97, '#1b2029');
      block(2.6, 0.06, 0.06, bx, floor + 0.9, 0.97, '#1b2029');
      if (rnd() > 0.4) ['#c2504a', '#e6e1d6', '#3f74a8', '#d9a441', '#6a8f6b'].forEach((c, k) => { if (rnd() > 0.25) block(0.36, 0.5 + rnd() * 0.3, 0.02, bx - 1 + k * 0.5, floor + 0.5, 1.12, c); });
      block(0.9, 0.6, 0.4, bx > x ? bx - 2.3 : bx + 2.3, floor + 0.6, 0.25, '#b9bcbc');
    }
  }
  block(length, 0.14, 1.5, middle, -0.03, 0.75, '#4d5058');
  for (let i = 0; i < length; i++) block(1, 0.15, 0.14, middle - length / 2 + i + 0.5, -0.02, 1.52, i % 2 ? '#c9c4b8' : '#23262c');

  /* Street lamps: three real lights that move to the nearest posts */
  const posts = [];
  for (let x = first - 11.7; x > last - 6; x -= 2 * STEP) {
    posts.push(x);
    block(0.12, 6, 0.12, x, 3, 1.3, '#1b2029'); block(0.1, 0.08, 1.3, x, 6, 1.9, '#1b2029');
    glow('#ffb35c', 5, x, 5.85, 2.5); glow('#fff0d0', 0.9, x, 5.85, 2.5);
  }
  const lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffae5a', 16, 13, 1.6); scene.add(l); return l; });
  const cable = new THREE.LineBasicMaterial({ color: '#05070c' });
  for (let a = last - 4; a < first; a += 5) {
    const y = 7 + rnd() * 5, b = a + 7 + rnd() * 8;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, y, 0.3), new THREE.Vector3((a + b) / 2, y - 1.6, 1.6 + rnd()), new THREE.Vector3(b, y + rnd(), 0.3));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(20)), cable));
  }

  /* Shops */
  const shutter = canvasTexture(1024, 640, (g, w, h) => {
    for (let y = 0; y < h; y += 20) { const s = g.createLinearGradient(0, y, 0, y + 20); [[0, '#8f99a3'], [0.45, '#5f6871'], [0.9, '#2e343b'], [1, '#15181c']].forEach(([at, c]) => s.addColorStop(at, c)); g.fillStyle = s; g.fillRect(0, y, w, 20); }
    for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '110,62,30' : '20,22,26'},${rnd() * 0.22})`; g.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 60, 4 + rnd() * 90); }
    g.fillStyle = '#23282e'; g.fillRect(w / 2 - 55, h - 60, 110, 30);
  });
  const spillMap = canvasTexture(8, 256, (g) => { const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#fff'); s.addColorStop(1, '#fff0'); g.fillStyle = s; g.fillRect(0, 0, 8, 256); });
  const card = (poster, x, y, z, turn, parent) => {
    const p = new THREE.Group();
    p.position.set(x, y, z); p.rotation.y = turn; parent.add(p);
    put(box(1.18, 1.58, 0.05), basic({ color: '#fff' }), 0, 0, -0.03, p);
    put(plane(1.1, 1.47), basic({ map: canvasTexture(440, 588, poster), toneMapped: false }), 0, 0, 0.01, p);
  };
  // The visitor's shop is a real room, lit by real lights, because the camera goes in.
  const visitorRoom = (g) => {
    const D = 9, wall = lambert({ color: '#f3e6cf', side: THREE.DoubleSide }), strip = basic({ color: '#fff3d9' }), dark = lambert({ color: '#1b2333' });
    put(plane(5.1, D), lambert({ color: '#b98a5a' }), 0, 0.02, -D / 2, g).rotation.x = -Math.PI / 2;
    put(plane(5.1, D), wall, 0, 3.15, -D / 2, g).rotation.x = Math.PI / 2;
    put(plane(D, 3.15), wall, -2.55, 1.575, -D / 2, g).rotation.y = Math.PI / 2;
    put(plane(D, 3.15), wall, 2.55, 1.575, -D / 2, g).rotation.y = -Math.PI / 2;
    put(plane(5.1, 3.15), dark, 0, 1.575, -D, g);
    const slats = new THREE.InstancedMesh(box(0.07, 3.15, 0.05), lambert({ color: '#33405c' }), 25), at = new THREE.Matrix4();
    for (let i = 0; i < 25; i++) slats.setMatrixAt(i, at.makeTranslation(-2.45 + i * 0.204, 1.575, -D + 0.03));
    g.add(slats);
    for (const x of [-1.3, 1.3]) put(box(0.08, 0.04, D - 1), strip, x, 3.1, -D / 2, g);
    for (const z of [-3, -5.2]) for (const x of [-0.75, 0.75]) { put(box(0.015, 0.4, 0.015), dark, x, 2.98, z, g); put(new THREE.SphereGeometry(0.13, 20, 14), strip, x, 2.72, z, g); glow('#ffd59a', 1.1, x, 2.72, z, g); }
    for (const x of [-1.35, 1.35]) {
      put(box(0.85, 0.5, 1.5), lambert({ color: '#e9dcc4' }), x, 0.27, -4.6, g);
      ['#1b2333', '#c9543f', '#c7f36b', '#f4b8cd'].forEach((c, k) => put(box(0.5 - (k % 2) * 0.1, 0.13, 0.32), lambert({ color: c }), x + (k % 2 ? 0.05 : -0.04), 0.6 + (k > 1 ? 0.13 : 0), -5 + (k % 2) * 0.75, g));
    }
    POSTERS.forEach((poster, i) => { const left = i < 4; card(poster, left ? -2.45 : 2.45, 1.65, -1.5 - (i % 4) * 1.75, left ? Math.PI / 2 : -Math.PI / 2, g); });
    put(box(2.6, 0.95, 0.7), dark, 0, 0.475, -7.4, g); put(box(2.7, 0.06, 0.8), lambert({ color: '#c89b66' }), 0, 0.97, -7.4, g);
  };
  // The other rooms are only seen from the pavement: painted light, no real lamps.
  const paintedRoom = (g, color, neon) => {
    const parts = [], piece = (geometry, c, x, y, z, turn = 0) => parts.push(tint(geometry.rotateX(turn).translate(x, y, z), c));
    const base = new THREE.Color(color), shade = (k) => `#${base.clone().lerp(new THREE.Color(k > 0 ? '#fff4dc' : '#05070c'), Math.abs(k)).getHexString()}`, D = 3.4;
    const wall = basic({ map: canvasTexture(64, 256, (c, w, h) => { const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, shade(0.55)); s.addColorStop(0.45, shade(0.12)); s.addColorStop(1, shade(-0.3)); c.fillStyle = s; c.fillRect(0, 0, w, h); }), side: THREE.DoubleSide });
    put(plane(5.1, 3.15), wall, 0, 1.575, -D, g);
    put(plane(D, 3.15), wall, -2.55, 1.575, -D / 2, g).rotation.y = Math.PI / 2; put(plane(D, 3.15), wall, 2.55, 1.575, -D / 2, g).rotation.y = -Math.PI / 2;
    piece(plane(5.1, D), shade(-0.1), 0, 0.02, -D / 2, -Math.PI / 2); piece(plane(5.1, D), shade(0.7), 0, 3.15, -D / 2, Math.PI / 2);
    for (const y of [1.0, 2.05]) {
      piece(box(4.5, 0.07, 0.42), shade(0.5), 0, y, -D + 0.24);
      for (let i = 0; i < 7; i++) { const w = 0.3 + rnd() * 0.22, h = 0.28 + rnd() * 0.4; piece(box(w, h, 0.28), [neon, '#fff4dc', shade(0.35), '#101828'][Math.floor(rnd() * 4)], -1.95 + i * 0.65, y + 0.04 + h / 2, -D + 0.26); }
    }
    piece(box(2.3, 0.9, 0.6), '#101828', 0, 0.45, -1.5); piece(box(2.4, 0.06, 0.7), neon, 0, 0.93, -1.5);
    for (const x of [-1.4, 0, 1.4]) { piece(new THREE.SphereGeometry(0.12, 16, 12), '#fff3d9', x, 2.72, -1.5); glow('#ffdca6', 1.2, x, 2.72, -1.5, g); }
    put(mergeGeometries(parts), basic({ vertexColors: true }), 0, 0, 0, g);
  };
  const units = shops.map((shop, i) => {
    const g = new THREE.Group(), x = -STEP * i;
    g.position.x = x; scene.add(g);
    block(5.3, 1.15, 0.35, x, 3.72, 0.2, '#262c37'); block(0.14, 3.2, 0.4, x - 2.6, 1.6, 0.1, '#262c37'); block(0.14, 3.2, 0.4, x + 2.6, 1.6, 0.1, '#262c37');
    const off = put(plane(5, 1.04), basic({ map: signTexture(shop.sign, shop.color, false), transparent: true }), 0, 3.72, 0.39, g);
    const on = put(plane(5, 1.04), basic({ map: signTexture(shop.sign, shop.color, true), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 0, 3.72, 0.41, g);
    const map = shutter.clone(); map.wrapT = THREE.RepeatWrapping;
    const door = put(plane(5.1, 3.15), lambert({ map }), 0, 1.575, 0.06, g);
    const halo = glow(shop.color, 9, 0, 3.7, 0.7, g);
    const spill = put(plane(5.4, 5), basic({ map: spillMap, color: '#ffe2b0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0.045, 2.55, g);
    spill.rotation.x = -Math.PI / 2;
    const inside = new THREE.Group(); g.add(inside);
    let inner = null, screen = null;
    if (shop.id === 'mine') {
      visitorRoom(inside);
      inner = put(plane(4.6, 0.96), basic({ map: on.material.map, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false, depthWrite: false }), 0, 2.05, -8.9, inside);
    } else if (shop.window) {
      put(plane(5.1, 3.15), basic({ color: shop.color }), 0, 1.575, -0.35, inside);
      put(plane(4.6, 2.85), basic({ map: picture(shop.window), toneMapped: false, color: '#e8e8e8' }), 0, 1.6, -0.25, inside);
      if (shop.film && !still) {
        const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none' }), map = new THREE.VideoTexture(video);
        map.colorSpace = THREE.SRGBColorSpace;
        screen = put(plane(4.6, 2.85), basic({ map, toneMapped: false, color: '#e8e8e8', transparent: true, opacity: 0 }), 0, 1.6, -0.24, inside);
        screen.visible = false; screen.userData = { video, src: shop.film };
      }
    } else if (shop.room) paintedRoom(inside, shop.room, shop.color);
    return { shop, x, off, on, door, map, halo, spill, inside, inner, screen, color: new THREE.Color(shop.color), t: 0, neon: 0, open: 0 };
  });
  for (const x of [first, first / 2, last + STEP, last]) {
    block(5.3, 1.15, 0.35, x, 3.72, 0.2, '#262c37');
    put(plane(5, 1.04), basic({ map: signTexture('للإيجار', '#fff', false), transparent: true }), x, 3.72, 0.39);
    put(plane(5.1, 3.15), lambert({ map: shutter }), x, 1.575, 0.06);
  }
  put(mergeGeometries(solid), lambert({ vertexColors: true }), 0, 0, 0);

  const shopLight = new THREE.PointLight('#ffd9a0', 0, 16, 1.4), roomLight = new THREE.PointLight('#fff0d8', 0, 14, 1), neonLight = new THREE.PointLight('#fff', 0, 14, 1.5);
  roomLight.position.set(0, 2.5, -4);
  scene.add(shopLight, roomLight, neonLight);

  const mirror = small ? 384 : 768;
  const road = new Reflector(plane(length, 24), { textureWidth: mirror, textureHeight: mirror, shader: WET, multisample: 0 });
  road.rotation.x = -Math.PI / 2; road.position.set(middle, 0, 13.2); scene.add(road);

  const DROPS = small ? 380 : 700, rainAt = new Float32Array(DROPS * 6);
  const drops = Array.from({ length: DROPS }, () => [(rnd() - 0.5) * 22, rnd() * 11, rnd() * 12, 9 + rnd() * 5]);
  const rainShape = new THREE.BufferGeometry();
  rainShape.setAttribute('position', new THREE.BufferAttribute(rainAt, 3));
  const rain = new THREE.LineSegments(rainShape, new THREE.LineBasicMaterial({ color: '#a9c2ee', transparent: true, opacity: 0.22 }));
  rain.frustumCulled = false; rain.layers.set(1); camera.layers.enable(1); scene.add(rain); // layer 1 is left out of the reflection

  /* State */
  const mine = units[0];
  let place = 0, walked = 0, speed = 0, opened = false, enter = 0, indoors = false, pointer = 0, clock = 0, tall = false, running = false, frame = 0, before = 0;
  // Sharpness steps down until frames keep up; the reflection shrinks with it.
  const LEVELS = small ? [[1.5, 384], [1.2, 320], [1, 256], [0.75, 192]] : [[1.75, 768], [1.35, 512], [1, 384], [0.75, 256]];
  let level = 0, slowFrames = 0, verySlow = 0, frames = 0;

  function dress(u) {
    u.on.material.opacity = u.neon * (0.96 + Math.sin(clock * 40 + u.x) * 0.02); u.off.material.opacity = 1 - u.neon * 0.8;
    u.halo.material.opacity = u.neon * 0.5; u.spill.material.opacity = u.open * 0.5; u.halo.visible = u.neon > 0; u.spill.visible = u.open > 0;
    const k = Math.max(0.001, 1 - u.open);
    u.door.visible = k > 0.002; u.door.scale.y = k; u.door.position.y = 3.15 - 1.575 * k; u.map.repeat.y = k; u.inside.visible = u.open > 0;
    if (u.inner) u.inner.material.opacity = u.open;
  }
  // Only the store in front of the visitor plays, and its film is fetched when they first stop there.
  let showing = -1;
  function film() {
    units.forEach(({ screen }, i) => {
      if (!screen) return;
      const { video, src } = screen.userData;
      if (i !== showing || !running) { video.pause(); return; }
      if (!video.src) video.src = src;
      video.play().catch(() => {}); // power saving can refuse: the picture behind stays
    });
  }
  function draw(dt) {
    clock += dt;
    road.material.uniforms.time.value = clock;
    if (reducedMotion || still) walked = place;
    else { // A critically damped spring: the camera speeds up and slows down, never jumps, however the wheel jumps.
      const w = 8, gap = walked - place, push = (speed + w * gap) * dt, fade = Math.exp(-w * dt);
      walked = place + (gap + push) * fade; speed = (speed - w * push) * fade;
    }
    // Outside the visitor's shop as soon as they start walking.
    const wantIn = opened && place < 0.12;
    if (opened) { if (!mine.t) onShop?.(true); mine.t += dt; }
    if (!wantIn) enter = Math.max(0, enter - dt / 1.1);
    else if (mine.t > 2.2) enter = Math.min(1, enter + dt / 4);
    if (reducedMotion) enter = wantIn ? 1 : 0;
    if (enter > 0.6 !== indoors) { indoors = !indoors; onIndoors?.(indoors); }
    const home = tall ? 14.5 : 13.6, look = tall ? 1.4 : 2.5, inside = tall ? 2.6 : -0.1, k = ease(enter);
    const x = -walked * STEP;
    let close = units[0];
    for (const u of units) {
      const away = Math.abs(u.x - x);
      if (away < Math.abs(close.x - x)) close = u;
      if (u !== mine && !still && away < 8.4) { if (!u.t && dt) onShop?.(false); u.t += dt; }
      const t = reducedMotion && u.t > 0 ? 9 : u.t;
      if (!still) { u.neon = u === mine ? neonAt(t) : neonAt(t * 1.4); u.open = u === mine ? span(t, 1.3, 3.2) : span(t, 0.45, 1.6); }
      u.door.parent.visible = away < 22;
      dress(u);
      if (u.screen) { const m = u.screen.material, ready = u.screen.userData.video.currentTime > 0; m.opacity = ready ? Math.min(1, m.opacity + dt * 3) : 0; u.screen.visible = m.opacity > 0; }
    }
    const near = Math.max(0, 1 - Math.abs(close.x - x) / 5);
    neonLight.color.copy(close.color); neonLight.position.set(close.x, 3.8, 1.8); neonLight.intensity = close.neon * 13 * near;
    shopLight.position.set(close.x, 2.2, 1.4); shopLight.intensity = close.open * 20 * near;
    roomLight.intensity = Math.abs(x) < 16 ? 0.5 + mine.open * 11 : 0; // never .visible: a change in the number of lights rebuilds every shader
    const nearest = [...posts].sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
    lamps.forEach((l, i) => { l.visible = nearest[i] !== undefined; if (l.visible) l.position.set(nearest[i], 5.6, 2.8); });
    moon.position.x = x + 6; moon.target.position.x = x;
    const sway = pointer * mix(0.9, tall ? 0 : 0.5, k);
    camera.position.set(x + sway, mix(1.9, 1.65, k), mix(home, inside, k));
    camera.lookAt(x - (tall ? 0 : pointer * 1.5 * k), mix(look, 1.75, k), mix(-2, -8, k));
    rain.visible = camera.position.z > 2 && !reducedMotion;
    if (rain.visible) {
      drops.forEach((d, i) => { d[1] -= d[3] * dt; if (d[1] < 0) d[1] = 11; const X = d[0] + x, Z = d[2] + 0.4; rainAt.set([X, d[1], Z, X + 0.02, d[1] + 0.34, Z], i * 6); });
      rainShape.attributes.position.needsUpdate = true;
    }
    road.visible = camera.position.z > 1.2; // indoors the road is behind the camera, so its reflection is not drawn
    renderer.render(scene, camera);
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    tall = w < h;
    renderer.setPixelRatio(still ? 1 : Math.min(window.devicePixelRatio, LEVELS[level][0], Math.sqrt(2.6e6 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = tall ? 52 : 45;
    camera.setViewOffset(w, h, 0, h * (tall ? 0.1 : 0.09), w, h);
    camera.updateProjectionMatrix();
  }
  // Drops detail as soon as frames run late; if that is not enough, the page switches to still pictures.
  function measure(ms) {
    if (++frames < 20) return;
    if (ms > 21) slowFrames++;
    if (ms > 34) verySlow++;
    if (frames < 65) return;
    if (slowFrames > 18 && level < LEVELS.length - 1) { level++; road.getRenderTarget().setSize(LEVELS[level][1], LEVELS[level][1]); size(); }
    else if (verySlow > 27) { onSlow?.(); return; }
    frames = 10; slowFrames = verySlow = 0;
  }
  function loop(now) {
    if (!running) return;
    frame = requestAnimationFrame(loop);
    if (before) { const ms = now - before; if (ms < 400) measure(ms); draw(Math.min(0.05, ms / 1000)); }
    before = now;
  }
  const observer = new ResizeObserver(() => { size(); if (!running) draw(0); });
  size();
  observer.observe(canvas);
  // Shaders and pictures reach the graphics chip now, not the first time a shop comes into view.
  if (!still) {
    const maps = new Set();
    scene.traverse((o) => { if (o.material?.map && !o.material.map.isVideoTexture) maps.add(o.material.map); });
    maps.forEach((t) => { if (t.image?.complete !== false && t.image) renderer.initTexture(t); });
    await renderer.compileAsync(scene, camera);
    draw(0);
    const hidden = [], culled = [];
    scene.traverse((o) => { if (!o.visible) hidden.push(o); if (o.frustumCulled) culled.push(o); o.visible = true; o.frustumCulled = false; });
    renderer.render(scene, camera);
    hidden.forEach((o) => { o.visible = false; }); culled.forEach((o) => { o.frustumCulled = true; });
    draw(0);
  }

  return {
    loaded: () => Promise.all(loads),
    step: draw,
    setPlace(p) { place = Math.max(0, Math.min(units.length - 1, p)); },
    setPointer(p) { pointer = p; },
    setSign(text, color, lit = true) {
      if (!lit) { const was = mine.off.material.map; mine.off.material.map = signTexture(text, color, false); was.dispose(); return; }
      const old = [mine.off.material.map, mine.on.material.map];
      mine.off.material.map = signTexture(text, color, false); mine.on.material.map = signTexture(text, color, true); mine.inner.material.map = mine.on.material.map;
      mine.halo.material.color.set(color); mine.color.set(color);
      old.forEach((t) => t.dispose());
    },
    open() { opened = true; },
    playFilm(i) { if (i !== showing) { showing = i; film(); } },
    show(i, { neon = 1, open = 1 } = {}) { units.forEach((u, n) => { u.neon = n === i ? neon : 0; u.open = n === i ? open : 0; }); place = i; },
    run(on) { if (on === running) return; running = on; before = 0; film(); if (on) frame = requestAnimationFrame(loop); else cancelAnimationFrame(frame); },
    destroy() {
      running = false; cancelAnimationFrame(frame); observer.disconnect(); film();
      scene.traverse((o) => { o.geometry?.dispose(); [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); }); });
      road.dispose(); renderer.dispose();
    },
  };
}
