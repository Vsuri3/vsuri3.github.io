// Exact numbers from the Python solver: what the banker gains by drawing, in cents per $1.
const GAIN = [[46.2,93.2,96.0,80.6,65.1,49.7,45.9,54.0,62.0,70.0,78.1],[46.0,62.9,77.4,80.4,65.0,49.5,34.1,30.3,38.3,46.3,54.8],[46.0,39.3,47.2,61.8,64.9,49.5,34.1,18.5,14.8,23.3,31.3],[46.1,15.7,23.7,31.5,46.3,49.3,33.9,18.4,3.5,-0.2,7.8],[46.0,-7.8,0.2,8.1,16.0,30.8,33.8,18.8,3.4,-12.1,-15.7],[46.2,-31.2,-23.1,-15.1,-7.3,0.7,16.0,18.9,3.5,-12.0,-27.4],[7.9,-43.0,-46.6,-38.6,-30.6,-22.3,-14.2,0.4,3.4,-12.1,-27.5],[-69.1,-43.0,-58.4,-62.0,-53.5,-45.7,-37.7,-29.6,-15.0,-12.1,-27.5]];

const worth = card => { const r = card >> 2; return r === 12 ? 1 : r < 8 ? r + 2 : 0; };
const bankerDraws = (total, third) => total <= 2 || (third === null ? total <= 5
  : total === 3 ? third !== 8 : total === 4 ? third >= 2 && third <= 7 : total === 5 ? third >= 4 && third <= 7
    : total === 6 && (third === 6 || third === 7));
const SIDES = ['Player', 'Banker', 'Tie'], COLOURS = ['#257de0', '#d2540a', '#0f8a5f'];

