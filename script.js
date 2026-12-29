// Every figure on these pages is complete without this file. It only lets visitors play with them.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, el = document) => el.querySelector(s);
const all = (s, el = document) => [...el.querySelectorAll(s)];

// Marks a button as busy while its figure plays, without taking the keyboard focus away.
const busy = (b) => b.hasAttribute('aria-disabled') || (b.setAttribute('aria-disabled', 'true'), false);

// Runs once when most of the figure is on screen, unless the visitor prefers less motion.
const onView = (el, run) => {
  if (still.matches) return;
  const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); run(); } }, { threshold: 0.7 });
  o.observe(el);
};

// A changing scene: five swaps, then the answer.
if ($('.swaps')) {
  const stage = $('.swaps'), grid = $('.grid', stage), button = $('button', stage), note = $('.note', stage);
  const swaps = grid.dataset.swaps.split(';').map((s) => s.split(',').map(Number)), tiles = all('i', grid), ask = note.textContent;
  const put = (t, cell) => { tiles[t].style.setProperty('--c', cell % 3); tiles[t].style.setProperty('--r', Math.floor(cell / 3)); };
  const play = async () => {
    if (busy(button)) return; stage.classList.add('playing');
    const at = [...tiles.keys()]; at.forEach((t, c) => put(t, c));
    note.textContent = 'Watch the marked square. It starts black.';
    await wait(1100);
    for (const [n, [a, b]] of swaps.entries()) {
      note.textContent = `Swap ${n + 1} of ${swaps.length}`;
      [at[a], at[b]] = [at[b], at[a]];
      tiles.forEach((t) => t.classList.remove('moving'));
      for (const c of [a, b]) { tiles[at[c]].classList.add('moving'); put(at[c], c); }
      await wait(620);
    }
    note.textContent = ask; stage.classList.remove('playing'); button.removeAttribute('aria-disabled');
  };
  button.hidden = false; button.addEventListener('click', play); onView(grid, play);
}

// A clear or a blurred photo: what the AI wrote about each.
if ($('.photo')) {
  const stage = $('.photo'), buttons = all('button', stage);
  const show = (which) => { stage.dataset.show = which; buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === which))); };
  buttons.forEach((b) => b.addEventListener('click', () => show(b.value)));
  stage.classList.add('live'); show('clear');
}

// Recorded movement of the tracked dots, at the speed it was filmed.
if ($('.motion')) {
  const stage = $('.motion'), path = $('.move', stage), button = $('button', stage), frames = JSON.parse($('#motion').textContent), rest = path.getAttribute('d');
  const draw = (f) => { let d = ''; for (let i = 0; i < f.length; i += 2) d += `M${f[i].toFixed(1)} ${f[i + 1].toFixed(1)}h0`; path.setAttribute('d', d); };
  const play = () => {
    if (busy(button)) return; const from = performance.now();
    const step = (now) => {
      const t = Math.max(0, now - from) / 100, k = Math.floor(t);
      if (k >= frames.length - 1) { path.setAttribute('d', rest); button.removeAttribute('aria-disabled'); return; }
      const a = frames[k], b = frames[k + 1], u = t - k;
      draw(a.map((v, i) => v + (b[i] - v) * u)); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  button.hidden = false; button.addEventListener('click', play); onView($('svg', stage), play);
}

// Which English words the translator read for each French word.
if ($('.words')) {
  const stage = $('.words'), en = all('.en span', stage), fr = all('.fr button', stage);
  const pick = (b) => {
    fr.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    b.dataset.w.split(' ').forEach((w, i) => { en[i].style.setProperty('--w', w); en[i].classList.toggle('lit', w >= 0.5); });
  };
  fr.forEach((b) => ['click', 'pointerenter', 'focus'].forEach((e) => b.addEventListener(e, () => pick(b))));
}
