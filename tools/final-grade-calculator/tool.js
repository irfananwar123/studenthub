(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('final-grade-calculator');
    var KEY = 'finalGradePrefs';

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function values() {
      return {
        current: T.number('fg-current'), weight: T.number('fg-weight'), target: T.number('fg-target')
      };
    }
    function render(plan) {
      var stats = document.getElementById('fg-stats');
      stats.textContent = '';
      [
        ['Current contribution', T.fmt(plan.currentContribution, 2) + ' pts'],
        ['Required on final', plan.requiredFinal === null ? 'Not possible' : T.fmt(plan.requiredFinal, 2) + '%'],
        ['Status', plan.status],
        ['Completed weight', T.fmt(plan.completedWeightPercent, 1) + '%']
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var note = document.getElementById('fg-note');
      if (plan.impossible) {
        note.textContent = 'This target cannot be reached with the final weight entered: even 100% would not be enough.';
        note.hidden = false;
      } else if (plan.alreadyAchieved) {
        note.textContent = 'The target is already secured by the completed work. Any final mark will keep it.';
        note.hidden = false;
      } else {
        note.textContent = '';
        note.hidden = true;
      }
    }
    function build(showResult) {
      var v = values();
      var plan = C.finalGradePlan(v.current, v.weight, v.target);
      if (!plan) return T.error('result', 'Enter a current grade, final weight and target from 0 to 100.');
      render(plan);
      if (showResult) {
        T.result('result', 'Required final: ' + (plan.requiredFinal === null ? 'not possible' : T.fmt(plan.requiredFinal, 2) + '%'), [
          { label: 'Current contribution', value: T.fmt(plan.currentContribution, 2) + ' points' },
          { label: 'Status', value: plan.status },
          { label: 'Final is worth', value: T.fmt(plan.finalWeightPercent, 1) + '%' }
        ], plan.impossible ? 'The target is out of reach with this final weight.' : 'Exact percentages are used; your school may round differently.', plan.impossible ? 'warning' : 'success');
      }
      return plan;
    }

    document.getElementById('fg-demo').addEventListener('click', function () {
      document.getElementById('fg-current').value = '78';
      document.getElementById('fg-weight').value = '20';
      document.getElementById('fg-target').value = '80';
      build(false);
    });
    document.getElementById('fg-save').addEventListener('click', function () {
      SH.storage.prefs.set(KEY, values());
      T.result('result', 'Inputs saved locally', [
        { label: 'Current grade', value: T.fmt(T.number('fg-current'), 1) + '%' },
        { label: 'Target', value: T.fmt(T.number('fg-target'), 1) + '%' }
      ], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('final-grade-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    var saved = SH.storage.prefs.get(KEY, null);
    if (saved && typeof saved === 'object') {
      document.getElementById('fg-current').value = String(saved.current == null ? 78 : saved.current);
      document.getElementById('fg-weight').value = String(saved.weight == null ? 20 : saved.weight);
      document.getElementById('fg-target').value = String(saved.target == null ? 80 : saved.target);
      document.getElementById('fg-loaded').textContent = 'Loaded your saved inputs from this device.';
    }
    build(false);
  });
})();
