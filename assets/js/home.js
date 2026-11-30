/* Homepage behaviour: recently used tools and a real, local-only directory
   deck. Filtering, sorting and view choices are saved on this device; no query
   or preference is sent anywhere. */
(function () {
  'use strict';
  var SH = window.StudentHub;

  function qa(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  function setupRecent() {
    var box = document.getElementById('recent-tools');
    if (!box || !SH || !SH.storage) return;
    var ids = SH.storage.prefs.getRecentTools().slice(0, 3);
    var tools = ids.map(SH.findTool).filter(Boolean);
    if (!tools.length) return;
    box.textContent = '';
    tools.forEach(function (t) {
      var card = SH.el('article', { class: 'tool-card' });
      var iconWrap = SH.el('div', { class: 'card-icon' });
      iconWrap.appendChild(SH.icon('clock', 20));
      card.appendChild(iconWrap);
      var h = SH.el('h3');
      h.appendChild(SH.el('a', { href: SH.toolUrl(t.id), text: t.name }));
      card.appendChild(h);
      card.appendChild(SH.el('p', { text: t.desc }));
      var link = SH.el('a', { class: 'card-link', href: SH.toolUrl(t.id), text: 'Open again →' });
      card.appendChild(link);
      box.appendChild(card);
    });
  }

  function setupDirectory() {
    var deck = document.querySelector('[data-tool-directory]');
    if (!deck || !SH || !SH.storage) return;
    var grid = deck.querySelector('[data-directory-grid]');
    var input = deck.querySelector('[data-directory-search]');
    var sort = deck.querySelector('[data-directory-sort]');
    var status = deck.querySelector('[data-directory-status]');
    var empty = deck.querySelector('[data-directory-empty]');
    var reset = deck.querySelector('[data-directory-reset]');
    if (!grid || !input || !sort || !status || !empty) return;

    var cards = qa('[data-tool-card]', grid);
    var total = cards.length;
    if (!total) return;
    var defaults = { filter: 'all', sort: 'featured', view: 'grid' };
    var saved = SH.storage.prefs.getDirectoryPrefs ? SH.storage.prefs.getDirectoryPrefs() : defaults;
    var state = {
      filter: saved.filter || defaults.filter,
      sort: saved.sort || defaults.sort,
      view: saved.view || defaults.view,
      query: ''
    };

    function savePrefs() {
      if (SH.storage.prefs.setDirectoryPrefs) {
        SH.storage.prefs.setDirectoryPrefs({ filter: state.filter, sort: state.sort, view: state.view });
      }
    }

    function localUsage() {
      var counts = {};
      var events = SH.storage.prefs.arrayPref('usageEvents');
      var recent = SH.storage.prefs.getRecentTools();
      events.forEach(function (event) {
        if (!event || !event.tool || (event.type !== 'open' && event.type !== 'result')) return;
        counts[event.tool] = (counts[event.tool] || 0) + 1;
      });
      recent.forEach(function (id, index) {
        counts[id] = (counts[id] || 0) + Math.max(1, 8 - index);
      });
      return counts;
    }

    function setPressed(selector, value) {
      qa(selector, deck).forEach(function (button) {
        button.setAttribute('aria-pressed', button.getAttribute(selector.replace(/^\[/, '').replace(/\]$/, '')) === value ? 'true' : 'false');
      });
    }

    function apply() {
      var query = state.query.trim().toLowerCase();
      var allowed = {};
      if (query && SH.searchTools) {
        SH.searchTools(query).forEach(function (t) { allowed[t.id] = true; });
      }
      var visible = 0;
      cards.forEach(function (card) {
        var id = card.getAttribute('data-tool-id');
        var category = card.getAttribute('data-tool-category') || 'all';
        var categoryOk = state.filter === 'all' || category === state.filter;
        var queryOk = !query || !!allowed[id];
        var show = categoryOk && queryOk;
        card.hidden = !show;
        if (show) { card.classList.add('is-visible'); visible++; }
      });

      var counts = localUsage();
      var hasUsage = Object.keys(counts).length > 0;
      var ordered = cards.slice();
      if (state.sort === 'az') {
        ordered.sort(function (a, b) {
          return (a.getAttribute('data-tool-name') || '').localeCompare(b.getAttribute('data-tool-name') || '');
        });
      } else if (state.sort === 'newest') {
        ordered.sort(function (a, b) {
          return Number(b.getAttribute('data-tool-order') || 0) - Number(a.getAttribute('data-tool-order') || 0);
        });
      } else if (state.sort === 'used' && hasUsage) {
        ordered.sort(function (a, b) {
          var aId = a.getAttribute('data-tool-id');
          var bId = b.getAttribute('data-tool-id');
          var diff = (counts[bId] || 0) - (counts[aId] || 0);
          if (diff) return diff;
          return Number(a.getAttribute('data-tool-order') || 0) - Number(b.getAttribute('data-tool-order') || 0);
        });
      }
      ordered.forEach(function (card) { grid.appendChild(card); });

      setPressed('[data-directory-filter]', state.filter);
      setPressed('[data-directory-view]', state.view);
      sort.value = state.sort;
      grid.classList.toggle('is-list', state.view === 'list');
      grid.classList.toggle('is-grid', state.view !== 'list');
      grid.hidden = visible === 0;
      empty.hidden = visible !== 0;

      var detail = '';
      if (state.sort === 'used' && !hasUsage) detail = ' · no local usage yet, showing featured order';
      else if (state.sort !== 'featured') detail = ' · ' + (sort.options[sort.selectedIndex] ? sort.options[sort.selectedIndex].text.toLowerCase() : state.sort);
      status.textContent = (visible === total && !query && state.filter === 'all' ? 'Showing all ' : 'Showing ') + visible +
        (visible === total && !query && state.filter === 'all' ? ' tools' : ' of ' + total + ' tools') + detail;
    }

    qa('[data-directory-filter]', deck).forEach(function (button) {
      button.addEventListener('click', function () {
        state.filter = button.getAttribute('data-directory-filter') || 'all';
        savePrefs();
        apply();
      });
    });
    qa('[data-directory-view]', deck).forEach(function (button) {
      button.addEventListener('click', function () {
        state.view = button.getAttribute('data-directory-view') === 'list' ? 'list' : 'grid';
        savePrefs();
        apply();
      });
    });
    input.addEventListener('input', function () {
      state.query = input.value || '';
      apply();
    });
    sort.addEventListener('change', function () {
      state.sort = sort.value;
      savePrefs();
      apply();
    });
    if (reset) reset.addEventListener('click', function () {
      state.filter = 'all';
      state.sort = 'featured';
      state.view = 'grid';
      state.query = '';
      input.value = '';
      savePrefs();
      apply();
    });
    apply();
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupRecent();
    setupDirectory();
  });
})();
