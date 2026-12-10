// Figure viewer: select a photo or sketch to see it larger, with its caption.
// Without JavaScript the figures stay as plain images.
(function () {
  const imgs = Array.from(document.querySelectorAll('.sheet figure.frame > img'));
  if (!imgs.length || typeof HTMLDialogElement !== 'function') return;

  const dlg = document.createElement('dialog');
  dlg.className = 'viewer';
  dlg.innerHTML =
    '<div class="viewer__bar"><p class="viewer__cap"></p>' +
    '<button type="button" class="viewer__close">Close<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button></div>' +
    '<div class="viewer__stage"><img alt=""></div>' +
    '<p class="viewer__hint" aria-hidden="true"></p>';
  document.body.appendChild(dlg);
  const cap = dlg.querySelector('.viewer__cap');
  const stage = dlg.querySelector('.viewer__stage');
  const big = stage.querySelector('img');
  const hint = dlg.querySelector('.viewer__hint');
  let from = null;

  function fit() {
    // full size is worth offering only when the image is much larger than it shows
    dlg.classList.remove('is-full');
    const can = big.naturalWidth > big.clientWidth * 1.2;
    dlg.classList.toggle('can-zoom', can);
    hint.textContent = can ? 'Select the image for full size' : '';
  }

  function open(img, figcap, btn) {
    from = btn;
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    big.className = img.classList.contains('dark') ? 'dark' : '';
    cap.innerHTML = figcap ? figcap.innerHTML : '';
    dlg.setAttribute('aria-label', figcap ? figcap.textContent : img.alt);
    document.documentElement.classList.add('viewer-open');
    dlg.showModal();
    if (big.complete) fit(); else big.addEventListener('load', fit, { once: true });
  }

  imgs.forEach(img => {
    const fig = img.closest('figure');
    const figcap = fig.querySelector('figcaption');
    const no = figcap && figcap.querySelector('b') ? figcap.querySelector('b').textContent.trim() : 'figure';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zoom';
    btn.setAttribute('aria-label', 'Enlarge ' + no + ': ' + img.alt);
    img.replaceWith(btn);
    btn.appendChild(img);
    btn.insertAdjacentHTML('beforeend', '<span class="zoom__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5 9 7M2.5 13.5 7 9"/></svg></span>');
    btn.addEventListener('click', () => open(img, figcap, btn));
  });

  big.addEventListener('click', e => {
    if (!dlg.classList.contains('can-zoom')) return;
    const r = big.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    const full = dlg.classList.toggle('is-full');
    hint.textContent = full ? 'Select again to fit the screen' : 'Select the image for full size';
    if (full) {
      // keep the point that was selected under the pointer
      stage.scrollLeft = fx * big.clientWidth - (e.clientX - stage.getBoundingClientRect().left);
      stage.scrollTop = fy * big.clientHeight - (e.clientY - stage.getBoundingClientRect().top);
    }
  });

  const shut = () => dlg.close();
  dlg.querySelector('.viewer__close').addEventListener('click', shut);
  stage.addEventListener('click', e => { if (e.target === stage) shut(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    dlg.classList.remove('is-full', 'can-zoom');
    if (from) from.focus();
  });
  window.addEventListener('resize', () => { if (dlg.open && !dlg.classList.contains('is-full')) fit(); });
})();
