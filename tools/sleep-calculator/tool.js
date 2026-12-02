(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('sleep-calculator');
    var mode = 'wake';
    var guidance = {
      teen: 'Teenagers typically need 8 to 10 hours of sleep.',
      adult: 'Most adults need 7 to 9 hours of sleep.',
      senior: 'Older adults often need 7 to 8 hours of sleep.'
    };

    function parseTime(value) {
      var match = /^(\d{1,2}):(\d{2})$/.exec(value || '');
      if (!match) return null;
      var hours = Number(match[1]), minutes = Number(match[2]);
      if (hours > 23 || minutes > 59) return null;
      return hours * 60 + minutes;
    }
    function format(minutes) {
      var wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
      var hours = Math.floor(wrapped / 60), mins = wrapped % 60;
      return (hours < 10 ? '0' : '') + hours + ':' + (mins < 10 ? '0' : '') + mins;
    }
    function selectMode(next) {
      mode = next;
      document.querySelectorAll('[data-sl-mode]').forEach(function (button) {
        button.setAttribute('aria-selected', String(button.dataset.slMode === next));
      });
      document.querySelectorAll('[data-sl-panel]').forEach(function (panel) {
        panel.hidden = panel.dataset.slPanel !== next;
      });
    }
    document.querySelectorAll('[data-sl-mode]').forEach(function (button) {
      button.addEventListener('click', function () { selectMode(button.dataset.slMode); });
    });

    document.getElementById('sleep-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var latency = T.number('sl-latency');
      if (!C.isNum(latency)) return T.error('result', 'Enter how many minutes you usually take to fall asleep.');
      if (latency < 0 || latency > 120) return T.error('result', 'Fall-asleep time should be between 0 and 120 minutes.');
      latency = Math.round(latency);
      var age = document.getElementById('sl-age').value;
      var rows = [], title, note;
      if (mode === 'wake') {
        var wake = parseTime(T.value('sl-wake'));
        if (wake === null) return T.error('result', 'Enter a valid wake-up time.');
        title = 'Suggested bedtimes for ' + format(wake);
        [6, 5, 4].forEach(function (cycles) {
          var raw = wake - latency - cycles * 90;
          var suffix = raw < 0 ? ' (previous day)' : '';
          rows.push({ label: cycles + ' cycles (' + (cycles * 1.5) + ' h)', value: format(raw) + suffix });
        });
        note = 'Going to bed at these times gives about ' + latency + ' minutes to fall asleep before the cycles begin.';
      } else {
        var bed = parseTime(T.value('sl-bed'));
        if (bed === null) return T.error('result', 'Enter a valid bedtime.');
        title = 'Suggested wake-up times after ' + format(bed);
        [4, 5, 6].forEach(function (cycles) {
          var raw = bed + latency + cycles * 90;
          var suffix = raw >= 1440 ? ' (next day)' : '';
          rows.push({ label: cycles + ' cycles (' + (cycles * 1.5) + ' h)', value: format(raw) + suffix });
        });
        note = 'These times assume you fall asleep after about ' + latency + ' minutes and wake at the end of a cycle.';
      }
      rows.push({ label: 'Age guidance', value: guidance[age] || guidance.adult });
      T.result('result', title, rows, note + ' A 90-minute cycle is a planning estimate, not a medical measurement.', 'success');
    });
  });
})();
