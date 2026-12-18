document.addEventListener('DOMContentLoaded', () => {
  // Loader
  const loader = document.querySelector('.loader');
  if (loader) { setTimeout(() => { loader.classList.add('hidden'); setTimeout(() => loader.remove(), 600); }, 1600); }

  // Language
  let currentLang = localStorage.getItem('scalpcare-lang') || 'fr';
  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('scalpcare-lang', lang);
    document.querySelectorAll('.lang-switch button').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (translations[lang] && translations[lang][key]) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = translations[lang][key];
        else el.innerHTML = translations[lang][key];
      }
    });
    document.documentElement.lang = lang;
  }
  document.querySelectorAll('.lang-switch button').forEach(btn => btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));
  setLanguage(currentLang);

  // Header scroll
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => { if (header) header.classList.toggle('scrolled', window.scrollY > 50); });

  // Mobile menu
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      menuToggle.classList.remove('open'); mobileNav.classList.remove('open'); document.body.style.overflow = '';
    }));
  }

  // Scroll reveal
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Galerie vidéo : lecture uniquement quand la vidéo est visible (économise data et batterie)
  const showcaseVideos = document.querySelectorAll('.video-card video');
  if (showcaseVideos.length) {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const userPaused = new WeakSet();
    const label = key => (translations[currentLang] && translations[currentLang][key]) || '';
    const setState = (video, playing) => {
      const btn = video.closest('.video-frame').querySelector('.video-toggle');
      if (!btn) return;
      btn.classList.toggle('is-paused', !playing);
      btn.setAttribute('aria-label', label(playing ? 'vid_pause' : 'vid_play') || btn.getAttribute('aria-label'));
    };
    const tryPlay = video => { const p = video.play(); if (p && p.catch) p.catch(() => setState(video, false)); };
    const videoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting) { if (!reduceMotion && !userPaused.has(video)) tryPlay(video); }
        else video.pause();
      });
    }, { threshold: 0.35 });
    showcaseVideos.forEach(video => {
      video.muted = true;
      video.addEventListener('play', () => setState(video, true));
      video.addEventListener('pause', () => setState(video, false));
      video.closest('.video-frame').addEventListener('click', () => {
        if (video.paused) { userPaused.delete(video); tryPlay(video); } else { userPaused.add(video); video.pause(); }
      });
      setState(video, false);
      videoObserver.observe(video);
    });
    document.querySelectorAll('.lang-switch button').forEach(btn => btn.addEventListener('click', () => showcaseVideos.forEach(v => setState(v, !v.paused))));
  }

  // FAQ
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(o => { o.classList.remove('open'); o.querySelector('.faq-answer').style.maxHeight = '0'; });
      if (!isOpen) { item.classList.add('open'); answer.style.maxHeight = answer.scrollHeight + 'px'; }
    });
  });

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) { e.preventDefault(); window.scrollTo({ top: target.offsetTop - 100, behavior: 'smooth' }); }
    });
  });

  // Active nav
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) current = s.id; });
    document.querySelectorAll('.main-nav a, .mobile-nav a').forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  });
});
