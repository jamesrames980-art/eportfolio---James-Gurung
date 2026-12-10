// Site-wide motion: drifting contour field in the hero, letter reveal on the title,
// scroll reveals, and count-up numbers. Everything stays visible without JS or with reduced motion.
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* hero title: split into letters that rise into place */
  const h1 = document.querySelector('.hero h1');
  if (h1 && !reduce) {
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    let n = 0;
    h1.querySelectorAll(':scope > span').forEach(line => {
      const walk = node => {
        Array.from(node.childNodes).forEach(c => {
          if (c.nodeType === 3) {
            const frag = document.createDocumentFragment();
            for (const ch of c.textContent) {
              const s = document.createElement('span');
              s.className = 'ch';
              s.setAttribute('aria-hidden', 'true');
              s.style.setProperty('--n', n++);
              s.textContent = ch === ' ' ? ' ' : ch;
              frag.appendChild(s);
            }
            c.replaceWith(frag);
          } else if (c.nodeType === 1) walk(c);
        });
      };
      walk(line);
      line.classList.add('line');
    });
    requestAnimationFrame(() => h1.classList.add('lit'));
  }

  /* drifting contour lines behind the hero */
  const hero = document.querySelector('.hero');
  if (hero) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'contours');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('viewBox', '0 0 1000 600');
    const count = 11, paths = [];
    for (let i = 0; i < count; i++) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('class', i % 4 === 0 ? 'strong' : '');
      svg.appendChild(p); paths.push(p);
    }
    hero.prepend(svg);
    const draw = t => {
      paths.forEach((p, i) => {
        const base = 60 + i * 46;
        let d = '';
        for (let x = -20; x <= 1020; x += 40) {
          const y = base
            + Math.sin(x / 140 + t * 0.00025 + i * 0.55) * (18 + i * 1.6)
            + Math.sin(x / 61 - t * 0.0004 + i) * 6
            + Math.cos(x / 330 + i * 0.9 + t * 0.00012) * 22;
          d += (x === -20 ? 'M' : 'L') + x + ' ' + y.toFixed(1) + ' ';
        }
        p.setAttribute('d', d);
      });
    };
    draw(0);
    if (!reduce) {
      let on = true, raf;
      const loop = t => { if (on) draw(t); raf = requestAnimationFrame(loop); };
      new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(hero);
      raf = requestAnimationFrame(loop);
    }
  }

  /* scroll reveals */
  const sel = ['.sheet__head', '.sheet__body > .lede', '.frame', '.stake', '.stat', '.roles li', '.reqs li', '.flow li', '.ver', '.mitig li',
    '.gauges > div', '.screenmap > div', '.matrix', '.ideas', '.chapters li', '.need', '.lcd-wrap', '.circuit', '.mission li', '.spec', '.ttable', '.alarm', '.screen'].join(',');
  const items = Array.from(document.querySelectorAll(sel)).filter(el => !el.closest('.hero'));
  items.forEach(el => {
    const sibs = Array.from(el.parentElement.children).filter(c => c.matches(sel));
    el.style.setProperty('--i', Math.min(sibs.indexOf(el), 8));
    el.classList.add('rv');
  });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    // cards in a sideways strip reveal together when the strip scrolls into view,
    // so cards further along are already in place when the reader scrolls sideways
    const strips = new Set();
    items.forEach(el => { const s = el.parentElement.closest('.strip'); if (s) strips.add(s); else io.observe(el); });
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const box = e.target.getBoundingClientRect();
      let k = 0;
      e.target.querySelectorAll(':scope > .rv').forEach(c => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--i', r.left < box.right && r.right > box.left ? k++ : 0);
        c.classList.add('in');
      });
      so.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    strips.forEach(s => so.observe(s));
  }

  /* count-up numbers: <b data-count> keeps its own text as the final value */
  const counters = document.querySelectorAll('[data-count]');
  const run = el => {
    const final = el.textContent;
    const m = final.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);
    if (!m || reduce) return;
    const [, pre, num, post] = m;
    const dec = (num.split('.')[1] || '').length;
    const target = parseFloat(num), dur = 1400, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + (target * e).toFixed(dec) + post;
      if (k < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }), { threshold: 0.6 });
    counters.forEach(c => co.observe(c));
  }
})();