/* The table */
let shoe = [], bet = 1, money = 0, played = 0, dealing = 0, beads = [];
const say = text => { $('say').textContent = text; };
function record() {
  $('record').textContent = played ? `${num(played)} ${played === 1 ? 'hand' : 'hands'} at $100 each: ${signed(money)}. In the long run this bet costs $${[1.24, 1.06, 14.36][bet].toFixed(2)} a hand.`
    : 'Every bet is $100. Your results will show up here.';
}
function drawBeads() {
  $('beads').innerHTML = beads.slice(-72).map(w => `<i style="background:${COLOURS[w]}" title="${SIDES[w]}">${SIDES[w][0]}</i>`).join('');
}
// Works out a whole hand first. The table then shows it one card at a time.
function dealHand() {
  if (shoe.length < 14) { shoe = shuffled(8); beads = []; }
  const p = [], b = [];
  p.push(shoe.pop()); b.push(shoe.pop()); p.push(shoe.pop()); b.push(shoe.pop());
  const sum = cards => cards.reduce((t, c) => t + worth(c), 0) % 10, steps = [];
  const p2 = sum(p), b2 = sum(b);
  if (p2 >= 8 || b2 >= 8) steps.push(`${Math.max(p2, b2)} from two cards is a natural, so nobody draws.`);
  else {
    let third = null;
    if (p2 <= 5) { p.push(shoe.pop()); third = worth(p[2]); steps.push(`The player has ${p2}, and 5 or less has to draw.`); }
    else steps.push(`The player has ${p2}, and 6 or 7 has to stand.`);
    const why = third === null ? 'the player stood' : `the player drew ${third === 1 ? 'an ace' : third === 8 ? 'an 8' : third ? 'a ' + third : 'a card worth 0'}`;
    if (bankerDraws(b2, third)) { b.push(shoe.pop()); steps.push(`The banker has ${b2} and ${why}, so the banker draws.`); }
    else steps.push(`The banker has ${b2} and ${why}, so the banker stands.`);
  }
  const pt = sum(p), bt = sum(b);
  return { p, b, p2, b2, steps, pt, bt, winner: pt > bt ? 0 : bt > pt ? 1 : 2 };
}
const paid = (pick, winner) => pick === 2 ? (winner === 2 ? 800 : -100) : winner === 2 ? 0 : pick !== winner ? -100 : pick === 1 ? 95 : 100;
function settle(hand) {
  beads.push(hand.winner);
  money += paid(bet, hand.winner);
  played++;
}
async function deal() {
  const id = ++dealing, hand = dealHand();
  buttons($('moves'));
  for (const side of ['p', 'b']) { $(side + '-cards').replaceChildren(); $(side + '-total').textContent = ''; $(side + '-hand').className = 'hand'; }
  say('Two cards each.');
  const put = async (side, i) => {
    const card = cardElement(hand[side][i], true);
    if (i === 2) card.classList.add('third');
    $(side + '-cards').append(card);
    await wait(170);
    card.classList.remove('down');
    await wait(230);
  };
  for (const [side, i] of [['p', 0], ['b', 0], ['p', 1], ['b', 1]]) { await put(side, i); if (id !== dealing) return; }
  $('p-total').textContent = hand.p2;
  $('b-total').textContent = hand.b2;
  for (const step of hand.steps) {
    say(step);
    await wait(1100);
    if (id !== dealing) return;
    const side = step.startsWith('The player has') ? 'p' : step.startsWith('The banker') ? 'b' : '';
    if (side && hand[side].length === 3 && (side === 'p' ? step.includes('draw') : step.endsWith('draws.'))) {
      await put(side, 2);
      if (id !== dealing) return;
      $(side + '-total').textContent = side === 'p' ? hand.pt : hand.bt;
      await wait(500);
      if (id !== dealing) return;
    }
  }
  settle(hand);
  if (hand.winner < 2) $((hand.winner ? 'b' : 'p') + '-hand').classList.add('won');
  const won = paid(bet, hand.winner);
  say(`${hand.winner === 2 ? `Tie at ${hand.pt}` : `${SIDES[hand.winner]} wins ${Math.max(hand.pt, hand.bt)} to ${Math.min(hand.pt, hand.bt)}`}. ${won > 0 ? `You win $${won}.` : won ? 'You lose $100.' : 'Your bet comes back.'}`);
  drawBeads();
  record();
  ready();
}
function rest() {
  const id = ++dealing;
  buttons($('moves'));
  if (shoe.length < 14) { shoe = shuffled(8); beads = []; }
  const before = money, start = played;
  (function next() {
    if (id !== dealing) return;
    for (let i = calm.matches ? 100 : 1; i-- && shoe.length >= 14;) settle(dealHand());
    drawBeads();
    record();
    if (shoe.length >= 14) return setTimeout(next, 45);
    say(`That's the end of the shoe. ${played - start} hands, and you ${money === before ? 'broke even' : money > before ? `won ${signed(money - before).slice(1)}` : `lost ${signed(before - money).slice(1)}`}.`);
    ready();
  })();
  say('Dealing the rest of the shoe.');
}
const ready = () => buttons($('moves'), ['Deal a hand', deal], ['Deal the rest of the shoe', rest]);
picker($('bets'), { 1: 'Banker, pays 19 to 20', 0: 'Player, pays 1 to 1', 2: 'Tie, pays 8 to 1' }, '1', key => { bet = +key; money = played = 0; tips(); record(); });
function tips() {
  $('rule').textContent = ['Nearly as good as banker. It wins 44.6% of hands.', 'The best bet on the table, even after the 5% commission. It wins 45.9% of hands.', 'It looks tempting at 8 to 1, but ties only come up 9.5% of the time.'][bet];
}
tips();
record();
ready();
say('Pick a side and deal. Nobody makes any decisions after that.');

