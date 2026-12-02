(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('test-grade-calculator');
    var mode = 'questions';
    var scales = {
      standard: [['A', 90], ['B', 80], ['C', 70], ['D', 60], ['F', 0]],
      plusminus: [['A+', 97], ['A', 93], ['A-', 90], ['B+', 87], ['B', 83], ['B-', 80], ['C+', 77], ['C', 73], ['C-', 70], ['D+', 67], ['D', 63], ['D-', 60], ['F', 0]],
      strict: [['A', 93], ['B', 85], ['C', 77], ['D', 70], ['F', 0]]
    };

    function selectMode(next) {
      mode = next;
      document.querySelectorAll('[data-tg-mode]').forEach(function (button) {
        button.setAttribute('aria-selected', String(button.dataset.tgMode === next));
      });
      document.querySelectorAll('[data-tg-panel]').forEach(function (panel) {
        panel.hidden = panel.dataset.tgPanel !== next;
      });
    }
    document.querySelectorAll('[data-tg-mode]').forEach(function (button) {
      button.addEventListener('click', function () { selectMode(button.dataset.tgMode); });
    });

    document.getElementById('test-grade-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var correct, total, earned, possible;
      if (mode === 'questions') {
        total = T.number('tg-total');
        correct = T.number('tg-correct');
        if (!C.isNum(total) || !C.isNum(correct)) return T.error('result', 'Enter the total questions and how many you answered correctly.');
        if (total <= 0 || total % 1 !== 0) return T.error('result', 'Total questions must be a whole number above zero.');
        if (correct < 0 || correct % 1 !== 0) return T.error('result', 'Correct answers must be a whole number of zero or more.');
        if (correct > total) return T.error('result', 'Correct answers cannot be more than the total questions.');
        earned = correct;
        possible = total;
      } else {
        possible = T.number('tg-possible');
        earned = T.number('tg-earned');
        if (!C.isNum(possible) || !C.isNum(earned)) return T.error('result', 'Enter the points earned and the points possible.');
        if (possible <= 0) return T.error('result', 'Points possible must be greater than zero.');
        if (earned < 0) return T.error('result', 'Points earned cannot be negative.');
      }
      var percent = earned / possible * 100;
      var scale = scales[document.getElementById('tg-scale').value] || scales.standard;
      var letter = scale[scale.length - 1][0];
      for (var i = 0; i < scale.length; i++) {
        if (percent >= scale[i][1]) { letter = scale[i][0]; break; }
      }
      var target = T.number('tg-target');
      var targetText = 'No target entered';
      if (C.isNum(target)) {
        if (target < 0 || target > 100) return T.error('result', 'The target percentage must be between 0 and 100.');
        var needed = Math.ceil((target / 100) * possible) - earned;
        if (needed <= 0) targetText = 'Target already reached';
        else targetText = needed + (mode === 'questions' ? ' more correct answers' : ' more points') + ' for ' + T.fmt(target, 1) + '%';
      }
      var title = 'Test grade: ' + T.fmt(percent, 1) + '% (' + letter + ')';
      var rows = [
        { label: 'Percentage', value: T.fmt(percent, 2) + '%' },
        { label: 'Letter grade', value: letter },
        { label: 'Correct', value: T.fmt(earned, 2) + ' of ' + T.fmt(possible, 2) },
        { label: 'Wrong or missed', value: T.fmt(Math.max(0, possible - earned), 2) },
        { label: 'Target', value: targetText }
      ];
      T.result('result', title, rows, 'Letter boundaries are examples. Check your own syllabus for official cut-offs.', percent >= 60 ? 'success' : 'warning');
    });
  });
})();
