// Self-drawing schematics: measure each stroke, then start the draw once fonts are in.
(function () {
  const svgs = document.querySelectorAll('#hero-schem, [data-draw]');
  svgs.forEach(svg => {
    svg.querySelectorAll('.draw').forEach(p => {
      try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
    });
  });
  document.documentElement.classList.add('draw-on');
  const go = () => svgs.forEach(s => s.classList.add('drawn'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(go)); else go();
})();
