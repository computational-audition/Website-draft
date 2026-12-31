// The playable island: five figures pick fruit, which grows back only while enough is left.
// You steer the yellow one. The other four follow simple rules in your browser.
import * as T from 'three';
import {stage, calm, ease, bodyShape} from './lib.js';

const COLORS = ['#f9b233', '#1f9fe0', '#d8443a', '#22a05a', '#6d5bd0'], MAX = 18, SHORE = 7, $ = id => document.getElementById(id);
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }, mix = (a, b, t) => a + (b - a) * t;
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ease(x - i), v = ease(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const ground = (x, z) => { const edge = ease((10 - Math.hypot(x, z) - (noise(x * .5 + 9, z * .5) - .5) * 2.2) / 2.6); return -1.1 + 1.45 * edge + (noise(x * .45, z * .45) - .5) * .8 * edge; };

// ---------- the look
const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const fade = (g, gradient, stops, w, h) => { stops.forEach(([at, color]) => gradient.addColorStop(at, color)); g.fillStyle = gradient; g.fillRect(0, 0, w, h); };
const std = (color, more = {}) => new T.MeshStandardMaterial({color, roughness: .85, flatShading: true, ...more});
const mesh = (geometry, material, x, y, z, size = 1) => { const o = new T.Mesh(geometry, material); o.position.set(x, y, z); size.length ? o.scale.set(...size) : o.scale.setScalar(size); o.castShadow = o.receiveShadow = true; return o; };

function person(color) {
  const g = new T.Group(), skin = new T.MeshStandardMaterial({color, roughness: .42}), dark = new T.MeshStandardMaterial({color: '#1d1d1f', roughness: .3});
  g.head = mesh(new T.SphereGeometry(.29, 32, 24), skin, 0, 1, 0); g.add(mesh(bodyShape(undefined, 36), skin, 0, 0, 0), g.head);
  for (const side of [-1, 1]) g.add(mesh(new T.SphereGeometry(.042, 12, 10), dark, side * .1, 1.04, .265)); return g;
}

function scenery(scene) {
  scene.background = paint(4, 256, g => fade(g, g.createLinearGradient(0, 0, 0, 256), [[0, '#86afd9'], [.09, '#c9d3dc'], [.17, '#f3cfb1'], [1, '#f3cfb1']], 4, 256)); scene.fog = new T.Fog('#f3cfb1', 26, 105);
  scene.add(new T.HemisphereLight('#cfe3ff', '#b98d6a', 1.5)); const sun = new T.DirectionalLight('#ffd6a0', 3.6); sun.position.set(-11, 13, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, {left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 42}); scene.add(sun);
  const sea = mesh(new T.PlaneGeometry(260, 260), new T.MeshStandardMaterial({color: '#3f97a8', roughness: .22, metalness: .1}), 0, -.62, 0); sea.rotation.x = -Math.PI / 2; sea.castShadow = false; scene.add(sea);
  // the island: sand at the shore, then grass
  let plane = new T.PlaneGeometry(27, 27, 84, 84).rotateX(-Math.PI / 2), p = plane.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  plane = plane.toNonIndexed(); p = plane.attributes.position; const colors = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; c.set(y < -.28 ? '#ecd3a1' : y < .12 ? '#a8bd62' : '#7fae58').offsetHSL(0, 0, (hash(p.getX(i), p.getZ(i)) - .5) * .035); for (let j = 0; j < 3; j++) c.toArray(colors, (i + j) * 3); }
  plane.setAttribute('color', new T.BufferAttribute(colors, 3)); plane.computeVertexNormals(); const land = mesh(plane, std('#fff', {vertexColors: true, roughness: .95}), 0, 0, 0); land.castShadow = false; scene.add(land);
  const leaves = ['#e98a7d', '#f0a45c', '#5f9a5b', '#7eb06a', '#f2b9b2'].map(k => std(k)), bark = std('#7b5642'), stone = std('#b9b1ab'), hill = std('#8c93ac'), puff = std('#fff4ea', {flatShading: false, emissive: '#e8b99a', emissiveIntensity: .25}), ico = new T.IcosahedronGeometry(1, 1), trunk = new T.CylinderGeometry(.09, .16, 1.5, 7);
  const trees = [[-6.6, -3.4, 1.25, 0], [-5, -5.6, 1.05, 1], [-7.4, .4, .9, 2], [-2.4, -7, 1.3, 3], [.6, -7.6, 1.05, 4], [3.4, -6.6, 1.35, 0], [6, -4.8, 1.1, 2], [7.4, -1.6, 1.15, 1], [7, 1.8, .85, 3], [-6.4, 3.8, .8, 4], [-1.2, -3.4, .95, 1], [4, -1.4, .8, 4]];
  trees.forEach(([x, z, size, k], i) => { const g = new T.Group(), leaf = leaves[k]; g.position.set(x, ground(x, z) - .05, z); g.scale.setScalar(size); g.rotation.y = i * 1.7; g.add(mesh(trunk, bark, 0, .75, 0), mesh(ico, leaf, 0, 1.95, 0, [.88, .82, .88]), mesh(ico, leaf, .48, 1.6, .2, .52), mesh(ico, leaf, -.42, 1.7, -.22, .56), mesh(ico, leaf, .05, 2.5, .05, .5)); scene.add(g); });
  [[-3.6, 5.6, .5], [-3, 6.1, .3], [5.4, 4.6, .55], [2, -5.2, .4], [-8, -1.8, .5], [8.2, .4, .38]].forEach(([x, z, s]) => scene.add(mesh(ico, stone, x, ground(x, z) + s * .2, z, [s, s * .75, s * .9])));
  [[-34, -46, 13], [-20, -56, 17], [2, -60, 12], [19, -54, 18], [38, -44, 13]].forEach(([x, z, s], i) => { const o = mesh(new T.ConeGeometry(1, 1, 7, 1), hill, x, s * .22 - .6, z, [s, s * .6, s]); o.rotation.y = i; o.castShadow = false; scene.add(o); });
  const clouds = [[-15, 9.5, -26, 1.3], [4, 11.5, -32, 1.7], [18, 8.6, -25, 1.1]].map(([x, y, z, s]) => { const g = new T.Group(); [[0, 0, 1], [1.2, -.12, .78], [-1.2, -.16, .7], [.45, .42, .74]].forEach(([a, b, r]) => { const o = mesh(new T.SphereGeometry(1, 20, 14), puff, a, b, 0, [r, r * .68, r * .7]); o.castShadow = false; g.add(o); }); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); return g; });
  return {land, trees, clouds};
}

