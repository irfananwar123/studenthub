(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('random-number-generator');
    var current = [];

    function randomInt(max) {
      if (max <= 0) return 0;
      if (window.crypto && window.crypto.getRandomValues && max <= 4294967296) {
        var limit = Math.floor(4294967296 / max) * max;
        var buffer = new Uint32Array(1);
        do { window.crypto.getRandomValues(buffer); } while (buffer[0] >= limit);
        return buffer[0] % max;
      }
      return Math.floor(Math.random() * max);
    }
    function render(numbers) {
      current = numbers;
      var list = document.getElementById('rn-list');
      list.textContent = '';
      numbers.forEach(function (number) {
        list.appendChild(SH.el('span', { class: 'number-chip', text: String(number) }));
      });
    }

    document.getElementById('random-number-generator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var min = T.number('rn-min');
      var max = T.number('rn-max');
      var count = T.number('rn-count');
      var unique = document.getElementById('rn-unique').checked;
      var order = document.getElementById('rn-sort').value;
      if (!C.isNum(min) || !C.isNum(max) || min % 1 !== 0 || max % 1 !== 0) return T.error('result', 'Enter whole numbers for the minimum and maximum.');
      if (min > max) return T.error('result', 'The minimum must be less than or equal to the maximum.');
      if (!C.isNum(count) || count % 1 !== 0 || count < 1 || count > 100) return T.error('result', 'Choose how many whole numbers you need, from 1 to 100.');
      var range = max - min + 1;
      if (!isFinite(range) || range > Number.MAX_SAFE_INTEGER) return T.error('result', 'That range is too large for this tool. Use a narrower range.');
      if (unique && count > range) return T.error('result', 'You asked for ' + count + ' unique numbers, but the range only holds ' + range + '.');
      var numbers = [];
      if (unique) {
        var seen = {};
        while (numbers.length < count) {
          var value = min + randomInt(range);
          if (!seen[value]) {
            seen[value] = true;
            numbers.push(value);
          }
        }
      } else {
        for (var i = 0; i < count; i++) numbers.push(min + randomInt(range));
      }
      if (order === 'asc') numbers.sort(function (a, b) { return a - b; });
      else if (order === 'desc') numbers.sort(function (a, b) { return b - a; });
      render(numbers);
      var total = numbers.reduce(function (sum, n) { return sum + n; }, 0);
      var low = Math.min.apply(null, numbers), high = Math.max.apply(null, numbers);
      T.result('result', count + (count === 1 ? ' random number generated' : ' random numbers generated'), [
        { label: 'Range', value: T.fmt(min, 0) + ' to ' + T.fmt(max, 0) },
        { label: 'Quantity', value: String(count) },
        { label: 'Duplicates', value: unique ? 'Not allowed' : 'Allowed' },
        { label: 'Total', value: T.fmt(total, 0) },
        { label: 'Average', value: T.fmt(total / count, 2) },
        { label: 'Smallest and largest', value: T.fmt(low, 0) + ' and ' + T.fmt(high, 0) }
      ], 'The list stays on this page only. Nothing is stored in LocalStorage or sent anywhere.', 'success');
    });

    document.getElementById('rn-copy').addEventListener('click', function () {
      var button = document.getElementById('rn-copy');
      if (!current.length) return T.error('result', 'Generate some numbers first, then copy them.');
      T.copyText(current.join(', '), button);
    });
  });
})();
