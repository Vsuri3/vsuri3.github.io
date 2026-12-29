// Interactive 2JZ: the SolidWorks parts, assembled and turned in the browser.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const D = window.JZ, box = document.getElementById('jz'), $ = s => box.querySelector(s), all = s => [...box.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, RAD = Math.PI / 180, V = (...a) => new T.Vector3(...a);

let gl;
try { gl = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { box.classList.add('no-3d'); throw new Error('3D is not available in this browser'); }
gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.localClippingEnabled = true; gl.toneMapping = T.NeutralToneMapping;
const stage = $('.stage'), cv = gl.domElement; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D model of the 2JZ engine. Drag, or use the arrow keys, to turn it.'); cv.style.touchAction = 'pan-y'; stage.prepend(cv);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 20, 14000), orbit = new OrbitControls(cam, cv);
Object.assign(orbit, { enableZoom: false, enablePan: false, rotateSpeed: .8 });
scene.add(new T.HemisphereLight(0xffffff, 0x9a8a5a, 2.1));
const sun = new T.DirectionalLight(0xffffff, 2.4), fill = new T.DirectionalLight(0xffffff, .9); sun.position.set(900, 900, 800); fill.position.set(-700, 200, 500); scene.add(sun, fill);

// ---------- the engine's maths, the same as Geometry.cs ----------
const THROW = 43, ROD = 142, TOP = 34, LEAN = 22.5 * RAD, HEAD = 220, VX = 18, VZ = 17.9, FIRE = [1, 5, 3, 6, 2, 4], STEPS = 14;
const cylZ = n => (3.5 - n) * 94, fireAt = n => 120 * FIRE.indexOf(n), turn720 = a => ((a % 720) + 720) % 720;
const pinAt = (n, t) => { const a = (90 + fireAt(n) % 360 - t) * RAD; return [THROW * Math.cos(a), THROW * Math.sin(a)]; };
const wristY = (n, t) => { const p = pinAt(n, t); return p[1] + Math.sqrt(ROD * ROD - p[0] * p[0]); };
const cams = { in: { open: 357, shut: 590, lift: 8.25 }, ex: { open: 128, shut: 364, lift: 8.4 } };
const lift = (k, n, t) => { const c = cams[k]; let a = (t - fireAt(n) - (c.open + c.shut) / 2) / 2; a -= 360 * Math.round(a / 360); const x = Math.abs(a) / ((c.shut - c.open) / 4); return x >= 1 ? 0 : c.lift * (1 - 1.4 * x * x + .2 * x ** 4 + .2 * x ** 10); };
const along = (s, d) => [s * (VX + d * Math.sin(LEAN)), HEAD + D.roof - VX * Math.tan(LEAN) + d * Math.cos(LEAN)];
const valveTurn = s => new T.Matrix4().makeBasis(V(s * Math.cos(LEAN), -Math.sin(LEAN), 0), V(0, 0, -s), V(s * Math.sin(LEAN), Math.cos(LEAN), 0));
const leanIn = valveTurn(1), leanEx = valveTurn(-1);
function pose(u, t, m) {
  const [kind, , n, e] = u; let p;
  if (kind === 'crank') return m.makeRotationZ(-t * RAD);
  if (kind === 'rod') { p = pinAt(n, t); return m.makeRotationZ(Math.asin(p[0] / ROD)).setPosition(p[0], p[1], cylZ(n)); }
  if (kind === 'piston') return m.makeTranslation(0, wristY(n, t), cylZ(n));
  if (kind === 'incam' || kind === 'excam') return m.makeRotationZ(-t / 2 * RAD).setPosition(kind === 'incam' ? D.camX : -D.camX, D.camY, 0);
  p = along(kind === 'in' ? 1 : -1, -lift(kind, n, t)); return m.copy(kind === 'in' ? leanIn : leanEx).setPosition(p[0], p[1], cylZ(n) + e * VZ);
}

// ---------- parts ----------
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const metal = /Iron|Steel|Alloy|Bronze/, plain = /Bolt|Keeper|Shim|Spring|Snap|Shell|Bushing|Guide|Ring|Thrust|Lifter/;
function shape(p) {
  const g = new T.BufferGeometry(), raw = new Int16Array(bytes(p.pos)), idx = new Uint16Array(bytes(p.idx)), pos = new Float32Array(idx.length * 3);
  idx.forEach((k, i) => { for (let j = 0; j < 3; j++) pos[3 * i + j] = raw[3 * k + j] / 50; });
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); smooth(g); g.computeBoundingBox(); return g;
}
const parts = D.parts.map(p => {
  const geo = shape(p), key = p.id.slice(3), mat = new T.MeshStandardMaterial({ color: new T.Color().setRGB(...p.rgb, T.SRGBColorSpace), metalness: metal.test(p.mat) ? .25 : 0, roughness: .5, side: T.DoubleSide });
  const sliceMat = mat.clone(); sliceMat.color.offsetHSL(0, 0, .06); const cutOf = c => { if (!c) return null; const g = shape(c); return { geo: g, edges: new T.EdgesGeometry(g, 32) }; };
  return { ...p, key, geo, mat, sliceMat, edges: plain.test(key) ? null : new T.EdgesGeometry(geo, 32), along: cutOf(p.along), across: cutOf(p.across), meshes: [] };
});
// Soft shading across curves, crisp shading across corners.
function smooth(g) {
  const p = g.attributes.position.array, n = p.length / 9, face = [], at = new Map(), out = new Float32Array(p.length), a = V(), b = V(), c = V(), name = i => p[i] + ',' + p[i + 1] + ',' + p[i + 2];
  for (let i = 0; i < n; i++) { a.fromArray(p, 9 * i); b.fromArray(p, 9 * i + 3).sub(a); c.fromArray(p, 9 * i + 6).sub(a); face.push(b.clone().cross(c)); for (let j = 0; j < 3; j++) { const k = name(9 * i + 3 * j); at.has(k) ? at.get(k).push(i) : at.set(k, [i]); } }
  const unit = face.map(f => f.clone().normalize());
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { a.set(0, 0, 0); for (const f of at.get(name(9 * i + 3 * j))) if (unit[f].dot(unit[i]) > .82) a.add(face[f]); a.normalize().toArray(out, 9 * i + 3 * j); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
}
const ink = new T.LineBasicMaterial({ color: 0x0d2b32, transparent: true, opacity: .38 }), hot = new T.MeshStandardMaterial({ color: 0xe2571a, emissive: 0xb83c00, emissiveIntensity: .35, roughness: .5, side: T.DoubleSide });

// How far each piece moves out when the engine is pulled apart: first the whole group, then the piece inside it.
const apart = {
  Main_Bearing_Shell: [0, -90, 0], Thrust_Washer: [0, -90, 0], Main_Bearing_Cap: [0, -325, 0], Main_Cap_Bolt: [0, -355, 0], Front_Cover: [0, 0, 190], Rear_Seal_Plate: [0, 0, -150], Upper_Oil_Pan: [0, -400, 0], Oil_Pan_Bolt: [0, -425, 0], Lower_Oil_Pan: [0, -450, 0],
  Head_Gasket: [0, 235, 0], Cylinder_Head: [0, 275, 0], Head_Bolt: [0, 440, 0], Cam_Bearing_Cap: [0, 500, 0], Cam_Cap_Bolt: [0, 525, 0], Belt_Tensioner_Pulley: [0, 40, 260], Tensioner_Bolt: [0, 40, 310], Timing_Belt: [0, 40, 430], Spark_Plug: [0, 440, 0], Ignition_Coil: [0, 500, 0], Intake_Cam_Cover: [0, 580, 0], Exhaust_Cam_Cover: [0, 580, 0], Oil_Filler_Cap: [0, 610, 0],
  Intake_Manifold: [260, 275, 0], Exhaust_Manifold: [-260, 275, 0], Turbine_Housing: [-360, 110, 0], Turbo_Centre: [-360, 110, 60], Compressor_Housing: [-360, 110, 120], Turbo_Shaft_And_Wheels: [-470, 60, 30] };
const groupApart = { crank: [0, -190, 0], rod: [0, 55, 0], piston: [0, 150, 0], in: [0, 275, 0], ex: [0, 275, 0], incam: [0, 450, 0], excam: [0, 450, 0] };const inside = { Flywheel: [0, 0, -190], Flywheel_Bolt: [0, 0, -270], Crank_Timing_Pulley: [0, 0, 130], Crank_Pulley: [0, 0, 200], Crank_Pulley_Bolt: [0, 0, 270], Cam_Pulley: [0, 0, 130], Cam_Pulley_Bolt: [0, 0, 190], Top_Piston_Ring: [0, 58, 0], Second_Piston_Ring: [0, 46, 0], Oil_Ring: [0, 34, 0], Piston_Pin: [0, 0, 0], Rod_Bearing_Shell: [0, 0, 0], Rod_Cap: [0, -26, 0], Rod_Bolt: [0, -44, 0],
  Intake_Valve: [0, 0, -70], Exhaust_Valve: [0, 0, -70], Spring_Retainer: [0, 0, 62], Valve_Keeper: [0, 0, 80], Valve_Lifter: [0, 0, 105], Intake_Shim: [0, 0, 120], Exhaust_Shim: [0, 0, 120] };

const root = new T.Group(); scene.add(root); const pieces = [], units = D.units.map(u => { const g = new T.Group(); g.matrixAutoUpdate = false; root.add(g); return { u, g, m: new T.Matrix4() }; }), block = new T.Group(); root.add(block);
let springNo = 0; const valves = D.units.filter(u => u[0] === 'in' || u[0] === 'ex');
function add(spot, parent, unit) {
  const [n, step, x, y, z, ...r] = spot, p = parts[n], m = new T.Mesh(p.geo, p.mat), kind = unit ? unit.u[0] : 'block';
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(r[0], r[1], r[2]), V(r[3], r[4], r[5]), V(r[6], r[7], r[8]))); m.position.set(x, y, z);
  let line = null; if (p.edges) { line = new T.LineSegments(p.edges, ink); line.raycast = () => {}; m.add(line); }
  let out = V(...((unit ? inside : apart)[p.key] || [0, 0, 0])), valve = null;
  if (p.key === 'Valve_Spring' || /Guide/.test(p.key)) { const e = V(r[6], r[7], r[8]); out = V(0, 275, 0).addScaledVector(e, p.key === 'Valve_Spring' ? 52 : 26); }
  if (p.key === 'Valve_Spring') valve = valves[springNo++];
  if (p.key === 'Main_Bearing_Shell' && r[0] < 0 || p.key === 'Thrust_Washer' && r[0] < 0) out.y -= 150;
  m.userData = { p, home: V(x, y, z), out, step, kind, unit, line, valve, z: p.geo.boundingBox.getCenter(V()).applyQuaternion(m.quaternion).z + z }; p.meshes.push(m); pieces.push(m); parent.add(m);
}
D.kinds.block.forEach(s => add(s, block, null)); units.forEach(o => D.kinds[o.u[0]].forEach(s => add(s, o.g, o)));

