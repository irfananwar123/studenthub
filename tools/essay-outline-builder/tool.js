(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('essay-outline-builder');
    var KEY = 'essayOutlinePrefs';

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function values() {
      return { type: T.value('outline-type'), words: T.value('outline-words'), points: T.value('outline-points') };
    }
    function render(plan) {
      var stats = document.getElementById('outline-stats');
      stats.textContent = '';
      [
        ['Sections', String(plan.sectionCount)],
        ['Target words', T.fmt(plan.totalWords, 0)],
        ['Budgeted words', T.fmt(plan.allocatedWords, 0)],
        ['Main points', String(plan.points.length)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var list = document.getElementById('outline-list');
      list.textContent = '';
      plan.sections.forEach(function (section) {
        list.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: section.name }),
          SH.el('span', { text: section.prompt }),
          SH.el('strong', { text: T.fmt(section.words, 0) + ' words' })
        ]));
      });
    }
    function build(showResult) {
      var v = values();
      var plan = C.essayOutlinePlan(v.type, Number(v.words), v.points);
      if (!plan) return T.error('result', 'Choose a valid essay type and a target between 100 and 10,000 words.');
      render(plan);
      if (showResult) {
        T.result('result', 'Outline ready', [
          { label: 'Sections', value: String(plan.sectionCount) },
          { label: 'Budgeted words', value: T.fmt(plan.allocatedWords, 0) },
          { label: 'Type', value: v.type.charAt(0).toUpperCase() + v.type.slice(1) }
        ], 'Use these prompts to write your own draft; this tool does not write prose for you.', 'success');
      }
      return plan;
    }

    document.getElementById('outline-demo').addEventListener('click', function () {
      document.getElementById('outline-type').value = 'argumentative';
      document.getElementById('outline-words').value = '1000';
      document.getElementById('outline-points').value = 'A clear thesis\nEvidence from the text\nA practical example';
      build(false);
    });
    document.getElementById('outline-save').addEventListener('click', function () {
      SH.storage.prefs.set(KEY, values());
      T.result('result', 'Outline saved locally', [
        { label: 'Type', value: T.value('outline-type') },
        { label: 'Target words', value: T.fmt(T.number('outline-words'), 0) }
      ], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('outline-load').addEventListener('click', function () {
      var saved = SH.storage.prefs.get(KEY, null);
      if (!saved || typeof saved !== 'object') return T.error('result', 'No saved outline was found on this device.');
      document.getElementById('outline-type').value = String(saved.type || 'argumentative');
      document.getElementById('outline-words').value = String(saved.words == null ? 1000 : saved.words);
      document.getElementById('outline-points').value = String(saved.points || '');
      build(false);
    });
    document.getElementById('outline-print').addEventListener('click', function () { window.print(); });
    document.getElementById('essay-outline-builder-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    var savedOnLoad = SH.storage.prefs.get(KEY, null);
    if (savedOnLoad && typeof savedOnLoad === 'object') {
      document.getElementById('outline-type').value = String(savedOnLoad.type || 'argumentative');
      document.getElementById('outline-words').value = String(savedOnLoad.words == null ? 1000 : savedOnLoad.words);
      document.getElementById('outline-points').value = String(savedOnLoad.points || document.getElementById('outline-points').value);
    }
    build(false);
  });
})();
