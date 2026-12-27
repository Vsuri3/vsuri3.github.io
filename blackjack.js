// Exact values from the C++ solver, in dollars per $100 bet, then results by true count.
const CELLS = {"h5":[["HH",-29.2,-12.9,-58.5],["HH",-25.1,-9.5,-50.2],["HH",-20.5,-5.8,-41.1],["HH",-15.8,-1.7,-31.5],["HH",-14.9,0.2,-29.7],["HH",-47.4,-11.9,-94.9],["HH",-51.1,-18.7,-102.2],["HH",-54.2,-26.6,-108.3],["HH",-57.7,-36.6,-107.7],["HH",-77.0,-50.4,-122.9]],"h6":[["HH",-29.2,-14.2,-56.3],["HH",-24.9,-10.7,-47.7],["HH",-20.5,-7.0,-39.0],["HH",-15.7,-2.8,-29.6],["HH",-14.8,-0.9,-27.1],["HH",-47.4,-15.4,-89.0],["HH",-51.2,-22.0,-100.5],["HH",-54.1,-29.5,-106.4],["HH",-57.7,-39.0,-105.9],["HH",-76.9,-52.4,-120.9]],"h7":[["HH",-29.1,-10.9,-43.2],["HH",-24.8,-7.5,-35.2],["HH",-20.4,-3.8,-26.7],["HH",-15.7,0.2,-18.2],["HH",-14.8,3.5,-12.6],["HH",-47.5,-6.9,-58.4],["HH",-51.2,-21.2,-84.8],["HH",-54.2,-28.7,-95.4],["HH",-57.7,-37.3,-95.5],["HH",-76.9,-52.8,-108.9]],"h8":[["HH",-29.0,-2.0,-19.8],["HH",-24.8,1.0,-12.7],["HH",-20.4,4.6,-5.1],["HH",-15.7,8.1,2.5],["HH",-15.0,12.0,9.8],["HH",-47.6,8.4,-18.0],["HH",-51.2,-5.9,-44.9],["HH",-54.2,-21.1,-71.5],["HH",-57.7,-30.8,-76.6],["HH",-76.8,-44.9,-86.8]],"h9":[["HH",-29.0,7.7,7.0],["DH",-24.8,10.7,13.3],["DH",-20.3,13.7,19.8],["DH",-15.8,16.9,26.4],["DH",-15.0,20.2,32.9],["HH",-47.6,17.6,11.6],["HH",-51.3,10.0,-2.1],["HH",-54.3,-5.2,-29.8],["HH",-57.6,-21.8,-50.4],["HH",-76.8,-35.7,-60.5]],"h10":[["DH",-29.1,18.8,37.0],["DH",-24.8,21.2,42.3],["DH",-20.5,23.8,47.6],["DH",-16.0,26.5,53.1],["DH",-15.2,29.3,58.6],["DH",-47.6,26.0,40.1],["DH",-51.4,20.0,29.1],["DH",-54.2,11.7,14.7],["HH",-57.6,-5.3,-8.3],["HH",-76.8,-25.4,-31.5]],"h11":[["DH",-29.0,24.4,48.2],["DH",-24.9,26.6,53.0],["DH",-20.6,29.0,58.0],["DH",-16.0,31.6,63.1],["DH",-15.2,33.8,67.7],["DH",-47.7,29.3,46.6],["DH",-51.3,22.9,34.9],["DH",-54.2,15.6,22.7],["DH",-57.6,3.1,8.6],["HH",-76.8,-20.9,-22.4]],"h12":[["HH",-29.3,-25.3,-50.6],["HH",-25.2,-23.2,-46.5],["SS",-20.9,-21.2,-42.3],["SS",-16.3,-19.0,-38.0],["SS",-15.4,-17.0,-34.1],["HH",-47.6,-21.5,-51.0],["HH",-51.2,-27.5,-62.3],["HH",-54.1,-34.4,-74.5],["HH",-57.6,-42.7,-80.8],["HH",-76.9,-55.2,-88.2]],"h13":[["SS",-29.3,-30.8,-61.6],["SS",-25.2,-29.1,-58.2],["SS",-20.7,-27.3,-54.5],["SS",-16.2,-25.5,-51.1],["SS",-15.4,-23.7,-47.3],["HH",-47.6,-27.2,-59.3],["HH",-51.3,-32.7,-69.9],["HH",-54.2,-38.5,-80.4],["HH",-57.6,-46.8,-87.4],["HH",-76.9,-58.4,-91.7]],"s13":[["HH",-29.1,4.5,-6.7],["HH",-25.0,7.4,-0.1],["HH",-20.7,10.4,6.8],["DH",-15.9,13.7,14.0],["DH",-14.7,16.3,18.8],["HH",-47.3,12.0,-17.9],["HH",-51.0,5.2,-31.4],["HH",-53.9,-3.4,-44.3],["HH",-57.4,-16.9,-54.5],["HH",-77.0,-35.2,-73.8]],"h14":[["SS",-29.3,-36.3,-72.6],["SS",-25.1,-35.0,-69.9],["SS",-20.8,-33.5,-67.0],["SS",-16.2,-32.0,-64.1],["SS",-15.4,-30.2,-60.5],["HH",-47.6,-32.5,-67.5],["HH",-51.3,-37.0,-76.3],["HH",-54.2,-42.9,-87.4],["HH",-57.6,-50.5,-93.9],["HH",-76.9,-61.3,-95.3]],"s14":[["HH",-29.1,2.2,-6.7],["HH",-25.0,5.0,-0.3],["HH",-20.4,8.2,6.7],["DH",-15.9,11.6,13.8],["DH",-14.7,14.0,18.6],["HH",-47.3,7.7,-18.2],["HH",-51.0,1.6,-30.5],["HH",-54.1,-7.3,-44.6],["HH",-57.4,-20.1,-54.5],["HH",-77.0,-37.7,-73.8]],"h15":[["SS",-29.2,-41.8,-83.7],["SS",-25.1,-40.9,-81.7],["SS",-20.8,-39.8,-79.7],["SS",-16.3,-38.7,-77.4],["SS",-15.5,-36.9,-73.8],["HH",-47.7,-36.8,-74.5],["HH",-51.3,-41.6,-84.1],["HH",-54.2,-47.1,-94.8],["HH",-57.5,-54.2,-100.6],["HH",-76.9,-64.2,-99.0]],"s15":[["HH",-29.1,-0.2,-7.1],["HH",-24.7,2.8,-0.5],["DH",-20.4,5.9,6.2],["DH",-15.9,9.4,13.4],["DH",-14.7,11.8,18.3],["HH",-47.3,3.6,-17.7],["HH",-51.1,-2.8,-31.4],["HH",-54.0,-11.2,-45.1],["HH",-57.4,-23.5,-54.8],["HH",-77.0,-40.3,-74.1]],"h16":[["SS",-29.3,-47.0,-94.0],["SS",-25.2,-46.3,-92.7],["SS",-20.8,-45.6,-91.2],["SS",-16.4,-44.9,-89.8],["SS",-15.8,-42.5,-85.1],["HH",-47.7,-40.9,-81.7],["HH",-51.3,-45.3,-90.6],["HH",-54.3,-50.5,-100.9],["HH",-57.6,-57.1,-106.4],["HH",-76.8,-66.5,-102.1]],"s16":[["HH",-28.9,-2.3,-7.3],["HH",-24.7,0.7,-0.9],["DH",-20.4,3.9,5.9],["DH",-15.8,7.5,12.9],["DH",-14.6,10.2,18.6],["HH",-47.4,-0.8,-18.4],["HH",-51.1,-6.9,-31.7],["HH",-54.0,-15.1,-45.6],["HH",-57.4,-26.9,-55.4],["HH",-76.9,-42.9,-74.4]],"h17":[["SS",-15.3,-53.6,-107.3],["SS",-11.7,-53.2,-106.5],["SS",-7.9,-52.8,-105.7],["SS",-4.5,-51.8,-103.6],["SS",0.8,-50.5,-100.9],["SS",-10.9,-47.8,-95.7],["SS",-38.5,-50.1,-100.2],["SS",-42.2,-55.0,-109.9],["SS",-46.3,-61.3,-114.8],["SS",-63.7,-69.3,-107.8]],"s17":[["HH",-15.0,0.1,-0.4],["DH",-11.3,3.0,5.8],["DH",-7.4,6.2,12.4],["DH",-3.7,9.9,19.8],["DH",1.2,12.9,25.9],["HH",-10.4,5.5,-0.9],["HH",-38.3,-7.2,-25.1],["HH",-42.1,-14.7,-39.2],["HH",-46.3,-25.5,-49.5],["HH",-64.1,-43.7,-68.0]],"h18":[["SS",12.1,-62.4,-124.8],["SS",14.8,-62.2,-124.4],["SS",17.4,-61.4,-122.8],["SS",20.0,-61.1,-122.3],["SS",28.1,-60.4,-120.8],["SS",39.8,-58.7,-117.5],["SS",10.4,-58.7,-117.4],["SS",-18.5,-61.3,-122.6],["SS",-23.9,-67.1,-126.5],["SS",-37.5,-74.2,-117.7]],"s18":[["SS",12.4,6.3,12.1],["DS",15.1,9.1,17.9],["DS",18.0,12.4,24.9],["DS",20.3,15.2,30.4],["DS",28.0,19.1,38.3],["SS",40.2,17.2,22.4],["SS",10.8,4.1,-2.8],["HH",-18.3,-9.8,-28.5],["HH",-24.1,-20.7,-39.2],["HH",-38.0,-37.6,-56.0]],"h19":[["SS",38.6,-73.2,-146.5],["SS",40.1,-72.6,-145.1],["SS",42.0,-72.5,-144.9],["SS",44.1,-72.3,-144.7],["SS",49.4,-72.0,-144.0],["SS",61.5,-71.3,-142.6],["SS",59.1,-71.1,-142.2],["SS",28.4,-71.3,-142.6],["SS",-1.4,-74.8,-141.8],["SS",-11.2,-81.1,-131.5]],"s19":[["SS",38.9,12.3,24.1],["SS",40.7,15.3,30.4],["SS",42.2,17.7,35.5],["SS",44.3,20.7,41.4],["SS",49.4,24.0,48.0],["SS",61.6,22.1,32.1],["SS",59.6,15.3,19.4],["SS",28.8,0.7,-7.1],["SS",-1.6,-15.6,-29.1],["SS",-11.8,-31.6,-44.1]],"s20":[["SS",64.2,18.4,36.2],["SS",64.9,20.5,40.7],["SS",66.0,23.0,46.0],["SS",67.2,25.8,51.6],["SS",70.3,28.7,57.3],["SS",77.3,25.5,38.6],["SS",79.1,19.4,27.7],["SS",75.9,11.3,13.9],["SS",43.9,-5.3,-8.9],["SS",14.4,-25.6,-32.3]],"p1":[["PH",-29.0,8.4,-6.3,48.6],["PH",-24.9,10.6,0.3,53.3],["PH",-20.6,12.9,7.1,58.3],["PH",-16.1,16.1,14.1,63.4],["PH",-14.6,18.8,19.1,68.2],["PH",-47.2,16.4,-17.6,47.6],["PH",-50.9,9.5,-31.2,36.0],["PH",-53.8,-0.0,-45.1,23.8],["PH",-57.2,-13.3,-54.2,9.8],["PH",-77.0,-32.6,-73.8,-22.3]],"p2":[["PH",-29.3,-11.5,-58.5,-8.3],["PH",-25.1,-8.2,-50.3,-1.7],["PH",-20.8,-4.7,-41.5,5.3],["PH",-15.8,-0.5,-31.6,14.9],["PH",-14.9,1.5,-29.8,20.8],["PH",-47.5,-8.9,-94.9,-0.5],["HH",-51.1,-15.7,-102.2,-17.4],["HH",-54.0,-23.8,-108.0,-36.4],["HH",-57.7,-34.2,-107.7,-51.2],["HH",-77.0,-48.6,-122.9,-59.3]],"p3":[["PH",-29.2,-14.2,-56.3,-13.5],["PH",-25.1,-10.8,-48.1,-5.7],["PH",-20.3,-6.9,-38.6,3.3],["PH",-15.7,-2.8,-29.5,12.8],["PH",-14.8,-0.9,-27.1,18.4],["PH",-47.4,-15.4,-89.0,-6.6],["HH",-51.1,-21.9,-100.1,-23.0],["HH",-54.3,-29.5,-106.7,-41.3],["HH",-57.7,-39.0,-105.9,-55.5],["HH",-76.9,-52.4,-120.9,-62.7]],"p4":[["HH",-29.2,-2.0,-20.0,-16.4],["HH",-24.6,1.2,-12.7,-8.0],["HH",-20.2,4.8,-4.9,0.9],["PH",-15.6,8.4,2.8,10.7],["PH",-14.8,12.4,10.4,16.1],["HH",-47.3,8.7,-17.5,-13.3],["HH",-51.3,-5.9,-45.1,-28.8],["HH",-54.3,-21.0,-71.6,-46.7],["HH",-57.7,-30.6,-76.5,-60.1],["HH",-76.9,-44.8,-86.8,-66.4]],"p5":[["DH",-28.7,18.9,37.3,-18.8],["DH",-24.5,21.4,42.6,-10.7],["DH",-20.1,24.1,48.1,-1.6],["DH",-15.6,27.0,54.0,8.2],["DH",-14.7,29.9,59.9,13.6],["DH",-47.6,26.0,40.5,-19.9],["DH",-51.3,20.0,29.3,-35.4],["DH",-54.3,11.7,14.9,-52.8],["HH",-57.7,-5.3,-8.1,-65.3],["HH",-76.9,-25.4,-31.2,-70.4]],"p6":[["PH",-28.8,-25.3,-50.7,-20.6],["PH",-24.6,-23.2,-46.4,-11.8],["PS",-20.2,-21.0,-42.0,-2.5],["PS",-15.7,-18.9,-37.7,7.4],["PS",-15.5,-17.4,-34.8,11.7],["HH",-47.8,-22.1,-52.0,-24.9],["HH",-51.5,-27.9,-63.1,-39.8],["HH",-54.4,-34.7,-75.0,-56.7],["HH",-57.8,-43.0,-81.4,-68.9],["HH",-76.5,-55.6,-88.4,-73.4]],"p7":[["PS",-28.9,-36.9,-73.9,-14.4],["PS",-24.7,-35.5,-71.0,-5.9],["PS",-20.4,-34.0,-68.1,3.3],["PS",-16.5,-32.9,-65.8,11.5],["PS",-15.6,-31.1,-62.2,19.3],["PH",-47.9,-33.2,-69.2,-8.6],["HH",-51.6,-37.8,-78.1,-38.9],["HH",-54.6,-43.8,-89.4,-55.5],["HH",-57.2,-51.5,-95.7,-65.7],["HH",-76.7,-62.0,-96.4,-73.7]],"p8":[["PS",-29.0,-46.8,-93.7,3.0],["PS",-24.8,-46.2,-92.3,9.8],["PS",-21.2,-45.7,-91.4,16.3],["PS",-16.7,-45.0,-90.0,23.9],["PS",-15.7,-42.5,-85.1,32.8],["PH",-48.0,-40.8,-81.7,21.8],["PH",-51.8,-45.3,-90.7,-8.5],["PH",-53.9,-50.6,-101.1,-40.5],["PH",-57.3,-57.1,-106.5,-52.3],["PH",-76.8,-66.5,-101.9,-57.6]],"p9":[["PS",12.4,-62.3,-124.7,18.8],["PS",14.5,-62.3,-124.6,23.8],["PS",17.4,-61.4,-122.8,30.1],["PS",20.0,-61.1,-122.3,36.8],["PS",28.1,-60.4,-120.8,43.9],["SS",40.0,-58.7,-117.4,36.9],["PS",9.9,-58.7,-117.4,21.2],["PS",-18.5,-61.3,-122.6,-9.5],["SS",-23.5,-67.2,-126.6,-34.6],["SS",-37.5,-74.2,-117.4,-39.5]],"p10":[["SS",63.8,-85.4,-170.8,35.6],["SS",64.8,-85.4,-170.7,40.5],["SS",65.8,-85.3,-170.7,45.5],["SS",67.1,-85.3,-170.6,51.0],["SS",70.3,-85.2,-170.5,56.7],["SS",77.2,-85.0,-170.1,50.9],["SS",79.0,-85.0,-170.0,38.9],["SS",75.6,-84.9,-169.9,22.5],["SS",43.8,-85.9,-164.0,-3.0],["SS",15.1,-90.1,-149.7,-19.8]]};
const COUNTS = [[-7,0.7,-3.69],[-6,1.2,-3.24],[-5,2.1,-2.55],[-4,3.9,-2.07],[-3,6.7,-1.61],[-2,12.4,-1.1],[-1,18.9,-0.62],[0,26.7,-0.16],[1,11.8,0.41],[2,6.5,0.93],[3,3.7,1.51],[4,2.1,2.09],[5,1.2,2.58],[6,0.7,3.11],[7,0.4,3.68]];

