const $ = id => document.getElementById(id);
const rand = n => Math.floor(Math.random() * n);
const num = n => n.toLocaleString('en');
const pct = x => (100 * x).toFixed(1) + '%';
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Chance of a match in rooms of 0, 1, 2, ... people, until it's almost certain.
function curve(days) {
  const chances = [0];
  for (let i = 0, none = 1; none > .001; i++) {
    none *= 1 - i / days;
    chances.push(1 - none);
  }
  return chances;
}
const PLANETS = {
  mercury: { name: 'Mercury', days: 88, rule: 'A year is only 88 Earth days, so birthdays clash fast.' },
  venus: { name: 'Venus', days: 225, rule: 'A year is 225 Earth days, a bit shorter than ours.' },
  earth: { name: 'Earth', days: 365, rule: 'The usual 365 days, with no leap years.' },
  mars: { name: 'Mars', days: 687, rule: 'A year is 687 Earth days, almost twice as long as ours.' },
};
for (const key in PLANETS) {
  const p = PLANETS[key];
  p.curve = curve(p.days);
  p.needed = chance => p.curve.findIndex(c => c >= chance);
  p.half = p.needed(.5);
}
let planet, room, past;

/* The room */
function dayName(d) {
  if (planet.days !== 365) return 'day ' + (d + 1);
  return new Date(2026, 0, d + 1).toLocaleDateString('en', { month: 'long', day: 'numeric' });
}
function newRoom() {
  if (room) clearTimeout(room.timer);
  room = { born: new Map(), n: 0, over: false, timer: 0 };
  $('year').style.setProperty('--cols', Math.ceil(Math.sqrt(planet.days * 1.65)));
  $('year').replaceChildren(...Array.from({ length: planet.days }, () => document.createElement('i')));
  say('The room is empty. How many people until two share a birthday?');
  moves(['Add a person', add], ['Keep going until two match', fill]);
  showRecord();
}
const say = text => { $('say').textContent = text; };
function moves(...items) {
  $('moves').replaceChildren(...items.map(([label, fn], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = i ? 'button' : 'button solid';
    b.textContent = label;
    b.onclick = fn;
    return b;
  }));
}
function add() {
  const day = rand(planet.days), first = room.born.get(day), cell = $('year').children[day];
  room.n++;
  if (first === undefined) {
    room.born.set(day, room.n);
    cell.className = 'taken';
    const chance = planet.curve[room.n] ?? 1;
    say(`Person ${room.n} was born on ${dayName(day)}. The chance of a match by now was ${pct(chance)}.`);
    return;
  }
  room.over = true;
  cell.className = 'shared';
  past.push(room.n);
  say(`Person ${room.n} shares ${dayName(day)} with person ${first}. That took ${room.n} people.`);
  moves(['Try another room', () => { newRoom(); $('moves').firstChild.focus({ preventScroll: true }); }]);
  $('moves').firstChild.focus({ preventScroll: true });
  showRecord();
}
function fill() {
  if (room.over) return;
  moves();
  add();
  if (room.over) return;
  if (calm.matches) return fill();
  room.timer = setTimeout(fill, 130);
}
function showRecord() {
  if (!past.length) {
    $('record').textContent = `The rooms you fill on ${planet.name} will show up here.`;
    return;
  }
  const mean = past.reduce((a, b) => a + b) / past.length, last = past.slice(-8).join(', ');
  $('record').textContent = past.length === 1 ? `Your first room on ${planet.name} took ${last} people.`
    : `Your ${past.length} rooms on ${planet.name} took ${mean.toFixed(1)} people on average. Latest: ${last}.`;
}

/* The simulation */
const TOTAL = 20000, L = 50, T = 14;
let W, H, R, B;
function size() {
  // Phones get a smaller drawing, so the text stays readable.
  [W, H, R, B] = $('chart').clientWidth < 600 ? [400, 300, 385, 240] : [1000, 380, 985, 320];
}
size();
const Y = p => B - (B - T) * p;
const X = n => L + (R - L) * n / (planet.curve.length - 1);
let firsts, rooms = 0, run = 0, seen = false;

