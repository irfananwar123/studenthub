(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('discount-calculator');

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function optional(id) {
      var raw = T.value(id);
      return raw === '' ? 0 : Number(raw);
    }
    function row(label, value) {
      return SH.el('div', { class: 'breakdown-row' }, [SH.el('span', { text: label }), SH.el('strong', { text: value })]);
    }
    function render(plan) {
      var stats = document.getElementById('dc-stats');
      stats.textContent = '';
      [
        ['Final price', T.fmt(plan.finalPrice, 2)],
        ['You save', T.fmt(plan.savings, 2)],
        ['Effective discount', T.fmt(plan.effectiveDiscountPercent, 2) + '%'],
        ['Tax added', T.fmt(plan.taxAmount, 2)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var list = document.getElementById('dc-breakdown');
      list.textContent = '';
      list.appendChild(row('Original price', T.fmt(plan.original, 2)));
      list.appendChild(row('After first discount (' + T.fmt(plan.firstPercent, 2) + '%)', T.fmt(plan.afterFirst, 2)));
      if (plan.stacked) list.appendChild(row('After second discount (' + T.fmt(plan.secondPercent, 2) + '%)', T.fmt(plan.discounted, 2)));
      if (plan.taxed) list.appendChild(row('Sales tax (' + T.fmt(plan.taxPercent, 2) + '%)', T.fmt(plan.taxAmount, 2)));
      list.appendChild(row('Final price', T.fmt(plan.finalPrice, 2)));
    }
    function clearBreakdown() {
      document.getElementById('dc-stats').textContent = '';
      document.getElementById('dc-breakdown').textContent = '';
    }
    function build(showResult) {
      var price = T.number('dc-price');
      if (!isFinite(price) || price < 0) {
        clearBreakdown();
        return T.error('result', 'Enter an original price of zero or more.');
      }
      var plan = C.discountBreakdown(price, optional('dc-first'), optional('dc-second'), optional('dc-tax'));
      if (!plan) {
        clearBreakdown();
        return T.error('result', 'Check the discounts and tax rate: each must be between 0 and 100%.');
      }
      render(plan);
      if (showResult) {
        T.result('result', 'Sale price calculated', [
          { label: 'Final price', value: T.fmt(plan.finalPrice, 2) },
          { label: 'Savings before tax', value: T.fmt(plan.savings, 2) },
          { label: 'Effective discount', value: T.fmt(plan.effectiveDiscountPercent, 2) + '%' },
          { label: 'Stacked', value: plan.stacked ? 'Yes' : 'No' }
        ], 'Prices stay in your own currency and are calculated on this device.', 'success');
      }
      return plan;
    }

    document.getElementById('dc-demo').addEventListener('click', function () {
      document.getElementById('dc-price').value = '120';
      document.getElementById('dc-first').value = '20';
      document.getElementById('dc-second').value = '10';
      document.getElementById('dc-tax').value = '8';
      build(true);
    });
    document.getElementById('discount-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });
    document.getElementById('discount-calculator-form').addEventListener('reset', function () {
      clearBreakdown();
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
