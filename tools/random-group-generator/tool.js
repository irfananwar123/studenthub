(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('random-group-generator');
    var KEY = 'groupSets';

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function savedSets() {
      var rows = SH.storage.prefs.get(KEY, []);
      return Array.isArray(rows) ? rows : [];
    }
    function values() {
      return { names: T.value('group-names'), count: T.value('group-count'), seed: T.value('group-seed') };
    }
    function render(plan) {
      var stats = document.getElementById('group-stats');
      stats.textContent = '';
      [
        ['Groups', String(plan.groupCount)],
        ['Names', String(plan.nameCount)],
        ['Seed', String(plan.seed)],
        ['Saved sets', String(savedSets().length)]
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var list = document.getElementById('group-list');
      list.textContent = '';
      plan.groups.forEach(function (group) {
        list.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: 'Group ' + group.index + ' · ' + group.members.length }),
          SH.el('span', { text: '' }),
          SH.el('strong', { text: group.members.join(', ') })
        ]));
      });
    }
    function build(showResult, freshDraw) {
      var v = values();
      if (freshDraw || !v.seed) document.getElementById('group-seed').value = String(Date.now() >>> 0);
      var seed = T.value('group-seed');
      var plan = C.randomGroups(v.names, Number(v.count), Number(seed));
      if (!plan) return T.error('result', 'Enter at least two unique names and a whole number of groups.');
      render(plan);
      if (showResult) {
        T.result('result', plan.groupCount + ' balanced groups ready', [
          { label: 'Names placed', value: String(plan.nameCount) },
          { label: 'Sizes', value: plan.minSize + '–' + plan.maxSize },
          { label: 'Seed', value: String(plan.seed) }
        ], 'The same list and seed always reproduce this draw.', 'success');
      }
      return plan;
    }

    document.getElementById('random-group-generator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true, false);
    });
    document.getElementById('group-shuffle').addEventListener('click', function () { build(true, true); });
    document.getElementById('group-save').addEventListener('click', function () {
      var plan = build(false, false);
      if (!plan) return;
      var rows = savedSets();
      rows.push({
        savedAt: new Date().toISOString(), names: T.value('group-names'),
        count: Number(T.value('group-count')), seed: Number(T.value('group-seed')),
        groups: plan.groups
      });
      SH.storage.prefs.set(KEY, rows.slice(-12));
      render(plan);
      T.result('result', 'Group set saved locally', [
        { label: 'Groups', value: String(plan.groupCount) },
        { label: 'Seed', value: String(plan.seed) }
      ], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('group-load').addEventListener('click', function () {
      var rows = savedSets();
      if (!rows.length) return T.error('result', 'No saved group sets were found on this device.');
      var last = rows[rows.length - 1];
      document.getElementById('group-names').value = String(last.names || '');
      document.getElementById('group-count').value = String(last.count || 2);
      document.getElementById('group-seed').value = String(last.seed || 1);
      build(false, false);
    });
    build(false, false);
  });
})();
