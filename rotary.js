// Interactive 13B: the SolidWorks parts, assembled and turned in the browser.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const D = window.ROTARY, box = document.getElementById('rotary'), $ = s => box.querySelector(s), all = s => [...box.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, RAD = Math.PI / 180, E = 15, R = 103, TIP = 2;
const V = (...a) => new T.Vector3(...a);

let gl;
try { gl = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { box.classList.add('no-3d'); throw new Error('3D is not available in this browser'); }
gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.localClippingEnabled = true; gl.toneMapping = T.NeutralToneMapping;
const stage = $('.stage'), cv = gl.domElement; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D model of the rotary engine. Drag, or use the arrow keys, to turn it.'); cv.style.touchAction = 'pan-y'; stage.prepend(cv);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 20, 9000), orbit = new OrbitControls(cam, cv);
Object.assign(orbit, { enableZoom: false, enablePan: false, rotateSpeed: .8 });
scene.add(new T.HemisphereLight(0xffffff, 0x9a8a5a, 2.1));
const sun = new T.DirectionalLight(0xffffff, 2.4), fill = new T.DirectionalLight(0xffffff, .9); sun.position.set(500, 900, 800); fill.position.set(-700, 200, 500); scene.add(sun, fill);

// ---------- parts ----------
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const metal = /Iron|Steel|Alloy|Bronze/, small = /Bolt|Seal|Plug|Dowel|Spring|Nut/;
const cut = new T.Plane(V(0, 0, -1), 104.2);
const parts = D.parts.map(p => {
  let g = new T.BufferGeometry(); const raw = new Int16Array(bytes(p.pos)), idx = new Uint16Array(bytes(p.idx)), pos = new Float32Array(idx.length * 3);
  idx.forEach((k, i) => { for (let j = 0; j < 3; j++) pos[3 * i + j] = raw[3 * k + j] / 100; });
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); smooth(g); g.computeBoundingBox();
  const mat = new T.MeshStandardMaterial({ color: new T.Color().setRGB(...p.rgb, T.SRGBColorSpace), metalness: metal.test(p.mat) ? .25 : 0, roughness: .5, side: T.DoubleSide });
  return { ...p, key: p.id.slice(3), geo: g, mat, edges: new T.EdgesGeometry(g, 32), meshes: [] };
});
// Soft shading across curves, crisp shading across corners.
function smooth(g) {
  const p = g.attributes.position.array, n = p.length / 9, face = [], at = new Map(), out = new Float32Array(p.length), a = V(), b = V(), c = V();
  for (let i = 0; i < n; i++) {
    a.fromArray(p, 9 * i); b.fromArray(p, 9 * i + 3).sub(a); c.fromArray(p, 9 * i + 6).sub(a); face.push(b.clone().cross(c));
    for (let j = 0; j < 3; j++) { const k = p[9 * i + 3 * j] + ',' + p[9 * i + 3 * j + 1] + ',' + p[9 * i + 3 * j + 2]; at.has(k) ? at.get(k).push(i) : at.set(k, [i]); }
  }
  const unit = face.map(f => f.clone().normalize());
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const k = p[9 * i + 3 * j] + ',' + p[9 * i + 3 * j + 1] + ',' + p[9 * i + 3 * j + 2]; a.set(0, 0, 0);
    for (const f of at.get(k)) if (unit[f].dot(unit[i]) > .82) a.add(face[f]);
    a.normalize().toArray(out, 9 * i + 3 * j);
  }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
}
const ink = new T.LineBasicMaterial({ color: 0x0d2b32, transparent: true, opacity: .38 }), inkCut = ink.clone(); inkCut.clippingPlanes = [cut];
const hot = new T.MeshStandardMaterial({ color: 0xe2571a, emissive: 0xb83c00, emissiveIntensity: .35, roughness: .5, side: T.DoubleSide });

