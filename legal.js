(function () {
  'use strict';

  const modal = document.getElementById('legal-modal');
  const body = document.getElementById('legal-modal-body');
  const openBtn = document.getElementById('open-legal');
  const closeBtn = document.getElementById('close-legal');
  const agreeBtn = document.getElementById('agree-legal');
  const STORAGE_KEY = 'premium-web-legal-v1';

  if (!modal || !body || !openBtn) return;

  let contentLoaded = false;
  let lastFocus = null;

  function loadContent() {
    if (contentLoaded) return Promise.resolve();
    return fetch('legal-content.html')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load');
        return res.text();
      })
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        body.innerHTML = doc.body.innerHTML;
        contentLoaded = true;
        bindInternalLinks();
      })
      .catch(() => {
        body.innerHTML =
          '<div class="legal-banner"><strong>Unable to load policies.</strong> Please open <a href="legal.html">Legal Terms & Policies</a> in a new page, or contact Premium Web directly.</div>';
      });
  }

  function bindInternalLinks() {
    body.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        const target = body.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('legal-modal-open');
    loadContent().then(() => {
      closeBtn.focus();
    });
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('legal-modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function agreeAndClose() {
    try {
      localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch (_) { /* ignore */ }
    closeModal();
  }

  openBtn.addEventListener('click', openModal);
  document.querySelectorAll('[data-open-legal]').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });
  closeBtn.addEventListener('click', closeModal);
  agreeBtn.addEventListener('click', agreeAndClose);

  modal.querySelectorAll('[data-close-legal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
  });

  /* First visit: prompt to review terms */
  try {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setTimeout(openModal, 800);
    }
  } catch (_) { /* ignore */ }
})();
