/* ui.js: shared UI behaviour (theme toggle, skip link, header height, sticky CTA, list drawers) */
(function () {
  var root = document.documentElement;

  /* ---------- Header height -> --header-h (form modal sits below the sticky header) ---------- */
  function setHeaderH() {
    var h = document.querySelector('.site-header');
    if (h) root.style.setProperty('--header-h', Math.round(h.getBoundingClientRect().height) + 'px');
  }
  setHeaderH();
  window.addEventListener('resize', setHeaderH);
  window.addEventListener('load', setHeaderH);
  if ('ResizeObserver' in window) {
    var hdr = document.querySelector('.site-header');
    if (hdr) new ResizeObserver(setHeaderH).observe(hdr);
  }

  /* ---------- Theme toggle (light default, remembered) ---------- */
  var themeBtn = document.getElementById('themeBtn');
  function paintTheme() {
    if (!themeBtn) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paintTheme();
    });
    paintTheme();
  }

  /* ---------- Skip link (hash routing means we cannot use #id) ---------- */
  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('[data-skip]');
    if (!s) return;
    e.preventDefault();
    var m = document.querySelector('main.page:not([hidden])') || document.querySelector('main');
    if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); m.scrollIntoView(); }
  });

  /* ---------- Mobile menu: keep aria in sync, Esc closes, forms close it ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  function syncMenu() {
    if (!nav || !menuBtn) return;
    var open = nav.classList.contains('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  function closeMenu(refocus) {
    if (!nav) return;
    var was = nav.classList.contains('open');
    nav.classList.remove('open');
    syncMenu();
    if (was && refocus && menuBtn) menuBtn.focus();
  }
  window.addEventListener('hashchange', syncMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-form]')) closeMenu(false);
  });

  /* ---------- Sticky "Submit" bar on guideline pages ---------- */
  var stickies = [];
  function initSticky(main) {
    var bar = main.querySelector('.sticky-cta');
    if (!bar) return;
    var top = main.querySelector('.rn-intro a[data-form], .ag-intro a[data-form]');
    var cta = main.querySelector('.rn-cta, .ag-cta');
    if (!top) return;
    stickies.push({ main: main, bar: bar, top: top, cta: cta });
    updateSticky();
  }
  function updateSticky() {
    var any = false;
    stickies.forEach(function (s) {
      var visible = false;
      if (!s.main.hidden) {
        var hh = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 0;
        var pastTop = s.top.getBoundingClientRect().bottom < hh;
        var ctaOn = false;
        if (s.cta) { var r = s.cta.getBoundingClientRect(); ctaOn = r.top < window.innerHeight && r.bottom > 0; }
        visible = pastTop && !ctaOn;
      }
      s.bar.classList.toggle('show', visible);
      if (visible) any = true;
    });
    document.body.classList.toggle('has-sticky-cta', any);
  }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; updateSticky(); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', function () { setTimeout(updateSticky, 50); });

  /* ---------- Search / filter drawer for list pages (phones) ---------- */
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var FILTER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  function initDrawer(main, o) {
    var bar = main.querySelector(o.bar);
    if (!bar || bar.dataset.lf) return;
    bar.dataset.lf = '1';
    bar.id = bar.id || o.prefix + '-sheet';
    bar.classList.add('lf-sheet');

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'lf-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', bar.id);
    toggle.innerHTML = '<span class="lf-label">' + FILTER + 'Search &amp; filter</span><span class="lf-count"></span>';
    bar.parentNode.insertBefore(toggle, bar);

    var head = document.createElement('div');
    head.className = 'lf-head';
    head.innerHTML = '<strong>Search &amp; filter</strong><button type="button" class="lf-close" aria-label="Close search and filters">' + X + '</button>';
    bar.insertBefore(head, bar.firstChild);

    var foot = document.createElement('div');
    foot.className = 'lf-foot';
    foot.innerHTML = '<button type="button" class="' + o.btn + ' lf-apply">Show results</button>';
    bar.appendChild(foot);

    var scrim = document.createElement('div');
    scrim.className = 'lf-scrim';
    bar.parentNode.insertBefore(scrim, bar);

    var count = main.querySelector(o.count);
    var label = toggle.querySelector('.lf-count');
    function sync() { label.textContent = count ? count.textContent : ''; }
    sync();
    if (count && 'MutationObserver' in window) new MutationObserver(sync).observe(count, { childList: true, characterData: true, subtree: true });

    function open() {
      bar.classList.add('open'); scrim.classList.add('show');
      bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-modal', 'true'); bar.setAttribute('aria-label', 'Search and filters');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('lf-lock');
      var f = bar.querySelector('input'); if (f) f.focus();
      document.addEventListener('keydown', onKey);
    }
    function close(refocus) {
      bar.classList.remove('open'); scrim.classList.remove('show');
      bar.removeAttribute('role'); bar.removeAttribute('aria-modal'); bar.removeAttribute('aria-label');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('lf-lock');
      document.removeEventListener('keydown', onKey);
      if (refocus) toggle.focus();
    }
    function onKey(e) { if (e.key === 'Escape') close(true); }
    toggle.addEventListener('click', open);
    scrim.addEventListener('click', function () { close(true); });
    head.querySelector('.lf-close').addEventListener('click', function () { close(true); });
    foot.querySelector('.lf-apply').addEventListener('click', function () { close(true); });
    window.addEventListener('resize', function () { if (window.innerWidth > 640 && bar.classList.contains('open')) close(false); });
    window.addEventListener('hashchange', function () { if (bar.classList.contains('open')) close(false); });
  }

  /* ---------- Collapsible sections (shown as such on phones only, by CSS) ---------- */
  function initAccordion(main) {
    var first = true;
    main.querySelectorAll('.rn-section, .ag-section, .chd-section').forEach(function (sec) {
      if (/-(submit|stats)/.test(sec.id + ' ' + sec.className)) return;
      var h = sec.querySelector('h2');
      if (!h) return;
      var head = /head/.test(h.parentElement.className) ? h.parentElement : h;
      while (!head.nextElementSibling && head.parentElement !== sec) head = head.parentElement;
      var body = [];
      for (var n = head.nextElementSibling; n; n = n.nextElementSibling) body.push(n);
      if (!body.length) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'acc-btn';
      btn.setAttribute('aria-label', 'Show or hide ' + h.textContent.trim());
      h.classList.add('acc-h');
      h.appendChild(btn);
      function set(open) {
        btn.setAttribute('aria-expanded', String(open));
        body.forEach(function (el) { el.classList.toggle('acc-closed', !open); });
      }
      set(first);
      first = false;
      h.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
      sec.accOpen = function () { set(true); };
      sec.addEventListener('input', sec.accOpen);
    });
  }
  // Jump links open their section first
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"], [data-target], [data-skip]');
    if (!a) return;
    var id = (a.getAttribute('data-target') || a.getAttribute('href') || '').replace('#', '');
    var el = id && document.getElementById(id);
    if (el && el.accOpen) el.accOpen();
  }, true);

  /* ---------- Page loaded hook (fired by router.js) ---------- */
  window.addEventListener('page:loaded', function (e) {
    var main = document.getElementById('pg-' + e.detail);
    if (!main) return;
    initSticky(main);
    initAccordion(main);
    initDrawer(main, { bar: '.bp-bar', count: '#bp-count', prefix: 'bp', btn: 'bp-btn' });
    initDrawer(main, { bar: '.cp-bar', count: '#cp-count', prefix: 'cp', btn: 'cp-btn' });
  });
})();