const UPS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];
const WORDS = { S: 'Stand', H: 'Hit', D: 'Double', P: 'Split' }, KEYS = 'SHDP';
const worth = card => { const r = card >> 2; return r === 12 ? 1 : Math.min(10, r + 2); };
const upIndex = card => (worth(card) + 8) % 10;
function total(cards) {
  let hard = 0, ace = false;
  for (const c of cards) { const v = worth(c); hard += v; ace ||= v === 1; }
  const soft = ace && hard <= 11;
  return { best: soft ? hard + 10 : hard, soft };
}
const spoken = t => (t.soft && t.best < 21 ? 'soft ' : '') + t.best;
// The chart square for a hand: [move and backup move, value of standing, hitting, doubling, splitting].
function square(cards, up, canSplit) {
  const t = total(cards);
  if (canSplit) return CELLS['p' + worth(cards[0])][up];
  return CELLS[(t.soft ? 's' : 'h') + t.best]?.[up] || [t.best >= 17 ? 'SS' : 'HH'];
}

/* The table */
let shoe = [], running = 0, round, money = 0, right = 0, asked = 0, hints = 'after', busy = false;
const say = text => { $('say').textContent = text; };
const count = card => { const v = worth(card); return v >= 2 && v <= 6 ? 1 : v === 1 || v === 10 ? -1 : 0; };
function take(hidden) {
  const card = shoe.pop();
  if (!hidden) running += count(card);
  return card;
}
const trueCount = () => running / (shoe.length / 52);
function showCount() {
  $('count').hidden = !$('show-count').checked;
  const t = trueCount();
  $('count').textContent = `Running count ${running > 0 ? '+' : ''}${running}, true count ${t > 0 ? '+' : ''}${t.toFixed(1)}. ${t >= 1 ? 'The odds are on your side, so bet more.' : 'The house has the edge, so bet small.'}`;
}
function drawTable(fresh) {
  // Only cards that weren't there before get dealt in, so the rest stay still.
  const sync = (box, cards, hidden) => {
    while (box.children.length > cards.length) box.lastChild.remove();
    cards.forEach((c, i) => {
      const down = hidden && i === 1, old = box.children[i];
      if (old && old.card === c) { old.classList.toggle('down', down); return; }
      const card = cardElement(c, true);
      card.card = c;
      old ? old.replaceWith(card) : box.append(card);
      if (!down) setTimeout(() => card.classList.remove('down'), calm.matches ? 0 : 130);
    });
  };
  sync($('dealer-cards'), round.dealer, round.hidden);
  $('dealer-total').textContent = round.hidden ? '' : total(round.dealer).best;
  while ($('hands').children.length > round.hands.length) $('hands').lastChild.remove();
  round.hands.forEach((h, i) => {
    let box = $('hands').children[i];
    if (!box) { box = document.createElement('div'); box.innerHTML = '<div class="cards"></div><b class="total"></b><span class="result"></span>'; $('hands').append(box); }
    box.className = 'hand' + (i === round.at && round.open && round.hands.length > 1 ? ' active' : '') + (h.result > 0 ? ' won' : '');
    sync(box.children[0], h.cards);
    box.children[1].textContent = h.cards.length > 1 ? spoken(total(h.cards)) : '';
    box.children[2].textContent = h.result === undefined ? (h.stake > 100 ? '$200 bet' : '') : h.result > 0 ? `+$${h.result}` : h.result ? `−$${-h.result}` : 'push';
  });
  showCount();
}
function record() {
  $('record').textContent = asked ? `${right} of your ${asked} ${asked === 1 ? 'decision' : 'decisions'} matched the best play. You're ${money === 0 ? 'even' : money > 0 ? `up $${money}` : `down $${-money}`}, betting $100 a hand.`
    : 'Every bet is $100. The coach checks each move against the solved chart.';
}
async function newRound() {
  if (busy) return;
  busy = true;
  if (shoe.length < 78) { shoe = shuffled(6); running = 0; }
  buttons($('moves'));
  $('coach').textContent = '';
  $('dealer-cards').replaceChildren();
  $('hands').replaceChildren();
  round = { dealer: [], hands: [{ cards: [], stake: 100 }], at: 0, hidden: true, open: true };
  say('Dealing.');
  for (const [cards, hidden] of [[round.hands[0].cards], [round.dealer], [round.hands[0].cards], [round.dealer, true]]) {
    cards.push(take(hidden));
    drawTable();
    await wait(300);
  }
  busy = false;
  const mine = total(round.hands[0].cards).best === 21, theirs = total(round.dealer).best === 21;
  if (mine || theirs) return finish();
  ask();
}
const hand = () => round.hands[round.at];
const pairNow = () => { const c = hand().cards; return c.length === 2 && worth(c[0]) === worth(c[1]) && round.hands.length < 4 && !(hand().split && worth(c[0]) === 1); };
function bestMove() {
  const h = hand(), [moves] = square(h.cards, upIndex(round.dealer[0]), pairNow());
  return h.cards.length === 2 ? moves[0] : moves[1];
}
function ask() {
  const h = hand(), t = total(h.cards);
  if (t.best >= 21 || (h.split && worth(h.cards[0]) === 1 && h.cards.length === 2)) return nextHand();
  const names = { S: 'Stand', H: 'Hit' };
  if (h.cards.length === 2) names.D = 'Double';
  if (pairNow()) names.P = 'Split';
  const which = round.hands.length > 1 ? `Hand ${round.at + 1}: you` : 'You';
  say(`${which} have ${spoken(t)} against ${UPS[upIndex(round.dealer[0])] === 'A' ? 'an ace' : UPS[upIndex(round.dealer[0])] === '8' ? 'an 8' : 'a ' + UPS[upIndex(round.dealer[0])]}. ${hints === 'first' ? `The best play is to ${WORDS[bestMove()].toLowerCase()}.` : 'What do you do?'}`);
  buttons($('moves'), ...Object.keys(names).map(k => [names[k], () => act(k)]));
}
function coach(move) {
  const h = hand(), best = bestMove(), cell = square(h.cards, upIndex(round.dealer[0]), pairNow());
  asked++;
  if (move === best) { right++; $('coach').textContent = `Right. ${WORDS[move]} is the best move here.`; }
  else {
    const gap = cell.length > 1 && h.cards.length === 2 ? cell[1 + KEYS.indexOf(best)] - cell[1 + KEYS.indexOf(move)] : 0;
    $('coach').textContent = `${WORDS[best]} was better.` + (gap > 0 ? ` On average, ${WORDS[move].toLowerCase()} costs you $${gap.toFixed(gap < 10 ? 1 : 0)} more on a $100 bet.` : '');
  }
  record();
}
async function act(move) {
  if (busy) return;
  coach(move);
  const h = hand();
  if (move === 'S') return nextHand();
  busy = true;
  buttons($('moves'));
  if (move === 'P') {
    const other = { cards: [h.cards.pop()], stake: 100, split: true };
    h.split = true;
    round.hands.splice(round.at + 1, 0, other);
    $('hands').replaceChildren();
    drawTable();
    await wait(400);
  }
  if (move === 'D') h.stake = 200;
  h.cards.push(take());
  drawTable();
  await wait(550);
  busy = false;
  if (move === 'D') return nextHand();
  ask();
}
async function nextHand() {
  if (round.at + 1 >= round.hands.length) return finish();
  round.at++;
  busy = true;
  buttons($('moves'));
  if (hand().cards.length === 1) hand().cards.push(take());
  drawTable();
  await wait(500);
  busy = false;
  ask();
}
async function finish() {
  busy = true;
  round.open = false;
  buttons($('moves'));
  round.hidden = false;
  running += count(round.dealer[1]);
  drawTable();
  await wait(700);
  const natural = round.hands.length === 1 && round.hands[0].cards.length === 2 && !round.hands[0].split && total(round.hands[0].cards).best === 21;
  const caught = total(round.dealer).best === 21;
  if (!natural && !caught && round.hands.some(h => total(h.cards).best <= 21))
    while (total(round.dealer).best < 17) { round.dealer.push(take()); drawTable(); await wait(650); }
  const d = total(round.dealer).best;
  let sum = 0;
  for (const h of round.hands) {
    const t = total(h.cards).best;
    h.result = natural ? (caught ? 0 : 150) : caught && round.dealer.length === 2 ? -h.stake : t > 21 ? -h.stake : d > 21 || t > d ? h.stake : t < d ? -h.stake : 0;
    sum += h.result;
  }
  money += sum;
  drawTable();
  record();
  say(`${natural ? 'Blackjack! ' : ''}${caught && round.dealer.length === 2 ? 'Dealer has blackjack' : d > 21 ? 'Dealer busts' : `Dealer has ${d}`}. ${sum > 0 ? `You win $${sum}.` : sum < 0 ? `You lose $${-sum}.` : 'You break even.'}`);
  busy = false;
  buttons($('moves'), ['Deal again', newRound]);
}
picker($('hints'), { after: 'Check me after', first: 'Tell me first' }, 'after', key => { hints = key; if (round?.open && !busy) ask(); });
$('show-count').addEventListener('change', () => { if (round) showCount(); else $('count').hidden = true; });
record();
say('You play against a six-deck shoe. The dealer stands on 17.');
buttons($('moves'), ['Deal', newRound]);

