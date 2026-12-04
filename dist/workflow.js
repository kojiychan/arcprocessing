(() => {
  const sequence = document.querySelector('.sequence');
  const board = sequence.querySelector('.artboard');
  const illustration = board.querySelector('.live-art');
  const label = board.querySelector('.current-stage');
  const steps = [...sequence.querySelectorAll('.stage')];
  const desktopMotion = matchMedia('(min-width: 801px) and (min-height: 550px) and (prefers-reduced-motion: no-preference)');
  const toggle = document.querySelector('.motion-toggle');
  let stills = false;
  let scheduled = 0;
  let previous = -1;

  function update() {
    scheduled = 0;
    if (!desktopMotion.matches || stills) return;
    const threshold = window.innerHeight * 0.59;
    let stage = 0;
    for (const step of steps) {
      const bounds = step.getBoundingClientRect();
      if (bounds.top + bounds.height * 0.20 <= threshold) stage = Number(step.dataset.stage);
    }
    if (stage === previous) return;
    previous = stage;
    illustration.setAttribute('data-file-stage', String(stage));
    board.dataset.stage = String(stage);
    label.textContent = stage ? steps[stage - 1].querySelector('.stage-type').textContent : 'Intake';
  }

  function schedule() {
    if (!scheduled && desktopMotion.matches && !stills) scheduled = requestAnimationFrame(update);
  }

  function configure() {
    toggle.hidden = !desktopMotion.matches;
    document.documentElement.classList.toggle('motion-ready', desktopMotion.matches && !stills);
    toggle.setAttribute('aria-pressed', String(stills));
    previous = -1;
    schedule();
  }

  toggle.addEventListener('click', () => {
    stills = !stills;
    configure();
  });
  desktopMotion.addEventListener('change', configure);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', configure);
  configure();
})();
