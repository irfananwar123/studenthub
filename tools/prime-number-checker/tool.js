(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('prime-number-checker');
    var form = document.getElementById('prime-number-checker-form');

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function clearOutput() {
      document.getElementById('pr-stats').textContent = '';
      document.getElementById('pr-extra').textContent = '';
    }
    function build(showResult) {
      var raw = T.value('pr-number');
      var n = Number(raw);
      if (raw === '' || !C.isNum(n) || !Number.isInteger(n) || n < 0) {
        clearOutput();
        return T.error('result', 'Enter a whole number of zero or more.');
      }
      var prime = C.isPrimeNumber(n);
      var factors = n >= 2 && n <= 1000000 ? C.primeFactors(n) : [];
      var next = C.nextPrime(n);
      var factorText = n > 1000000 ? 'Shown up to 1,000,000' : (factors.length ? factors.join(', ') : 'None');

      var stats = document.getElementById('pr-stats');
      stats.textContent = '';
      stats.appendChild(stat('Result', prime ? 'Prime' : 'Not prime'));
      stats.appendChild(stat('Factors', factors.length ? String(factors.length) : (n < 2 ? '0' : 'Many')));
      stats.appendChild(stat('Next prime', next == null ? 'Not found' : T.fmt(next)));

      var extra = document.getElementById('pr-extra');
      extra.textContent = '';
      extra.appendChild(SH.el('div', { class: 'breakdown-row' }, [
        SH.el('span', { text: 'All factors' }),
        SH.el('strong', { text: factorText })
      ]));

      if (showResult) {
        T.result('result', prime ? 'Prime number' : 'Not a prime number', [
          { label: 'Number', value: T.fmt(n) },
          { label: 'Status', value: prime ? 'Prime' : 'Composite or neither' },
          { label: 'Factors', value: factorText },
          { label: 'Next prime', value: next == null ? 'Not found' : T.fmt(next) }
        ], prime ? 'A prime number has exactly two factors: 1 and itself.' : 'A prime number must be greater than 1 and have exactly two factors.', 'success');
      }
      return { prime: prime, factors: factors, next: next };
    }

    document.getElementById('pr-demo').addEventListener('click', function () {
      document.getElementById('pr-number').value = '97';
      build(true);
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });
    form.addEventListener('reset', function () {
      clearOutput();
      var result = document.getElementById('result');
      result.textContent = '';
      result.appendChild(SH.el('div', { class: 'empty-state' }, [
        SH.icon('chart', 28),
        SH.el('strong', { text: 'Your results appear here' }),
        SH.el('span', { text: 'Fill in the fields and choose the check button.' })
      ]));
    });
  });
})();