// ---------- gas, sparks and the moving belt ----------
const strokes = { power: ['Power', 0xe2571a], exhaust: ['Exhaust', 0x7d8a8d], intake: ['Intake', 0x2f7fc4], squeeze: ['Compression', 0x7a5cc0] }, strokeOf = (n, t) => ['power', 'exhaust', 'intake', 'squeeze'][Math.floor(turn720(t - fireAt(n)) / 180)];
const flat = (w, geo) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: .84, toneMapped: false })); m.frustumCulled = false; m.raycast = () => {}; root.add(m); return m; };
const quads = n => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7, 0, 7, 8, 0, 8, 9, 0, 9, 10].filter((_, i, a) => Math.max(a[i - i % 3], a[i - i % 3 + 1], a[i - i % 3 + 2]) < n)); return g; };
const gasAlong = [1, 2, 3, 4, 5, 6].map(() => flat(0, quads(4))), gasDish = gasAlong.map(() => flat(0, quads(4))), gasAcross = flat(0, quads(8)), gasAcrossDish = flat(0, quads(4));
const sparks = [1, 2, 3, 4, 5, 6].map(n => { const m = new T.Mesh(new T.SphereGeometry(7, 16, 12), new T.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false })); m.position.set(0, HEAD + D.roof - 5, cylZ(n)); m.raycast = () => {}; root.add(m); return m; });
const disc = r => { const m = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: 0xa9b1b6, toneMapped: false })); m.raycast = () => {}; root.add(m); return m; }, pinCap = disc(26), camCaps = [disc(12.5), disc(12.5)];
const ticks = new T.InstancedMesh(new T.BoxGeometry(3, .5, 20), new T.MeshBasicMaterial({ color: 0xf2c230, toneMapped: false }), 35); ticks.raycast = () => {}; ticks.frustumCulled = false; root.add(ticks);
const setPos = (mesh, list) => { const a = mesh.geometry.attributes.position; list.forEach((v, i) => a.setXYZ(i, ...v)); a.needsUpdate = true; };
const cutZ = cylZ(1) + VZ, chop = new T.Plane(V(0, 0, -1), 248.2), chopCam = new T.Plane(V(0, 0, -1), 262), choppedOf = (p, plane) => p.chopMat ||= Object.assign(p.mat.clone(), { clippingPlanes: [plane] }), chopInk = [chop, chopCam].map(q => Object.assign(ink.clone(), { clippingPlanes: [q] }));

