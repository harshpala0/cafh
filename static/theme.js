/**
 * CA FirmHub — Day / Night theme (module-wide)
 * Designed & Built by Harsh Pala
 * Single toggle; safe (no observer loops).
 */
(function () {
  if (window.__cfhThemeInit) return;
  window.__cfhThemeInit = true;

  var KEY = 'cfh-theme';
  var busy = false;

  function ensureCss(id, href) {
    if (document.getElementById(id)) return;
    var link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
  ensureCss('cfh-theme-css', '/static/theme.css');
  ensureCss('cfh-firmhub-night-css', '/static/firmhub-night.css');

  function get() {
    try {
      var t = localStorage.getItem(KEY);
      if (t === 'dark' || t === 'light') return t;
    } catch (e) {}
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch (e) {}
    return 'light';
  }

  function set(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    paintButtons(theme);
    try {
      document.dispatchEvent(new CustomEvent('cfh-theme-change', { detail: { theme: theme } }));
    } catch (e) {}
  }

  function sunSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  }
  function moonSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 14.5A8.5 8.5 0 1111.5 3 7 7 0 0021 14.5z"/></svg>';
  }

  function paintButtons(theme) {
    var dark = theme === 'dark';
    var html = dark ? sunSvg() : moonSvg();
    var title = dark ? 'Switch to Day mode' : 'Switch to Night mode';
    document.querySelectorAll('#cfh-theme-btn, #cfh-theme-float').forEach(function (btn) {
      if (btn.getAttribute('data-theme-icon') === theme) return;
      btn.setAttribute('data-theme-icon', theme);
      btn.innerHTML = html;
      btn.title = title;
      btn.setAttribute('aria-label', title);
    });
  }

  function toggle() {
    set(get() === 'dark' ? 'light' : 'dark');
  }

  function isVisible(el) {
    if (!el) return false;
    if (el.style && el.style.display === 'none') return false;
    var st = window.getComputedStyle(el);
    return st.display !== 'none' && st.visibility !== 'hidden';
  }

  function ensureHeaderBtn() {
    var host = document.querySelector('.ph-right') || document.querySelector('.topbar-right');
    if (!host) return false;
    var existing = document.getElementById('cfh-theme-btn');
    if (existing) {
      var fl = document.getElementById('cfh-theme-float');
      if (fl) fl.remove();
      return true;
    }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cfh-theme-btn';
    btn.className = 'cfh-theme-btn';
    btn.addEventListener('click', toggle);
    host.appendChild(btn);
    paintButtons(get());
    return true;
  }

  function ensureGateBtn() {
    if (document.getElementById('cfh-theme-btn')) {
      var old = document.getElementById('cfh-theme-float');
      if (old) old.remove();
      return;
    }
    var sub = document.getElementById('sub-screen');
    var login = document.getElementById('login-screen') || document.getElementById('lg-screen');
    var gate = document.getElementById('gate');
    var showFloat = isVisible(sub) || isVisible(login) || isVisible(gate);
    var fl = document.getElementById('cfh-theme-float');
    if (!showFloat) {
      if (fl) fl.remove();
      return;
    }
    if (fl) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cfh-theme-float';
    btn.className = 'cfh-theme-btn';
    btn.style.cssText = 'position:fixed;top:16px;right:16px;z-index:9999;width:40px;height:40px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--surface);border:1px solid var(--border);color:var(--icai-navy,var(--navy,#5B9BD5));cursor:pointer;box-shadow:var(--sh-md)';
    btn.addEventListener('click', toggle);
    document.body.appendChild(btn);
    paintButtons(get());
  }

  function sync() {
    if (busy) return;
    busy = true;
    try {
      ensureHeaderBtn();
      ensureGateBtn();
    } finally {
      busy = false;
    }
  }

  set(get());

  function boot() {
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // Light polling instead of MutationObserver (avoids freezes on SPA swaps)
  var tries = 0;
  var timer = setInterval(function () {
    tries += 1;
    sync();
    if (document.getElementById('cfh-theme-btn') || tries > 40) {
      clearInterval(timer);
    }
  }, 500);

  // One more pass when SPA may have swapped the header
  setTimeout(sync, 1500);
  setTimeout(sync, 4000);

  window.cfhTheme = { get: get, set: set, toggle: toggle, sync: sync };
})();
