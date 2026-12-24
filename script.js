
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const book = $('book');
  const warning = $('warning');
  const music = $('music');
  const sound = $('sound');
  const pages = Array.from(document.querySelectorAll('.page'));
  let current = 0;

  function renderPage(index) {
    current = Math.max(0, Math.min(pages.length - 1, index));
    pages.forEach((page, i) => {
      page.classList.toggle('active', i === current);
      page.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    $('prev').disabled = current === 0;
    $('next').disabled = current === pages.length - 1;
    $('counter').textContent =
      String(current + 1).padStart(2, '0') + ' / ' +
      String(pages.length).padStart(2, '0');
  }

  function openBook() {
    if (book) book.classList.add('open');
  }

  async function startExperience() {
    warning?.classList.add('hidden');
    sound?.classList.remove('hidden');
    if (music) {
      try {
        await music.play();
        if (sound) sound.textContent = '♫ Pausar música';
      } catch (_) {
        if (sound) sound.textContent = '♫ Tocar música';
      }
    }
  }

  async function toggleMusic() {
    if (!music || !sound) return;
    if (music.paused) {
      try {
        await music.play();
        sound.textContent = '♫ Pausar música';
      } catch (_) {
        sound.textContent = '♫ Tocar música';
      }
    } else {
      music.pause();
      sound.textContent = '♫ Tocar música';
    }
  }

  function closeLightbox() {
    $('lightbox')?.classList.remove('show');
  }

  // One delegated click handler for every control; prevents lost handlers.
  document.addEventListener('click', (event) => {
    const control = event.target.closest('button, img');
    if (!control) {
      if (event.target.id === 'lightbox') closeLightbox();
      return;
    }
    switch (control.id) {
      case 'enter':
        event.preventDefault();
        startExperience();
        break;
      case 'open':
        event.preventDefault();
        openBook();
        break;
      case 'next':
        event.preventDefault();
        renderPage(current + 1);
        break;
      case 'prev':
        event.preventDefault();
        renderPage(current - 1);
        break;
      case 'sound':
        event.preventDefault();
        toggleMusic();
        break;
      case 'closeLight':
        event.preventDefault();
        closeLightbox();
        break;
      default:
        if (control.matches('.photos img')) {
          const large = $('large');
          if (large) large.src = control.currentSrc || control.src;
          $('lightbox')?.classList.add('show');
        }
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight' && book?.classList.contains('open')) renderPage(current + 1);
    if (event.key === 'ArrowLeft' && book?.classList.contains('open')) renderPage(current - 1);
  });

  // Initialize navigation state and page accessibility.
  renderPage(0);
})();
