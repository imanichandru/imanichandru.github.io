// Illustrative APB write. Each horizontal division represents one clock.
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const phases = [
    ['Idle', 'Waiting for a transfer'],
    ['Setup', 'Address 0x2A · data 0xA5 · PWRITE high'],
    ['Access', 'PENABLE and PREADY are high'],
    ['Complete', '0xA5 written to 0x2A · no wait states']
  ];
  const cursor = document.getElementById('cursor');
  const clockDot = cursor.querySelector('circle');
  const sweep = document.getElementById('sweep');
  const title = document.getElementById('phase');
  const note = document.getElementById('trace-note');
  const replay = document.getElementById('replay');
  let firstView;
  let frame;
  let activePhase = -1;

  function draw(cycles) {
    const index = Math.min(3, Math.floor(cycles));
    if (index !== activePhase) {
      activePhase = index;
      title.textContent = phases[index][0];
      note.textContent = phases[index][1];
    }
    // The plot begins just before T0 and extends beyond T4.
    sweep.setAttribute('width', cycles === 4 ? 458 : 32 + 100 * cycles);
    // Leave the marker at the rising edge that completed the write.
    cursor.setAttribute('transform', 'translate(' + (92 + 100 * Math.min(3, cycles)) + ' 0)');
    clockDot.setAttribute('cy', cycles < 3 && cycles % 1 >= 0.5 ? 19 : 5);
  }

  function play() {
    firstView?.disconnect();
    cancelAnimationFrame(frame);
    if (motion.matches) {
      draw(4);
      return;
    }
    const start = performance.now();
    draw(0);
    function tick(now) {
      const cycles = Math.min(4, Math.max(0, (now - start) / 1000));
      draw(cycles);
      if (cycles < 4) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  replay.addEventListener('click', play);
  motion.addEventListener('change', play);
  // On short screens, save the first transfer for when the waveform is in view.
  if (!motion.matches && 'IntersectionObserver' in window) {
    firstView = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.5)) play();
    }, {threshold:0.5});
    firstView.observe(document.querySelector('.timing'));
  } else {
    play();
  }

  // Stagger the items created by each filter or fault selection.
  for (const id of ['grid', 'bits']) {
    const group = document.getElementById(id);
    const stagger = () => Array.from(group.children).forEach((item, i) => {
      item.style.setProperty('--order', i);
    });
    new MutationObserver(stagger).observe(group, {childList:true});
    stagger();
  }
})();
