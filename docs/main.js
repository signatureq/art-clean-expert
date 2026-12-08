for (const sampler of document.querySelectorAll('[data-sampler]')) {
  const controls = sampler.querySelector('.sample-controls');
  const panels = Array.from(sampler.querySelectorAll('.sample-view'));
  const photo = sampler.closest('.workshop-layout').querySelector('.workshop-visual img');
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
    const { photo: src, alt } = panels[selected].dataset;
    photo.setAttribute('src', src);
    photo.alt = alt;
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
