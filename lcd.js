// Replica 16x2 LCD. Cycles the readings visible in the June 5 video: Now 0.30 A and 0.36 A, Max 0.46 A, SAFE.
(function () {
  const rows = document.querySelectorAll('.lcd__row');
  if (rows.length !== 2) return;
  const cells = Array.from(rows).map(r => Array.from({ length: 16 }, () => r.appendChild(document.createElement('span'))));
  const frames = [['Now: 0.30A', 'Max: 0.46A SAFE'], ['Now: 0.36A', 'Max: 0.46A SAFE']];
  const put = (row, text) => cells[row].forEach((c, i) => { c.textContent = text[i] && text[i] !== ' ' ? text[i] : ''; });
  let k = 1;
  const show = () => { put(0, frames[k][0]); put(1, frames[k][1]); };
  show();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { k = (k + 1) % frames.length; show(); }, 1600);
})();
