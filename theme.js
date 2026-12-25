/* طاقم — معاينة: الوضع الليلي/النهاري + حركة ظهور الأقسام */
(function () {
  var root = document.documentElement;
  var KEY = 'taqm-theme';

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  if (stored === 'light' || stored === 'dark') root.setAttribute('data-theme', stored);

  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 14.2A8.6 8.6 0 1 1 9.8 3.4a6.9 6.9 0 0 0 10.8 10.8Z"/></svg>';

  function prefersLight() {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  }
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t === 'light') return false;
    if (t === 'dark') return true;
    return !prefersLight();
  }
  function syncMeta() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', isDark() ? '#080a0f' : '#f6f5f0');
  }
  function paint(btn) {
    var dark = isDark();
    btn.innerHTML = dark ? SUN : MOON;
    btn.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
    btn.setAttribute('title', dark ? 'الوضع النهاري' : 'الوضع الليلي');
  }
  function toggle() {
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    var btn = document.querySelector('.tq-theme');
    if (btn) paint(btn);
    syncMeta();
  }
  function ensureToggle() {
    var right = document.querySelector('.tq-nav__right');
    if (!right || right.querySelector('.tq-theme')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tq-theme';
    paint(btn);
    btn.addEventListener('click', toggle);
    var first = right.firstElementChild;
    if (first) right.insertBefore(btn, first); else right.appendChild(btn);
  }

  /* ظهور الأقسام مع السكرول — أي قسم بيوصل لمستوى الشاشة بيتظهر،
     ومفيش أي حالة ممكن المحتوى يفضل مخفي فيها. */
  var sections = [];
  var lastRun = 0;
  function collect() {
    var list = document.querySelectorAll('main > section');
    if (list.length !== sections.length) sections = [].slice.call(list);
  }
  function sweep() {
    collect();
    var vh = window.innerHeight || 800;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (s.classList.contains('is-in')) continue;
      if (s.getBoundingClientRect().top < vh * 0.94) s.classList.add('is-in');
    }
  }
  function onScroll() {
    var now = Date.now();
    if (now - lastRun < 70) return;
    lastRun = now;
    sweep();
  }
  function revealAll() {
    collect();
    for (var i = 0; i < sections.length; i++) sections[i].classList.add('is-in');
  }

  function tick() {
    ensureToggle();
    sweep();
  }
  function boot() {
    var mo = new MutationObserver(function () { tick(); });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    root.classList.add('tq-js');
    tick();
    window.setTimeout(tick, 300);
    window.setTimeout(tick, 1200);
    window.setTimeout(onScroll, 2400);
    window.addEventListener('load', onScroll);
    syncMeta();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('error', function () { try { revealAll(); } catch (e) {} });
  if (window.matchMedia) {
    try { window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', syncMeta); } catch (e) {}
  }
})();
