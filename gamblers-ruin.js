const $ = id => document.getElementById(id);
const num = n => Math.round(n).toLocaleString('en');
const cash = n => '$' + num(n);
const pct = (x, places = 1) => (100 * x).toFixed(places) + '%';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const START = 1000, TARGET = 2000, BASE = 50, LEAST = 10;

// Exact chances and average bets come from the Python solver.
const GAMES = {
  edge: { name: 'Loaded coin, 52%', win: .52, rule: 'You win 52% of flips, so the maths is on your side. Full Kelly bets 4% of your money.',
    exact: { flat: .8321, martingale: .5777, kelly: .9693, half: .9974, bold: .52 } },
  fair: { name: 'Fair coin, 50%', win: .5, rule: 'Nobody has an edge. Kelly says not to bet at all, so it just watches.',
    exact: { flat: .5, martingale: .5, bold: .5 } },
  roulette: { name: 'Roulette, 48.6%', win: 18 / 37, rule: 'Betting on red with a single zero. The house has a small edge, and small edges add up.',
    exact: { flat: .2533, martingale: .4464, bold: .4865 } },
};
const WAYS = {
  flat: { name: 'Flat bets', colour: '#257de0' },
  martingale: { name: 'Martingale', colour: '#d2540a' },
  kelly: { name: 'Full Kelly', colour: '#0f8a5f' },
  half: { name: 'Half Kelly', colour: '#0f8a5f' },
  bold: { name: 'Bold play', colour: '#8a1f6e' },
};
let game = GAMES.edge;

// The same rules as the C++ engine, in whole dollars. `last` is the bet just lost.
function betFor(way, money, last, win) {
  let bet = BASE;
  if (way === 'martingale') bet = last ? 2 * last : BASE;
  else if (way === 'bold') bet = money;
  else if (way === 'kelly' || way === 'half') {
    const part = share(way, win);
    if (part <= 0) return 0;
    bet = Math.max(LEAST, Math.floor((part * money + 5e5) / 1e6));
  }
  return Math.min(bet, money, TARGET - money);
}

