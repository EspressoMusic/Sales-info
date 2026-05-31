(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const progressBar = document.querySelector('.scroll-progress');
  const nav = document.querySelector('.nav');
  const navLinks = document.querySelectorAll('.nav__links a[href^="#"]');
  const sections = document.querySelectorAll('[data-section], #hero');

  /* ── Scroll progress ── */
  function updateProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0) + '%';
  }

  function updateNav() {
    nav.classList.toggle('nav--scrolled', window.scrollY > 40);
  }

  /* ── Active nav link ── */
  function updateActiveNav() {
    let current = '';
    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) current = section.getAttribute('id') || '';
    });
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
    });
  }

  /* ── Parallax ── */
  const parallaxEls = document.querySelectorAll('[data-parallax]');

  function updateParallax() {
    if (prefersReducedMotion) return;
    const scrollY = window.scrollY;
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const rect = el.getBoundingClientRect();
      const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
      el.style.transform = `translateY(${scrollY * speed + centerOffset * speed * 0.3}px)`;
    });
  }

  /* ── Scroll-triggered animations ── */
  function initScrollAnimations() {
    const scrollEls = document.querySelectorAll('[data-scroll]');

    if (prefersReducedMotion) {
      scrollEls.forEach((el) => el.classList.add('is-scrolled-in'));
      document.querySelectorAll('.advantage-card, .package-card, .care-card, .hosting-card').forEach((el) => {
        el.classList.add('is-scrolled-in');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-scrolled-in');

          const card = el.closest('.advantage-card, .package-card, .care-card, .hosting-card');
          if (card && el === card) card.classList.add('is-scrolled-in');

          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    scrollEls.forEach((el) => observer.observe(el));

    document.querySelectorAll('.advantage-card, .package-card, .care-card, .hosting-card').forEach((card) => {
      observer.observe(card);
    });
  }

  /* ── Legacy hero reveal ── */
  function initHero() {
    const delay = prefersReducedMotion ? 0 : 200;
    setTimeout(() => {
      document.querySelectorAll('.hero__line').forEach((line) => line.classList.add('is-visible'));
      document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('is-visible'));

      const ring = document.querySelector('.hero__ring-circle');
      if (ring) ring.classList.add('is-drawn');

      const statNum = document.querySelector('.hero__stat-num');
      if (statNum) animateCounter(statNum, 72, 1200, false);
    }, delay);
  }

  /* ── Message words ── */
  function initMessageWords() {
    const messageSection = document.querySelector('.message');
    const words = document.querySelectorAll('.message__word');
    if (!messageSection) return;

    let done = false;
    new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || done) return;
          done = true;
          words.forEach((word, i) => {
            setTimeout(() => word.classList.add('is-visible'), prefersReducedMotion ? 0 : i * 100);
          });
        });
      },
      { threshold: 0.3 }
    ).observe(messageSection);
  }

  /* ── Counter animation ── */
  function formatCurrency(value) {
    const hasCents = value % 1 !== 0;
    return '$' + value.toLocaleString('en-US', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    });
  }

  function animateCounter(el, target, duration, isCurrency, onComplete) {
    if (prefersReducedMotion) {
      el.textContent = isCurrency ? formatCurrency(target) : Math.round(target);
      if (onComplete) onComplete(el);
      return;
    }

    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = isCurrency ? formatCurrency(target * eased) : Math.round(target * eased);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = isCurrency ? formatCurrency(target) : Math.round(target);
        if (onComplete) onComplete(el);
      }
    }
    requestAnimationFrame(tick);
  }

  function burstConfetti(element, useGold) {
    if (prefersReducedMotion) return;

    const rect = element.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const isGold = useGold === true || element.hasAttribute('data-confetti-gold');
    let colors;
    if (isGold) {
      colors = ['#ffd700', '#ffec8b', '#daa520', '#fff8dc', '#f5e6a3', '#d4af37'];
    } else if (isLight) {
      colors = ['#171717', '#404040', '#737373', '#a3a3a3', '#d4d4d4'];
    } else {
      colors = ['#ffffff', '#d4d4d4', '#a3a3a3', '#737373', '#525252'];
    }

    const count = isGold ? 72 : 56;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = cx + 'px';
      piece.style.top = cy + 'px';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      const size = Math.random() * 14 + 12;
      piece.style.width = size + 'px';
      piece.style.height = (Math.random() * 10 + 8) + 'px';
      piece.style.borderRadius = Math.random() > 0.35 ? '50%' : '3px';
      const spreadX = (Math.random() - 0.5) * 280;
      const spreadY = (Math.random() - 0.5) * 220 - 50;
      piece.style.setProperty('--tx', spreadX.toFixed(1) + 'px');
      piece.style.setProperty('--ty', spreadY.toFixed(1) + 'px');
      piece.style.setProperty('--rot', (Math.random() * 900 + 180).toFixed(0) + 'deg');
      piece.style.setProperty('--scale', (Math.random() * 0.8 + 1).toFixed(2));
      piece.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      piece.style.animationDuration = (1.1 + Math.random() * 0.5).toFixed(2) + 's';
      document.body.appendChild(piece);
      piece.addEventListener('animationend', () => piece.remove());
    }
  }

  let endConfettiFired = false;

  function rainConfetti() {
    if (prefersReducedMotion || endConfettiFired) return;
    endConfettiFired = true;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const colors = isLight
      ? ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#fd79a8', '#b8860b']
      : ['#ffd700', '#ffec8b', '#ffffff', '#d4af37', '#daa520', '#ff6b6b', '#4ecdc4', '#a3a3a3'];

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    function spawnWave(count, delayBase) {
      for (let i = 0; i < count; i++) {
        const piece = document.createElement('span');
        piece.className = 'confetti-rain-piece';
        piece.style.left = Math.random() * vw + 'px';
        piece.style.top = (-Math.random() * vh * 0.6 - 10) + 'px';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 12 + 8;
        piece.style.width = size + 'px';
        piece.style.height = (Math.random() * 10 + 6) + 'px';
        piece.style.borderRadius = Math.random() > 0.35 ? '2px' : '50%';
        piece.style.setProperty('--drift', ((Math.random() - 0.5) * 140).toFixed(0) + 'px');
        piece.style.setProperty('--fall', (vh + Math.random() * 240).toFixed(0) + 'px');
        piece.style.setProperty('--rot', (Math.random() * 720 + 180).toFixed(0) + 'deg');
        piece.style.animationDuration = (2.8 + Math.random() * 2.2).toFixed(2) + 's';
        piece.style.animationDelay = (delayBase + Math.random() * 1.2).toFixed(2) + 's';
        document.body.appendChild(piece);
        piece.addEventListener('animationend', () => piece.remove());
      }
    }

    spawnWave(80, 0);
    spawnWave(70, 0.6);
    spawnWave(60, 1.4);
  }

  function initEndConfetti() {
    const footer = document.querySelector('.footer');
    if (!footer || prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          rainConfetti();
          observer.disconnect();
        });
      },
      { threshold: 0.25, rootMargin: '0px 0px 0px 0px' }
    );

    observer.observe(footer);
  }

  function animatePackageCounters(card) {
    card.querySelectorAll('.price, .commission').forEach((el) => {
      const onComplete = el.hasAttribute('data-confetti-gold')
        ? (node) => burstConfetti(node, true)
        : undefined;
      animateCounter(el, parseFloat(el.dataset.value), 1200, true, onComplete);
    });
    card.querySelectorAll('.care-card__price span[data-value]').forEach((el) => {
      animateCounter(el, parseFloat(el.dataset.value), 900, true, (node) => burstConfetti(node));
    });
  }

  function initCounters() {
    document.querySelectorAll('.package-card, .care-card').forEach((card) => {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animatePackageCounters(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      obs.observe(card);
    });
  }

  /* ── Smooth scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  /* ── Main scroll loop ── */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      updateNav();
      updateActiveNav();
      updateParallax();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', initHero);

  initScrollAnimations();
  initMessageWords();
  initCounters();
  initEndConfetti();
  updateProgress();
  updateNav();
  updateActiveNav();
})();