const root = new T.Group(), block = new T.Group(), shaft = new T.Group(), rotors = [new T.Group(), new T.Group()]; root.add(block, shaft, ...rotors); scene.add(root);
rotors.forEach(r => { r.matrixAutoUpdate = false; });
const pieces = [];
// How far each piece moves out when the engine is pulled apart, in millimetres
const apart = { Front_Side_Housing: [0, 0, 370], Stationary_Gear: [0, 0, 500], Main_Bearing: [0, 0, 640], Stationary_Gear_Bolt: [0, 0, 570], Coolant_Seal_Inner: [0, 0, 285], Coolant_Seal_Outer: [0, 0, 255], Dowel_Pin: [0, 95, 0],
  Rotor_Housing: [0, 0, 235], Eccentric_Shaft: [0, -330, 0], Rear_Side_Housing: [0, 0, 370], Tension_Bolt: [0, 0, 800], Front_Counterweight: [0, -330, 60], Front_Pulley: [0, -330, 110], Front_Nut: [0, -330, 160],
  Flywheel: [0, -330, 90], Flywheel_Nut: [0, -330, 150], Spark_Plug: [110, 0, 235] };
const inRotor = { Rotor_Bearing: [0, 0, -95], Rotor_Internal_Gear: [0, 0, 75], Apex_Seal: [0, 42, 0], Apex_Seal_Corner_Piece: [0, 42, 24], Apex_Seal_Spring: [0, 22, 0], Corner_Seal: [0, 14, 42], Side_Seal: [0, 0, 26], Oil_Seal_Inner: [0, 0, 58], Oil_Seal_Outer: [0, 0, 42] };
function add(spot, parent, rotorNo) {
  const [n, group, step, x, y, z, ...r] = spot, p = parts[n], cutable = /^(Stationary_Gear|Main_Bearing|Eccentric_Shaft|Tension_Bolt|Dowel_Pin)$/.test(p.key), m = new T.Mesh(p.geo, p.mat);
  const basis = new T.Matrix4().makeBasis(V(r[0], r[1], r[2]), V(r[3], r[4], r[5]), V(r[6], r[7], r[8])); m.quaternion.setFromRotationMatrix(basis);
  const line = new T.LineSegments(p.edges, ink); line.raycast = () => {}; if (!/Internal_Gear/.test(p.key)) m.add(line);
  const home = V(x, y, z); let out;
  if (rotorNo !== undefined) out = V(...(inRotor[p.key] || [0, 0, 0])).applyMatrix4(basis);
  else {
    out = V(...(apart[p.key] || [0, 0, 0])); const mid = p.geo.boundingBox.getCenter(V()).z * r[8] + z, side = p.key === 'Tension_Bolt' ? -1 : p.key === 'Eccentric_Shaft' ? 1 : Math.sign(mid);
    if (/Coolant/.test(p.key)) out.z = Math.abs(mid) > 50 ? out.z : 75; if (p.key === 'Dowel_Pin') out.y *= Math.sign(y); out.z *= side;
  }
  m.userData = { p, home, out, step: rotorNo === 1 ? 8 : rotorNo === 0 ? 4 : step, rotorNo, group, line, cutable, front: z > 100 }; m.position.copy(home); p.meshes.push(m); pieces.push(m); parent.add(m);
}
D.stack.forEach(s => add(s, s[1] === 'shaft' ? shaft : block)); [0, 1].forEach(k => D.rotor.forEach(s => add(s, rotors[k], k)));

