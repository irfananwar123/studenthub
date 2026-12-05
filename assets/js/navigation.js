(function (global) {
  'use strict';
  var SH = global.StudentHub = global.StudentHub || {};

  function init() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.getElementById('primary-navigation');
    if (toggle && menu) {
      var setOpen = function (open) {
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('menu-open', open);
      };
      toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
      });
      document.addEventListener('click', function (e) {
        if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
      });
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) setOpen(false);
      });
    }
    function normalized(url) {
      try {
        return new URL(url, location.href).pathname.replace(/\\/g, '/')
          .replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
      } catch (e) { return ''; }
    }
    var current = normalized(location.href);
    var home = normalized(SH.rootUrl('index.html'));
    document.querySelectorAll('#primary-navigation a[href]').forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;
      var target = normalized(href.split('#')[0]);
      if (!target || target === home) return;
      if (current === target || current.indexOf(target + '/') === 0) {
        link.setAttribute('aria-current', 'page');
      }
    });
    var year = document.querySelector('[data-current-year]');
    if (year) year.textContent = String(new Date().getFullYear());
    warmLinks();
  }

  /* Warm the cache for same-origin pages the student is about to open.
     Hover, keyboard focus and touch press are all covered, and slow or
     data-saving connections are left alone. No study data is sent. */
  function warmLinks() {
    if (!global.location || global.location.protocol === 'file:') return;
    var conn = global.navigator && (global.navigator.connection || global.navigator.mozConnection || global.navigator.webkitConnection);
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
    var seen = {};
    var count = 0;

    function canWarm(link) {
      if (!link || link.target === '_blank' || link.hasAttribute('download') || count >= 12) return null;
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return null;
      var url;
      try { url = new URL(href, global.location.href); } catch (err) { return null; }
      if (url.origin !== global.location.origin) return null;
      if (url.pathname === global.location.pathname && url.search === global.location.search) return null;
      if (!/(\/|\.html?)$/i.test(url.pathname)) return null;
      if (seen[url.pathname]) return null;
      seen[url.pathname] = true;
      return url;
    }

    function warm(url) {
      if (!url) return;
      count++;
      var hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.as = 'document';
      hint.href = url.href;
      document.head.appendChild(hint);
    }

    function onIntent(event) {
      var target = event.target;
      if (!target || typeof target.closest !== 'function') return;
      var link = target.closest('a[href]');
      if (link) warm(canWarm(link));
    }

    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('pointerdown', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
  }

  SH.navigation = { init: init };
})(window);
