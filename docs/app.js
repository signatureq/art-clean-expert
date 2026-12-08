(() => {
  'use strict';

  const dialogs = [...document.querySelectorAll('dialog')];
  const menuToggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const dialogOpeners = new Map();

  function openDialog(dialog, opener) {
    if (!dialog || dialog.open) return;
    dialogOpeners.set(dialog, opener || document.activeElement);
    dialog.showModal();
    document.body.classList.add('dialog-open');
    if (dialog === menu) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  document.querySelectorAll('[data-open-dialog]').forEach(button => {
    button.addEventListener('click', () => openDialog(document.getElementById(button.dataset.openDialog), button));
  });

  menuToggle.addEventListener('click', () => openDialog(menu, menuToggle));
  dialogs.forEach(dialog => {
    dialog.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => closeDialog(dialog)));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      const activeDialog = dialogs.find(item => item.open);
      if (!activeDialog) document.body.classList.remove('dialog-open');
      if (dialog === menu) menuToggle.setAttribute('aria-expanded', 'false');
      const opener = dialogOpeners.get(dialog);
      dialogOpeners.delete(dialog);
      if (opener?.isConnected && (!activeDialog || activeDialog.contains(opener))) opener.focus({ preventScroll: true });
    });
  });

  menu.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => closeDialog(menu));
  });

  const clips = {
    mens: {
      src: 'assets/mens-skin.mp4',
      poster: 'assets/lesson-mens.jpg',
      captions: 'assets/mens-skin.vtt',
      label: 'Фрагмент урока: работа с мужской кожей',
      caption: 'Пример видео на курсе · мужская кожа'
    },
    ultrasound: {
      src: 'assets/scrubber.mp4',
      poster: 'assets/lesson-ultrasound.jpg',
      captions: 'assets/scrubber.vtt',
      label: 'Фрагмент урока: ультразвуковая чистка',
      caption: 'Пример видео на курсе · ультразвук'
    }
  };
  const player = document.getElementById('course-video');
  const clipButtons = [...document.querySelectorAll('[data-clip]')];
  clipButtons.forEach(button => {
    button.addEventListener('click', () => {
      const clip = clips[button.dataset.clip];
      const isCurrent = button.getAttribute('aria-pressed') === 'true';
      if (!isCurrent) {
        player.pause();
        player.querySelector('source').src = clip.src;
        player.querySelector('track').src = clip.captions;
        player.poster = clip.poster;
        player.setAttribute('aria-label', clip.label);
        document.getElementById('video-caption').textContent = clip.caption;
        player.load();
        clipButtons.forEach(item => {
          const active = item === button;
          item.classList.toggle('active', active);
          item.setAttribute('aria-pressed', String(active));
        });
      }
      player.play().catch(() => {
        // Native controls remain available if playback requires another gesture.
      });
    });
  });

  document.getElementById('copy-contact').addEventListener('click', async event => {
    const status = document.getElementById('copy-status');
    const button = event.currentTarget;
    let timeout;
    button.disabled = true;
    status.textContent = 'Копирую ник…';
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await Promise.race([
        navigator.clipboard.writeText('lena_kosmoc'),
        new Promise((_, reject) => { timeout = window.setTimeout(() => reject(new Error('Clipboard timeout')), 1500); })
      ]);
      status.textContent = 'Ник скопирован. Напишите мне слово «КУРС».';
    } catch {
      status.textContent = 'Ник выделен: lena_kosmoc. Скопируйте его вручную или откройте профиль.';
      const nickname = document.querySelector('.contact-box strong');
      const selection = window.getSelection();
      if (selection && nickname) {
        const range = document.createRange();
        range.selectNodeContents(nickname);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } finally {
      window.clearTimeout(timeout);
      button.disabled = false;
    }
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    document.documentElement.classList.add('motion');
    const elements = [...document.querySelectorAll('.reveal')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('pending');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 40px 0px' });
    elements.forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight - 30) element.classList.add('pending');
      observer.observe(element);
    });
    reducedMotion.addEventListener('change', event => {
      if (event.matches) elements.forEach(element => element.classList.remove('pending'));
    });
  }
})();