// ---------- chambers ----------
const wall = (a, d) => { const x = E * Math.cos(3 * a) + R * Math.cos(a), y = E * Math.sin(3 * a) + R * Math.sin(a), tx = -3 * E * Math.sin(3 * a) - R * Math.sin(a), ty = 3 * E * Math.cos(3 * a) + R * Math.cos(a), l = Math.hypot(tx, ty); return [-(y - d * tx / l), x + d * ty / l]; };
const stroke = { intake: ['Intake', 0x2f7fc4], squeeze: ['Compression', 0x7a5cc0], power: ['Power', 0xe2571a], exhaust: ['Exhaust', 0x7d8a8d] };
const N = 60, rooms = [0, 1, 2].map(() => {
  const g = new T.BufferGeometry(), idx = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3)); for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: .86, toneMapped: false })); m.frustumCulled = false; m.raycast = () => {}; block.add(m); return m;
});
const flash = [24, -24].map(y => { const m = new T.Mesh(new T.CircleGeometry(9, 24), new T.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false })); m.position.set(84, y, 104.9); m.raycast = () => {}; block.add(m); return m; });
// Flat ends for the parts sliced by the section view
const caps = new T.Group(), cap = (x, y, r0, r1, col) => { const m = new T.Mesh(new T.RingGeometry(r0, r1, 48), new T.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(x, y, 104.15); m.raycast = () => {}; return m; };
caps.add(cap(0, 0, 4, 21.5, 0xa9b1b6), cap(0, 0, 21.5, 24.5, 0xb08850), cap(0, 0, 24.5, 27.9, 0xd9a92a));
D.stack.forEach(s => { const k = parts[s[0]].key; if (k === 'Tension_Bolt') caps.add(cap(s[3], s[4], 0, 5, 0x30353a)); if (k === 'Dowel_Pin') caps.add(cap(s[3], s[4], 0, 6, 0x9aa2a8)); }); block.add(caps);
const area = psi => { let s = 0, p = [], cx = -E * Math.sin(3 * psi), cy = E * Math.cos(3 * psi); for (let i = 0; i <= N; i++) p.push(wall(psi + 2 * i * RAD, TIP)); for (let i = N; i >= 0; i--) { const f = psi + 2 * i * RAD, r = D.flank[i]; p.push([cx - r * Math.sin(f), cy + r * Math.cos(f)]); } p.forEach((u, i) => { const v = p[(i + 1) % p.length]; s += u[0] * v[1] - v[0] * u[1]; }); return Math.abs(s) / 2; };

// ---------- state ----------
const words = [
  ['Build the rotors', 'Each rotor gets its bearing and gear, then the seals: one at every tip, two at every corner, one along every edge.'],
  ['Front side housing', 'The stack starts on this cast iron plate. The gold gear is bolted to it and never turns.'],
  ['First rotor housing', 'Two dowel pins line it up, and rubber rings seal the coolant in.'],
  ['First rotor goes in', 'Its gear drops over the fixed gear. All three tips touch the wall at once.'],
  ['Eccentric shaft', 'It slides through the rotor. The off-centre lobe fits the rotor bearing, and that is what the rotor pushes on.'],
  ['Intermediate housing', 'This wall splits the engine in two. It has to pass over the second lobe, which decides how big its hole is.'],
  ['Second rotor housing', 'The same part as the first one.'],
  ['Second rotor', 'The same rotor turned around, sitting on the opposite side of the shaft so the two balance each other.'],
  ['Rear side housing', 'Closes the second chamber, with its own fixed gear and bearing.'],
  ['Tension bolts', 'Seventeen long bolts run through everything and clamp the stack together.'],
  ['Flywheel and pulley', 'The dark half rings are counterweights. They stop the engine rocking end to end.'],
  ['Spark plugs', 'Two for each rotor. That is all 13B: no valves, no pistons, no connecting rods.']];
let mode = 'build', step = 12, turn = 0, speed = 0, pace = 70, pull = 0, pullTo = 0, fly = 1, picked = null, solo = null, goal = null, moved = false, last = 0, queued = false, tour = 0;
const info = $('[data-info]'), say = (t, s, extra) => { if (info.firstElementChild?.textContent === t && !extra) return; info.replaceChildren(...[['strong', t], ['span', s]].map(([k, x]) => Object.assign(document.createElement(k), { textContent: x }))); };

function shown(m) {
  const u = m.userData;
  if (solo) return m === solo.meshes[0];
  if (mode === 'run') return !(u.group === 'block' && u.front && /Side_Housing|Coolant|Gear_Bolt/.test(u.p.key)) && !/Counterweight|Pulley|Front_Nut/.test(u.p.key);
  if (mode === 'build' && step === 1) return u.rotorNo === 0;
  return mode === 'apart' || u.step <= step;
}
function pose() {
  const th = -turn * RAD; shaft.rotation.z = th;
  rotors.forEach((g, k) => {
    const c = th + k * Math.PI, a = c / 3, f = k ? -1 : 1, s = Math.sin(a), o = Math.cos(a), away = mode === 'apart' ? pull * 105 * f : 0, lone = mode === 'build' && step === 1;
    g.matrix.makeBasis(V(f * o, f * s, 0), V(-s, o, 0), V(0, 0, f)).setPosition(-E * Math.sin(c), E * Math.cos(c), 65 * f + away + (mode === 'build' && !lone && step === (k ? 8 : 4) ? (1 - fly) * 260 * -1 : 0));
    g.matrixWorldNeedsUpdate = true;
  });
  for (const m of pieces) {
    const u = m.userData; m.visible = shown(m); if (!m.visible) continue;
    let k = 0; if (mode === 'apart') k = u.rotorNo === undefined ? pull : pull * .5; else if (mode === 'build') { if (step === 1) k = (1 - fly) * 1.1; else if (u.rotorNo === undefined && u.step === step) k = (1 - fly) * .8; }
    m.position.copy(u.home); if (k && !solo) { if (mode === 'build' && u.p.key === 'Eccentric_Shaft') m.position.z -= 420 * (1 - fly); else if (mode === 'build' && u.group === 'shaft') m.position.z += Math.sign(u.home.z) * 200 * (1 - fly); else m.position.addScaledVector(u.out, k); }
    const run = mode === 'run' && !solo; if (u.cutable) { m.material = run ? clipped(u.p) : u.p === picked ? hot : u.p.mat; u.line.material = run ? inkCut : ink; } else m.material = u.p === picked ? hot : u.p.mat;
  }
  const run = mode === 'run' && !solo; caps.visible = run; rooms.forEach(r => { r.visible = run; }); flash.forEach(f => { f.visible = false; }); if (run) gas(th);
}
const clipped = p => p.cutMat ||= Object.assign(p.mat.clone(), { clippingPlanes: [cut] });
let front = 0;
function gas(th) {
  const psi = th / 3, cx = -E * Math.sin(th), cy = E * Math.cos(th); let lead = null;
  rooms.forEach((m, k) => {
    const a0 = psi + k * 120 * RAD, p = m.geometry.attributes.position; for (let i = 0; i <= N; i++) { const w = wall(a0 + 2 * i * RAD, TIP), f = a0 + 2 * i * RAD, r = D.flank[i]; p.setXYZ(2 * i, w[0], w[1], 104.4); p.setXYZ(2 * i + 1, cx - r * Math.sin(f), cy + r * Math.cos(f), 104.4); } p.needsUpdate = true;
    const mid = (((a0 / RAD + 60) % 360) + 360) % 360, s = mid <= 90 ? 'intake' : mid <= 180 ? 'exhaust' : mid <= 270 ? 'power' : 'squeeze';
    m.material.color.set(stroke[s][1]); if (mid > 262 && mid < 272) flash[1].visible = true; if (mid > 258 && mid < 268) flash[0].visible = true;
    if (k === front) lead = [s, area(a0) * 80 / 1000 + D.recess];
  });
  const text = { intake: 'The chamber grows and pulls in air and fuel through the side port.', squeeze: 'The rotor squeezes the mixture into the recess in its face.', power: 'Two sparks light it. The gas pushes the rotor, and the rotor pushes the shaft round.', exhaust: 'The tip uncovers the port and the burnt gas is swept out.' }[lead[0]];
  say(stroke[lead[0]][0], text); $('[data-cc]').textContent = Math.round(lead[1]) + ' cc'; $('[data-turn]').value = Math.round(turn % 1080); $('[data-deg]').textContent = Math.round(turn % 1080) + '°';
}

// ---------- camera ----------
const views = { build: V(-.8, .5, 1.05), open: V(-.8, .5, -1.1), run: V(0, .06, 1), apart: V(-1, .42, .62), part: V(.8, .55, 1) };
function frame(keep) {
  const pts = [], save = [fly, pull]; fly = 1; pull = pullTo; pose(); root.updateMatrixWorld(true);
  for (const m of pieces) if (m.visible && !(mode === 'run' && m.userData.group === 'shaft')) { const b = m.userData.p.geo.boundingBox; for (let i = 0; i < 8; i++) pts.push(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld)); }
  [fly, pull] = save; pose(); if (!pts.length) return;
  const d = (keep && moved ? cam.position.clone().sub(orbit.target) : (solo ? views.part : mode === 'build' && step > 1 && step < 12 ? views.open : views[mode]).clone()).normalize(), x = V(0, 1, 0).cross(d).normalize(), y = d.clone().cross(x), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of pts) [x, y, d].forEach((v, i) => { const t = p.dot(v); lo[i] = Math.min(lo[i], t); hi[i] = Math.max(hi[i], t); });
  const at = V(); [x, y, d].forEach((v, i) => at.addScaledVector(v, (lo[i] + hi[i]) / 2)); const h = Math.tan(cam.fov / 2 * RAD); let far = 0;
  for (const p of pts) { const q = p.clone().sub(at); far = Math.max(far, q.dot(d) + Math.max(Math.abs(q.dot(y)) / h, Math.abs(q.dot(x)) / h / cam.aspect) * 1.1); }
  goal = { at, pos: at.clone().addScaledVector(d, far) }; if (!keep) moved = false; ask();
}
orbit.addEventListener('start', () => { goal = null; moved = true; tour = 0; }); orbit.addEventListener('change', () => ask());

