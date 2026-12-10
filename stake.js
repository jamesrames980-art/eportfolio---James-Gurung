// Stakeholder salience model: select a group to read its rating. Ratings and reasons from Design Report 2, Table 4 and its justification.
(function () {
  const svg = document.getElementById('stk');
  const out = document.getElementById('stk-read');
  if (!svg || !out) return;
  // [name, power, legitimacy, urgency, reason]
  const info = {
    growers: ['Produce growers', 1, 1, 1, 'They decide whether to adopt the solution, and drought and extreme weather cut their yields every year.'],
    water: ['Water authorities', 1, 1, 1, 'They allocate water and can limit its use with temporary protection orders. They manage scarcity every dry season.'],
    syilx: ['Syilx Okanagan Nation', 1, 1, 1, 'The Nation holds title and rights over land and water on unceded territory and is hit hard by shortages. B.C. water law does not formally recognize its water rights, so its power is contested.'],
    gov: ['Local and provincial government', 1, 1, 0, 'Sets regulations, controls land use and can fund the project. We rated its urgency as no: its stake is a duty to respond, not a threat to its own food supply.'],
    workers: ['Farm workers', 0, 1, 1, 'Their livelihoods depend on what the crops produce, but they have little say in the project.'],
    residents: ['Food-insecure residents', 0, 1, 1, 'They rely on food banks, which are hit hardest when food runs short. Their claim is strong and their influence is small.'],
    consumers: ['General consumers', 0, 1, 0, 'B.C. already imports about half its food, so shortages mostly reach them as higher prices. Alone, each has little influence.'],
    investors: ['External investors', 1, 0, 0, 'They can change funding and direction, but they are not directly affected by the outcome.'],
  };
  const groups = Array.from(svg.querySelectorAll('.sh'));
  const tag = (word, yes) => yes ? word : '<s>' + word + '</s>';
  const show = key => {
    const [name, p, l, u, why] = info[key];
    out.innerHTML = '<b>' + name + '</b><small>' + [tag('Power', p), tag('Legitimacy', l), tag('Urgency', u)].join(' · ') +
      '</small><p>' + why + '</p>';
    groups.forEach(g => {
      const on = g.dataset.k === key;
      g.classList.toggle('on', on);
      g.setAttribute('aria-pressed', String(on));
    });
  };
  // A box behind each name: a larger target, and a clear mark for the selected and focused states.
  const NS = 'http://www.w3.org/2000/svg';
  const fit = () => groups.forEach(g => {
    let hit = g.querySelector('.hit');
    if (!hit) { hit = document.createElementNS(NS, 'rect'); hit.setAttribute('class', 'hit'); hit.setAttribute('rx', '3'); g.insertBefore(hit, g.firstChild); }
    const texts = Array.from(g.querySelectorAll('text'));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    texts.forEach(t => { const b = t.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
    if (!isFinite(x0)) return;
    hit.setAttribute('x', (x0 - 6).toFixed(1)); hit.setAttribute('y', (y0 - 2).toFixed(1));
    hit.setAttribute('width', (x1 - x0 + 12).toFixed(1)); hit.setAttribute('height', (y1 - y0 + 4).toFixed(1));
  });
  try { fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); } catch (e) { /* boxes are optional */ }
  groups.forEach(g => {
    g.setAttribute('aria-label', info[g.dataset.k][0]);
    g.addEventListener('click', () => show(g.dataset.k));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(g.dataset.k); } });
  });
  show('growers');
})();