// ---------- state ----------
const words = [
  ['Build the pistons and rods', 'Each piston gets three rings and a pin, then hangs on a connecting rod. Six of these, all the same.'],
  ['Cylinder block', 'A single lump of cast iron with six 86 mm holes. It is famously strong, and it is why tuners love this engine.'],
  ['Main bearings', 'Seven smooth half shells go into the block for the crankshaft to sit in.'],
  ['Crankshaft', 'This turns the up and down of the pistons into round and round. The pairs of throws sit 120 degrees apart.'],
  ['Main caps', 'Seven caps bolt on from below and hold the crankshaft in.'],
  ['Pistons go in', 'They slide in from the top, and each rod is bolted around its own crank throw.'],
  ['Covers, oil pans and flywheel', 'Closes up the bottom. The flywheel is a heavy disc that keeps things turning between pushes.'],
  ['Head gasket', 'Just 1 mm thick. It has to hold back burning gas, coolant and oil all at once.'],
  ['Cylinder head', 'Comes down with its 24 valves and springs already fitted, then 14 long bolts clamp it.'],
  ['Camshafts', 'One for the 12 intake valves, one for the 12 exhaust valves. That is the twin cam part.'],
  ['Timing belt', 'It ties the cams to the crankshaft. The cam pulleys have twice the teeth, so they turn at half speed.'],
  ['Spark plugs and coils', 'One plug in the middle of each cylinder, with its own coil on top.'],
  ['Cam covers', 'They keep the oil in, and make it look like a 2JZ.'],
  ['Manifolds and twin turbos', 'Exhaust gas spins the turbos, and the turbos push extra air into the engine. That is the T in 2JZ-GTE.']];
