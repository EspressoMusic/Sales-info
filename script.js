(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Floating particles ── */
  function initParticles() {
    const canvas = document.getElementById('particles');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function createParticles() {
      const count = Math.min(Math.floor(w * h / 18000), 80);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.4 + 0.1,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(129, 140, 248, ${p.opacity})`;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
      });
      requestAnimationFrame(draw);
    }

    resize();
    createParticles();
    draw();
    window.addEventListener('resize', () => { resize(); createParticles(); });
  }

  /* ── Scroll progress ── */
  const progressBar = document.querySelector('.scroll-progress');

  function updateProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0) + '%';
  }

  /* ── Nav ── */
  const nav = document.querySelector('.nav');
  function updateNav() {
    nav.classList.toggle('nav--scrolled', window.scrollY > 40);
  }

  /* ── Parallax ── */
  const heroMesh = document.querySelector('.hero__mesh');
  const orbs = document.querySelectorAll('.hero__orb');

  function updateParallax() {
    if (prefersReducedMotion) return;
    const y = window.scrollY;
    if (heroMesh) heroMesh.style.setProperty('--parallax-y', y * 0.4 + 'px');
    orbs.forEach((orb, i) => {
      orb.style.transform = `translateY(${y * (0.15 + i * 0.08)}px)`;
    });
  }

  /* ── Generic reveal observer ── */
  function observeReveal(selector, className, options) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(className || 'is-visible');
          if (entry.target.dataset.animateCounters) animatePackageCounters(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, options || { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll(selector).forEach((el) => observer.observe(el));
    return observer;
  }

  observeReveal('.reveal');
  observeReveal('.reveal-tilt');
  observeReveal('.reveal-scale', 'is-visible', { threshold: 0.2 });

  /* ── Hero line animation ── */
  window.addEventListener('load', () => {
    const delay = prefersReducedMotion ? 0 : 300;
    setTimeout(() => {
      document.querySelectorAll('.hero__line').forEach((line) => line.classList.add('is-visible'));
      document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('is-visible'));

      const ring = document.querySelector('.hero__ring-circle');
      if (ring) ring.classList.add('is-drawn');

      const statNum = document.querySelector('.hero__stat-num');
      if (statNum) animateCounter(statNum, 72, 1500, false);
    }, delay);
  });

  /* ── Message words ── */
  const messageSection = document.querySelector('.message');
  const words = document.querySelectorAll('.message__word');
  let wordsDone = false;

  if (messageSection) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !wordsDone) {
          wordsDone = true;
          words.forEach((word, i) => {
            setTimeout(() => word.classList.add('is-visible'), prefersReducedMotion ? 0 : i * 100);
          });
        }
      });
    }, { threshold: 0.35 }).observe(messageSection);
  }

  /* ── Counter animation ── */
  function formatCurrency(value) {
    const hasCents = value % 1 !== 0;
    return '$' + value.toLocaleString('en-US', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    });
  }

  function animateCounter(el, target, duration, isCurrency) {
    if (prefersReducedMotion) {
      el.textContent = isCurrency ? formatCurrency(target) : Math.round(target);
      return;
    }

    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = target * eased;
      el.textContent = isCurrency ? formatCurrency(current) : Math.round(current);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function animatePackageCounters(card) {
    card.querySelectorAll('.price, .commission').forEach((el) => {
      animateCounter(el, parseFloat(el.dataset.value), 1400, true);
    });
    card.querySelectorAll('.care-card__price span[data-value]').forEach((el) => {
      animateCounter(el, parseFloat(el.dataset.value), 1000, true);
    });
  }

  /* Package & care counters on scroll */
  document.querySelectorAll('.package-card, .care-card').forEach((card) => {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animatePackageCounters(entry.target);
        }
      });
    }, { threshold: 0.4 }).observe(card);
  });

  /* ── Card tilt on mouse move ── */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.advantage-card, .package-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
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

  /* ── Scroll loop ── */
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgress();
        updateNav();
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  initParticles();
  updateProgress();
  updateNav();
})();