/* Four systems on the same shoes */
const SYSTEMS = [['Always banker', '#d2540a'], ['Always player', '#257de0'], ['Follow the last winner', '#0f8a5f'], ['Bet against the last winner', '#8a1f6e'], ['Always tie', '#33494f']];
const HANDS = 2e6;
let sums, bets, points, hands = 0, run = 0, seen = false;
// Card values only, shuffled one card at a time as they are needed.
const quick = new Uint8Array(416);
function refill() { let i = 0; for (let v = 0; v < 10; v++) for (let n = v ? 32 : 128; n--;) quick[i++] = v; }
refill();
function playShoe() {
  let at = 0, last = 2;
  const next = () => { const j = at + below(416 - at), v = quick[j]; quick[j] = quick[at]; quick[at++] = v; return v; };
  while (at < 402) {
    const p1 = next(), b1 = next();
    let p = (p1 + next()) % 10, b = (b1 + next()) % 10;
    if (p < 8 && b < 8) {
      let third = null;
      if (p <= 5) { third = next(); p = (p + third) % 10; }
      if (bankerDraws(b, third)) b = (b + next()) % 10;
    }
    const w = p > b ? 0 : b > p ? 1 : 2;
    sums[0] += paid(1, w); sums[1] += paid(0, w); sums[4] += paid(2, w);
    bets[0]++; bets[1]++; bets[4]++;
    if (last !== 2) { sums[2] += paid(last, w); sums[3] += paid(1 - last, w); bets[2]++; bets[3]++; }
    if (w !== 2) last = w;
    hands++;
  }
}
const cost = i => bets[i] ? -sums[i] / bets[i] : 0;
function drawSystems() {
  const small = $('chart').clientWidth < 600, W = small ? 400 : 1000, H = small ? 300 : 380, L = 50, R = W - 16, T = 14, B = H - 56;
  const lo = Math.log(500), hi = Math.log(HANDS), x = n => L + (R - L) * (Math.log(n) - lo) / (hi - lo), y = c => B - (B - T) * (Math.max(-3, Math.min(6, c)) + 3) / 9;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Average cost of a $100 bet for four systems as more hands are dealt">`;
  for (const c of [-2, 0, 2, 4, 6]) s += `<path d="M${L} ${y(c)}H${R}" stroke="${c ? '#e4eaeb' : '#9fb0b3'}"/><text x="${L - 9}" y="${y(c) + 4}" text-anchor="end">${c < 0 ? '−' : ''}$${Math.abs(c)}</text>`;
  for (const n of [1e3, 1e4, 1e5, 1e6]) s += `<text x="${x(n)}" y="${B + 22}" text-anchor="middle">${num(n)}</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 46}" text-anchor="middle">Hands dealt</text>`;
  s += `<rect x="${L}" y="${y(1.24)}" width="${R - L}" height="${y(1.06) - y(1.24)}" fill="#0d2b32" fill-opacity=".25"/>`;
  for (let i = 0; i < 4; i++) if (points.length > 1) s += `<polyline fill="none" stroke="${SYSTEMS[i][1]}" stroke-width="2.5" stroke-linejoin="round" points="${points.map(p => x(p[0]).toFixed(1) + ',' + y(p[1][i]).toFixed(1)).join(' ')}"/>`;
  $('chart').innerHTML = s + '</svg>';
  $('hands').textContent = `${num(hands)} hands dealt`;
  $('results').innerHTML = SYSTEMS.map(([name, colour], i) => `<tr><th scope="row"><span class="key" style="background:${colour}"></span>${name}</th><td class="num">${bets[i] ? '$' + cost(i).toFixed(2) : '–'}</td><td class="num">${['$1.06', '$1.24', 'in between', 'in between', '$14.36'][i]}</td></tr>`).join('');
}
function simulate() {
  const id = ++run, began = performance.now();
  sums = [0, 0, 0, 0, 0]; bets = [0, 0, 0, 0, 0]; points = []; hands = 0;
  $('run').disabled = true;
  (function frame() {
    if (id !== run) return;
    const fast = calm.matches || document.hidden, done = fast ? 1 : Math.min(1, (performance.now() - began) / 5000);
    const due = 500 * (HANDS / 500) ** done, stop = performance.now() + (fast ? 300 : 30);
    while (hands < due && performance.now() < stop) playShoe();
    points.push([Math.min(HANDS, hands), [0, 1, 2, 3].map(cost)]);
    drawSystems();
    if (hands < HANDS) return requestAnimationFrame(frame);
    $('run').disabled = false;
  })();
}
sums = [0, 0, 0, 0, 0]; bets = [0, 0, 0, 0, 0]; points = [];
drawSystems();
$('run').onclick = simulate;
whenSeen($('chart'), simulate);

