(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('tip-calculator');
    var form = document.getElementById('tip-calculator-form');

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function clearStats() {
      document.getElementById('tip-stats').textContent = '';
    }
    function render(plan) {
      var stats = document.getElementById('tip-stats');
      stats.textContent = '';
      [
        ['Tip amount', T.fmt(plan.tip, 2)],
        ['Total bill', T.fmt(plan.total, 2)],
        ['Each person pays', T.fmt(plan.perPerson, 2)],
        ['Tip per person', T.fmt(plan.tipPerPerson, 2)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });
    }
    function build(showResult) {
      var bill = T.number('tip-bill');
      var tipPercent = T.number('tip-percent');
      var people = T.number('tip-people');
      if (!C.isNum(bill) || bill < 0) {
        clearStats();
        return T.error('result', 'Enter a bill amount of zero or more.');
      }
      if (!C.isNum(tipPercent) || tipPercent < 0) {
        clearStats();
        return T.error('result', 'Enter a tip percentage of zero or more.');
      }
      if (!C.isNum(people) || people < 1) {
        clearStats();
        return T.error('result', 'Enter at least one person.');
      }
      var plan = C.tipSplit(bill, tipPercent, people);
      if (!plan) {
        clearStats();
        return T.error('result', 'Check the bill, tip and number of people.');
      }
      render(plan);
      if (showResult) {
        T.result('result', 'Tip calculated', [
          { label: 'Tip', value: T.fmt(plan.tip, 2) },
          { label: 'Total', value: T.fmt(plan.total, 2) },
          { label: 'Per person', value: T.fmt(plan.perPerson, 2) },
          { label: 'People', value: String(plan.people) }
        ], 'The bill is split evenly between ' + plan.people + (plan.people === 1 ? ' person.' : ' people.'), 'success');
      }
      return plan;
    }

    document.getElementById('tip-demo').addEventListener('click', function () {
      document.getElementById('tip-bill').value = '48.50';
      document.getElementById('tip-percent').value = '15';
      document.getElementById('tip-people').value = '2';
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
