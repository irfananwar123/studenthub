(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('weighted-grade-calculator');
    var KEY = 'weightedGradePrefs';

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function parseRows(text) {
      var rows = [];
      String(text).split(/\r?\n/).forEach(function (line) {
        var clean = line.trim();
        if (!clean || clean.charAt(0) === '#') return;
        var parts = clean.split(/[|,]/).map(function (p) { return p.trim(); });
        if (parts.length < 3) return;
        rows.push({ name: parts[0] || 'Category', weight: Number(parts[1]), score: Number(parts[2]) });
      });
      return rows;
    }
    function values() {
      return { rows: T.value('wg-rows'), target: T.value('wg-target') };
    }
    function render(plan) {
      var stats = document.getElementById('wg-stats');
      stats.textContent = '';
      [
        ['Overall grade', T.fmt(plan.overall, 2) + '%'],
        ['Declared weight', T.fmt(plan.totalWeight, 1) + '%'],
        ['Categories', String(plan.categoryCount)],
        ['Target gap', plan.gap === null ? '—' : T.fmt(plan.gap, 2) + ' pts']
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var list = document.getElementById('wg-breakdown');
      list.textContent = '';
      plan.breakdown.forEach(function (row) {
        var bar = SH.el('div', { class: 'split-bar' }, [SH.el('span', { style: 'width:' + Math.max(0, Math.min(100, row.score)) + '%' })]);
        list.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: row.name + ' · ' + T.fmt(row.weight, 1) + '%' }),
          bar,
          SH.el('strong', { text: T.fmt(row.contribution, 2) + ' pts' })
        ]));
      });

      var warnings = [];
      if (!plan.weightComplete) warnings.push('Weights add to ' + T.fmt(plan.totalWeight, 1) + '%, not 100%. A category may be missing.');
      if (plan.invalidRows) warnings.push(plan.invalidRows + ' invalid line' + (plan.invalidRows === 1 ? '' : 's') + ' were ignored.');
      var note = document.getElementById('wg-note');
      note.textContent = warnings.join(' ');
      note.hidden = !warnings.length;
    }
    function build(showResult) {
      var v = values();
      var plan = C.weightedGradePlan(parseRows(v.rows), Number(v.target));
      if (!plan) return T.error('result', 'Enter at least one valid line as Name | weight % | score %.');
      render(plan);
      if (showResult) {
        T.result('result', 'Weighted grade: ' + T.fmt(plan.overall, 2) + '%', [
          { label: 'Status', value: plan.status },
          { label: 'Target', value: plan.target === null ? 'Not set' : T.fmt(plan.target, 2) + '%' },
          { label: 'Declared weight', value: T.fmt(plan.totalWeight, 1) + '%' }
        ], plan.weightComplete ? 'All entered weights add to 100%.' : 'Warning: entered weights do not add to 100%.', plan.status === 'Target reached' ? 'success' : 'warning');
      }
      return plan;
    }

    document.getElementById('wg-demo').addEventListener('click', function () {
      document.getElementById('wg-rows').value = 'Homework | 20 | 90\nMidterm | 30 | 80\nFinal project | 50 | 88';
      document.getElementById('wg-target').value = '85';
      build(false);
    });
    document.getElementById('wg-save').addEventListener('click', function () {
      SH.storage.prefs.set(KEY, values());
      T.result('result', 'Rows saved locally', [{ label: 'Categories saved', value: String(parseRows(T.value('wg-rows')).length) }], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('wg-load').addEventListener('click', function () {
      var saved = SH.storage.prefs.get(KEY, null);
      if (!saved || typeof saved !== 'object') return T.error('result', 'No saved rows were found on this device.');
      document.getElementById('wg-rows').value = String(saved.rows || '');
      document.getElementById('wg-target').value = String(saved.target == null ? 85 : saved.target);
      build(false);
    });
    document.getElementById('weighted-grade-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    var savedOnLoad = SH.storage.prefs.get(KEY, null);
    if (savedOnLoad && typeof savedOnLoad === 'object') {
      document.getElementById('wg-rows').value = String(savedOnLoad.rows || document.getElementById('wg-rows').value);
      document.getElementById('wg-target').value = String(savedOnLoad.target == null ? 85 : savedOnLoad.target);
    }
    build(false);
  });
})();
