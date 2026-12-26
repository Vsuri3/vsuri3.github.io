const rand = n => Math.floor(Math.random() * n);
const anyOf = list => list[rand(list.length)];
const goats = (car, pick) => [0, 1, 2].filter(d => d !== car && d !== pick);
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// act() returns the door the host opens, or null when there's no offer to switch.
const HOSTS = {
  classic: { name: 'Classic', stay: '1/3', swap: '2/3',
    rule: 'Knows where the car is, always shows you a goat and always offers a switch.',
    why: "With the classic host, switching wins about twice as often as staying. It's jumpy at first, then luck evens out and both lines settle on the exact answer.",
    act: (car, pick) => anyOf(goats(car, pick)) },
  biased: { name: 'Biased', stay: '1/3', swap: '2/3',
    rule: 'Like the classic host, but opens the higher-numbered door whenever possible.',
    why: 'Switching still wins 2 in 3 overall, but now the opened door is a clue. If you pick door 1 and door 2 opens, the car has to be behind door 3.',
    act: (car, pick) => Math.max(...goats(car, pick)) },
  forgetful: { name: 'Forgetful', stay: '1/2', swap: '1/2',
    rule: 'Forgot where the car is, so opens a door at random.',
    why: "If the car gets shown by accident, the round doesn't count. Those are all rounds where switching would have won, so what's left is an even split.",
    act: (car, pick) => anyOf([0, 1, 2].filter(d => d !== pick)) },
  devious: { name: 'Devious', stay: '1', swap: '0',
    rule: 'Only offers a switch when your first pick is right.',
    why: "Here the offer gives it away. If you're asked to switch, you already have the car.",
    act: (car, pick) => pick === car ? anyOf(goats(car, pick)) : null },
  generous: { name: 'Generous', stay: '0', swap: '1',
    rule: 'Only offers a switch when your first pick is wrong.',
    why: "The opposite of the devious host. An offer means you're on a goat, so always take it.",
    act: (car, pick) => pick !== car ? anyOf(goats(car, pick)) : null },
};
const value = f => { const [a, b = 1] = f.split('/').map(Number); return a / b; };
const pct = x => (100 * x).toFixed(1) + '%';
const num = n => n.toLocaleString('en');
let host, game, record;

/* The game */
function newRound() {
  game = { car: rand(3), pick: null };
  $('doors').replaceChildren(...[1, 2, 3].map(n => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'door';
    b.setAttribute('aria-label', 'Door ' + n);
    b.innerHTML = `<span class="prize" aria-hidden="true"></span><span class="panel-face" aria-hidden="true">${n}</span>`;
    b.onclick = () => choose(n - 1);
    return b;
  }));
  say('Pick a door.');
  moves();
  showRecord();
}
const doors = () => [...$('doors').children];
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
  if (items.length) $('moves').firstChild.focus({ preventScroll: true });
}
function open(d) {
  const el = doors()[d], car = d === game.car;
  el.querySelector('.prize').textContent = car ? '🚗' : '🐐';
  el.setAttribute('aria-label', `Door ${d + 1}, open: ${car ? 'car' : 'goat'}`);
  el.classList.add('open');
}
const again = ['Play again', () => { newRound(); doors()[0].focus({ preventScroll: true }); }];
function choose(d) {
  game.pick = d;
  doors().forEach((el, i) => { el.disabled = true; el.classList.toggle('picked', i === d); });
  const opened = host.act(game.car, d);
  if (opened === null) {
    [0, 1, 2].forEach(open);
    say(`No offer this time. You're stuck with your door, and it's ${d === game.car ? 'the car' : 'a goat'}.`);
    return moves(again);
  }
  open(opened);
  if (opened === game.car) {
    say("Oops, the host opened the door with the car. This round doesn't count.");
    return moves(again);
  }
  const other = 3 - d - opened;
  say(`Door ${opened + 1} has a goat. Keep door ${d + 1} or switch to door ${other + 1}?`);
  moves([`Switch to door ${other + 1}`, () => finish('swap', other)], [`Keep door ${d + 1}`, () => finish('stay', d)]);
}
function finish(move, final) {
  doors().forEach((el, i) => el.classList.toggle('picked', i === final));
  [0, 1, 2].forEach(open);
  const won = final === game.car;
  record[move].n++;
  record[move].w += won;
  say(won ? 'You won the car!' : `A goat. The car was behind door ${game.car + 1}.`);
  moves(again);
  showRecord();
}
function showRecord() {
  const line = (r, word) => r.n ? `${word} won ${r.w} of ${r.n}` : '';
  const parts = [line(record.swap, 'switching'), line(record.stay, 'staying')].filter(Boolean);
  $('record').textContent = parts.length ? `So far with this host: ${parts.join(', ')}.` : 'Your score with this host will show up here.';
}

/* The simulation */
const TOTAL = 20000, L = 50, T = 14;
let W, H, R, B;
function size() {
  // Phones get a smaller drawing, so the text stays readable.
  [W, H, R, B] = $('chart').clientWidth < 600 ? [400, 300, 290, 240] : [1000, 380, 850, 320];
}
size();
const SERIES = [['swap', 'Switch', '#007a9e'], ['stay', 'Stay', 'var(--orange)']];
const X = n => L + (R - L) * Math.log10(n / 10) / Math.log10(TOTAL / 10);
const Y = p => B - (B - T) * p;
let history = [], run = 0, seen = false;
const shown = () => history.filter(h => h.n >= 10 && h.d);