function ask() { if (!queued) { queued = true; if (performance.now() - last > 300) last = performance.now() - 16; requestAnimationFrame(tick); } }
function tick(now) {
  queued = false; const dt = Math.min(.25, (now - last) / 1000 || .016); last = now; let more = false; const ease = (v, to, k) => still || Math.abs(to - v) < .002 ? to : v + (to - v) * (1 - Math.exp(-dt * k));
  if (speed) { turn = (turn + speed * dt) % 1080; more = true; }
  if (fly < 1) { fly = ease(fly, 1, 3.2); more = true; } if (pull !== pullTo) { pull = ease(pull, pullTo, 5); more = true; }
  if (tour && now > tour) { if (step < 12) { go(step + 1); tour = now + 2600; } else { tour = 0; label(); } } if (tour) more = true;
  pose();
  if (goal) { const k = still ? 1 : 1 - Math.exp(-dt * 5), a = cam.position.clone().sub(orbit.target), b = goal.pos.clone().sub(goal.at), sa = new T.Spherical().setFromVector3(a), sb = new T.Spherical().setFromVector3(b); let t = sb.theta - sa.theta; t -= Math.round(t / 2 / Math.PI) * 2 * Math.PI; sa.set(sa.radius + (sb.radius - sa.radius) * k, sa.phi + (sb.phi - sa.phi) * k, sa.theta + t * k); orbit.target.lerp(goal.at, k); cam.position.setFromSpherical(sa).add(orbit.target); if (cam.position.distanceTo(goal.pos) < .6) goal = null; more = true; }
  cam.lookAt(orbit.target); gl.render(scene, cam); box.classList.add('ready'); if (more) ask();
}

