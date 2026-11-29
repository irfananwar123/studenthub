(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('exam-day-brief');
    var KEY = 'examDayBriefPrefs';

    function dayKey(date) {
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    }
    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function options() {
      return {
        exam: T.value('ed-exam'),
        date: T.value('ed-date'),
        marks: T.number('ed-marks'),
        target: T.number('ed-target')
      };
    }
    function saveOptions() { SH.storage.prefs.set(KEY, options()); }
    function render(brief) {
      var stats = document.getElementById('ed-stats');
      stats.textContent = '';
      [
        ['Days left', brief.daysLeft === null ? '—' : String(brief.daysLeft)],
        ['Target gap', brief.gapPercent === null ? '—' : T.fmt(brief.gapPercent, 1) + ' pts'],
        ['Study · 14 days', T.fmt(brief.studyMinutes14, 0) + ' min'],
        ['Active site · 7 days', T.fmt(brief.activeMinutes7, 0) + ' min']
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var ring = document.getElementById('ed-ring');
      ring.textContent = '';
      var progress = brief.marks === null || brief.target === null || brief.target <= 0
        ? 0 : Math.max(0, Math.min(100, brief.marks / brief.target * 100));
      ring.appendChild(SH.el('span', { id: 'ed-ring-label', text: T.fmt(progress, 0) + '%' }));
      ring.style.setProperty('--progress', progress + '%');
      document.getElementById('ed-status').textContent = brief.status;

      var evidence = document.getElementById('ed-evidence');
      evidence.textContent = '';
      [
        ['Exam', brief.exam + ' · ' + brief.date],
        ['Study days (14)', brief.studyDays14 + ' days · current streak ' + brief.currentStreak],
        ['Tasks before exam', brief.tasksDue + ' due · ' + brief.overdueTasks + ' overdue'],
        ['Top local subjects', brief.subjects.length ? brief.subjects.join(', ') : 'No saved session subjects']
      ].forEach(function (pair) {
        evidence.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: pair[0] }), SH.el('strong', { text: pair[1] })
        ]));
      });

      var actions = document.getElementById('ed-actions');
      actions.textContent = '';
      brief.actions.forEach(function (text, index) {
        actions.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: (index + 1) + '. ' + text })
        ]));
      });
    }
    function build(showResult) {
      var prefs = options();
      if (!prefs.date) return T.error('result', 'Choose the exam date before building the brief.');
      saveOptions();
      return Promise.all([
        SH.storage.all('sessions'), SH.storage.all('tasks')
      ]).then(function (rows) {
        var brief = C.examDayBrief(rows[0], rows[1], SH.activeTime.events(), prefs);
        if (!brief) return T.error('result', 'The exam date could not be read. Enter a valid date.');
        render(brief);
        if (showResult) {
          T.result('result', 'Brief ready', [
            { label: 'Exam', value: brief.exam },
            { label: 'Days left', value: brief.daysLeft === null ? '—' : String(brief.daysLeft) },
            { label: 'Target gap', value: brief.gapPercent === null ? '—' : T.fmt(brief.gapPercent, 1) + ' pts' }
          ], 'Local evidence only — no predicted official result.', 'success');
        }
        return brief;
      }).catch(function () {
        T.error('result', 'Saved local data could not be read on this device.');
      });
    }

    document.getElementById('ed-build').addEventListener('click', function () { build(true); });
    document.getElementById('ed-refresh').addEventListener('click', function () { build(false); });

    var saved = SH.storage.prefs.get(KEY, null);
    if (saved && typeof saved === 'object') {
      document.getElementById('ed-exam').value = String(saved.exam || '');
      document.getElementById('ed-date').value = String(saved.date || '');
      document.getElementById('ed-marks').value = String(saved.marks == null ? 72 : saved.marks);
      document.getElementById('ed-target').value = String(saved.target == null ? 80 : saved.target);
    }
    if (!document.getElementById('ed-date').value) {
      document.getElementById('ed-date').value = dayKey(new Date(Date.now() + 30 * 86400000));
    }
    build(false);
  });
})();
