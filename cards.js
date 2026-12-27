// Shared by the card game pages: small helpers and the playing cards themselves.
const $ = id => document.getElementById(id);
const num = n => Math.round(n).toLocaleString('en');
const pct = (x, places = 1) => (100 * x).toFixed(places) + '%';
const signed = (x, places = 0) => (x < 0 ? '−' : '+') + '$' + Math.abs(x).toLocaleString('en', { minimumFractionDigits: places, maximumFractionDigits: places });
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(done => setTimeout(done, calm.matches ? 0 : ms));

// xorshift128 in plain integers, because the simulations need many millions of numbers.
let [x0, x1, x2, x3] = crypto.getRandomValues(new Int32Array(4));
x0 |= 1;
function bits() {
  let t = x3;
  x3 = x2; x2 = x1; x1 = x0;
  t ^= t << 11; t ^= t >>> 8;
  return (x0 = t ^ x0 ^ (x0 >>> 19)) >>> 0;
}
const below = n => Math.floor(bits() / 4294967296 * n);

// A card is 4 * rank + suit, with rank 0 for a two up to 12 for an ace.
const RANKS = '23456789TJQKA', SUITS = ['♣', '♦', '♥', '♠'];
const rankName = card => RANKS[card >> 2].replace('T', '10');
function cardElement(card, down) {
  const box = document.createElement('div');
  box.className = 'pc' + (down ? ' down' : '') + (card % 4 === 1 || card % 4 === 2 ? ' red' : '');
  // The odd character keeps phones from turning the suits into emoji.
  box.innerHTML = `<div><i><b>${rankName(card)}</b><span>${SUITS[card % 4]}\uFE0E</span></i><i></i></div>`;
  box.setAttribute('aria-hidden', 'true');
  return box;
}
function shuffled(decks) {
  const cards = Array.from({ length: 52 * decks }, (_, i) => i % 52);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = below(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function buttons(box, ...items) {
  const had = box.contains(document.activeElement);
  box.replaceChildren(...items.map(([label, act], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = i ? 'button' : 'button solid';
    b.textContent = label;
    b.onclick = act;
    return b;
  }));
  if (had && box.firstChild) box.firstChild.focus({ preventScroll: true });
}
// A row of buttons where one is chosen.
function picker(box, options, start, act) {
  const press = key => { for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.key === key); };
  for (const key in options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.key = key;
    b.textContent = options[key];
    b.onclick = () => { press(key); act(key); };
    box.append(b);
  }
  press(start);
}
function whenSeen(box, act) {
  new IntersectionObserver((entries, watch) => {
    if (!entries.some(e => e.isIntersecting)) return;
    watch.disconnect();
    act();
  }, { threshold: .2 }).observe(box);
}
let pageWidth = innerWidth;
function onWidth(act) {
  addEventListener('resize', () => { if (innerWidth !== pageWidth) requestAnimationFrame(() => { pageWidth = innerWidth; act(); }); });
}
