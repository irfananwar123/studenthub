(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('roman-numeral-converter');
    var form = document.getElementById('roman-numeral-converter-form');

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function clearStats() {
      document.getElementById('rn-stats').textContent = '';
    }
    function render(rows) {
      var stats = document.getElementById('rn-stats');
      stats.textContent = '';
      rows.forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });
    }
    function numberToRoman(showResult) {
      var raw = T.value('rn-number');
      var n = Number(raw);
      if (raw === '' || !C.isNum(n) || !Number.isInteger(n) || n < 1 || n > 3999) {
        clearStats();
        return T.error('result', 'Enter a whole number from 1 to 3999.');
      }
      var roman = C.toRoman(n);
      if (!roman) {
        clearStats();
        return T.error('result', 'That number cannot be written as a standard Roman numeral.');
      }
      document.getElementById('rn-roman').value = roman;
      render([
        ['Roman numeral', roman],
        ['Number', T.fmt(n)],
        ['Symbols', String(roman.length)]
      ]);
      if (showResult) {
        T.result('result', 'Number converted to Roman numerals', [
          { label: 'Number', value: T.fmt(n) },
          { label: 'Roman numeral', value: roman },
          { label: 'Symbols', value: String(roman.length) }
        ], 'Standard Roman numerals run from I (1) to MMMCMXCIX (3999).', 'success');
      }
      return roman;
    }
    function romanToNumber(showResult) {
      var raw = T.value('rn-roman');
      var value = C.fromRoman(raw);
      if (value == null) {
        clearStats();
        return T.error('result', 'Enter a valid Roman numeral from I to MMMCMXCIX.');
      }
      document.getElementById('rn-number').value = String(value);
      render([
        ['Number', T.fmt(value)],
        ['Roman numeral', String(raw).trim().toUpperCase()],
        ['Symbols', String(String(raw).trim().length)]
      ]);
      if (showResult) {
        T.result('result', 'Roman numeral converted to a number', [
          { label: 'Roman numeral', value: String(raw).trim().toUpperCase() },
          { label: 'Number', value: T.fmt(value) },
          { label: 'Symbols', value: String(String(raw).trim().length) }
        ], 'Lowercase letters are accepted and converted to uppercase.', 'success');
      }
      return value;
    }

    document.getElementById('rn-to-number').addEventListener('click', function () {
      romanToNumber(true);
    });
    document.getElementById('rn-demo').addEventListener('click', function () {
      document.getElementById('rn-number').value = '2026';
      numberToRoman(true);
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      numberToRoman(true);
    });
    form.addEventListener('reset', function () {
      clearStats();
      var result = document.getElementById('result');
      result.textContent = '';
      result.appendChild(SH.el('div', { class: 'empty-state' }, [
        SH.icon('chart', 28),
        SH.el('strong', { text: 'Your results appear here' }),
        SH.el('span', { text: 'Fill in the fields and choose a conversion direction.' })
      ]));
    });
  });
})();