// ---------- controls ----------
function label() {
  all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(!solo && b.dataset.mode === mode))); all('[data-for]').forEach(f => { f.hidden = f.dataset.for !== mode; });
  $('[data-step]').value = step; $('[data-count]').textContent = step + ' of 12'; $('[data-back]').disabled = step === 1; $('[data-on]').disabled = step === 12; $('[data-tour]').textContent = tour ? 'Pause' : 'Watch it go together';
  $('[data-play]').textContent = speed ? 'Pause' : 'Run it'; $('[data-key]').hidden = mode !== 'run' || !!solo; document.querySelectorAll('[data-part]').forEach(b => b.setAttribute('aria-pressed', String(!!solo && solo.key === b.dataset.part)));
}
function go(n) { step = n; fly = 0; solo = picked = null; say(...words[n - 1], 1); label(); frame(true); }
function set(m) {
  mode = m; solo = picked = null; tour = 0; speed = 0; pull = pullTo = 0;
  if (m === 'build') { turn = 0; say(...words[step - 1], 1); }
  if (m === 'run') { speed = still ? 0 : pace; info.replaceChildren(document.createElement('strong')); }
  if (m === 'apart') { turn = 0; pullTo = $('[data-pull]').value / 100; say('Pulled apart', 'Every piece, spread out in the order it goes in. Tap one to see what it does.', 1); }
  label(); frame();
}
function alone(p) { tour = 0; speed = 0; picked = null; solo = p; say(p.title, p.about + (p.qty > 1 ? ' There are ' + p.qty + ' in the engine.' : ''), 1); label(); frame(); }
all('[data-mode]').forEach(b => b.addEventListener('click', () => set(b.dataset.mode)));
$('[data-back]').addEventListener('click', () => { tour = 0; go(Math.max(1, step - 1)); }); $('[data-on]').addEventListener('click', () => { tour = 0; go(Math.min(12, step + 1)); });
$('[data-step]').addEventListener('input', e => { tour = 0; go(+e.target.value); });
$('[data-tour]').addEventListener('click', () => { if (tour) { tour = 0; return label(); } go(step === 12 ? 1 : step); tour = performance.now() + 2600; label(); ask(); });
$('[data-play]').addEventListener('click', () => { solo = null; speed = speed ? 0 : pace; label(); frame(true); });
all('[data-pace]').forEach(b => b.addEventListener('click', () => { pace = +b.dataset.pace; if (speed) speed = pace; all('[data-pace]').forEach(o => o.setAttribute('aria-pressed', String(o === b))); ask(); }));
$('[data-turn]').addEventListener('input', e => { speed = 0; solo = null; turn = +e.target.value; label(); ask(); });
$('[data-pull]').addEventListener('input', e => { solo = null; pullTo = e.target.value / 100; label(); frame(true); });
all('[data-zoom]').forEach(b => b.addEventListener('click', () => { const at = (goal?.at ?? orbit.target).clone(), p = (goal?.pos ?? cam.position).clone().sub(at).multiplyScalar(+b.dataset.zoom).clampLength(60, 6000); goal = { at, pos: at.clone().add(p) }; moved = true; ask(); }));
cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (!k) return; e.preventDefault(); goal = null; moved = true; const s = new T.Spherical().setFromVector3(cam.position.clone().sub(orbit.target)); s.theta += k[0]; s.phi = Math.min(3, Math.max(.14, s.phi + k[1])); cam.position.setFromSpherical(s).add(orbit.target); ask(); });
let down; const ray = new T.Raycaster();
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || solo) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const hit = ray.intersectObjects(pieces.filter(m => m.visible), false).find(h => mode !== 'run' || h.point.z < 104.3 || !h.object.userData.cutable), p = hit?.object.userData.p; if (mode === 'run') { speed = 0; label(); }
  picked = p === picked ? null : p ?? null; if (picked) say(p.title, p.about, 1); else if (mode === 'build') say(...words[step - 1], 1); ask();
});
document.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => { alone(parts.find(p => p.key === b.dataset.part)); box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => { if (mode !== 'build') set('build'); go(+b.dataset.goto); box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }));

const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); frame(true); };
frame(); size(); if (goal) { cam.position.copy(goal.pos); orbit.target.copy(goal.at); } new ResizeObserver(size).observe(stage); set('build');
box.engine = { set, go, alone, at: (m, d) => { mode = m; turn = d; speed = 0; label(); pose(); }, finish: () => { fly = 1; pull = pullTo; if (goal) { cam.position.copy(goal.pos); orbit.target.copy(goal.at); goal = null; } pose(); cam.lookAt(orbit.target); gl.render(scene, cam); return cv; }, volume: d => area(-d * RAD / 3) * .08 + D.recess, cam, orbit, gl, pieces };