/* What each bet costs */
const COSTS = [['Banker', '19 to 20', 1.06], ['Player', '1 to 1', 1.24], ['Banker without commission', '1 to 1, half on a 6', 1.46], ['Tie at 9 to 1', '9 to 1', 4.84], ['Dragon 7', '40 to 1', 7.61], ['Panda 8', '25 to 1', 10.19], ['Player or banker pair', '11 to 1', 10.36], ['Tie at 8 to 1', '8 to 1', 14.36]];
$('costs').innerHTML = COSTS.map(([name, pays, c], i) => `<li style="--w:${c / 14.36};--i:${i}"><span>${name}<small>pays ${pays}</small></span><i${c < 1.3 ? ' class="good"' : ''}></i><b>$${c.toFixed(2)}</b></li>`).join('');
whenSeen($('costs'), () => $('costs').classList.add('grown'));

/* The banker's rule */
const THIRDS = ['Stood', '10', 'A', '2', '3', '4', '5', '6', '7', '8', '9'];
let spot = [6, 0];
function drawRule() {
  const rows = GAIN.map((row, total) => `<tr><th scope="row">${total}</th>${row.map((gain, j) => {
    const draws = bankerDraws(total, j ? j - 1 : null), wrong = draws !== gain > 0;
    return `<td><button type="button" data-spot="${total},${j}" class="${draws ? 'draw' : 'stand'}${wrong ? ' wrong' : ''}" aria-pressed="${spot[0] === total && spot[1] === j}" aria-label="Banker ${total}, player ${j ? 'drew ' + THIRDS[j] : 'stood'}: ${draws ? 'draw' : 'stand'}">${draws ? 'D' : 'S'}</button></td>`;
  }).join('')}</tr>`).join('');
  $('rule-grid').innerHTML = `<thead><tr><th scope="col">Banker</th>${THIRDS.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>`;
  const [total, j] = spot, gain = GAIN[total][j], draws = bankerDraws(total, j ? j - 1 : null), wrong = draws !== gain > 0;
  $('rule-says').innerHTML = `<strong>Banker has ${total}, player ${j ? `drew ${THIRDS[j] === 'A' ? 'an ace' : THIRDS[j] === '8' ? 'an 8' : THIRDS[j] === '10' ? 'a 10 or picture' : 'a ' + THIRDS[j]}` : 'stood'}: the rule says ${draws ? 'draw' : 'stand'}.</strong>` +
    `Drawing ${gain > 0 ? 'gains' : 'loses'} the banker ${Math.abs(gain).toFixed(1)} cents for every dollar bet, compared with standing. ${wrong ? 'So the rule gets this one wrong.' : Math.abs(gain) < 1 ? 'This one is very close.' : 'The rule is right.'}`;
}
$('rule-grid').addEventListener('click', e => {
  const key = e.target.dataset.spot;
  if (!key) return;
  spot = key.split(',').map(Number);
  drawRule();
  $('rule-grid').querySelector(`[data-spot="${key}"]`).focus({ preventScroll: true });
});
drawRule();