let mode = 'build', view = 'six', step = STEPS, turn = 0, speed = 0, pace = 60, pull = 0, pullTo = 0, fly = 1, picked = null, solo = null, goal = null, moved = false, last = 0, queued = false, tour = 0;
const info = $('[data-info]'), say = (t, s, extra) => { if (info.firstElementChild?.textContent === t && info.lastElementChild?.textContent === s && !extra) return; info.replaceChildren(...[['strong', t], ['span', s]].map(([k, x]) => Object.assign(document.createElement(k), { textContent: x }))); };

const hideSix = /Bolt|Intake_Cam_Cover|Manifold|Turb|Compressor|Oil_Filler|Coil/, hideOne = /Timing|Pulley|Tensioner|Filler|Turb|Compressor|Flywheel|Front_Cover|Rear_Seal|Cam_Cap|Pan_Bolt/;
function shown(m) {
  const u = m.userData, k = u.p.key;
  if (solo) return m === solo.meshes[0];
  if (mode === 'run' && view === 'six') return !(u.kind === 'block' && (hideSix.test(k) || (k === 'Cam_Bearing_Cap' && u.home.x > 0) || (k === 'Main_Bearing_Shell' && u.home.y !== 0)));
  if (mode === 'run') { if (u.unit) return !hideOne.test(k) && (u.unit.u[2] === 1 || !u.unit.u[2]); return !hideOne.test(k) && !(u.kind === 'block' && u.z > 262 && !u.p.across); }
  if (mode === 'build' && step === 1) return !!u.unit && u.unit.u[2] === 1 && /piston|rod/.test(u.kind);
  return mode === 'apart' || u.step <= step;
}
const tmp = V(), mat = new T.Matrix4();
function poseAll() {
  const run = mode === 'run' && !solo, six = run && view === 'six', one = run && view === 'one', t = turn;
  for (const o of units) {
    pose(o.u, t, o.m); o.g.matrix.copy(o.m); const g = groupApart[o.u[0]]; let k = 0;
    if (mode === 'apart') k = pull; if (k) { o.g.matrix.elements[12] += g[0] * k; o.g.matrix.elements[13] += g[1] * k; }
    if (mode === 'build' && fly < 1) { const s = o.u[0] === 'crank' ? 4 : /piston|rod/.test(o.u[0]) ? 6 : /cam/.test(o.u[0]) ? 10 : 9; if (s === step && step !== 1) o.g.matrix.elements[13] += (step === 4 ? -230 : 260) * (1 - fly); }
    o.g.matrixWorldNeedsUpdate = true;
  }
  for (const m of pieces) {
    const u = m.userData, p = u.p; m.visible = shown(m); if (!m.visible) continue;
    const c = six ? p.along : one ? p.across : null, geo = c ? c.geo : p.geo; if (m.geometry !== geo) { m.geometry = geo; if (u.line) u.line.geometry = c ? c.edges : p.edges; }
    m.position.copy(u.home); let k = mode === 'apart' ? pull : 0;
    if (mode === 'build' && u.step === step && fly < 1) { if (step === 1) k = 1 - fly; else if (!u.unit) { tmp.copy(u.out); if (tmp.length() < 1) tmp.set(0, 160, 0); tmp.setLength(Math.min(260, tmp.length())); m.position.addScaledVector(tmp, 1 - fly); } else if (step === 7 || step === 11) k = 1 - fly; }
    if (solo) { m.position.set(0, 0, 0); } else if (k) m.position.addScaledVector(u.out, k);
    if (u.valve) m.scale.z = (34.5 - (mode === 'apart' || solo ? 0 : lift(u.valve[0], u.valve[2], t))) / 34.5;
    const chopped = one && /Crankshaft|Camshaft/.test(p.key), camy = /Camshaft/.test(p.key); m.material = p === picked ? hot : chopped ? choppedOf(p, camy ? chopCam : chop) : c ? p.sliceMat : p.mat; if (u.line) u.line.material = chopped ? chopInk[camy ? 1 : 0] : ink;
  }
  gasAlong.forEach((g, i) => { g.visible = gasDish[i].visible = six; }); gasAcross.visible = gasAcrossDish.visible = pinCap.visible = one; camCaps.forEach(c => { c.visible = one; }); sparks.forEach(s => { s.visible = false; });
  ticks.visible = !solo && !one && (run || (mode === 'build' && step >= 11 && fly === 1)); if (ticks.visible) belt(t); if (run) gas(t, six);
}
function belt(t) { const n = D.belt.length / 3; for (let i = 0; i < 35; i++) { const s = ((i * n / 35 + t / 360 * 192 / 4) % n + n) % n, k = Math.floor(s), f = s - k, a = 3 * k, b = 3 * ((k + 1) % n); mat.makeRotationZ(D.belt[a + 2]).setPosition(D.belt[a] + (D.belt[b] - D.belt[a]) * f, D.belt[a + 1] + (D.belt[b + 1] - D.belt[a + 1]) * f, 332); ticks.setMatrixAt(i, mat); } ticks.instanceMatrix.needsUpdate = true; }
const chips = all('[data-cyl]');
function gas(t, six) {
  const roof = HEAD + D.roof;
  for (let n = 1; n <= 6; n++) {
    const top = wristY(n, t) + TOP, s = strokeOf(n, t), z = cylZ(n), col = strokes[s][1], rel = turn720(t - fireAt(n));
    if (six) { setPos(gasAlong[n - 1], [[-.3, top, z - 42.9], [-.3, top, z + 42.9], [-.3, roof, z + 42.9], [-.3, roof, z - 42.9]]); setPos(gasDish[n - 1], [[-.3, top - D.dish, z - 36], [-.3, top - D.dish, z + 36], [-.3, top, z + 36], [-.3, top, z - 36]]); gasAlong[n - 1].material.color.set(col); gasDish[n - 1].material.color.set(col); }
    else if (n === 1) { const r = Math.sqrt(43 * 43 - VZ * VZ) - .1, w = D.roof / Math.tan(LEAN), q = Math.sqrt(36 * 36 - VZ * VZ), c = cutZ - .3; setPos(gasAcross, [[0, top, c], [r, top, c], [r, HEAD, c], [w, HEAD, c], [0, roof, c], [-w, HEAD, c], [-r, HEAD, c], [-r, top, c]]); setPos(gasAcrossDish, [[-q, top - D.dish, c], [q, top - D.dish, c], [q, top, c], [-q, top, c]]); gasAcross.material.color.set(col); gasAcrossDish.material.color.set(col); const p = pinAt(1, t); pinCap.position.set(p[0], p[1], 248.15); camCaps.forEach((m, i) => m.position.set(i ? -D.camX : D.camX, D.camY, 261.95)); }
    if ((rel < 22 || rel > 712) && (six || n === 1)) sparks[n - 1].visible = true;
    const chip = chips.find(c => +c.dataset.cyl === n), css = '#' + col.toString(16).padStart(6, '0'); if (chip && chip.dataset.now !== s) { chip.dataset.now = s; chip.style.background = css; chip.setAttribute('aria-label', 'Cylinder ' + n + ': ' + strokes[s][0]); }
  }
  const now = FIRE[Math.floor(turn720(t) / 120)], s1 = strokeOf(1, t);
  if (six) say('Cylinder ' + now + ' is pushing', 'Follow the orange. It jumps 1, 5, 3, 6, 2, 4, so there is always at least one cylinder pushing the crankshaft round.');
  else say(strokes[s1][0], { intake: 'The blue intake valves open and the piston pulls air and fuel in as it goes down.', squeeze: lift('in', 1, t) > .1 ? 'The piston is on its way back up while the intake valves finish closing.' : 'Every valve is shut. The piston squeezes the mixture into about an eighth of the space.', power: lift('ex', 1, t) > .1 ? 'Most of the push is over, so the exhaust valves start opening early to let the pressure out.' : 'The spark lights it. The burning gas shoves the piston down, and the rod turns the crankshaft.', exhaust: 'The red exhaust valves open and the piston pushes the burnt gas out toward the turbos.' }[s1]);
  $('[data-turn]').value = Math.round(turn720(t)); $('[data-deg]').textContent = Math.round(turn720(t)) + '°';
}