/* The chart */
let chosen = ['h16', 8];
const ROWS = [['Hard totals', ['h17', 'h16', 'h15', 'h14', 'h13', 'h12', 'h11', 'h10', 'h9', 'h8']], ['Soft totals', ['s20', 's19', 's18', 's17', 's16', 's15', 's14', 's13']], ['Pairs', ['p1', 'p10', 'p9', 'p8', 'p7', 'p6', 'p5', 'p4', 'p3', 'p2']]];
const rowName = key => { const n = +key.slice(1); return key[0] === 'h' ? String(n) : key[0] === 's' ? `A,${n - 11}` : n === 1 ? 'A,A' : `${n},${n}`; };
$('grids').innerHTML = ROWS.map(([title, rows]) => `<table class="grid-table"><caption>${title}</caption><thead><tr><th></th>${UPS.map(u => `<th scope="col">${u}</th>`).join('')}</tr></thead><tbody>${rows.map((key, r) =>
  `<tr><th scope="row">${rowName(key)}</th>${CELLS[key].map((cell, up) => `<td><button type="button" class="m${cell[0][0]}" data-key="${key}" data-up="${up}" style="--d:${r + up}" aria-label="${rowName(key)} against ${UPS[up]}: ${WORDS[cell[0][0]]}">${cell[0][0]}</button></td>`).join('')}</tr>`).join('')}</tbody></table>`).join('');
