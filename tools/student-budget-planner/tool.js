(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('student-budget-planner');
    var KEY = 'studentBudgetPrefs';

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function parseRows(text) {
      var rows = [];
      String(text).split(/\r?\n/).forEach(function (line) {
        var clean = line.trim();
        if (!clean || clean.charAt(0) === '#') return;
        var parts = clean.split(/[|,]/).map(function (p) { return p.trim(); });
        if (parts.length < 2) return;
        rows.push({ name: parts[0] || 'Expense', amount: Number(parts[1]) });
      });
      return rows;
    }
    function values() {
      return { income: T.value('budget-income'), weeks: T.value('budget-weeks'), rows: T.value('budget-rows') };
    }
    function render(plan) {
      var stats = document.getElementById('budget-stats');
      stats.textContent = '';
      [
        ['Income', T.fmt(plan.income, 2)],
        ['Total expenses', T.fmt(plan.totalExpenses, 2)],
        ['Left over', T.fmt(plan.remaining, 2)],
        ['Weekly allowance', T.fmt(plan.weeklyAllowance, 2)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var list = document.getElementById('budget-list');
      list.textContent = '';
      if (!plan.expenses.length) {
        list.appendChild(SH.el('p', { class: 'field-hint', text: 'No valid expenses entered yet.' }));
        return;
      }
      var max = Math.max.apply(null, plan.expenses.map(function (e) { return e.amount; })) || 1;
      plan.expenses.forEach(function (expense) {
        var bar = SH.el('div', { class: 'split-bar' }, [SH.el('span', { style: 'width:' + Math.max(0, Math.min(100, expense.amount / max * 100)) + '%' })]);
        list.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: expense.name }),
          bar,
          SH.el('strong', { text: T.fmt(expense.amount, 2) })
        ]));
      });
    }
    function build(showResult) {
      var v = values();
      var plan = C.studentBudgetPlan(Number(v.income), parseRows(v.rows), Number(v.weeks));
      if (!plan) return T.error('result', 'Enter a monthly income of zero or more and 1 to 6 weeks per month.');
      render(plan);
      if (showResult) {
        T.result('result', 'Budget built: ' + plan.status, [
          { label: 'Left over', value: T.fmt(plan.remaining, 2) },
          { label: 'Savings rate', value: plan.savingsRate === null ? '—' : T.fmt(plan.savingsRate, 2) + '%' },
          { label: 'Largest expense', value: plan.topExpense }
        ], plan.status === 'Over budget' ? 'Reduce costs or increase income before setting a weekly allowance.' : 'Amounts stay in your own currency and on this device.', plan.status === 'Over budget' ? 'warning' : 'success');
      }
      return plan;
    }

    document.getElementById('budget-demo').addEventListener('click', function () {
      document.getElementById('budget-income').value = '1200';
      document.getElementById('budget-weeks').value = '4.33';
      document.getElementById('budget-rows').value = 'Rent | 500\nFood | 250\nTransport | 80\nBooks | 70';
      build(false);
    });
    document.getElementById('budget-save').addEventListener('click', function () {
      SH.storage.prefs.set(KEY, values());
      T.result('result', 'Budget saved locally', [{ label: 'Expenses saved', value: String(parseRows(T.value('budget-rows')).length) }], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('budget-load').addEventListener('click', function () {
      var saved = SH.storage.prefs.get(KEY, null);
      if (!saved || typeof saved !== 'object') return T.error('result', 'No saved budget was found on this device.');
      document.getElementById('budget-income').value = String(saved.income == null ? 1200 : saved.income);
      document.getElementById('budget-weeks').value = String(saved.weeks == null ? 4.33 : saved.weeks);
      document.getElementById('budget-rows').value = String(saved.rows || '');
      build(false);
    });
    document.getElementById('student-budget-planner-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    var savedOnLoad = SH.storage.prefs.get(KEY, null);
    if (savedOnLoad && typeof savedOnLoad === 'object') {
      document.getElementById('budget-income').value = String(savedOnLoad.income == null ? 1200 : savedOnLoad.income);
      document.getElementById('budget-weeks').value = String(savedOnLoad.weeks == null ? 4.33 : savedOnLoad.weeks);
      document.getElementById('budget-rows').value = String(savedOnLoad.rows || document.getElementById('budget-rows').value);
    }
    build(false);
  });
})();