// ---------- camera ----------
const views = { build: V(-.95, .42, 1), low: V(.65, -.75, .8), open: V(.8, .75, .9), front: V(.8, .42, 1), six: V(1, .2, .38), one: V(.1, .05, 1), apart: V(.95, .22, .95), part: V(.8, .55, 1) };
function frame(keep) {
  const pts = [], save = [fly, pull]; fly = 1; pull = pullTo; poseAll(); root.updateMatrixWorld(true);
  for (const m of pieces) if (m.visible) { const b = m.geometry.boundingBox; for (let i = 0; i < 8; i++) { const q = V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld); if (mode === 'run' && view === 'one' && !solo) { q.z = Math.min(q.z, 262); q.z = Math.max(q.z, 180); if (q.x > 190) q.x = 190; } pts.push(q); } }
  [fly, pull] = save; poseAll(); if (!pts.length) return;
  const pick = solo ? views.part : mode === 'run' ? views[view] : mode === 'apart' ? views.apart : step === 1 ? views.front : step <= 5 && step >= 3 ? views.low : step === 2 || step === 6 || step === 8 || step === 9 ? views.open : step === 14 ? views.build : views.front;
  const d = (keep && moved ? cam.position.clone().sub(orbit.target) : pick.clone()).normalize(), x = V(0, 1, 0).cross(d).normalize(), y = d.clone().cross(x), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of pts) [x, y, d].forEach((v, i) => { const t = p.dot(v); lo[i] = Math.min(lo[i], t); hi[i] = Math.max(hi[i], t); });
  const at = V(); [x, y, d].forEach((v, i) => at.addScaledVector(v, (lo[i] + hi[i]) / 2)); const h = Math.tan(cam.fov / 2 * RAD); let far = 0;
  for (const p of pts) { const q = p.clone().sub(at); far = Math.max(far, q.dot(d) + Math.max(Math.abs(q.dot(y)) / h, Math.abs(q.dot(x)) / h / cam.aspect) * (mode === 'run' && !solo ? 1.2 : 1.08)); }
  goal = { at, pos: at.clone().addScaledVector(d, far) }; if (!keep) moved = false; ask();
}
orbit.addEventListener('start', () => { goal = null; moved = true; tour = 0; }); orbit.addEventListener('change', () => ask());

