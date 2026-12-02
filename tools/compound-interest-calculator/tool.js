(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('compound-interest-calculator');
    var tableBox = document.getElementById('ci-table');

    function cell(tag, text, header) {
      var node = SH.el(tag, { text: text });
      if (header) node.setAttribute('scope', 'col');
      return node;
    }
    function renderTable(rows) {
      tableBox.textContent = '';
      if (!rows.length) return;
      var wrap = SH.el('div', { class: 'table-wrap' });
      var table = SH.el('table', { class: 'data-table' });
      var caption = SH.el('caption', { class: 'visually-hidden', text: 'Yearly compound interest balance' });
      table.appendChild(caption);
      var head = SH.el('thead');
      var headRow = SH.el('tr');
      ['Year', 'Balance', 'Paid in', 'Interest'].forEach(function (label) { headRow.appendChild(cell('th', label, true)); });
      head.appendChild(headRow);
      table.appendChild(head);
      var body = SH.el('tbody');
      rows.forEach(function (row) {
        var tr = SH.el('tr');
        tr.appendChild(cell('th', row.label));
        tr.appendChild(cell('td', T.fmt(row.balance, 2)));
        tr.appendChild(cell('td', T.fmt(row.paid, 2)));
        tr.appendChild(cell('td', T.fmt(row.interest, 2)));
        body.appendChild(tr);
      });
      table.appendChild(body);
      wrap.appendChild(table);
      tableBox.appendChild(wrap);
    }

    function calculate() {
      var principal = T.number('ci-principal');
      var rate = T.number('ci-rate');
      var years = T.number('ci-years');
      var contribution = T.number('ci-contribution');
      var frequency = Number(document.getElementById('ci-frequency').value);
      if (!C.isNum(principal) || principal < 0) return T.error('result', 'Enter a starting amount of zero or more.');
      if (!C.isNum(rate) || rate < 0 || rate > 100) return T.error('result', 'Enter an annual interest rate between 0 and 100.');
      if (!C.isNum(years) || years < 0 || years > 60) return T.error('result', 'Enter a term between 0 and 60 years.');
      if (!C.isNum(contribution) || contribution < 0) return T.error('result', 'Monthly contribution must be zero or more.');
      if (![365, 12, 4, 2, 1].includes(frequency)) return T.error('result', 'Choose a valid compounding frequency.');

      var months = Math.round(years * 12);
      var monthlyRate = rate === 0 ? 0 : Math.pow(1 + (rate / 100) / frequency, frequency / 12) - 1;
      var balance = principal;
      var balances = [principal];
      for (var i = 0; i < months; i++) {
        balance = balance * (1 + monthlyRate) + contribution;
        balances.push(balance);
      }
      var paid = principal + contribution * months;
      var interest = balance - paid;
      var effective = (Math.pow(1 + (rate / 100) / frequency, frequency) - 1) * 100;
      var tableRows = [];
      var fullYears = Math.floor(months / 12);
      for (var year = 1; year <= fullYears; year++) {
        var month = year * 12;
        tableRows.push({ label: 'Year ' + year, balance: balances[month], paid: principal + contribution * month, interest: balances[month] - (principal + contribution * month) });
      }
      if (months % 12 !== 0 || months === 0) {
        var label = months === 0 ? 'Start' : 'Year ' + (fullYears + 1) + ' (partial)';
        tableRows.push({ label: label, balance: balance, paid: paid, interest: interest });
      }
      renderTable(tableRows);
      T.result('result', 'Growth after ' + T.fmt(years, 1) + ' years', [
        { label: 'Final balance', value: T.fmt(balance, 2) },
        { label: 'Total paid in', value: T.fmt(paid, 2) },
        { label: 'Interest earned', value: T.fmt(interest, 2) },
        { label: 'Effective annual rate', value: T.fmt(effective, 2) + '%' },
        { label: 'Monthly rate used', value: T.fmt(monthlyRate * 100, 4) + '%' },
        { label: 'Contributions', value: months + ' monthly deposits of ' + T.fmt(contribution, 2) }
      ], 'Contributions are added at the end of each month. Tax, fees and inflation are not included.', 'success');
    }

    document.getElementById('compound-interest-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      calculate();
    });
    document.getElementById('ci-demo').addEventListener('click', function () {
      document.getElementById('ci-principal').value = '1000';
      document.getElementById('ci-rate').value = '5';
      document.getElementById('ci-years').value = '10';
      document.getElementById('ci-contribution').value = '50';
      document.getElementById('ci-frequency').value = '12';
    });
  });
})();
