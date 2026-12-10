// Interactive schematic: select a part to read what it does. Values from James's KiCad schematic; ratings from the LM2596 datasheet.
(function () {
  const svg = document.getElementById('ckt');
  const out = document.getElementById('ckt-read');
  if (!svg || !out) return;
  const info = {
    J1: ['J1', 'DC input', 'Power comes in here, on a two-pin connector.'],
    C1: ['C1', '470&nbsp;µF input capacitor', 'Holds the input voltage steady while the regulator switches on and off.'],
    U1: ['U1', 'LM2596T-5 regulator', 'The heart of the circuit. It switches the input on and off about 150,000 times a second and holds the output at 5&nbsp;V. Rated for up to 3&nbsp;A, with inputs up to 40&nbsp;V.'],
    ON: ['ON/OFF', 'Enable pin, tied to ground', 'Pulling this pin low turns the regulator on, so wiring it to ground keeps the supply on whenever power is present.'],
    FB: ['FB', 'Feedback line', 'The regulator reads the output voltage here and corrects itself to hold 5&nbsp;V as the load changes.'],
    D1: ['D1', 'Schottky catch diode', 'Carries the inductor current while the switch is off. A Schottky diode switches fast and drops little voltage.'],
    L1: ['L1', '68&nbsp;µH inductor', 'Stores energy during each pulse and releases it between pulses, turning a chopped input into a steady current.'],
    C2: ['C2', '220&nbsp;µF output capacitor', 'Smooths the ripple that is left, so the electronics downstream see a clean 5&nbsp;V.'],
    J2: ['J2', '5&nbsp;V output', 'Regulated 5&nbsp;V leaves the board here, on a two-pin socket.'],
  };
  const parts = Array.from(svg.querySelectorAll('.part'));
  const show = key => {
    const [id, name, text] = info[key];
    // Uppercase styling would turn the micro sign into a capital M, so keep it lowercase.
    const label = name.replace(/µ/g, '<span class="micro">µ</span>');
    out.innerHTML = '<div><b>' + id + '</b><small>' + label + '</small></div><p>' + text + '</p>';
    parts.forEach(p => {
      const on = p.dataset.part === key;
      p.classList.toggle('on', on);
      p.setAttribute('aria-pressed', String(on));
    });
  };
  parts.forEach(p => {
    p.addEventListener('click', () => show(p.dataset.part));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(p.dataset.part); } });
  });
  show('U1');
  // Reduced motion: freeze mid-cycle so every dot rests on the current path instead of at the origin.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && svg.pauseAnimations) {
    svg.pauseAnimations();
    if (svg.setCurrentTime) svg.setCurrentTime(2);
  }
})();