function ask() { if (!queued) { queued = true; if (performance.now() - last > 300) last = performance.now() - 16; requestAnimationFrame(tick); } }
function draw() { cam.lookAt(orbit.target); gl.render(scene, cam); }
function tick(now) {
  queued = false; const dt = Math.min(.25, (now - last) / 1000 || .016); last = now; let more = false; const ease = (v, to, k) => still || Math.abs(to - v) < .002 ? to : v + (to - v) * (1 - Math.exp(-dt * k));
  if (speed) { turn = turn720(turn + speed * dt); more = true; }
  if (fly < 1) { fly = ease(fly, 1, 3.2); more = true; } if (pull !== pullTo) { pull = ease(pull, pullTo, 5); more = true; }
  if (tour && now > tour) { if (step < STEPS) { go(step + 1); tour = now + 2600; } else { tour = 0; label(); } } if (tour) more = true;
  poseAll();
  if (goal) { const k = still ? 1 : 1 - Math.exp(-dt * 5), a = cam.position.clone().sub(orbit.target), b = goal.pos.clone().sub(goal.at), sa = new T.Spherical().setFromVector3(a), sb = new T.Spherical().setFromVector3(b); let t = sb.theta - sa.theta; t -= Math.round(t / 2 / Math.PI) * 2 * Math.PI; sa.set(sa.radius + (sb.radius - sa.radius) * k, sa.phi + (sb.phi - sa.phi) * k, sa.theta + t * k); orbit.target.lerp(goal.at, k); cam.position.setFromSpherical(sa).add(orbit.target); if (cam.position.distanceTo(goal.pos) < .6) goal = null; more = true; }
  draw(); box.classList.add('ready'); if (more) ask();
}