/* The race: you against three systems, all with the same flips */
let race;
const yourBet = money => Math.min(Math.max(LEAST, Math.round(money * $('share').value / 100)), money, TARGET - money);
function newRace() {
  if (race) cancelAnimationFrame(race.timer);
  const line = (key, name, colour) => ({ key, name, colour, money: START, last: 0, path: [START], done: false });
  race = { flips: 0, timer: 0, players: [line('you', 'You', '#0d2b32'),
    ...['flat', 'martingale', 'half'].map(k => line(k, WAYS[k].name, WAYS[k].colour))] };
  for (const p of race.players) p.out = p.key === 'half' && game.win <= .5;
  $('coin').className = 'coin';
  say('Everyone starts with $1,000. Double it before you go broke.');
  moves(['Flip once', flipOnce], ['Keep flipping', keepGoing]);
  drawRace();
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
const playing = () => race.players.some(p => !p.done && !p.out);
function flip() {
  const won = Math.random() < game.win;
  race.flips++;
  for (const p of race.players) {
    if (p.done || p.out) continue;
    const bet = p.key === 'you' ? yourBet(p.money) : betFor(p.key, p.money, p.last, game.win);
    p.stake = bet;
    p.money += won ? bet : -bet;
    p.last = won ? 0 : bet;
    p.path.push(p.money);
    p.done = p.money <= 0 || p.money >= TARGET;
  }
  return won;
}
function flipOnce() {
  if (race.spinning) return;
  const you = race.players[0], id = race;
  const land = () => {
    if (race !== id) return;
    race.spinning = false;
    const was = you.done, won = flip();
    $('coin').className = 'coin ' + (won ? 'win' : 'lose');
    drawRace();
    if (!playing()) return finish();
    if (was || you.done) return say(you.money ? 'You doubled up. The others are still playing.' : 'You are broke. The others are still playing.');
    say(`${won ? 'Won' : 'Lost'} ${cash(you.stake)}. You have ${cash(you.money)} after ${num(race.flips)} ${race.flips === 1 ? 'flip' : 'flips'}.`);
  };
  if (calm.matches) return land();
  race.spinning = true;
  $('coin').className = 'coin toss';
  setTimeout(land, 420);
}
function keepGoing() {
  const id = race, from = race.flips, began = performance.now();
  race.spinning = false;
  moves(['Skip to the end', () => { cancelAnimationFrame(race.timer); while (playing()) flip(); drawRace(); finish(); }]);
  $('moves').firstChild.focus({ preventScroll: true });
  $('coin').className = 'coin spin';
  (function frame() {
    if (race !== id) return;
    // Slow enough to follow at first, then faster and faster.
    const t = (performance.now() - began) / 1000, due = from + (calm.matches ? 1e9 : 7 * t + 5 * t ** 3);
    while (race.flips < due && playing()) flip();
    drawRace();
    if (!playing()) return finish();
    const left = race.players.filter(p => !p.done && !p.out).length;
    say(`${num(race.flips)} flips. ${left === 1 ? '1 player' : left + ' players'} still going.`);
    race.timer = requestAnimationFrame(frame);
  })();
}
const record = { up: 0, broke: 0 };
function finish() {
  const you = race.players[0], bets = you.path.length - 1, up = you.money > 0;
  const same = race.players.slice(1).filter(p => p.done && (p.money > 0) !== up).map(p => p.name);
  up ? record.up++ : record.broke++;
  $('coin').className = 'coin ' + (up ? 'win' : 'lose');
  say(`You ${up ? 'doubled up' : 'went broke'} after ${num(bets)} ${bets === 1 ? 'flip' : 'flips'}.` +
    (same.length ? ` With the same flips, ${same.join(' and ')} ${up ? 'went broke' : 'doubled up'}.` : ''));
  $('record').textContent = `Your games so far: ${record.up} doubled up, ${record.broke} went broke.`;
  moves(['Play again', () => { newRace(); $('moves').firstChild.focus({ preventScroll: true }); }]);
  $('moves').firstChild.focus({ preventScroll: true });
}
function drawRace() {
  const small = $('race').clientWidth < 520, W = small ? 400 : 720, H = small ? 260 : 330;
  const L = 62, R = W - 16, T = 18, B = H - 30, most = Math.max(40, race.flips * 1.06);
  const x = n => L + (R - L) * n / most, y = m => B - (B - T) * m / TARGET;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Money after each flip for you and the three systems">`;
  s += `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="#f4f8f8"/>`;
  for (const [m, label] of [[0, 'Broke'], [START, '$1,000'], [TARGET, '$2,000']])
    s += `<path d="M${L} ${y(m)}H${R}" stroke="${m === START ? '#c9d5d7' : '#33494f'}" stroke-width="${m === START ? 1 : 2}"/><text x="${L - 8}" y="${y(m) + 4}" text-anchor="end">${label}</text>`;
  s += `<text x="${R}" y="${H - 8}" text-anchor="end">${num(race.flips)} ${race.flips === 1 ? 'flip' : 'flips'}</text>`;
  // You go on last so your line is on top.
  for (const p of [...race.players.slice(1), race.players[0]]) {
    const skip = Math.ceil(p.path.length / 500), points = [];
    for (let i = 0; i < p.path.length; i += skip) points.push(x(i).toFixed(1) + ',' + y(p.path[i]).toFixed(1));
    const end = p.path.length - 1, ex = p.out ? x(race.flips) : x(end);
    points.push(ex.toFixed(1) + ',' + y(p.money).toFixed(1));
    s += `<polyline fill="none" stroke="${p.colour}" stroke-width="${p.key === 'you' ? 3.5 : 2}" stroke-linejoin="round"${p.out ? ' stroke-dasharray="3 5"' : ''} points="${points.join(' ')}"/>`;
    s += `<circle cx="${ex}" cy="${y(p.money)}" r="${p.key === 'you' ? 7 : 5.5}" fill="${p.colour}" stroke="#fff" stroke-width="2"/>`;
  }
  $('race').innerHTML = s + '</svg>';
  $('players').innerHTML = race.players.map(p => {
    const state = p.out ? "won't bet" : p.done ? (p.money ? 'doubled up' : 'broke') : '';
    return `<li${p.done && !p.money ? ' class="broke"' : ''}><span class="key" style="background:${p.colour}"></span><span>${p.name}</span><b>${cash(p.money)}</b><small>${state}</small></li>`;
  }).join('');
}
function showShare() {
  const share = +$('share').value, now = race && !race.players[0].done ? race.players[0].money : START;
  $('share-n').textContent = `${share}% of your money`;
  $('share-says').textContent = share === 100 ? 'Everything, every time. That is bold play.'
    : `That's ${cash(Math.max(LEAST, Math.min(Math.round(now * share / 100), TARGET - now)))} right now. The smallest bet is $10.`;
}
$('share').addEventListener('input', showShare);

/* 50,000 gamblers for every strategy */
const TOTAL = 50000, WATCHED = 160;
let way = 'flat', results = {}, run = 0, seen = false, ink;

// There are over 100 million flips to do, so this loop is written for speed: the bet rule
// is worked out once, and the random numbers (xorshift128) stay in plain integers.
let [a0, a1, a2, a3] = crypto.getRandomValues(new Int32Array(4));
a0 |= 1;
const share = (key, win) => Math.round((key === 'half' ? .5 : 1) * (2 * win - 1) * 1e6);
function live(key, win, path) {
  const cut = Math.floor((win - .5) * 2 ** 32), doubles = key === 'martingale', bold = key === 'bold';
  const kelly = key === 'kelly' || key === 'half' ? share(key, win) / 1e6 : 0;
  let money = START, last = 0, peak = START, low = START, worst = 0, bets = 0;
  while (money > 0 && money < TARGET) {
    let bet = BASE;
    if (kelly) bet = Math.max(LEAST, (kelly * money + .5) | 0);
    else if (doubles) bet = last || BASE;
    else if (bold) bet = money;
    if (bet > money) bet = money;
    if (bet > TARGET - money) bet = TARGET - money;
    bets++;
    let t = a3;
    a3 = a2; a2 = a1; a1 = a0;
    t ^= t << 11; t ^= t >>> 8;
    a0 = t ^ a0 ^ (a0 >>> 19);
    if (a0 < cut) {
      money += bet;
      last = 0;
      if (money > peak) {
        // Only the lowest point since each peak can be a worst fall.
        worst = Math.max(worst, 1 - low / peak);
        peak = low = money;
      }
    } else {
      money -= bet;
      last = 2 * bet;
      if (money < low) low = money;
    }
    if (path) path.push(money);
  }
  return { up: money > 0, bets, worst: Math.max(worst, 1 - low / peak) };
}
const plays = key => game.exact[key] !== undefined;
function tally(key, life) {
  const r = results[key] ??= { n: 0, up: 0, bets: 0, falls: new Uint32Array(101) };
  r.n++;
  r.up += life.up;
  r.bets += life.bets;
  r.falls[Math.floor(life.worst * 100 + 1e-6)]++;
}
function typicalFall(r) {
  for (let i = 0, sum = 0; i <= 100; i++) if ((sum += r.falls[i]) >= r.n / 2) return i;
}
function simulate(fresh) {
  const id = ++run, began = performance.now();
  let before = began;
  if (fresh) results = {};
  delete results[way];
  $('run').disabled = true;
  showResults();
  const canvas = $('swarm'), box = canvas.getBoundingClientRect(), dots = Math.min(2, devicePixelRatio || 1);
  canvas.width = box.width * dots;
  canvas.height = box.height * dots;
  ink = canvas.getContext('2d');
  ink.scale(dots, dots);
  $('swarm-says').textContent = '';
  const key = way, W = box.width, H = box.height;
  if (!plays(key)) {
    ink.fillStyle = '#33494f';
    ink.fillRect(0, H * .62, W, 2);
    $('swarm-says').textContent = `${WAYS[key].name} never bets here, because there is no edge. Not playing is the right answer.`;
  }
  // These gamblers get drawn. They count towards the total like everybody else.
  const paths = [], lives = [];
  for (let i = 0; plays(key) && i < WATCHED; i++) {
    const path = [START];
    lives.push(live(key, game.win, path));
    paths.push(path);
  }
  const most = plays(key) ? Math.max(4, paths.map(p => p.length).sort((a, b) => a - b)[Math.floor(WATCHED * .93)]) : 0;
  const others = Object.keys(WAYS).filter(k => k !== key && plays(k) && !(results[k]?.n >= TOTAL));
  $('swarm-bets').textContent = plays(key) ? `Each line is one gambler, up to ${num(most)} bets` : '';
  let shown = 0;
  const X = n => W * n / most, Y = m => H - 6 - (H - 12) * m / TARGET;
  (function frame() {
    if (id !== run) return;
    // Slow screens get more work per frame, so the wait stays about the same.
    const quick = calm.matches || document.hidden, now = performance.now();
    const stop = now + (quick ? 200 : Math.max(10, Math.min(120, (now - before) * .6)));
    before = now;
    const done = quick ? 1 : Math.min(1, (performance.now() - began) / 3600);
    if (plays(key)) {
      const upto = Math.floor(most * done);
      ink.strokeStyle = ink.fillStyle = WAYS[key].colour;
      ink.lineWidth = 1.3;
      for (const path of paths) {
        if (path.length <= shown) continue;
        ink.globalAlpha = .3;
        ink.beginPath();
        ink.moveTo(X(shown), Y(path[shown]));
        const end = Math.min(upto, path.length - 1);
        for (let i = shown + 1; i <= end; i++) ink.lineTo(X(i), Y(path[i]));
        ink.stroke();
        if (end === path.length - 1 && end > shown) {
          ink.globalAlpha = .8;
          ink.beginPath();
          ink.arc(X(end), Y(path[end]), 3.5, 0, 7);
          ink.fill();
        }
      }
      shown = Math.max(shown, upto);
      for (const life of lives.splice(0)) tally(key, life);
      const due = done === 1 ? TOTAL : Math.floor(TOTAL ** done);
      while (results[key].n < due && performance.now() < stop) for (let i = 0; i < 20 && results[key].n < due; i++) tally(key, live(key, game.win));
    }
    // Whatever time is left in this frame goes to the strategies that aren't on screen.
    if (!plays(key) || done < 1 || results[key].n >= TOTAL)
      while (others.length && performance.now() < stop) {
        for (let i = 0; i < 20 && others.length; i++) {
          tally(others[0], live(others[0], game.win));
          if (results[others[0]].n >= TOTAL) others.shift();
        }
      }
    showResults();
    if (done < 1 || others.length || (plays(key) && results[key].n < TOTAL)) return requestAnimationFrame(frame);
    $('run').disabled = false;
  })();
}
function showResults() {
  const r = results[way], up = r ? r.up / r.n : 0;
  $('split').hidden = !plays(way);
  $('split').parentNode.classList.toggle('alone', !plays(way));
  $('split-up').style.flexGrow = r ? up : .5;
  $('split-up').style.background = WAYS[way].colour;
  $('split-broke').style.flexGrow = r ? 1 - up : .5;
  $('up-n').textContent = r ? pct(up) : '–';
  $('broke-n').textContent = r ? pct(1 - up) : '–';
  $('count').textContent = plays(way) ? `${num(r ? r.n : 0)} gamblers` : '';
  $('results').innerHTML = Object.keys(WAYS).map(key => {
    const got = results[key], name = `<th scope="row"><span class="key" style="background:${WAYS[key].colour}"></span>${WAYS[key].name}</th>`;
    if (!plays(key)) return `<tr>${name}<td colspan="4">Never bets here</td></tr>`;
    return `<tr>${name}<td class="num">${got ? pct(got.up / got.n) : '–'}</td><td class="num">${pct(game.exact[key])}</td><td class="num">${got ? num(got.bets / got.n) : '–'}</td><td class="num">${got ? typicalFall(got) + '%' : '–'}</td></tr>`;
  }).join('');
  drawFalls();
}
$('run').onclick = () => simulate(true);
for (const key in WAYS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = WAYS[key].name;
  b.dataset.way = key;
  b.onclick = () => { way = key; pressWay(); simulate(false); };
  $('ways').append(b);
}
function pressWay() {
  for (const b of $('ways').children) b.setAttribute('aria-pressed', b.dataset.way === way);
}

/* Worst falls: one small histogram for each strategy */
function drawFalls() {
  const small = $('falls').clientWidth < 600, W = small ? 400 : 1000, L = small ? 4 : 130, R = small ? 396 : 830, row = small ? 112 : 104;
  const keys = ['flat', 'martingale', 'kelly', 'half'].filter(plays), H = keys.length * row + 44, slot = (R - L) / 21;
  const share = key => {
    const r = results[key], bins = new Array(21).fill(0);
    if (r) r.falls.forEach((n, i) => { bins[Math.floor(i / 5)] += n / r.n; });
    return bins;
  };
  const all = keys.map(share), top = Math.max(.12, ...all.flat());
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Worst drop during the game for each strategy">`;
  keys.forEach((key, i) => {
    const base = (i + 1) * row, r = results[key], tall = row - 38;
    s += small ? `<text class="name-end" x="${L}" y="${base - tall - 10}">${WAYS[key].name}</text>` : `<text class="name-end" x="${L - 16}" y="${base - 26}" text-anchor="end">${WAYS[key].name}</text>`;
    all[i].forEach((p, b) => {
      const h = tall * p / top;
      if (h > .3) s += `<rect x="${(L + b * slot + 1).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(slot - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${WAYS[key].colour}"><title>${b === 20 ? 'Lost everything' : `Worst drop ${b * 5} to ${b * 5 + 5}%`}: ${pct(p)} of gamblers</title></rect>`;
    });
    s += `<path d="M${L} ${base}H${R}" stroke="#9fb0b3"/>`;
    if (!r) return;
    const mid = typicalFall(r), at = L + (mid / 5 + .1) * slot, note = `typical drop ${mid}%, ${pct(all[i][20])} lose it all`;
    s += `<path d="M${at} ${base}V${base - tall}" stroke="#0d2b32" stroke-width="2" stroke-dasharray="4 3"/>`;
    s += small ? `<text x="${R}" y="${base - tall - 10}" text-anchor="end">${note}</text>`
      : `<text class="name-end" x="${R + 20}" y="${base - 34}">typical: ${mid}%</text><text x="${R + 20}" y="${base - 14}">${pct(all[i][20])} lose it all</text>`;
  });
  for (let t = 0; t <= 100; t += 20) s += `<text x="${L + (t / 5 + (t < 100 ? 0 : small ? 1 : .5)) * slot}" y="${keys.length * row + 20}" text-anchor="${t === 0 ? 'start' : t === 100 && small ? 'end' : 'middle'}">${t}%</text>`;
  $('falls').innerHTML = s + '</svg>';
}

/* Change the odds: exact chances of doubling up, from 44% to 56% in steps of 0.5% */
const ODDS = {
  flat: [.8, 1.2, 1.8, 2.6, 3.9, 5.7, 8.3, 11.9, 16.8, 23.1, 31, 40.1, 50, 59.9, 69, 76.9, 83.2, 88.1, 91.7, 94.3, 96.1, 97.4, 98.2, 98.8, 99.2],
  martingale: [27, 28.7, 30.5, 32.4, 34.3, 36.2, 38.1, 40.1, 42.1, 44, 46, 48, 50, 52, 53.9, 55.9, 57.8, 59.6, 61.5, 63.3, 65.1, 66.8, 68.5, 70.1, 71.7],
  half: [null, null, null, null, null, null, null, null, null, null, null, null, null, 88.1, 97.9, 99.4, 99.7, 99.9, 99.9, 100, 100, 100, 100, 100, 100],
  bold: [44, 44.5, 45, 45.5, 46, 46.5, 47, 47.5, 48, 48.5, 49, 49.5, 50, 50.5, 51, 51.5, 52, 52.5, 53, 53.5, 54, 54.5, 55, 55.5, 56],
};
function drawOdds() {
  const at = +$('odds').value, small = $('odds-chart').clientWidth < 600;
  const W = small ? 400 : 1000, H = small ? 300 : 380, L = 52, R = W - 16, T = 14, B = H - 56;
  const x = i => L + (R - L) * i / 24, y = p => B - (B - T) * p / 100;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Chance of doubling up against the chance of winning each bet">`;
  for (const t of [0, 25, 50, 75, 100]) s += `<path d="M${L} ${y(t)}H${R}" stroke="${t ? '#e4eaeb' : '#9fb0b3'}"/><text x="${L - 9}" y="${y(t) + 4}" text-anchor="end">${t}%</text>`;
  for (let i = 0; i <= 24; i += 4) s += `<text x="${x(i)}" y="${B + 22}" text-anchor="middle">${44 + i / 2}%</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 46}" text-anchor="middle">Chance of winning each bet</text>`;
  s += `<path d="M${x(at)} ${T}V${B}" stroke="#0d2b32" stroke-width="2"/>`;
  for (const key in ODDS) s += `<polyline fill="none" stroke="${WAYS[key].colour}" stroke-width="3" stroke-linejoin="round" points="${ODDS[key].map((p, i) => p === null ? '' : x(i).toFixed(1) + ',' + y(p).toFixed(1)).join(' ').trim()}"/>`;
  for (const key in ODDS) if (ODDS[key][at] !== null) s += `<circle cx="${x(at)}" cy="${y(ODDS[key][at])}" r="7" fill="${WAYS[key].colour}" stroke="#fff" stroke-width="2"/>`;
  $('odds-chart').innerHTML = s + '</svg>';
  $('odds-n').textContent = (44 + at / 2).toFixed(1) + '%';
  $('odds-list').innerHTML = Object.keys(ODDS).map(key => {
    const p = ODDS[key][at];
    return `<li><span class="key" style="background:${WAYS[key].colour}"></span>${WAYS[key].name}<b>${p === null ? "won't bet" : p.toFixed(1) + '%'}</b></li>`;
  }).join('');
  $('odds-says').innerHTML = at === 12 ? '<strong>Fair game: everyone gets exactly 50%.</strong>No betting system can change that. It only changes how you get there.'
    : at < 12 ? '<strong>Bad odds: the fewer bets, the better.</strong>Every bet pays the house a little, so one huge bet beats a thousand small ones. Not playing beats them all.'
      : '<strong>Good odds: go small and be patient.</strong>Every bet is worth a little, so you want to survive long enough to make lots of them.';
}
$('odds').addEventListener('input', drawOdds);

/* The Martingale, one loss at a time */
function runOfLosses(length, bets) {
  // Chance of at least one losing run this long, following the length of the current run.
  let at = new Array(length).fill(0), hit = 0;
  at[0] = 1;
  for (let b = 0; b < bets; b++) {
    const next = new Array(length).fill(0);
    at.forEach((p, i) => {
      next[0] += p * .5;
      if (i + 1 === length) hit += p * .5; else next[i + 1] += p * .5;
    });
    at = next;
  }
  return hit;
}
let lossesShown = 0;
function drawLosses() {
  const n = +$('losses').value;
  let money = START, bet = BASE, html = '';
  for (let i = 0; i < 5; i++) {
    const lost = i < n, stake = Math.min(bet, money), chips = lost ? stake / BASE : 0;
    html += `<div class="stack${lost && i >= lossesShown ? ' fresh' : ''}"><div class="chips">${Array.from({ length: chips }, (_, c) => `<i style="--c:${c}"></i>`).join('')}</div><b>${lost ? '−' + cash(stake) : ''}</b><span>Loss ${i + 1}</span></div>`;
    if (lost) { money -= stake; bet = 2 * stake; }
  }
  lossesShown = n;
  $('stacks').innerHTML = html;
  $('losses-n').textContent = n;
  const next = money ? `The next bet should be ${cash(bet)}${bet > money ? `, but there's only ${cash(money)} left, so it goes all in` : ''}.` : 'There is nothing left to double.';
  $('losses-says').innerHTML = n === 0 ? '<strong>You have $1,000 and bet $50.</strong>Win, and you start again at $50. Lose, and you double.'
    : `<strong>${money ? `Down ${cash(START - money)}, with ${cash(money)} left.` : 'Broke after 5 losses in a row.'}</strong>${next} All of that is to win one $50 bet back. In 100 fair flips, the chance of ${n === 1 ? 'a loss' : n + ' losses in a row'} is ${n < 4 ? 'over 99.9%' : pct(runOfLosses(n, 100))}.`;
}
$('losses').addEventListener('input', drawLosses);

/* Kelly: what 1,000 bets does to a typical $1,000 with a 52% coin */
const typical = share => START * Math.exp(1000 * (.52 * Math.log1p(share) + .48 * Math.log1p(-share)));
// The chance of losing half before doubling, for small bets.
function halving(multiple) {
  const theta = 2 / multiple - 1;
  return Math.abs(theta) < 1e-9 ? .5 : 1 - (1 - 2 ** -theta) / (1 - 4 ** -theta);
}
function drawKelly() {
  const size = $('kelly').value / 200, small = $('kelly-chart').clientWidth < 600;
  const W = small ? 400 : 1000, H = small ? 290 : 360, L = 62, R = W - 20, T = 30, B = H - 56;
  const x = f => L + (R - L) * f / .12, y = m => B - (B - T) * m / 2500;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Typical money after 1,000 bets by size of bet">`;
  for (const m of [0, 1000, 2000]) s += `<path d="M${L} ${y(m)}H${R}" stroke="${m ? '#e4eaeb' : '#9fb0b3'}"/><text x="${L - 9}" y="${y(m) + 4}" text-anchor="end">${cash(m)}</text>`;
  for (let f = 0; f <= 12; f += 2) s += `<text x="${x(f / 100)}" y="${B + 22}" text-anchor="middle">${f}%</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 46}" text-anchor="middle">Share of your money on each bet</text>`;
  const curve = Array.from({ length: 121 }, (_, i) => x(i / 1000).toFixed(1) + ',' + y(typical(i / 1000)).toFixed(1));
  s += `<polygon fill="#0f8a5f" fill-opacity=".1" points="${x(0)},${B} ${curve.join(' ')} ${x(.12)},${B}"/>`;
  s += `<polyline fill="none" stroke="#0f8a5f" stroke-width="3" points="${curve.join(' ')}"/>`;
  s += `<path d="M${x(.04)} ${y(typical(.04))}V${B}" stroke="#33494f" stroke-dasharray="5 4"/><text class="name-end" x="${x(.04)}" y="${T - 10}" text-anchor="middle">Kelly: 4%</text>`;
  s += `<path d="M${x(size)} ${y(typical(size))}V${B}" stroke="#0d2b32" stroke-width="2"/><circle cx="${x(size)}" cy="${y(typical(size))}" r="8" fill="#0d2b32" stroke="#fff" stroke-width="2"/>`;
  $('kelly-chart').innerHTML = s + '</svg>';
  $('kelly-n').textContent = pct(size);
  const lead = size < .02 ? 'Safe but slow.' : size < .035 ? 'Most of the growth, much less of the stress.' : size <= .045 ? 'The fastest growth there is.'
    : size < .078 ? 'Riskier, and it grows slower too.' : size < .083 ? 'Double Kelly: a real edge, and nothing to show for it.' : 'You have an edge and you still go broke.';
  $('kelly-says').innerHTML = `<strong>${lead}</strong>After 1,000 bets the typical $1,000 is ${cash(typical(size))}. The chance of losing half before doubling is ${pct(halving(size / .04), 0)}.`;
}
$('kelly').addEventListener('input', drawKelly);

function setGame(key) {
  game = GAMES[key];
  for (const b of $('games').children) b.setAttribute('aria-pressed', b.dataset.game === key);
  $('rule').textContent = game.rule;
  $('which').textContent = `The same game as above (${game.name.toLowerCase()}), played by 50,000 gamblers for each strategy until they double up or go broke.`;
  record.up = record.broke = 0;
  $('record').textContent = 'Your games will show up here.';
  newRace();
  showShare();
  results = {};
  seen ? simulate(true) : showResults();
}
for (const key in GAMES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.game = key;
  b.textContent = GAMES[key].name;
  b.onclick = () => setGame(key);
  $('games').append(b);
}
let width = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === width) return;
  width = innerWidth;
  drawRace(); drawFalls(); drawOdds(); drawKelly();
});
new IntersectionObserver((entries, watch) => {
  if (!entries.some(e => e.isIntersecting)) return;
  watch.disconnect();
  seen = true;
  simulate(true);
}, { threshold: .4 }).observe($('swarm'));
pressWay();
setGame('edge');
drawOdds();
drawLosses();
drawKelly();