/* Rig the shoe: counts every possible hand from whatever cards are left */
const left = [128, 32, 32, 32, 32, 32, 32, 32, 32, 32], NAMES = ['10 J Q K', 'Aces', '2s', '3s', '4s', '5s', '6s', '7s', '8s', '9s'];
function countWays() {
  const c = left.slice(), size = c.reduce((a, b) => a + b), out = [0, 0, 0];
  const end = (p, b, n) => { out[p > b ? 0 : b > p ? 1 : 2] += n; };
  for (let p1 = 0; p1 < 10; p1++) { const n1 = c[p1]--; if (n1 > 0) for (let p2 = p1; p2 < 10; p2++) { const n2 = c[p2]--; if (n2 > 0) for (let b1 = 0; b1 < 10; b1++) { const n3 = c[b1]--; if (n3 > 0) for (let b2 = b1; b2 < 10; b2++) {
    const n4 = c[b2]--, p = (p1 + p2) % 10, b = (b1 + b2) % 10;
    if (n4 > 0) {
      const n = n1 * n2 * n3 * n4 * (p1 === p2 ? 1 : 2) * (b1 === b2 ? 1 : 2);
      if (p >= 8 || b >= 8 || (p >= 6 && !bankerDraws(b, null))) end(p, b, n * (size - 4) * (size - 5));
      else if (p >= 6) for (let d = 0; d < 10; d++) end(p, (b + d) % 10, n * c[d] * (size - 5));
      else for (let t = 0; t < 10; t++) {
        const n5 = c[t]--, now = (p + t) % 10;
        if (n5 > 0) { if (bankerDraws(b, t)) for (let d = 0; d < 10; d++) end(now, (b + d) % 10, n * n5 * c[d]); else end(now, b, n * n5 * (size - 5)); }
        c[t]++;
      }
    }
    c[b2]++;
  } c[b1]++; } c[p2]++; } c[p1]++; }
  return out;
}
function drawRig() {
  const size = left.reduce((a, b) => a + b);
  left.forEach((n, i) => { $('left-' + i).textContent = n; });
  if (size < 6) { $('rig-says').innerHTML = '<strong>That\'s not enough cards.</strong>A hand can take up to six.'; $('rig').innerHTML = ''; return; }
  const [p, b, t] = countWays(), all = p + b + t;
  const edges = [['Banker', (.95 * b - p) / all], ['Player', (p - b) / all], ['Tie', (8 * t - p - b) / all]];
  $('rig').innerHTML = edges.map(([name, e]) => `<li class="${e > 0 ? 'up' : ''}"><span>${name}</span><b>${e > 0 ? '+' : '−'}$${Math.abs(100 * e).toFixed(2)}</b><small>per $100</small></li>`).join('');
  const best = edges.reduce((a, c) => c[1] > a[1] ? c : a), changed = size !== 416;
  $('rig-says').innerHTML = best[1] > 0 ? `<strong>You'd have an edge on ${best[0].toLowerCase()}.</strong>A real shoe almost never gets this lopsided.`
    : changed ? '<strong>The house still wins every bet.</strong>Keep taking cards out and see how far you have to go.' : '<strong>This is a full shoe of eight decks.</strong>Take cards out and see if you can find a bet that beats the house.';
}
$('ranks').innerHTML = NAMES.map((name, i) => `<label class="slide"><span>${name}</span><output id="left-${i}"></output><input type="range" min="0" max="${left[i]}" value="${left[i]}" data-rank="${i}"></label>`).join('');
$('ranks').addEventListener('input', e => { left[e.target.dataset.rank] = +e.target.value; drawRig(); });
function setShoe(counts) { counts.forEach((n, i) => { left[i] = n; $('ranks').querySelector(`[data-rank="${i}"]`).value = n; }); drawRig(); }
buttons($('presets'), ['Full shoe', () => setShoe([128, 32, 32, 32, 32, 32, 32, 32, 32, 32])], ['No 4s', () => setShoe([128, 32, 32, 32, 0, 32, 32, 32, 32, 32])], ['No 6s', () => setShoe([128, 32, 32, 32, 32, 32, 0, 32, 32, 32])], ['Only even cards', () => setShoe([128, 0, 32, 0, 32, 0, 32, 0, 32, 0])]);
drawRig();
onWidth(drawSystems);
