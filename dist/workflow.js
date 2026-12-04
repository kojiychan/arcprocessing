(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero: one orchestrated sequence. The example file moves from handoff to clear to close.
  const tracker = document.querySelector('.tracker');
  if (tracker) {
    const art = tracker.querySelector('.arch-art');
    const checks = [...tracker.querySelectorAll('.checks li')];
    const setStage = n => { tracker.dataset.stage = n; art.dataset.stage = n; };
    const steps = [
      () => { checks[0].classList.add('done'); setStage(1); },
      () => checks[1].classList.add('done'),
      () => { checks[2].classList.add('done'); setStage(2); },
      () => { checks[3].classList.add('done'); setStage(3); },
      () => setStage(4)
    ];
    if (still) steps.forEach(step => step());
    else steps.forEach((step, i) => setTimeout(step, 600 + i * 750));
  }

  // Process: the sticky arches follow whichever stage is in view.
  const art = document.querySelector('.stage-art .arch-art');
  const stages = [...document.querySelectorAll('.stage')];
  if (!art || !stages.length) return;
  const desktop = matchMedia('(min-width: 901px)');
  let frame = 0;
  let current = -1;

  function update() {
    frame = 0;
    if (!desktop.matches) return;
    const line = innerHeight * 0.55;
    let stage = 1;
    for (const el of stages) {
      if (el.getBoundingClientRect().top <= line) stage = Number(el.dataset.stage);
    }
    if (stage !== current) art.dataset.stage = current = stage;
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  desktop.addEventListener('change', schedule);
  update();
})();
