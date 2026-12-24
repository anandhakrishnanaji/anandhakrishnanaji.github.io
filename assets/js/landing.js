/* Home page hero: a typed line, and a dot field that draws the icon of the project being typed. */
const dots = (() => {
  const canvas = document.querySelector('#landing canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const arrow = ['............#....', '............##...', '..#############..', '..##############.',
    '..#############..', '............##...', '............#....'];
  const flip = (row) => [...row].reverse().join('');
  /* One icon per project, keyed by its name in _data/projects.yml; "code" is the default */
  const ICONS = {
    'ente-mcp': ['.###############.', '#...............#', '#...............#', '#..........##...#', '#..........##...#',
      '#...............#', '#....#..........#', '#...###.........#', '#..#####...#....#', '#.#######.###...#',
      '#.############..#', '#.#############.#', '#...............#', '.###############.'],
    'claude-relay': [...arrow, '.................', ...arrow.map(flip)],
    TuneSwitch: [...Array(3).fill('.....###########.'), ...Array(7).fill('.....##.......##.'),
      '..#####....#####.', '.######...######.', '.######...######.', '..####.....####..'],
    code: ['..........##.....', '..........##.....', '...##....##.##...', '..##.....##..##..',
      '.##.....##....##.', '##......#......##', '.##....##.....##.', '..##..##.....##..',
      '...##.##....##...', '.....##..........', '.....##..........']
  };
  const MORPH = 1400, FRAME = 1000 / 30, EDGE = 0.5;

  let dots = [], gap = 0, width = 0, height = 0, base, accent;
  let icon = 'code', wanted = icon, hovered = false, elapsed = 0;
  let visible = false, raf = 0, last = 0;

  const lit = (n, col, row) => {
    const rows = ICONS[n];
    const y = row + Math.floor(rows.length / 2), x = col + 8;
    return rows[y]?.[x] === '#' ? 1 : 0;
  };

  /* Progress of the ripple at a dot: 0 before the front arrives, 1 after it has passed */
  const progress = (d) => Math.min(1, Math.max(0, ((elapsed / MORPH) * (1 + EDGE) - d.dist) / EDGE));
  const level = (d) => {
    const p = progress(d);
    return d.from + (d.to - d.from) * p * p * (3 - 2 * p);
  };

  function readColours() {
    const css = getComputedStyle(document.documentElement);
    base = css.getPropertyValue('--text-muted-color').trim();
    accent = css.getPropertyValue('--link-color').trim();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const small = new Path2D(), large = new Path2D();
    const add = (path, d, r) => { path.moveTo(d.x + r, d.y); path.arc(d.x, d.y, r, 0, 7); };
    for (const d of dots) {
      const on = level(d);
      const crest = Math.sin(Math.PI * progress(d));
      if (on < 0.98) add(small, d, gap * (0.075 + 0.15 * crest));
      if (on > 0.02) add(large, d, gap * 0.31 * on);
    }
    ctx.fillStyle = base; ctx.globalAlpha = 0.4; ctx.fill(small);
    ctx.fillStyle = accent; ctx.globalAlpha = 0.45; ctx.fill(large);
  }

  function show(n) {
    if (n === icon) return;
    /* Start from what is on screen, so an interrupted morph does not jump */
    for (const d of dots) { d.from = level(d); d.to = lit(n, d.col, d.row); }
    icon = n;
    elapsed = 0;
    update();
  }

  function resize() {
    const first = !dots.length;
    const dpr = window.devicePixelRatio || 1;
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    gap = Math.min(width / 23, height / 20);
    const cols = Math.floor(width / gap / 2), rows = Math.floor(height / gap / 2);
    const reach = Math.hypot(cols, rows);
    dots = [];
    for (let row = -rows; row <= rows; row++) for (let col = -cols; col <= cols; col++) {
      const to = lit(icon, col, row);
      dots.push({ col, row, x: width / 2 + col * gap, y: height / 2 + row * gap,
        dist: Math.hypot(col, row) / reach, from: first ? 0 : to, to });
    }
    if (reduced.matches) elapsed = MORPH;
    draw();
  }

  function tick(now) {
    const dt = now - last;
    if (dt < FRAME - 2) { raf = requestAnimationFrame(tick); return; }
    last = now;
    elapsed += dt;
    draw();
    if (elapsed < MORPH) raf = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(raf);
    if (reduced.matches) { elapsed = MORPH; draw(); }
    else if (visible && !document.hidden && elapsed < MORPH) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  const recolour = () => { readColours(); draw(); };
  readColours();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((entries) => { visible = entries.at(-1).isIntersecting; update(); }).observe(canvas);
  new MutationObserver(recolour).observe(document.documentElement, { attributeFilter: ['data-bs-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);

  /* Pointing at or focusing a project card calls up its icon */
  document.querySelectorAll('#landing .project').forEach((card) => {
    const name = card.querySelector('h3').textContent;
    const enter = () => { if (!reduced.matches) { hovered = true; show(ICONS[name] ? name : 'code'); } };
    const leave = () => { hovered = false; if (!reduced.matches) show(wanted); };
    card.addEventListener('pointerenter', enter); card.addEventListener('focus', enter);
    card.addEventListener('pointerleave', leave); card.addEventListener('blur', leave);
  });

  /* The typed line picks the icon by project name */
  return (name) => { wanted = ICONS[name] ? name : 'code'; if (!hovered) show(wanted); };
})();

(() => {
  const PHRASES = [
    'I build web apps with Rails and React.',
    'I made ente-mcp for encrypted photos.',
    'I made claude-relay for Claude Code.',
    'I made TuneSwitch for Spotify.'
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;

  const root = document.getElementById('landing');
  const [h1, typed, button] = ['h1', '.typed', '.pause'].map(s => root.querySelector(s));
  const cards = [...root.querySelectorAll('.project')];
  const original = [h1.innerHTML, typed.innerHTML];
  let wake, stopped = false;

  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

  /* Lays out a phrase with every letter hidden; a project name inside it links to its card's page. */
  const layer = (parent, text) => {
    const el = make('span', 'layer');
    el.setAttribute('aria-hidden', 'true');
    const card = cards.find(c => text.includes(c.querySelector('h3').textContent));
    const name = card ? card.querySelector('h3').textContent : '';
    const from = card ? text.indexOf(name) : -1;
    const link = card && Object.assign(document.createElement('a'), { href: card.href, tabIndex: -1 });
    const chars = [...text].map((c, i) => {
      const ch = make('span', 'ch', c);
      const inName = card && i >= from && i < from + name.length;
      if (i === from) el.append(link);
      (inName ? link : el).append(ch);
      return ch;
    });
    parent.append(el);
    return { text, chars, card, nameEnd: from + name.length };
  };

  /* Shows the first n letters with the caret after them; n = -1 clears the layer. */
  const show = ({ chars }, n) => chars.forEach((ch, i) => {
    ch.classList.toggle('on', i < n);
    ch.classList.toggle('caret', n >= 0 && i === Math.max(n - 1, 0));
    ch.classList.toggle('start', n === 0);
  });

  const sleep = async ms => {
    await new Promise(done => setTimeout(done, ms));
    while (!stopped && (document.hidden || root.classList.contains('paused'))) await new Promise(done => { wake = done; });
    if (stopped) throw stopped;
  };

  /* Uneven like a hand: repeated letters are quick, word starts slower, punctuation gets a breath. */
  const rhythm = (text, i) => {
    if (/[,.]/.test(text[i - 1])) return 260;
    const base = text[i] === text[i - 1] ? 45 : text[i - 1] === ' ' ? 105 : 60;
    return base + Math.random() * 65;
  };

  const type = async (line, from) => {
    for (let n = from; n < line.text.length; n++) {
      await sleep(rhythm(line.text, n));
      show(line, n + 1);
      if (line.card && n + 1 === line.nameEnd) { line.card.classList.add('lit'); dots(line.card.querySelector('h3').textContent); }
    }
  };

  /* Letters two phrases share, up to a whole word: only the rest is deleted. */
  const shared = (a, b) => {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    return a.lastIndexOf(' ', i - 1) + 1;
  };

  const run = async () => {
    const title = layer(h1, h1.dataset.text);
    const lines = PHRASES.map(p => layer(typed, p));
    show(title, 0);
    await sleep(450);
    await type(title, 0);
    await sleep(700);
    show(title, title.text.length);
    title.chars.at(-1).classList.remove('caret');
    show(lines[0], 0);
    await sleep(350);
    for (let i = 0, from = 0; ; i = (i + 1) % lines.length) {
      const line = lines[i], next = lines[(i + 1) % lines.length];
      if (!line.card) dots('code');
      await type(line, from);
      await sleep(line.card ? 3200 : 2300);
      if (line.card) line.card.classList.remove('lit');
      from = shared(line.text, next.text);
      for (let n = line.text.length - 1; n >= from; n--) {
        show(line, n);
        await sleep(n > line.text.length - 4 ? 75 : 32);
      }
      show(line, -1);
      show(next, from);
      await sleep(260);
    }
  };

  h1.dataset.text = h1.textContent;
  for (const el of [h1, typed]) el.replaceChildren(make('span', 'sr', el.textContent));
  button.hidden = false;
  button.onclick = () => {
    button.setAttribute('aria-pressed', root.classList.toggle('paused'));
    if (wake) wake();
  };
  document.addEventListener('visibilitychange', () => wake && wake());
  motion.addEventListener('change', () => {
    stopped = true;
    if (wake) wake();
    [h1.innerHTML, typed.innerHTML] = original;
    cards.forEach(c => c.classList.remove('lit'));
    button.hidden = true;
  }, { once: true });
  run().catch(e => { if (e !== true) throw e; });
})();
