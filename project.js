// Interactive figures on the project page. All values come from Design Reports 3 and 4.
(function () {
  /* ---------- screening: 27 ideas (Report 3, Tables 2 and 4) ---------- */
  const ideas = [
    [1, 'Tiered farm', 'pass', 'Compact, versatile and scalable.', 'C-Sketch round 1'],
    [2, 'Soil moisture sensor', 'fail', 'Does not meet the need statement.', 'C-Sketch round 1'],
    [3, 'Indoor filing-cabinet farm', 'fail', 'Not logistically practical for farms.', 'C-Sketch round 1'],
    [4, 'Heat light and grow lamp', 'fail', 'Does not meet the need statement.', 'C-Sketch round 1'],
    [5, 'Indoor farm with vaporizer', 'fail', 'Expensive and slow to set up and maintain.', 'Brainstorming'],
    [6, 'Fertilizer', 'fail', 'Does not meet the need statement.', 'C-Sketch round 3'],
    [7, 'Sub-irrigated raised bed', 'pass', 'Water efficient with low environmental impact.', 'C-Sketch round 2'],
    [8, 'Fog harvesting mesh', 'fail', 'Little fog to harvest in a semi-arid valley.', 'Brainstorming'],
    [9, 'Moisture condenser', 'fail', 'Semi-arid air holds little moisture to condense.', 'Brainstorming'],
    [10, 'Rain collection basin', 'fail', 'Drought removes the rain it depends on.', 'C-Sketch round 2'],
    [11, 'Organic mulch', 'fail', 'Does not last the required 5 years.', 'Brainstorming'],
    [12, 'Floating farm', 'fail', 'Does not support crop production in drought.', 'C-Sketch round 2'],
    [13, 'Branches and logs', 'fail', 'Not logistically practical.', 'Brainstorming'],
    [14, 'Underground clay piping', 'pass', 'Low maintenance and water efficient.', 'C-Sketch round 3'],
    [15, 'Polyculture planting', 'fail', 'Does not meet the need statement.', 'Brainstorming'],
    [16, 'Solar mist and vent system', 'fail', 'Complex and expensive to run.', 'Brainstorming'],
    [17, 'Cone around plant', 'fail', 'Will not last 5 years with little maintenance.', 'C-Sketch round 1'],
    [18, 'Multi-depth soil probe', 'fail', 'Does not meet the need statement.', 'Brainstorming'],
    [19, 'Refrigerated locker', 'fail', 'Addresses storage, not production.', 'Brainstorming'],
    [20, 'Wildfire ash cover', 'fail', 'Addresses wildfire, not drought.', 'C-Sketch round 3'],
    [21, 'Airtight grain storage', 'fail', 'Addresses storage, not production.', 'Brainstorming'],
    [22, 'Floating pontoon garden', 'fail', 'Addresses flooding, not drought.', 'C-Sketch round 2'],
    [23, 'Mobile growing trailer', 'fail', 'Not logistically practical.', 'C-Sketch round 3'],
    [24, 'Solar crop dehydrator', 'fail', 'Addresses storage, not production.', 'Brainstorming'],
    [25, 'Aquaponics', 'pass', 'Self-sustaining and water efficient.', 'Brainstorming'],
    [26, 'Mulched clay piping', 'pass', 'Pipes last 5 years; mulch is renewed as maintenance.', 'Second iteration (14 + 11)'],
    [27, 'Mulched sub-irrigated bed', 'pass', 'Bed lasts 5 years; mulch is renewed as maintenance.', 'Second iteration (7 + 11)'],
  ];
  const list = document.getElementById('idea-list');
  const readout = document.getElementById('idea-readout');
  if (list && readout) {
    ideas.forEach(([n, name, res, why, src]) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'idea';
      b.dataset.result = res;
      if (n > 25) b.dataset.iter = '2';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<i>' + n + '</i><span>' + name + '</span>';
      b.setAttribute('aria-label', 'Idea ' + n + ', ' + name + ', ' + (res === 'pass' ? 'passed' : 'failed') + ' screening');
      b.addEventListener('click', () => {
        list.querySelectorAll('.idea[aria-pressed="true"]').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        readout.innerHTML = '<strong>Idea ' + n + ': ' + name + '.</strong> <span class="' + (res === 'pass' ? 'ok' : 'no') + '">' + (res === 'pass' ? 'PASSED' : 'FAILED') + '</span><br>' + why + ' <span class="muted">Source: ' + src + '.</span>';
        readout.classList.remove('is-new'); void readout.offsetWidth; readout.classList.add('is-new');
      });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  /* ---------- weighted decision matrix (Report 3, Tables 6 and 8) ---------- */
  const solutions = [
    ['Underground clay piping', [5, 4, 5, 4, 4]],
    ['Mulched clay piping', [5, 3, 5, 4, 4]],
    ['Sub-irrigated raised bed', [3, 4, 4, 4, 1]],
    ['Mulched sub-irrigated bed', [3, 4, 4, 4, 1]],
    ['Tiered farm', [4, 4, 1, 4, 3]],
    ['Aquaponics', [1, 1, 4, 2, 1]],
  ];
  const presets = { report: [7, 23, 33, 14, 23], equal: [20, 20, 20, 20, 20] };
  const tbody = document.getElementById('matrix-body');
  const sliders = Array.from(document.querySelectorAll('.fader input'));
  const status = document.getElementById('matrix-status');
  const presetBtns = Array.from(document.querySelectorAll('[data-preset]'));
  if (tbody && sliders.length === 5) {
    const rows = solutions.map(([name, s]) => {
      const tr = document.createElement('tr');
      tr.setAttribute('role', 'row');
      tr.innerHTML = '<th scope="row" role="rowheader">' + name + '</th>' +
        s.map(v => '<td role="cell"><span class="sc" data-v="' + v + '">' + v + '</span></td>').join('') +
        '<td class="total" role="cell"><div class="bar"><span></span><output>0</output></div></td><td class="rank" role="cell">0</td>';
      tbody.appendChild(tr);
      return { name, s, tr, bar: tr.querySelector('.bar span'), out: tr.querySelector('output'), rank: tr.querySelector('.rank') };
    });
    function weights() {
      const raw = sliders.map(i => Number(i.value));
      const sum = raw.reduce((a, b) => a + b, 0) || 1;
      return raw.map(v => v / sum);
    }
    function render(announce) {
      const w = weights();
      sliders.forEach((inp, i) => { inp.closest('.fader').querySelector('output').textContent = Math.round(w[i] * 100) + '%'; });
      rows.forEach(r => { r.score = r.s.reduce((a, v, i) => a + v * w[i], 0); });
      const sorted = rows.slice().sort((a, b) => b.score - a.score);
      let rank = 0, prev = null;
      sorted.forEach((r, i) => {
        const key = r.score.toFixed(2);
        if (key !== prev) { rank = i + 1; prev = key; }
        const tied = sorted.filter(x => x.score.toFixed(2) === key).length > 1;
        r.rank.textContent = rank + (tied ? '=' : '');
        r.out.textContent = r.score.toFixed(2);
        r.bar.style.width = 'calc(var(--bar-max, 8rem) * ' + (r.score / 5).toFixed(4) + ')';
        r.tr.classList.toggle('lead', i === 0);
        tbody.appendChild(r.tr);
      });
      if (announce) status.textContent = 'Leader: ' + sorted[0].name + ', ' + sorted[0].score.toFixed(2);
      const raw = sliders.map(i => Number(i.value)).join(',');
      presetBtns.forEach(b => b.setAttribute('aria-pressed', String(presets[b.dataset.preset].join(',') === raw)));
    }
    sliders.forEach(i => i.addEventListener('input', () => render(false)));
    sliders.forEach(i => i.addEventListener('change', () => render(true)));
    presetBtns.forEach(b => b.addEventListener('click', () => {
      presets[b.dataset.preset].forEach((v, i) => { sliders[i].value = v; });
      render(true);
    }));
    render(false);
  }

  /* ---------- wall thickness (Report 4, Table 5) ---------- */
  const walls = {
    8: { od: 91, cap: 2.57, soil: 5.2, person: 2.3, weak: 0.5 },
    10: { od: 95, cap: 3.92, soil: 7.6, person: 3.4, weak: 0.7 },
    12: { od: 99, cap: 5.52, soil: 10.3, person: 4.6, weak: 0.9 },
    15: { od: 105, cap: 8.33, soil: 14.7, person: 6.5, weak: 1.3 },
  };
  const svg = document.getElementById('pipe-svg');
  const segBtns = Array.from(document.querySelectorAll('[data-wall]'));
  if (svg && segBtns.length) {
    const ground = 30, cx = 230;
    const outer = svg.querySelector('#pipe-outer');
    const inner = svg.querySelector('#pipe-inner');
    const water = svg.querySelector('#pipe-water');
    const rings = svg.querySelectorAll('.seep-ring');
    const wallLabel = svg.querySelector('#wall-label');
    const odLabel = svg.querySelector('#od-label');
    const f = id => document.getElementById(id);
    function setWall(t) {
      const w = walls[t];
      const R = w.od / 2, cy = ground + 300 + R;
      outer.setAttribute('cy', cy); outer.setAttribute('r', R);
      inner.setAttribute('cy', cy);
      water.setAttribute('transform', 'translate(0 ' + (cy - 379.5) + ')');
      rings.forEach(r => { r.setAttribute('cy', cy); r.setAttribute('r', R + 2); });
      wallLabel.textContent = 'WALL ' + t;
      odLabel.textContent = 'OUTSIDE ' + w.od;
      f('ro-od').textContent = w.od;
      f('ro-cap').textContent = w.cap.toFixed(2);
      f('ro-person').textContent = w.person.toFixed(1) + '×';
      const weak = f('ro-weak');
      weak.textContent = w.weak.toFixed(1) + '×';
      weak.className = w.weak >= 1 ? 'ok' : 'no';
      f('ro-weak-note').textContent = w.weak >= 1 ? 'holds' : 'cracks';
      segBtns.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.wall) === Number(t))));
    }
    segBtns.forEach(b => b.addEventListener('click', () => setWall(b.dataset.wall)));
    setWall(12);
    const io = new IntersectionObserver(es => es.forEach(e => svg.classList.toggle('seeping', e.isIntersecting)), { threshold: 0.3 });
    io.observe(svg);
  }
  /* ---------- sketch strip: arrow buttons and a position readout ---------- */
  const strip = document.querySelector('.strip');
  const hint = strip && strip.nextElementSibling;
  if (strip && hint && hint.classList.contains('hint')) {
    const cards = Array.from(strip.children);
    const pad = n => String(n).padStart(2, '0');
    const bar = document.createElement('div');
    bar.className = 'strip-nav';
    bar.innerHTML = '<span class="strip-nav__count" aria-hidden="true"></span>' +
      '<button type="button" class="strip-nav__btn" aria-label="Previous sketches"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg></button>' +
      '<button type="button" class="strip-nav__btn" aria-label="Next sketches"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6"/></svg></button>';
    hint.replaceWith(bar);
    bar.prepend(hint);
    const count = bar.querySelector('.strip-nav__count');
    const [prev, next] = bar.querySelectorAll('button');
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const page = dir => {
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : strip.clientWidth;
      const per = Math.max(1, Math.floor((strip.clientWidth + 1) / step));
      strip.scrollBy({ left: dir * per * step, behavior: smooth ? 'smooth' : 'auto' });
    };
    prev.addEventListener('click', () => page(-1));
    next.addEventListener('click', () => page(1));
    let ticking = false;
    const update = () => {
      ticking = false;
      const box = strip.getBoundingClientRect();
      const seen = cards.map((c, i) => [c.getBoundingClientRect(), i]).filter(([r]) => r.left >= box.left - 2 && r.right <= box.right + 2).map(([, i]) => i + 1);
      if (seen.length) {
        const a = seen[0], b = seen[seen.length - 1];
        count.textContent = (a === b ? pad(a) : pad(a) + '–' + pad(b)) + ' / ' + pad(cards.length);
      }
      const max = strip.scrollWidth - strip.clientWidth;
      prev.disabled = strip.scrollLeft <= 8;
      next.disabled = strip.scrollLeft >= max - 8;
    };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    strip.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    update();
  }

  /* ---------- risk matrix (Report 4, Figure 8): heat sweep and chip-to-plan links ---------- */
  const alarm = document.querySelector('.alarm');
  const mitig = document.querySelector('.mitig');
  if (alarm) {
    // each cell sweeps in from low likelihood and severity toward the extreme corner
    // grid is 6 columns: an axis label, then severity 1 to 5; rows run likelihood 5 down to 1
    const kids = Array.from(alarm.children);
    let chip = 0;
    for (let i = 0; i < 30 && i < kids.length; i++) {
      const el = kids[i], row = 5 - Math.floor(i / 6), col = i % 6;
      if (col === 0) continue;
      el.style.setProperty('--d', row + col);
      el.querySelectorAll('.rid').forEach(r => r.style.setProperty('--k', chip++));
    }
  }
  if (alarm && mitig) {
    const chips = {};
    alarm.querySelectorAll('.rid').forEach(c => { chips[c.textContent.trim()] = c; });
    mitig.querySelectorAll('li').forEach(li => {
      const tag = li.querySelector('.rid');
      const c = tag && chips[tag.textContent.trim()];
      if (!c) return;
      const on = v => { alarm.classList.toggle('pick', v); c.classList.toggle('on', v); li.classList.toggle('on', v); };
      [li, c].forEach(el => {
        el.addEventListener('pointerenter', () => on(true));
        el.addEventListener('pointerleave', () => on(false));
      });
    });
  }

  /* ---------- implementation timeline (FIG 24): bars grow in schedule order ---------- */
  // --s is each bar's start as a fraction of the year, so the plan draws left to right
  [['.chart-scroll--gantt svg', 300, 540], ['.chart--gantt-n', 0, 300]].forEach(([q, x0, span]) => {
    const svg = document.querySelector(q);
    if (!svg) return;
    svg.querySelectorAll('rect[rx="2"]').forEach(r => {
      if (r.getAttribute('height') === '12') return; // legend swatches
      const s = Math.max(0, Math.min(1, (parseFloat(r.getAttribute('x')) - x0) / span)).toFixed(3);
      r.classList.add('gbar');
      r.style.setProperty('--s', s);
      const t = r.nextElementSibling;
      if (t && t.tagName.toLowerCase() === 'text') { t.classList.add('gdur'); t.style.setProperty('--s', s); }
    });
  });
})();
