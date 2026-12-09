// Process rail: fills with water as the reader scrolls and lights each sheet's node.
(function () {
  const rail = document.querySelector('.rail');
  if (!rail) return;
  const fill = rail.querySelector('.rail__fill');
  const read = rail.querySelector('.rail__read b');
  const nodes = Array.from(rail.querySelectorAll('.rail__node'));
  const sheets = nodes.map(n => document.getElementById(n.dataset.for));
  const mobile = window.matchMedia('(max-width: 899px)');
  nodes.forEach((n, i) => { n.style.top = (nodes.length === 1 ? 0 : i / (nodes.length - 1) * 100) + '%'; });
  let ticking = false;
  function update() {
    ticking = false;
    const line = window.innerHeight * 0.4;
    let p = 0, cur = -1;
    sheets.forEach((s, i) => {
      if (!s) return;
      const r = s.getBoundingClientRect();
      if (r.top <= line) {
        cur = i;
        const local = Math.min(1, Math.max(0, (line - r.top) / r.height));
        p = nodes.length > 1 ? (i + local) / (nodes.length - 1) : local;
      }
    });
    p = Math.min(1, p);
    fill.style.transform = mobile.matches ? 'scaleX(' + p + ')' : 'scaleY(' + p + ')';
    nodes.forEach((n, i) => n.classList.toggle('on', i <= cur));
    if (read) read.textContent = cur < 0 ? '00' : nodes[cur].textContent;
  }
  const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', on, { passive: true });
  window.addEventListener('resize', on);
  mobile.addEventListener('change', update);
  update();
})();
