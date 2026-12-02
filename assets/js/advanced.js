(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('advanced-grid');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-advanced-category]'));
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-advanced-filter]'));
    var search = document.getElementById('advanced-search');
    var sort = document.getElementById('advanced-sort');
    var clear = document.getElementById('advanced-clear');
    var status = document.getElementById('advanced-status');
    var skeleton = document.getElementById('advanced-skeleton');
    var empty = document.getElementById('advanced-empty');
    var filter = 'all';

    function normalise(text) {
      return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }
    function nameOf(card) {
      return normalise(card.getAttribute('data-advanced-name') || card.textContent);
    }
    function categoryOf(card) {
      return normalise(card.getAttribute('data-advanced-category'));
    }
    function orderOf(card) {
      return Number(card.getAttribute('data-advanced-order')) || 0;
    }
    function sortMode() {
      return sort ? sort.value : 'featured';
    }
    function sortCards() {
      var mode = sortMode();
      cards.sort(function (a, b) {
        if (mode === 'az') return nameOf(a).localeCompare(nameOf(b));
        if (mode === 'newest') return orderOf(b) - orderOf(a);
        if (mode === 'category') {
          return categoryOf(a).localeCompare(categoryOf(b)) || nameOf(a).localeCompare(nameOf(b));
        }
        return orderOf(a) - orderOf(b);
      });
      cards.forEach(function (card) { grid.appendChild(card); });
    }
    function labelFor(value) {
      return value === 'all' ? 'all dashboards' : value === 'study-planning' ? 'planning dashboards'
        : value === 'academic-calculators' ? 'analysis dashboards' : 'learning-theory dashboards';
    }
    function sortLabel() {
      var mode = sortMode();
      return mode === 'az' ? 'A–Z' : mode === 'newest' ? 'newest first' : mode === 'category' ? 'by category' : 'featured order';
    }
    function apply() {
      var query = normalise(search.value);
      var shown = 0;
      var categoryFilter = normalise(filter);
      sortCards();
      cards.forEach(function (card) {
        var haystack = normalise(card.textContent + ' ' + (card.getAttribute('data-advanced-keywords') || ''));
        var matchesCategory = categoryFilter === 'all' || categoryOf(card) === categoryFilter;
        var matchesSearch = !query || haystack.indexOf(query) !== -1;
        var visible = matchesCategory && matchesSearch;
        card.hidden = !visible;
        if (visible) shown++;
      });
      empty.hidden = shown !== 0;
      grid.hidden = shown === 0;
      if (clear) clear.hidden = !query && filter === 'all' && sortMode() === 'featured';
      status.textContent = shown
        ? 'Ready — showing ' + shown + ' of ' + cards.length + ' advanced tools in ' + labelFor(filter) + ', ' + sortLabel() + '.'
        : 'No matching dashboards. Choose another filter, clear your search or try a related word.';
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        filter = button.getAttribute('data-advanced-filter') || 'all';
        buttons.forEach(function (b) {
          var active = b === button;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        apply();
      });
    });
    search.addEventListener('input', apply);
    if (sort) sort.addEventListener('change', apply);
    if (clear) clear.addEventListener('click', function () {
      search.value = '';
      filter = 'all';
      if (sort) sort.value = 'featured';
      buttons.forEach(function (b) {
        var active = b.getAttribute('data-advanced-filter') === 'all';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      apply();
      search.focus();
    });
    document.addEventListener('keydown', function (event) {
      var target = event.target;
      var typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        search.focus();
        search.select();
      } else if (event.key === 'Escape' && document.activeElement === search && search.value) {
        search.value = '';
        apply();
      }
    });

    /* Local pulse is deliberately honest: it reads only this device's saved
       sessions and active-time segments, and labels itself as such in the UI. */
    function setPulse(key, value) {
      var node = document.querySelector('[data-pulse-value="' + key + '"]');
      if (node) node.textContent = value;
    }
    function loadPulse() {
      if (!window.SHC || !window.StudentHub || !StudentHub.storage || !StudentHub.activeTime) {
        ['activeToday', 'activeWeek', 'sessions', 'streak'].forEach(function (key) { setPulse(key, '0'); });
        return;
      }
      var SH = StudentHub, C = window.SHC;
      var today = C.isoDay(new Date());
      var events = SH.activeTime.events();
      var active = C.activeTimeSummary(events, [], 0, today);
      var liveSeconds = Math.max(0, SH.activeTime.currentMs() / 1000);
      setPulse('activeToday', Math.round((active.todaySeconds + liveSeconds) / 60) + 'm');
      setPulse('activeWeek', Math.round((active.weekSeconds + liveSeconds) / 60) + 'm');
      SH.storage.all('sessions').then(function (sessions) {
        var score = C.focusQualityScore(sessions, { windowDays: 14, targetMinutes: 45, interruptions: 0, breakMinutes: 5 }, today);
        var dates = score.byDay.filter(function (day) { return day.minutes > 0; }).map(function (day) { return day.date; });
        var streak = C.streakStats(dates, today);
        setPulse('sessions', String(score.sessionCount));
        setPulse('streak', streak.current + (streak.current === 1 ? ' day' : ' days'));
      }).catch(function () {
        setPulse('sessions', '0');
        setPulse('streak', '0 days');
      });
    }
    loadPulse();
    window.setTimeout(function () {
      if (skeleton && skeleton.parentNode) skeleton.parentNode.removeChild(skeleton);
      document.documentElement.setAttribute('data-hub-ready', 'true');
      apply();
    }, 260);
  });
})();
