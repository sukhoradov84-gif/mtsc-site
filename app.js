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
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      lastDocTrigger = a;
      title.textContent = a.dataset.pdfTitle || 'Документ';
      const pdfUrl = a.href;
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
  const config = window.MTSK_SITE_CONFIG || {};
  const counterId = Number(config.metrikaCounterId) || 0;
  const analyticsReady = config.metrikaEnabled === true && config.analyticsPolicyApproved === true && Number.isSafeInteger(counterId) && counterId > 0;
  const ackKey = 'mtsc_cookie_notice_ack_v2';
  const choiceKey = 'mtsc_cookie_analytics_choice_v1';
  const readStorage = (k) => { try { return window.localStorage.getItem(k); } catch { return null; } };
  const writeStorage = (k,v) => { try { window.localStorage.setItem(k,v); } catch { } };
  let banner = document.getElementById('cookieBanner');
  if (!banner) {
    banner = document.createElement('aside');
    banner.id = 'cookieBanner';
    banner.className = 'cookie-banner';
    banner.setAttribute('aria-labelledby','cookieTitle');
    banner.hidden = true;
    banner.innerHTML = '<div class="cookie-badge" aria-hidden="true">◉</div><div class="cookie-text"><h2 id="cookieTitle">Cookie, аналитика и персональные данные</h2><p>Техническая отметка запоминает ваш выбор. Аналитика запускается только после вашего отдельного согласия. <a href="cookies.html">О технологиях</a> · <a href="policy.html">Политика ПДн</a> · <a href="consent.html">Согласие на аналитику</a>.</p></div><div class="cookie-actions"><button class="btn btn-cookie btn-cookie-neutral" id="acceptCookies" type="button">Только необходимые</button><button class="btn btn-cookie btn-cookie-allow" id="allowAnalytics" type="button" hidden>Разрешить аналитику</button></div>';
    document.body.appendChild(banner);
  }
  const deny = document.getElementById('acceptCookies');
  const allow = document.getElementById('allowAnalytics');
  const reopen = document.getElementById('showCookieSettings');
  let booted = false;
  const startMetrika = () => {
    if (!analyticsReady || booted || readStorage(choiceKey) !== 'yes') return;
    booted = true;
    window.ym = window.ym || function(){ (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true; script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(script);
    window.ym(counterId,'init',{clickmap:false,trackLinks:false,accurateTrackBounce:true,webvisor:false});
  };
  window.addEventListener('storage', e => {
    if (booted && (e.key === choiceKey || e.key === null) && readStorage(choiceKey) !== 'yes') window.location.reload();
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted && booted && readStorage(choiceKey) !== 'yes') window.location.reload();
  });
  if (banner && deny) {
    if (allow) allow.hidden = !analyticsReady;
    deny.textContent = analyticsReady ? 'Только необходимые' : 'Понятно';
    const prevChoice = readStorage(choiceKey);
    if (!analyticsReady ? readStorage(ackKey) !== 'seen' : (prevChoice !== 'yes' && prevChoice !== 'no')) banner.hidden = false;
    if (analyticsReady && prevChoice === 'yes') startMetrika();
    deny.addEventListener('click',() => {
      const hadAnalytics = booted;
      if (analyticsReady) writeStorage(choiceKey,'no');
      writeStorage(ackKey,'seen');
      banner.hidden = true;
      if (hadAnalytics) window.location.reload();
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
  // Event goals (no user fields or link values). They are clicks, NOT completed calls, emails or contracts.
  // Counter goals must be configured with these exact identifiers in the corporate Yandex Metrica account.
  const goal = (name) => {
    if (!analyticsReady || !booted || readStorage(choiceKey) !== 'yes') return;
    try { window.ym(counterId, 'reachGoal', name); } catch { /* analytics is optional */ }
  };
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const link = target?.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('tel:')) return goal('phone_click');
    if (href.startsWith('mailto:')) return goal('email_click');
    if (link.matches('.doc-card, .credential-link') || href.toLowerCase().endsWith('.pdf')) return goal('document_open');
    if (link.matches('.service-card-cta')) return goal('service_contact_click');
    if (href === '#contacts' || href === 'index.html#contacts') return goal('contacts_nav_click');
    if (href === '#supply-section' || href === 'index.html#supply-section') return goal('supply_interest_click');
  });
})();