function drawChoice() {
  const [key, up] = chosen, cell = CELLS[key][up], values = cell.slice(1), best = Math.max(...values);
  for (const b of $('grids').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.key === key && +b.dataset.up === up);
  $('choice').innerHTML = `<strong>${rowName(key)} against ${UPS[up] === 'A' ? 'an ace' : UPS[up]}: ${WORDS[cell[0][0]].toLowerCase()}.</strong><ul class="worths">${values.map((v, i) =>
    `<li><span>${WORDS[KEYS[i]]}</span><i style="--from:${Math.min(50, 50 + v / 2.2)}%;--size:${Math.abs(v) / 2.2}%" class="${v > 0 ? 'up' : ''}"></i><b${v === best ? ' class="best"' : ''}>${v > 0 ? '+' : '−'}$${Math.abs(v).toFixed(1)}</b></li>`).join('')}</ul>`;
}
$('grids').addEventListener('click', e => { if (e.target.dataset.key) { chosen = [e.target.dataset.key, +e.target.dataset.up]; drawChoice(); } });
drawChoice();
whenSeen($('grids'), () => $('grids').classList.add('grown'));

/* Three ways to play 100,000 hands */
const STYLES = [['Follows the chart', '#0f8a5f', -.43], ['Never risks a bust', '#257de0', -3.96], ['Copies the dealer', '#d2540a', -5.67]], HANDS = 100000;
const deck = new Uint8Array(312);
{ let i = 0; for (let v = 1; v <= 10; v++) for (let n = v === 10 ? 96 : 24; n--;) deck[i++] = v; }
let at = 312;
const next = () => { const j = at + below(312 - at), v = deck[j]; deck[j] = deck[at]; deck[at++] = v; return v; };
// Plays one round and returns the result in half bets.
function quickRound(style) {
  if (at > 234) at = 0;
  const a = next(), up = next(), b = next(), hole = next(), u = (up + 8) % 10;
  const value = (hard, ace) => ace && hard <= 11 ? hard + 10 : hard;
  const natural = a + b === 11 && (a === 1 || b === 1), caught = up + hole === 11 && (up === 1 || hole === 1);
  if (natural || caught) return natural ? (caught ? 0 : 3) : -2;
  const ends = [];
  const play = (hard, ace, cards, pair, split) => {
    for (;;) {
      const t = value(hard, ace), soft = ace && hard <= 11;
      if (t >= 21) break;
      let move;
      if (style === 2) move = t < 17 ? 'H' : 'S';
      else {
        const cell = pair && ends.open < 4 ? CELLS['p' + pair][u] : CELLS[(soft ? 's' : 'h') + t]?.[u];
        move = cell ? cell[0][cards === 2 ? 0 : 1] : t >= 17 ? 'S' : 'H';
        if (style === 1 && move !== 'P' && !soft && hard >= 12) move = 'S';
      }
      if (move === 'S') break;
      if (move === 'P') {
        ends.open++;
        for (let i = 0; i < 2; i++) {
          const c = next();
          if (pair === 1) ends.push([value(1 + c, true), 2]);
          else play(pair + c, c === 1, 2, c === pair ? pair : 0, true);
        }
        return;
      }
      const c = next();
      hard += c; ace ||= c === 1; cards++; pair = 0;
      if (move === 'D') { ends.push([value(hard, ace), 4]); return; }
    }
    ends.push([value(hard, ace), 2]);
  };
  ends.open = 1;
  play(a + b, a === 1 || b === 1, 2, a === b ? a : 0, false);
  let hard = up + hole, ace = up === 1 || hole === 1;
  if (ends.some(e => e[0] <= 21)) while (value(hard, ace) < 17) { const c = next(); hard += c; ace ||= c === 1; }
  const d = value(hard, ace);
  return ends.reduce((sum, [t, stake]) => sum + (t > 21 ? -stake : d > 21 || t > d ? stake : t < d ? -stake : 0), 0);
}
let lines = [[0], [0], [0]], dealt = 0, run = 0;
const STEP = 500;
function drawLines() {
  const small = $('chart').clientWidth < 600, W = small ? 400 : 1000, H = small ? 300 : 380, L = 72, R = W - 20, T = 14, B = H - 56, low = -650000, high = 60000;
  const x = n => L + (R - L) * n / HANDS, y = m => T + (B - T) * (high - Math.max(low, m)) / (high - low);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Money lost over 100,000 hands by three kinds of player">`;
  for (const m of [0, -2e5, -4e5, -6e5]) s += `<path d="M${L} ${y(m)}H${R}" stroke="${m ? '#e4eaeb' : '#9fb0b3'}"/><text x="${L - 9}" y="${y(m) + 4}" text-anchor="end">${m ? '−$' + num(-m / 1000) + 'k' : '$0'}</text>`;
  for (let n = 0; n <= HANDS; n += small ? 50000 : 20000) s += `<text x="${x(n)}" y="${B + 22}" text-anchor="${n === HANDS ? 'end' : 'middle'}">${num(n)}</text>`;
  s += `<text x="${(L + R) / 2}" y="${B + 46}" text-anchor="middle">Hands played at $100 each</text>`;
  STYLES.forEach(([, colour, edge], i) => {
    s += `<path d="M${x(0)} ${y(0)}L${x(HANDS)} ${y(edge * HANDS)}" stroke="${colour}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
    s += `<polyline fill="none" stroke="${colour}" stroke-width="3" stroke-linejoin="round" points="${lines[i].map((m, k) => x(k * STEP).toFixed(1) + ',' + y(m).toFixed(1)).join(' ')}"/>`;
  });
  $('chart').innerHTML = s + '</svg>';
  $('results').innerHTML = STYLES.map(([name, colour, edge], i) => { const m = lines[i][lines[i].length - 1]; return `<tr><th scope="row"><span class="key" style="background:${colour}"></span>${name}</th><td class="num">${dealt ? signed(m) : '–'}</td><td class="num">${dealt ? '$' + (-m / dealt).toFixed(2) : '–'}</td><td class="num">$${(-edge).toFixed(2)}</td></tr>`; }).join('');
}
function simulate() {
  const id = ++run, began = performance.now();
  lines = [[0], [0], [0]];
  dealt = 0;
  $('run').disabled = true;
  (function frame() {
    if (id !== run) return;
    const quick = calm.matches || document.hidden, due = quick ? HANDS : HANDS * Math.min(1, (performance.now() - began) / 4000), stop = performance.now() + (quick ? 300 : 40);
    while (dealt < due && performance.now() < stop) {
      STYLES.forEach((_, i) => { let sum = 0; for (let k = 0; k < STEP; k++) sum += quickRound(i); lines[i].push(lines[i][lines[i].length - 1] + sum * 50); });
      dealt += STEP;
    }
    drawLines();
    if (dealt < HANDS) return requestAnimationFrame(frame);
    $('run').disabled = false;
  })();
}
drawLines();
$('run').onclick = simulate;
whenSeen($('chart'), simulate);

/* Counting practice */
let drill = 0;
async function practise() {
  const id = ++drill, speed = [900, 600, 350][+$('speed').value], cards = shuffled(1).slice(0, 20);
  let sum = 0;
  buttons($('drill-moves'));
  $('drill-says').innerHTML = '<strong>Small cards add 1, tens and aces take 1 away.</strong>7s, 8s and 9s count as nothing. Keep the total in your head.';
  for (const card of cards) {
    const box = cardElement(card);
    $('flash').replaceChildren(box);
    sum += count(card);
    // Practice is about reading cards in time, so this pause stays even with motion turned down.
    await new Promise(done => setTimeout(done, speed));
    if (id !== drill) return;
  }
  $('flash').replaceChildren(cardElement(0, true));
  const options = new Set([sum]);
  while (options.size < 4) options.add(sum + below(7) - 3);
  $('drill-says').innerHTML = '<strong>What was the count?</strong>That was 20 cards.';
  buttons($('drill-moves'), ...[...options].sort((a, b) => a - b).map(n => [(n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n), () => {
    const t = (sum > 0 ? '+' : sum < 0 ? '−' : '') + Math.abs(sum);
    $('drill-says').innerHTML = n === sum ? `<strong>Right, it was ${t}.</strong>${sum > 0 ? 'More small cards have gone than big ones, which is good for you.' : sum < 0 ? 'The big cards are gone, so this is a bad time to bet.' : 'The big and small cards cancelled out.'}` : `<strong>Not quite, it was ${t}.</strong>Try pairing up big and small cards as they go by, because they cancel.`;
    ready();
  }]));
  for (const b of $('drill-moves').children) b.className = 'button';
}
const ready = () => buttons($('drill-moves'), ['Start', practise]);
$('flash').replaceChildren(cardElement(0, true));
$('drill-says').innerHTML = '<strong>Twenty cards, one at a time.</strong>Count them as they go by, then pick your answer.';
const showSpeed = () => { $('speed-n').textContent = ['Slow', 'Medium', 'Casino'][+$('speed').value]; };
$('speed').addEventListener('input', showSpeed);
showSpeed();
ready();
$('count-bars').innerHTML = COUNTS.map(([c, often, edge], i) => `<li style="--h:${Math.abs(edge) / 4};--o:${often / 27};--i:${i}" class="${edge > 0 ? 'up' : ''}"><b>${edge > 0 ? '+' : '−'}${Math.abs(edge).toFixed(1)}</b><i></i><span>${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c)}</span></li>`).join('');
whenSeen($('count-bars'), () => $('count-bars').classList.add('grown'));
onWidth(drawLines);
