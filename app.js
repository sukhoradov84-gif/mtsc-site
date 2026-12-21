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

  // Cookie and analytical consent. A historical "seen" flag is never consent.
  const config = window.MTSK_SITE_CONFIG || {};
  const counterId = Number(config.metrikaCounterId) || 0;
  const analyticsReady = config.metrikaEnabled === true && config.analyticsPolicyApproved === true && Number.isSafeInteger(counterId) && counterId > 0;
  const ackKey = 'mtsc_cookie_notice_ack_v2';
  const choiceKey = 'mtsc_cookie_analytics_choice_v1';
  const readStorage = (k) => { try { return window.localStorage.getItem(k); } catch { return null; } };
  const writeStorage = (k,v) => { try { window.localStorage.setItem(k,v); } catch { /* visitor may disable localStorage */ } };
  let banner = document.getElementById('cookieBanner');
  if (!banner) {
    // Same notice on legal pages, which otherwise had no controls.
    banner = document.createElement('aside');
    banner.id = 'cookieBanner';
    banner.className = 'cookie-banner';
    banner.setAttribute('aria-labelledby','cookieTitle');
    banner.hidden = true;
    banner.innerHTML = '<div class="cookie-badge" aria-hidden="true">◉</div><div class="cookie-text"><h2 id="cookieTitle">Cookie, аналитика и персональные данные</h2><p>Техническая отметка запоминает ваш выбор. Аналитика не подключена; в дальнейшем она может запускаться только после вашего отдельного согласия. <a href="cookies.html">О технологиях</a> · <a href="policy.html">Политика ПДн</a>.</p></div><div class="cookie-actions"><button class="btn btn-cookie btn-cookie-neutral" id="acceptCookies" type="button">Только необходимые</button><button class="btn btn-cookie btn-cookie-allow" id="allowAnalytics" type="button" hidden>Разрешить аналитику</button></div>';
    document.body.appendChild(banner);
  }
  const deny = document.getElementById('acceptCookies');
  const allow = document.getElementById('allowAnalytics');
  const reopen = document.getElementById('showCookieSettings');
  let booted = false;
  const startMetrika = () => {
    if (!analyticsReady || booted || readStorage(choiceKey) !== 'yes') return;
    booted = true;
    // Official async loader; only invoked after a positive choice.
    window.ym = window.ym || function(){ (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true; script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(script);
    window.ym(counterId,'init',{clickmap:false,trackLinks:false,accurateTrackBounce:true,webvisor:false});
  };
  if (banner && deny) {
    if (allow) allow.hidden = !analyticsReady;
    deny.textContent = analyticsReady ? 'Только необходимые' : 'Понятно';
    const prevChoice = readStorage(choiceKey);
    if (!analyticsReady ? readStorage(ackKey) !== 'seen' : (prevChoice !== 'yes' && prevChoice !== 'no')) banner.hidden = false;
    if (analyticsReady && prevChoice === 'yes') startMetrika();
    deny.addEventListener('click',() => {
      const hadAnalytics = booted;
      writeStorage(choiceKey,'no'); writeStorage(ackKey,'seen');
      banner.hidden = true;
      if (hadAnalytics) window.location.reload(); // Stop ongoing tracking on the new page.
    });
    allow?.addEventListener('click',() => {
      if (!analyticsReady) return;
      writeStorage(choiceKey,'yes'); writeStorage(ackKey,'seen');
      banner.hidden = true; startMetrika();
    });
  }
  if (banner && window.location.hash === '#cookie-settings') {
    banner.hidden = false;
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch { }
  }
  reopen?.addEventListener('click',() => { banner.hidden = false; banner.scrollIntoView({block:'end'}); deny?.focus(); });
  // Events contain only type of contact, never phone/email or user data.
  document.querySelectorAll('a[href^="tel:"],a[href^="mailto:"]').forEach(link => link.addEventListener('click',() => {
    if (!analyticsReady || !booted || readStorage(choiceKey) !== 'yes') return;
    try { window.ym(counterId,'reachGoal',link.href.startsWith('tel:') ? 'phone_click' : 'email_click'); } catch { /* analytics is optional */ }
  }));
})();
