'use strict';
(() => {
  const menuButton = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  const closeMenu = () => {
    if (!menuButton || !nav) return;
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
  };
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('click', (e) => {
      if (menuButton.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !menuButton.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); }
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 880) closeMenu(); });
  }

  const modal = document.getElementById('pdfModal');
  const frame = document.getElementById('pdfModalFrame');
  const title = document.getElementById('pdfModalTitle');
  const separate = document.getElementById('pdfModalOriginal');
  const closeButton = document.getElementById('pdfModalClose');
  let lastDocTrigger = null;
  if (modal && frame && title && separate && closeButton && typeof modal.showModal === 'function') {
    document.querySelectorAll('.doc-card, .credential-link').forEach((a) => a.addEventListener('click', (e) => {
      // Preserve native open-in-new-tab context-menu and modified clicks.
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      lastDocTrigger = a;
      title.textContent = a.dataset.pdfTitle || 'Документ';
      const pdfUrl = a.href; // resolved by the browser against the document base URL
      separate.href = pdfUrl;
      frame.src = pdfUrl;
      modal.showModal();
      closeButton.focus();
    }));
    closeButton.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      const rect = modal.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
    });
    modal.addEventListener('close', () => {
      frame.src = 'about:blank';
      if (lastDocTrigger && lastDocTrigger.isConnected) lastDocTrigger.focus();
    });
  }

  const cookie = document.getElementById('cookieBanner');
  const accept = document.getElementById('acceptCookies');
  const reopen = document.getElementById('showCookieSettings');
  const storageKey = 'mtsc_cookie_notice_ack_v2';
  const safeGet = () => { try { return window.localStorage.getItem(storageKey); } catch { return null; } };
  const safeSet = () => { try { window.localStorage.setItem(storageKey, 'seen'); } catch { /* private browsing: show on next visit */ } };
  if (cookie && accept) {
    if (safeGet() !== 'seen') cookie.hidden = false;
    accept.addEventListener('click', () => { safeSet(); cookie.hidden = true; });
  }
  if (cookie && window.location.hash === '#cookie-settings') {
    // Landing from a legal page: open controls even if the notice was previously acknowledged.
    cookie.hidden = false;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  if (reopen) reopen.addEventListener('click', () => {
    if (!cookie) {
      // The legal pages have no banner of their own; show the controls on the main page.
      window.location.href = 'index.html#cookie-settings';
      return;
    }
    cookie.hidden = false;
    cookie.scrollIntoView({block:'end'});
    accept?.focus();
  });
})();