// Depth gauge: reads the soil depth of whatever stratum sits at the reading line.
(function () {
  const gauge = document.querySelector('.gauge');
  if (!gauge) return;
  const max = Number(gauge.dataset.max || 700);
  const scale = gauge.querySelector('.gauge__scale');
  const needle = gauge.querySelector('.gauge__needle');
  const readout = gauge.querySelector('.gauge__read b');
  const layers = Array.from(document.querySelectorAll('[data-from]'));
  const marks = (gauge.dataset.marks || '').split(',').filter(Boolean).map(s => s.split(':'));
  const mobile = window.matchMedia('(max-width: 899px)');

  function buildScale() {
    scale.querySelectorAll('.gauge__tick, .gauge__tick-label, .gauge__mark').forEach(n => n.remove());
    for (let mm = 0; mm <= max; mm += 50) {
      const t = document.createElement('div');
      const major = mm % 100 === 0;
      t.className = 'gauge__tick' + (major ? ' gauge__tick--major' : '');
      t.style.top = (mm / max * 100) + '%';
      t.style.transform = 'translateX(' + (major ? -11 : -6) + 'px)';
      scale.appendChild(t);
      if (major) {
        const l = document.createElement('div');
        l.className = 'gauge__tick-label';
        l.style.top = (mm / max * 100) + '%';
        l.textContent = mm;
        scale.appendChild(l);
      }
    }
    marks.forEach(([mm, label, kind]) => {
      const m = document.createElement('div');
      m.className = 'gauge__mark' + (kind ? ' gauge__mark--' + kind : '');
      m.style.top = (Number(mm) / max * 100) + '%';
      m.textContent = label;
      scale.appendChild(m);
    });
  }

  function depthNow() {
    const line = window.innerHeight * 0.38;
    let d = 0;
    for (const el of layers) {
      const r = el.getBoundingClientRect();
      const from = Number(el.dataset.from), to = Number(el.dataset.to);
      if (r.top <= line && r.bottom > line) {
        const p = Math.min(1, Math.max(0, (line - r.top) / r.height));
        return from + (to - from) * p;
      }
      if (r.bottom <= line) d = to;
    }
    return d;
  }

  let ticking = false;
  function update() {
    ticking = false;
    const d = depthNow();
    readout.textContent = Math.round(d);
    if (mobile.matches) {
      needle.style.transform = 'scaleX(' + Math.max(0.002, d / max) + ')';
    } else {
      const h = scale.clientHeight;
      needle.style.transform = 'translateY(' + (d / max * h - 1.5) + 'px)';
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  buildScale();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  mobile.addEventListener('change', update);
})();