// ---------- controls ----------
function label() {
  all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(!solo && b.dataset.mode === mode))); all('[data-for]').forEach(f => { f.hidden = f.dataset.for !== mode; }); all('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  $('[data-step]').value = step; $('[data-count]').textContent = step + ' of ' + STEPS; $('[data-back]').disabled = step === 1; $('[data-on]').disabled = step === STEPS; $('[data-tour]').textContent = tour ? 'Pause' : 'Watch it go together';
  $('[data-play]').textContent = speed ? 'Pause' : 'Run it'; $('[data-key]').hidden = mode !== 'run' || !!solo; document.querySelectorAll('[data-part]').forEach(b => b.setAttribute('aria-pressed', String(!!solo && solo.key === b.dataset.part)));
}
function go(n) { step = n; fly = 0; solo = picked = null; say(...words[n - 1], 1); label(); frame(true); }
function set(m) {
  mode = m; solo = picked = null; tour = 0; speed = 0; pull = pullTo = 0;
  if (m === 'build') { turn = 0; say(...words[step - 1], 1); }
  if (m === 'run') speed = still ? 0 : pace;
  if (m === 'apart') { turn = 0; pullTo = $('[data-pull]').value / 100; say('Pulled apart', 'Every piece, spread out from bottom to top. Tap one to see what it does.', 1); }
  label(); frame();
}
function alone(p) { tour = 0; speed = 0; picked = null; solo = p; say(p.title, p.about + (p.qty > 1 ? ' There are ' + p.qty + ' in the engine.' : ''), 1); label(); frame(); }
all('[data-mode]').forEach(b => b.addEventListener('click', () => set(b.dataset.mode)));
all('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; solo = picked = null; label(); frame(); }));
$('[data-back]').addEventListener('click', () => { tour = 0; go(Math.max(1, step - 1)); }); $('[data-on]').addEventListener('click', () => { tour = 0; go(Math.min(STEPS, step + 1)); });
$('[data-step]').addEventListener('input', e => { tour = 0; go(+e.target.value); });
$('[data-tour]').addEventListener('click', () => { if (tour) { tour = 0; return label(); } go(step === STEPS ? 1 : step); tour = performance.now() + 2600; label(); ask(); });
$('[data-play]').addEventListener('click', () => { const was = solo; solo = null; speed = speed ? 0 : pace; label(); if (was) frame(); else ask(); });
all('[data-pace]').forEach(b => b.addEventListener('click', () => { pace = +b.dataset.pace; if (speed) speed = pace; all('[data-pace]').forEach(o => o.setAttribute('aria-pressed', String(o === b))); ask(); }));
$('[data-turn]').addEventListener('input', e => { const was = solo; speed = 0; solo = null; turn = +e.target.value; label(); if (was) frame(); else ask(); });
$('[data-pull]').addEventListener('input', e => { solo = null; pullTo = e.target.value / 100; label(); frame(true); });
all('[data-zoom]').forEach(b => b.addEventListener('click', () => { const at = (goal?.at ?? orbit.target).clone(), p = (goal?.pos ?? cam.position).clone().sub(at).multiplyScalar(+b.dataset.zoom).clampLength(60, 11000); goal = { at, pos: at.clone().add(p) }; moved = true; ask(); }));
cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (!k) return; e.preventDefault(); goal = null; moved = true; const s = new T.Spherical().setFromVector3(cam.position.clone().sub(orbit.target)); s.theta += k[0]; s.phi = Math.min(3, Math.max(.14, s.phi + k[1])); cam.position.setFromSpherical(s).add(orbit.target); ask(); });
let down; const ray = new T.Raycaster();
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || solo) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const p = ray.intersectObjects(pieces.filter(m => m.visible), false).find(h => !(mode === 'run' && view === 'one' && /Crankshaft|Camshaft/.test(h.object.userData.p.key) && h.point.z > 262))?.object.userData.p; if (mode === 'run') { speed = 0; label(); }
  picked = p === picked ? null : p ?? null; if (mode === 'run') poseAll(); if (picked) say(p.title, p.about, 1); else if (mode === 'build') say(...words[step - 1], 1); if (mode === 'run' && picked) { gl.render(scene, cam); return; } ask();
});
document.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => { alone(parts.find(p => p.key === b.dataset.part)); box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => { if (mode !== 'build') set('build'); go(+b.dataset.goto); box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }));

const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); frame(true); };
frame(); size(); if (goal) { cam.position.copy(goal.pos); orbit.target.copy(goal.at); } new ResizeObserver(size).observe(stage); set('build');

// Hooks for testing: compares this file's maths with the poses worked out by the CAD program.
box.engine = { set, go, alone, parts, pieces, cam, orbit, gl, view: v => { view = v; label(); frame(); }, at: (m, d) => { mode = m; turn = d; speed = 0; label(); poseAll(); }, state: () => ({ mode, view, step, turn, speed, pull: pullTo, solo: solo?.key, picked: picked?.key }),
  finish: () => { fly = 1; pull = pullTo; if (goal) { cam.position.copy(goal.pos); orbit.target.copy(goal.at); goal = null; } poseAll(); draw(); return cv; },
  check: () => { let far = 0, twist = 0; const m = new T.Matrix4(); for (const [t, id, x, y, z, c, s] of D.test) { const e = pose(D.units.find(u => u[1] === id), t, m).elements; far = Math.max(far, Math.abs(e[12] - x), Math.abs(e[13] - y), Math.abs(e[14] - z)); twist = Math.max(twist, Math.abs(e[0] - c), Math.abs(e[1] - s)); } return { poses: D.test.length, far, twist }; } };
