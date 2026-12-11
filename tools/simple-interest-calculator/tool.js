(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('simple-interest-calculator');
    var form = document.getElementById('simple-interest-calculator-form');

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function clearStats() {
      document.getElementById('si-stats').textContent = '';
    }
    function render(plan) {
      var stats = document.getElementById('si-stats');
      stats.textContent = '';
      [
        ['Interest earned', T.fmt(plan.interest, 2)],
        ['Total amount', T.fmt(plan.total, 2)],
        ['Monthly interest', T.fmt(plan.monthlyInterest, 2)],
        ['Time', T.fmt(plan.years, 2) + (plan.years === 1 ? ' year' : ' years')]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });
    }
    function build(showResult) {
      var principal = T.number('si-principal');
      var rate = T.number('si-rate');
      var years = T.number('si-time');
      if (!C.isNum(principal) || principal < 0) {
        clearStats();
        return T.error('result', 'Enter a principal amount of zero or more.');
      }
      if (!C.isNum(rate) || rate < 0) {
        clearStats();
        return T.error('result', 'Enter an annual interest rate of zero or more.');
      }
      if (!C.isNum(years) || years < 0) {
        clearStats();
        return T.error('result', 'Enter a time in years of zero or more.');
      }
      var plan = C.simpleInterest(principal, rate, years);
      if (!plan) {
        clearStats();
        return T.error('result', 'Check the principal, rate and time values.');
      }
      render(plan);
      if (showResult) {
        T.result('result', 'Interest calculated', [
          { label: 'Interest', value: T.fmt(plan.interest, 2) },
          { label: 'Total amount', value: T.fmt(plan.total, 2) },
          { label: 'Monthly interest', value: T.fmt(plan.monthlyInterest, 2) },
          { label: 'Formula', value: 'I = P x R x T / 100' }
        ], 'Simple interest is calculated on the original principal only.', 'success');
      }
      return plan;
    }

    document.getElementById('si-demo').addEventListener('click', function () {
      document.getElementById('si-principal').value = '5000';
      document.getElementById('si-rate').value = '5';
      document.getElementById('si-time').value = '3';
      build(true);
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });
    form.addEventListener('reset', function () {
      clearStats();
      var result = document.getElementById('result');
      result.textContent = '';
      result.appendChild(SH.el('div', { class: 'empty-state' }, [
        SH.icon('chart', 28),
        SH.el('strong', { text: 'Your results appear here' }),
        SH.el('span', { text: 'Fill in the fields and choose the calculate button.' })
      ]));
    });
  });
})();
