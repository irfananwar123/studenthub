(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('student-loan-calculator');
    var KEY = 'studentLoanPrefs';

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function values() {
      return {
        principal: T.value('loan-principal'), rate: T.value('loan-rate'),
        years: T.value('loan-years'), extra: T.value('loan-extra')
      };
    }
    function render(plan) {
      var stats = document.getElementById('loan-stats');
      stats.textContent = '';
      [
        ['Monthly payment', T.fmt(plan.basePayment, 2)],
        ['Payoff', T.fmt(plan.payoffYears, 2) + ' yrs'],
        ['Total interest', T.fmt(plan.totalInterest, 2)],
        ['Interest saved', T.fmt(plan.interestSaved, 2)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var chart = document.getElementById('loan-chart');
      chart.textContent = '';
      plan.schedule.forEach(function (point) {
        var bar = SH.el('span', { style: 'height:' + Math.max(2, point.balance / plan.principal * 100) + '%' });
        var label = point.month === 0 ? 'Start' : 'Y' + Math.round(point.month / 12);
        var column = SH.el('div', { title: 'Month ' + point.month + ': ' + T.fmt(point.balance, 2) }, [bar, SH.el('small', { text: label })]);
        chart.appendChild(column);
      });

      var summary = document.getElementById('loan-summary');
      summary.textContent = '';
      [
        ['Effective monthly payment', T.fmt(plan.effectiveMonthly, 2)],
        ['Standard term', plan.plannedMonths + ' months'],
        ['Actual payoff', plan.payoffMonths + ' months' + (plan.paidEarly ? ' · early' : '')],
        ['Total repaid', T.fmt(plan.totalPaid, 2)],
        ['Interest without extra payments', T.fmt(plan.baseInterest, 2)]
      ].forEach(function (pair) {
        summary.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: pair[0] }), SH.el('span', { text: '' }), SH.el('strong', { text: pair[1] })
        ]));
      });
    }
    function build(showResult) {
      var v = values();
      var plan = C.studentLoanPlan(Number(v.principal), Number(v.rate), Number(v.years), Number(v.extra));
      if (!plan) return T.error('result', 'Enter a positive loan amount and term, a rate from 0 to 40%, and zero or more extra payment.');
      render(plan);
      if (showResult) {
        T.result('result', 'Repayment estimate ready', [
          { label: 'Monthly payment', value: T.fmt(plan.basePayment, 2) },
          { label: 'Payoff months', value: String(plan.payoffMonths) },
          { label: 'Total interest', value: T.fmt(plan.totalInterest, 2) }
        ], plan.paidEarly ? 'Extra payments save ' + T.fmt(plan.interestSaved, 2) + ' in interest.' : 'No extra payment was applied.', 'success');
      }
      return plan;
    }

    document.getElementById('loan-demo').addEventListener('click', function () {
      document.getElementById('loan-principal').value = '10000';
      document.getElementById('loan-rate').value = '6';
      document.getElementById('loan-years').value = '10';
      document.getElementById('loan-extra').value = '50';
      build(false);
    });
    document.getElementById('loan-save').addEventListener('click', function () {
      SH.storage.prefs.set(KEY, values());
      T.result('result', 'Scenario saved locally', [
        { label: 'Principal', value: T.fmt(T.number('loan-principal'), 2) },
        { label: 'Extra monthly', value: T.fmt(T.number('loan-extra'), 2) }
      ], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('student-loan-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    var saved = SH.storage.prefs.get(KEY, null);
    if (saved && typeof saved === 'object') {
      document.getElementById('loan-principal').value = String(saved.principal == null ? 10000 : saved.principal);
      document.getElementById('loan-rate').value = String(saved.rate == null ? 6 : saved.rate);
      document.getElementById('loan-years').value = String(saved.years == null ? 10 : saved.years);
      document.getElementById('loan-extra').value = String(saved.extra == null ? 0 : saved.extra);
    }
    build(false);
  });
})();