// Share of the rooms so far that had a match by each number of people.
function shares() {
  let sum = 0;
  return planet.curve.map((_, n) => (sum += firsts[n] || 0) / rooms);
}
function draw() {
  const most = planet.curve.length - 1, step = most > 60 ? 20 : 10, half = planet.half, got = rooms ? shares() : null;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Chance of a shared birthday by number of people, simulated and exact">`;
  for (const t of [0, .25, .5, .75, 1])
    s += `<path d="M${L} ${Y(t)}H${R}" stroke="${t ? '#e4eaeb' : '#9fb0b3'}"/><text x="${L - 9}" y="${Y(t) + 4}" text-anchor="end">${t * 100}%</text>`;
  for (let n = 0; n <= most; n += step) s += `<text x="${X(n)}" y="${B + 22}" text-anchor="middle">${n}</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 48}" text-anchor="middle">People in the room</text>`;
  s += `<path d="M${X(half)} ${B}V${Y(planet.curve[half])}" stroke="var(--orange)" stroke-width="2"/>`;
  if (got) s += `<polyline fill="none" stroke="#007a9e" stroke-width="3" stroke-linejoin="round" points="${got.map((p, n) => X(n).toFixed(1) + ',' + Y(p).toFixed(1)).join(' ')}"/>`;
  s += `<polyline fill="none" stroke="#33494f" stroke-width="1.5" stroke-dasharray="6 4" points="${planet.curve.map((p, n) => X(n).toFixed(1) + ',' + Y(p).toFixed(1)).join(' ')}"/>`;
  s += `<circle cx="${X(half)}" cy="${Y(planet.curve[half])}" r="6" fill="var(--orange)" stroke="#fff" stroke-width="2"/>`;
  s += `<text class="name-end" x="${X(half) + 14}" y="${Y(.5) + 24}">${half} people: ${pct(planet.curve[half])}</text>`;
  $('chart').innerHTML = s + `<path id="hair" stroke="#33494f" visibility="hidden"/></svg><div class="tip" id="tip" hidden></div>`;
  $('rooms').textContent = `${num(rooms)} rooms filled`;
  $('results').innerHTML = [.1, .5, .7, .9, .99].map(planet.needed).map(n =>
    `<tr><th scope="row">${n}</th><td class="num">${num(n * (n - 1) / 2)}</td><td class="num">${got ? pct(got[n]) : '–'}</td><td class="num">${pct(planet.curve[n])}</td></tr>`).join('');
}
$('chart').addEventListener('pointermove', e => {
  if (!rooms) return;
  const box = $('chart').getBoundingClientRect(), most = planet.curve.length - 1;
  const n = Math.max(0, Math.min(most, Math.round(((e.clientX - box.left) * W / box.width - L) / (R - L) * most)));
  const tip = $('tip'), px = X(n) * box.width / W;
  $('hair').setAttribute('d', `M${X(n)} ${T}V${B}`);
  $('hair').setAttribute('visibility', 'visible');
  tip.hidden = false;
  tip.innerHTML = `${n} ${n === 1 ? 'person' : 'people'}<br>Simulated ${pct(shares()[n])}<br>Exact ${pct(planet.curve[n])}`;
  tip.style.left = Math.max(0, px + tip.offsetWidth + 14 > box.width ? px - tip.offsetWidth - 12 : px + 12) + 'px';
});
$('chart').addEventListener('pointerleave', () => { $('hair').setAttribute('visibility', 'hidden'); $('tip').hidden = true; });

function firstMatch(days, taken) {
  taken.fill(0);
  for (let n = 1; ; n++) {
    const d = rand(days);
    if (taken[d]) return n;
    taken[d] = 1;
  }
}
function simulate() {
  const id = ++run, taken = new Uint8Array(planet.days), started = performance.now();
  firsts = [];
  rooms = 0;
  $('run').disabled = true;
  (function frame() {
    if (id !== run) return;
    // Paced by the clock, so it takes 3 seconds on any screen.
    const done = calm.matches || document.hidden ? 1 : Math.min(1, (performance.now() - started) / 3000);
    const due = Math.floor(Math.max(1, TOTAL ** done));
    for (; rooms < due; rooms++) {
      const n = firstMatch(planet.days, taken);
      firsts[n] = (firsts[n] || 0) + 1;
    }
    draw();
    if (rooms < TOTAL) return requestAnimationFrame(frame);
    $('run').disabled = false;
  })();
}
$('run').onclick = simulate;
addEventListener('resize', () => { const was = W; size(); if (W !== was) draw(); });
new IntersectionObserver((entries, watch) => {
  if (!entries.some(e => e.isIntersecting)) return;
  watch.disconnect();
  seen = true;
  simulate();
}, { threshold: .4 }).observe($('chart'));

/* Pairs: one square for every two people, on Earth */
const people = Array.from({ length: 60 }, () => rand(365));
function pairs() {
  const n = +$('people').value, S = 10;
  let s = '', matches = 0;
  for (let i = 1; i < n; i++)
    for (let j = 0; j < i; j++) {
      const same = people[i] === people[j];
      matches += same;
      if (!same) s += `<rect x="${j * S}" y="${(i - 1) * S}" width="8" height="8" rx="1"/>`;
    }
  // Matches go on last so their outlines sit on top.
  for (let i = 1; i < n; i++)
    for (let j = 0; j < i; j++)
      if (people[i] === people[j]) s += `<rect class="same" x="${j * S - 1}" y="${(i - 1) * S - 1}" width="10" height="10" rx="1"/>`;
  const side = Math.max((n - 1) * S, 40);
  $('grid').innerHTML = `<svg viewBox="-3 -3 ${side + 6} ${side + 6}" aria-hidden="true">${s}</svg>`;
  $('people-n').textContent = n;
  const found = matches === 0 ? 'no matches' : matches === 1 ? '1 match' : matches + ' matches';
  $('pairs-says').innerHTML = `<strong>${n} people make ${num(n * (n - 1) / 2)} ${n === 2 ? 'pair' : 'pairs'}.</strong>This room has ${found}. The chance of at least one is ${pct(PLANETS.earth.curve[n])}.`;
}
$('people').addEventListener('input', pairs);
$('reroll').onclick = () => { people.forEach((_, i) => { people[i] = rand(365); }); pairs(); };
pairs();

