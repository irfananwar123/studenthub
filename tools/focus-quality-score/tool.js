(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('focus-quality-score');
    var KEY = 'focusQualityPrefs';

    function dayKey(date) {
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    }
    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function options() {
      return {
        windowDays: Number(T.value('fq-window') || 7),
        targetMinutes: T.number('fq-target'),
        interruptions: T.number('fq-interruptions'),
        breakMinutes: T.number('fq-break')
      };
    }
    function saveOptions() { SH.storage.prefs.set(KEY, options()); }
    function render(score, sessions) {
      var stats = document.getElementById('fq-stats');
      stats.textContent = '';
      [
        ['Score', T.fmt(score.score, 0) + '/100'],
        ['Active days', score.activeDays + '/' + score.windowDays],
        ['Total minutes', T.fmt(score.totalMinutes, 0)],
        ['Sessions', String(score.sessionCount)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var ring = document.getElementById('fq-ring');
      ring.textContent = '';
      ring.appendChild(SH.el('span', { id: 'fq-ring-label', text: T.fmt(score.score, 0) + '%' }));
      ring.style.setProperty('--progress', Math.max(0, Math.min(100, score.score)) + '%');
      document.getElementById('fq-status').textContent = score.band;

      var parts = document.getElementById('fq-parts');
      parts.textContent = '';
      score.components.forEach(function (part) {
        parts.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: part.label }),
          SH.el('div', { class: 'split-bar' }, [SH.el('span', { style: 'width:' + (part.value / part.max * 100) + '%' })]),
          SH.el('strong', { text: T.fmt(part.value, 1) + '/' + part.max })
        ]));
      });
      parts.appendChild(SH.el('p', { class: 'field-hint', text: score.nextAction }));

      var chart = document.getElementById('fq-chart');
      chart.textContent = '';
      var max = Math.max(score.targetMinutes, score.byDay.reduce(function (m, d) { return Math.max(m, d.minutes); }, 0), 1);
      score.byDay.forEach(function (day) {
        var column = SH.el('div', {}, [
          SH.el('span', { style: 'height:' + Math.max(2, day.minutes / max * 100) + '%' }),
          SH.el('small', { text: day.date.slice(5).replace('-', '/') })
        ]);
        column.title = day.date + ': ' + T.fmt(day.minutes, 0) + ' min';
        chart.appendChild(column);
      });
    }
    function collect(showResult) {
      var prefs = options();
      saveOptions();
      SH.storage.all('sessions').then(function (sessions) {
        var score = C.focusQualityScore(sessions, prefs);
        render(score, sessions);
        if (showResult) {
          T.result('result', 'Focus score ready', [
            { label: 'Score', value: T.fmt(score.score, 0) + '/100' },
            { label: 'Band', value: score.band },
            { label: 'Weakest area', value: score.weakest }
          ], score.nextAction, score.score >= 60 ? 'success' : 'warning');
        }
      }).catch(function () {
        T.error('result', 'Saved sessions could not be read on this device.');
      });
    }

    document.getElementById('fq-refresh').addEventListener('click', function () { collect(true); });
    document.getElementById('fq-demo').addEventListener('click', function () {
      var today = new Date();
      var session = {
        id: 'example-focus-' + Date.now(), date: dayKey(today), subject: 'Example focus',
        seconds: 45 * 60, created: new Date().toISOString()
      };
      SH.storage.put('sessions', session).then(function () {
        document.getElementById('fq-target').value = '45';
        collect(true);
      }).catch(function () { T.error('result', 'The example session could not be saved locally.'); });
    });

    var saved = SH.storage.prefs.get(KEY, null);
    if (saved && typeof saved === 'object') {
      document.getElementById('fq-window').value = String(saved.windowDays || 7);
      document.getElementById('fq-target').value = String(saved.targetMinutes || 45);
      document.getElementById('fq-interruptions').value = String(saved.interruptions == null ? 1 : saved.interruptions);
      document.getElementById('fq-break').value = String(saved.breakMinutes == null ? 10 : saved.breakMinutes);
    }
    collect(false);
  });
})();