// ---------- the rules
stage('island', cv => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1.6, .1, 140), {land, trees, clouds} = scenery(scene);
  const fruit = [], gold = new T.MeshStandardMaterial({color: '#ffc247', emissive: '#ff9a1f', emissiveIntensity: .85, roughness: .3}), ball = new T.SphereGeometry(.17, 20, 16);
  const glow = new T.SpriteMaterial({map: paint(64, 64, g => fade(g, g.createRadialGradient(32, 32, 0, 32, 32, 32), [[0, 'rgba(255,226,140,.9)'], [.35, 'rgba(255,186,80,.35)'], [1, 'rgba(255,170,60,0)']], 64, 64)), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .6});
  const spot = () => { for (;;) { const a = Math.random() * 6.283, r = 1 + Math.sqrt(Math.random()) * 5.2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!trees.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 1.1)) return [x, z]; } };
  const grow = () => { const [x, z] = spot(), g = new T.Group(), light = new T.Sprite(glow); light.scale.setScalar(.95); g.add(mesh(ball, gold, 0, 0, 0), light); g.position.set(x, 0, z); g.age = 0; g.phase = Math.random() * 6; scene.add(g); fruit.push(g); };
  for (let i = 0; i < 14; i++) grow();
  // `hold` is how full the island must be before a simulated figure picks
  const who = COLORS.map((color, i) => { const g = person(color), a = i / 5 * 6.283 + .5; g.position.set(Math.cos(a) * 3.4, 0, Math.sin(a) * 3.1 + .6); scene.add(g); return Object.assign(g, {to: null, goal: null, score: 0, hop: 0, wait: i * .5, pace: i ? 1.7 + i * .12 : 3.5, hold: [0, .5, .2, .6, .4][i]}); }), me = who[0];
  const ring = new T.Mesh(new T.TorusGeometry(.52, .035, 10, 48).rotateX(Math.PI / 2), new T.MeshBasicMaterial({color: '#fff'})); scene.add(ring);
  const scores = $('islandscores'); scores.innerHTML = who.map((g, i) => `<li><i style="background:${COLORS[i]}"></i>${i ? '' : 'You '}<b>0</b></li>`).join('') + '<li>Fruit left <u><em></em></u></li>'; const numbers = scores.querySelectorAll('b'), left = scores.querySelector('em');
  const count = () => { who.forEach((g, i) => { numbers[i].textContent = g.score; }); left.style.width = 100 * fruit.length / MAX + '%'; $('islandnews').textContent = fruit.length < 5 ? 'Nearly picked bare. Will anyone wait?' : ''; }; count();

  const KEYS = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}, held = new Set(), ray = new T.Raycaster(); let self;
  const wander = (g, d) => {
    if ((g.wait -= d) > 0 || (g.to && g.goal && fruit.includes(g.goal))) return;
    const near = fruit.length / MAX > g.hold && fruit.filter(f => !who.some(o => o !== g && o.goal === f)).sort((a, b) => a.position.distanceTo(g.position) - b.position.distanceTo(g.position))[0];
    if (near) { g.goal = near; g.to = [near.position.x, near.position.z]; } else if (!g.to) { g.goal = null; g.to = spot(); }
  };
  const move = (g, i, d, time) => {
    const at = g.position; let speed = 0;
    if (g.to) { const dx = g.to[0] - at.x, dz = g.to[1] - at.z, far = Math.hypot(dx, dz); if (far < .12) { g.to = null; g.wait = .3 + Math.random(); } else { speed = Math.min(1, far * 2.5); at.x += dx / far * g.pace * speed * d; at.z += dz / far * g.pace * speed * d; const turn = Math.atan2(dx, dz) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, d * 9); } }
    for (const o of who) if (o !== g) { const x = at.x - o.position.x, z = at.z - o.position.z, gap = Math.hypot(x, z); if (gap < .85 && gap > .01) { at.x += x / gap * d * 1.6; at.z += z / gap * d * 1.6; } }
    g.hop = Math.max(0, g.hop - d * 2.2); const step = Math.abs(Math.sin(time * 9 + i)) * speed; at.y = ground(at.x, at.z) + step * .13 + Math.sin(g.hop * Math.PI) * .55; g.scale.set(1 + (1 - step) * .025 * speed, 1 - (1 - step) * .06 * speed, 1); g.head.position.y = 1 + Math.sin(time * 2 + i) * .018 + step * .04;
  };
  const pick = g => { const k = fruit.findIndex(f => f.age > .6 && Math.hypot(f.position.x - g.position.x, f.position.z - g.position.z) < .55); if (k < 0) return false; scene.remove(fruit[k]); fruit.splice(k, 1); g.score++; g.hop = 1; if (g !== me) { g.to = g.goal = null; g.wait = .5 + Math.random() * 1.2; } return true; };

  cv.addEventListener('click', e => { const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.x) / b.width * 2 - 1, 1 - (e.clientY - b.y) / b.height * 2), cam); const hit = ray.intersectObject(land)[0]; if (!hit) return; const {x, z} = hit.point, k = Math.min(1, SHORE / Math.hypot(x, z)); me.to = [x * k, z * k]; self.start(); });
  cv.addEventListener('keydown', e => { if (KEYS[e.key] && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); held.add(e.key); self.start(); } }); cv.addEventListener('keyup', e => held.delete(e.key)); cv.addEventListener('blur', () => held.clear());

  let time = 0, spare = 0; const look = new T.Vector3(0, .6, 0);
  // with reduced motion the island stands still until you walk
  return self = {scene, cam, tone: true, live: !calm, settle: 1, tick(d, aspect) {
    time += d; let changed = false; if ((spare += d * .16 * fruit.length * (1 - fruit.length / MAX)) > 1) { spare--; grow(); changed = true; }
    if (held.size) { let x = me.position.x, z = me.position.z; held.forEach(k => { x += KEYS[k][0]; z += KEYS[k][1]; }); const k = Math.min(1, SHORE / Math.hypot(x, z)); me.to = [x * k, z * k]; }
    who.forEach((g, i) => { if (g !== me) wander(g, d); move(g, i, d, time); changed = pick(g) || changed; }); if (changed) count();
    fruit.forEach(f => { f.age += d; f.scale.setScalar(Math.min(1, f.age * 1.6)); f.position.y = ground(f.position.x, f.position.z) + .42 + Math.sin(time * 2 + f.phase) * .07; });
    if (!calm) clouds.forEach((g, i) => { g.position.x += d * (.12 + i * .04); if (g.position.x > 30) g.position.x = -30; });
    ring.position.set(me.position.x, ground(me.position.x, me.position.z) + .06, me.position.z);
    // the camera follows you a little, and steps back on a narrow screen
    const angle = calm ? 0 : Math.sin(time * .1) * .22, back = (aspect < 1 ? .8 : .84) * Math.max(1, 1.35 / aspect); look.x += (me.position.x * .35 - look.x) * d * 1.5; look.z += (me.position.z * .25 - look.z) * d * 1.5;
    cam.position.set(look.x + Math.sin(angle) * 17 * back, 5.7 * back, look.z + Math.cos(angle) * 17 * back); cam.lookAt(look.x, 1.35, look.z - .6);
  }};
});
