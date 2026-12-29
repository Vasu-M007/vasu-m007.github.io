// Navigation and figures progressively enhance the fully rendered pages.
const q = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const bar = q('.bar');
const menu = q('button.menu', bar);
const nav = q('#primary', bar);
const narrow = matchMedia('(max-width: 51rem)');
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.hidden = false;
bar.classList.add('enhanced');
menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', () => showMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!bar.contains(event.target)) showMenu(false);
});
narrow.addEventListener('change', () => {
  if (narrow.matches && nav.contains(document.activeElement)) menu.focus();
  showMenu(false);
});

// One recorded example. The static grid shows the final state.
for (const demo of all('.swaps')) {
  const grid = q('.grid', demo);
  const tiles = all('i', grid);
  const swaps = grid.dataset.swaps.split(';').map(pair => pair.split(',').map(Number));
  const button = q('button', demo);
  const label = q('span', button);
  const result = q('.result', demo);
  function draw(order) {
    order.forEach((tile, cell) => {
      tile.style.setProperty('--c', cell % 3);
      tile.style.setProperty('--r', Math.floor(cell / 3));
    });
  }
  function reset() {
    grid.classList.remove('running');
    draw(tiles);
    grid.setAttribute('aria-label', 'Starting grid. The marked square in the bottom right is black.');
  }
  reset();
  result.textContent = 'The bottom-right square starts black. Follow it through five swaps.';
  button.hidden = false;
  button.addEventListener('click', async () => {
    if (button.hasAttribute('aria-disabled')) return;
    button.setAttribute('aria-disabled', 'true');
    reset();
    result.hidden = false;
    result.textContent = 'Watch the bottom-right square. It starts black.';
    label.textContent = 'Starting grid';
    const order = [...tiles];
    await wait(850);
    grid.classList.add('running');
    for (const [step, [a, b]] of swaps.entries()) {
      label.textContent = 'Swap ' + (step + 1) + ' of ' + swaps.length;
      [order[a], order[b]] = [order[b], order[a]];
      grid.setAttribute('aria-label', 'Swap ' + (step + 1) + ' of five. Bottom right is ' + (order[8] === tiles[8] ? 'black.' : 'pink.'));
      draw(order);
      await wait(680);
    }
    result.textContent = 'The square ended up pink. All four models answered black, its original colour.';
    label.textContent = 'Play again';
    button.removeAttribute('aria-disabled');
  });
}

for (const photo of all('.photo')) {
  const pick = q('.pick', photo);
  const buttons = all('button', pick);
  function showPhoto(key) {
    for (const button of buttons) {
      const active = button.value === key;
      button.setAttribute('aria-pressed', String(active));
      q('.' + button.value, photo).hidden = !active;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => showPhoto(button.value)));
  showPhoto('clear');
  pick.hidden = false;
}

// Interpolate the measured points between 10 fps samples. Only play on request.
for (const motion of all('.motion')) {
  const frames = JSON.parse(q('#motion', motion).textContent);
  const path = q('.move', motion);
  const rest = path.getAttribute('d');
  const button = q('button', motion);
  const label = q('span', button);
  let request;
  function stop() {
    cancelAnimationFrame(request);
    request = null;
    path.setAttribute('d', rest);
    label.textContent = 'Replay motion';
  }
  button.hidden = false;
  button.addEventListener('click', () => {
    if (request != null) return stop();
    label.textContent = 'Stop motion';
    const start = performance.now();
    function step(now) {
      const t = Math.max(0, now - start) / 100;
      const k = Math.floor(t);
      if (k >= frames.length - 1) return stop();
      const a = frames[k], b = frames[k + 1];
      const point = i => (a[i] + (b[i] - a[i]) * (t - k)).toFixed(1);
      let d = '';
      for (let i = 0; i < a.length; i += 2) d += 'M' + point(i) + ' ' + point(i + 1) + 'h0';
      path.setAttribute('d', d);
      request = requestAnimationFrame(step);
    }
    request = requestAnimationFrame(step);
  });
}

for (const demo of all('.words')) {
  const en = all('.en span', demo);
  const fr = all('.fr button', demo);
  function select(button) {
    for (const word of fr) word.setAttribute('aria-pressed', String(word === button));
    const weights = button.dataset.w.split(' ').map(Number);
    const best = weights.indexOf(Math.max(...weights));
    en.forEach((word, i) => {
      word.style.setProperty('--w', weights[i]);
      word.classList.toggle('lit', weights[i] >= .45);
    });
    const clean = el => el.textContent.replace(/[.]$/, '');
    const match = clean(en[best]);
    const occurrence = match === 'dog' ? (best === 2 ? 'the first ' : 'the second ') : '';
    q('.answer', demo).textContent = 'For “' + clean(button) + '”, the strongest match is ' + occurrence + '“' + match + '” (' + Math.round(100 * weights[best]) + '% of attention).';
  }
  fr.forEach(button => button.addEventListener('click', () => select(button)));
  select(q('button[aria-pressed=true]', demo));
  q('.translation', demo).hidden = false;
  q('.static-words', demo).hidden = true;
  q('.hint', demo).hidden = false;
}