/* Hash collisions: real SHA-256, cut down to its first few bits */
const K = [], START = [];
(function constants() {
  // SHA-256 uses the fractional parts of the roots of the first 64 primes.
  const part = x => ((x - Math.floor(x)) * 2 ** 32) | 0;
  for (let n = 2; K.length < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false;
    if (!prime) continue;
    if (START.length < 8) START.push(part(Math.sqrt(n)));
    K.push(part(Math.cbrt(n)));
  }
})();
const words = new Int32Array(64);
// Hashes a short piece of plain text (up to 55 letters) into eight 32-bit numbers.
function sha256(text) {
  words.fill(0);
  for (let i = 0; i < text.length; i++) words[i >> 2] |= text.charCodeAt(i) << (24 - i % 4 * 8);
  words[text.length >> 2] |= 128 << (24 - text.length % 4 * 8);
  words[15] = text.length * 8;
  const turn = (x, n) => x >>> n | x << (32 - n);
  for (let i = 16; i < 64; i++) {
    const a = words[i - 15], b = words[i - 2];
    words[i] = words[i - 16] + (turn(a, 7) ^ turn(a, 18) ^ a >>> 3) + words[i - 7] + (turn(b, 17) ^ turn(b, 19) ^ b >>> 10) | 0;
  }
  let [a, b, c, d, e, f, g, h] = START;
  for (let i = 0; i < 64; i++) {
    const x = h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + (e & f ^ ~e & g) + K[i] + words[i] | 0;
    const y = (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
    h = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0;
  }
  return [a, b, c, d, e, f, g, h].map((x, i) => (x + START[i]) >>> 0);
}
const hex = text => sha256(text).map(x => x.toString(16).padStart(8, '0')).join('');
let hunt = 0;
const typical = bits => Math.sqrt(Math.PI / 2 * 2 ** bits);
function setBits() {
  const bits = +$('bits').value;
  hunt++;
  $('bits-n').textContent = bits;
  $('found').replaceChildren();
  $('hunt').disabled = false;
  $('hunt-says').innerHTML = `<strong>${num(2 ** bits)} possible values.</strong>A collision should take about ${num(Math.round(typical(bits)))} tries.`;
}
function search() {
  const id = ++hunt, bits = +$('bits').value, seenAt = new Map(), name = 'guest' + (1000 + rand(9000));
  let n = 0;
  $('hunt').disabled = true;
  $('found').replaceChildren();
  (function frame() {
    if (id !== hunt) return;
    const stop = performance.now() + 12;
    while (performance.now() < stop) {
      const tag = sha256(`${name}-${++n}`)[0] >>> (32 - bits), first = seenAt.get(tag);
      if (first !== undefined) return show(name, first, n, bits);
      seenAt.set(tag, n);
    }
    $('hunt-says').innerHTML = `<strong>${num(n)} hashes so far, no collision.</strong>It should take about ${num(Math.round(typical(bits)))}.`;
    requestAnimationFrame(frame);
  })();
}
function show(name, a, b, bits) {
  $('found').replaceChildren(...[a, b].map(n => {
    const li = document.createElement('li'), full = hex(`${name}-${n}`);
    li.innerHTML = `<b>${name}-${n}</b><code><mark>${full.slice(0, bits / 4)}</mark>${full.slice(bits / 4)}</code>`;
    return li;
  }));
  $('hunt-says').innerHTML = `<strong>Collision after ${num(b)} tries.</strong>That's ${(100 * b / 2 ** bits).toPrecision(2)}% of the ${num(2 ** bits)} possible values. Both hashes start with the same ${bits} bits.`;
  $('hunt').disabled = false;
}
$('bits').addEventListener('input', setBits);
$('hunt').onclick = search;
setBits();

function setPlanet(key) {
  planet = PLANETS[key];
  past = [];
  run++;
  rooms = 0;
  firsts = [];
  for (const b of $('planets').children) b.setAttribute('aria-pressed', b.dataset.planet === key);
  $('rule').textContent = planet.rule;
  $('why').textContent = `Every room fills up until two people match. On ${planet.name} it takes ${planet.half} people for a match to be more likely than not, out of ${planet.days} possible birthdays.`;
  $('run').disabled = false;
  newRoom();
  seen ? simulate() : draw();
}
for (const key in PLANETS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.planet = key;
  b.textContent = PLANETS[key].name;
  b.onclick = () => setPlanet(key);
  $('planets').append(b);
}
setPlanet('earth');