function draw() {
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Win rate of switching and staying as more rounds are played">`;
  for (const t of [0, .25, .5, .75, 1])
    s += `<path d="M${L} ${Y(t)}H${R}" stroke="${t ? '#e4eaeb' : '#9fb0b3'}"/><text x="${L - 9}" y="${Y(t) + 4}" text-anchor="end">${t * 100}%</text>`;
  for (const n of [10, 100, 1000, 10000]) s += `<text x="${X(n)}" y="${B + 22}" text-anchor="middle">${num(n)}</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 48}" text-anchor="middle">Rounds played</text>`;
  const points = shown(), last = points[points.length - 1], tied = host.stay === host.swap;
  for (const [key, name, colour] of SERIES) {
    const exact = Y(value(host[key])), dy = tied ? (key === 'swap' ? -8 : 18) : 5;
    s += `<path d="M${L} ${exact}H${R}" stroke="#33494f" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    if (last) s += `<polyline fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round" points="${points.map(h => X(h.n).toFixed(1) + ',' + Y(h[key] / h.d).toFixed(1)).join(' ')}"/><circle cx="${X(last.n)}" cy="${Y(last[key] / last.d)}" r="6" fill="${colour}" stroke="#fff" stroke-width="2"/>`;
    s += `<rect x="${R + 12}" y="${exact + dy - 7}" width="12" height="4" rx="2" fill="${colour}"/><text class="name-end" x="${R + 29}" y="${exact + dy}">${name} ${host[key]}</text>`;
  }
  $('chart').innerHTML = s + `<path id="hair" stroke="#33494f" visibility="hidden"/></svg><div class="tip" id="tip" hidden></div>`;
  const end = history[history.length - 1];
  $('results').innerHTML = SERIES.map(([key, name, colour]) =>
    `<tr><th scope="row"><span class="key" style="background:${colour}"></span>${name}</th><td class="num">${end ? num(end[key]) : '–'}</td><td class="num">${end ? num(end.d) : '–'}</td><td class="num">${end && end.d ? pct(end[key] / end.d) : '–'}</td><td class="num">${pct(value(host[key]))}</td></tr>`).join('');
}
$('chart').addEventListener('pointermove', e => {
  const points = shown(), box = $('chart').getBoundingClientRect();
  if (!points.length) return;
  const x = (e.clientX - box.left) * W / box.width;
  const near = points.reduce((a, b) => Math.abs(X(b.n) - x) < Math.abs(X(a.n) - x) ? b : a);
  const tip = $('tip'), at = X(near.n), px = at * box.width / W;
  $('hair').setAttribute('d', `M${at} ${T}V${B}`);
  $('hair').setAttribute('visibility', 'visible');
  tip.hidden = false;
  tip.innerHTML = `After ${num(near.n)} rounds<br>Switch ${pct(near.swap / near.d)}<br>Stay ${pct(near.stay / near.d)}`;
  tip.style.left = Math.max(0, px + tip.offsetWidth + 14 > box.width ? px - tip.offsetWidth - 12 : px + 12) + 'px';
});
$('chart').addEventListener('pointerleave', () => { $('hair').setAttribute('visibility', 'hidden'); $('tip').hidden = true; });

function simulate() {
  const id = ++run, tally = { n: 0, d: 0, swap: 0, stay: 0 }, started = performance.now();
  history = [];
  $('run').disabled = true;
  (function frame() {
    if (id !== run) return;
    // Paced by the clock, so it takes 3 seconds on any screen.
    const done = calm.matches || document.hidden ? 1 : Math.min(1, (performance.now() - started) / 3000);
    const due = Math.floor(Math.max(1, TOTAL ** done));
    do {
      const target = Math.min(TOTAL, Math.max(tally.n + 1, Math.ceil(tally.n * 1.05)));
      while (tally.n < target) {
        const car = rand(3), pick = rand(3), opened = host.act(car, pick);
        tally.n++;
        if (opened === null || opened === car) continue;
        tally.d++;
        pick === car ? tally.stay++ : tally.swap++;
      }
      history.push({ ...tally });
    } while (tally.n < due);
    draw();
    if (tally.n < TOTAL) return requestAnimationFrame(frame);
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

/* Many doors */
function many() {
  const n = +$('many').value, yours = Math.floor(n / 3), left = (yours + 1 + Math.floor(n / 2)) % n;
  $('many-n').textContent = n;
  $('tiny').replaceChildren(...Array.from({ length: n }, (_, i) => {
    const d = document.createElement('i');
    d.style.setProperty('--i', i);
    if (i === yours) d.className = 'yours';
    else if (i !== left) d.className = 'gone';
    return d;
  }));
  $('many-says').innerHTML = `<strong>Switching wins ${pct((n - 1) / n)} of the time.</strong>The white door is yours. The host opens ${n - 2 === 1 ? '1 door' : n - 2 + ' doors'} and leaves one other shut.`;
}
$('many').addEventListener('input', many);
many();
new IntersectionObserver((entries, watch) => {
  if (!entries.some(e => e.isIntersecting)) return;
  watch.disconnect();
  many();
}, { threshold: .4 }).observe($('tiny'));

function setHost(key) {
  host = HOSTS[key];
  record = { swap: { w: 0, n: 0 }, stay: { w: 0, n: 0 } };
  run++;
  history = [];
  for (const b of $('hosts').children) b.setAttribute('aria-pressed', b.dataset.host === key);
  $('rule').textContent = host.rule;
  $('why').textContent = host.why;
  $('run').disabled = false;
  newRound();
  seen ? simulate() : draw();
}
for (const key in HOSTS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.host = key;
  b.textContent = HOSTS[key].name;
  b.onclick = () => setHost(key);
  $('hosts').append(b);
}
setHost('classic');
