for (const sampler of document.querySelectorAll('[data-sampler]')) {
  const controls = sampler.querySelector('.sample-controls');
  const panels = Array.from(sampler.querySelectorAll('.sample-view'));
  controls.hidden = false;
  controls.setAttribute('role', 'tablist');
  const tabs = panels.map((panel, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = panel.dataset.label;
    tab.id = 'sample-tab-' + index;
    panel.id = 'sample-panel-' + index;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    controls.append(tab);
    return tab;
  });
  function show(selected) {
    tabs.forEach((tab, index) => {
      const active = selected === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      panels[index].hidden = !active;
      panels[index].classList.toggle('appear', active);
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => show(index));
    tab.addEventListener('keydown', (event) => {
      const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      show(next);
    });
  });
  show(0);
}

const menu = document.querySelector('.small-menu');
const summary = menu.querySelector('summary');
menu.addEventListener('toggle', () => summary.setAttribute('aria-label', menu.open ? 'Закрыть меню' : 'Открыть меню'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) { menu.open = false; summary.focus(); }
});
document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
window.matchMedia('(min-width: 701px)').addEventListener('change', event => { if (event.matches) menu.open = false; });

const lessonVideos = document.querySelectorAll('.lesson-film video');
for (const video of lessonVideos) {
  video.addEventListener('play', () => {
    for (const other of lessonVideos) {
      if (other !== video && !other.paused) other.pause();
    }
  });
}

const preview = document.querySelector('.film-dialog');
if (preview && typeof preview.showModal === 'function') {
  const trigger = document.querySelector('[data-open-film]');
  const player = preview.querySelector('video');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    preview.showModal();
    player.play().catch(() => { /* Native controls allow manual playback. */ });
  });
  preview.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.fullscreenElement) {
      event.preventDefault();
      preview.close();
    }
  });
  preview.querySelector('.close-film').addEventListener('click', () => preview.close());
  preview.addEventListener('click', event => {
    if (event.target !== preview) return;
    const rect = preview.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) preview.close();
  });
  preview.addEventListener('close', () => { player.pause(); trigger.focus({ preventScroll:true }); });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      element.classList.add(element.matches('figure') ? 'reveal-photo' : 'reveal-in');
      observer.unobserve(element);
    }
  }, { threshold:0.08 });
  const targets = [
    '.audience-list article', 'main section h2', '.practice-contents a', '.author-still',
    '.outcome-spread figure', '.workshop-visual', '.lesson-film', '.case-examples > div',
    '.author-observations li', '.enrollment-path li', '.home-enroll-action', '.mask-study'
  ];
  document.querySelectorAll(targets.join(',')).forEach(element => observer.observe(element));
}
