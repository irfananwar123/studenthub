(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('weekly-study-scheduler');
    var KEY = 'weeklyStudyPlan';

    function dayKey(date) {
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    }
    function hoursText(minutes) {
      if (!C.isNum(minutes) || minutes <= 0) return '0h';
      if (minutes < 60) return Math.round(minutes) + 'm';
      return T.fmt(minutes / 60, 1) + 'h';
    }
    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function row(label, ratio, value) {
      return SH.el('div', { class: 'breakdown-row' }, [
        SH.el('span', { text: label }),
        SH.el('div', { class: 'split-bar' }, [SH.el('span', { style: 'width:' + Math.max(0, Math.min(100, ratio)) + '%' })]),
        SH.el('strong', { text: value })
      ]);
    }
    function readForm() {
      return {
        text: T.value('ws-subjects'),
        daily: T.number('ws-daily'),
        block: T.number('ws-block'),
        start: T.value('ws-start') || dayKey(new Date())
      };
    }
    function render(plan) {
      var stats = document.getElementById('ws-stats');
      stats.textContent = '';
      [
        ['Demand', hoursText(plan.totalDemandMinutes)],
        ['Weekly capacity', hoursText(plan.capacityMinutes)],
        ['Scheduled', hoursText(plan.placedMinutes)],
        ['Unplaced', hoursText(plan.unplacedMinutes)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var days = document.getElementById('ws-days');
      days.textContent = '';
      plan.days.forEach(function (day) {
        var column = SH.el('div', { class: 'day-column' }, [
          SH.el('h4', { text: day.label + ' ' + day.date.slice(5) }),
          SH.el('small', { text: hoursText(day.usedMinutes) + ' of ' + hoursText(day.capacityMinutes) })
        ]);
        if (!day.blocks.length) column.appendChild(SH.el('p', { class: 'field-hint', text: 'Free day' }));
        day.blocks.forEach(function (block) {
          column.appendChild(SH.el('div', { class: 'slot', text: block.subject + ' · ' + block.minutes + 'm' }));
        });
        days.appendChild(column);
      });

      var load = document.getElementById('ws-load');
      load.textContent = '';
      var totals = {};
      plan.days.forEach(function (day) {
        day.blocks.forEach(function (block) { totals[block.subject] = (totals[block.subject] || 0) + block.minutes; });
      });
      var names = Object.keys(totals).sort(function (a, b) { return totals[b] - totals[a]; });
      var max = Math.max(1, plan.placedMinutes);
      names.forEach(function (name) { load.appendChild(row(name, totals[name] / max * 100, hoursText(totals[name]))); });
      var note = plan.warnings.length ? plan.warnings.join(' ') : 'Everything fits inside the capacity you entered.';
      load.appendChild(SH.el('p', { class: plan.warnings.length ? 'field-hint' : 'field-hint', text: note }));
    }
    function build(showResult) {
      var form = readForm();
      var plan = C.weeklyStudySchedule(form.text, form.daily, form.block, form.start);
      if (!plan) return T.error('result', 'Add at least one subject line with a name and a positive number of hours.');
      render(plan);
      if (showResult) {
        T.result('result', 'Schedule built', [
          { label: 'Scheduled', value: hoursText(plan.placedMinutes) },
          { label: 'Unplaced demand', value: hoursText(plan.unplacedMinutes) },
          { label: 'Days planned', value: '7' }
        ], plan.warnings.length ? plan.warnings[0] : 'The plan stays inside your daily capacity.', 'success');
      }
      return plan;
    }

    document.getElementById('ws-demo').addEventListener('click', function () {
      document.getElementById('ws-subjects').value = 'Biology | 4 | high | ' + dayKey(new Date(Date.now() + 7 * 86400000)) + '\nMaths | 3 | medium |\nEnglish | 2 | low |';
      document.getElementById('ws-daily').value = '3';
      document.getElementById('ws-block').value = '45';
      document.getElementById('ws-start').value = dayKey(new Date());
      build(false);
    });
    document.getElementById('ws-save').addEventListener('click', function () {
      SH.storage.prefs.set(KEY, readForm());
      T.result('result', 'Plan saved locally', [{ label: 'Where', value: 'This device only' }], 'Your subject list and capacity settings are in LocalStorage.', 'success');
    });
    document.getElementById('weekly-study-scheduler-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    var saved = SH.storage.prefs.get(KEY, null);
    if (saved && typeof saved === 'object') {
      document.getElementById('ws-subjects').value = String(saved.text || '');
      document.getElementById('ws-daily').value = String(saved.daily || 3);
      document.getElementById('ws-block').value = String(saved.block || 45);
      document.getElementById('ws-start').value = String(saved.start || dayKey(new Date()));
    }
    if (!document.getElementById('ws-start').value) document.getElementById('ws-start').value = dayKey(new Date());
    build(false);
  });
})();
