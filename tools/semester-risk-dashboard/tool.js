/* Semester Risk Dashboard: one local report across a whole semester.
   Subjects are stored in this browser through the generic prefs API.
   Nothing is uploaded and no external library is used. */
(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool;
  var KEY = 'semesterRiskRows';
  var MAX = 12;
  var rows = [];
  var editing = null;

  function isValid(row) {
    if (!row || typeof row.subject !== 'string' || !row.subject.trim()) return false;
    var credits = Number(row.credits), current = Number(row.current), target = Number(row.target);
    var coverage = Number(row.coverage), hours = Number(row.hours);
    var exam = String(row.exam || '');
    return isFinite(credits) && credits > 0 && isFinite(current) && current >= 0 && current <= 100 &&
      isFinite(target) && target >= 0 && target <= 100 && isFinite(coverage) && coverage >= 0 && coverage <= 100 &&
      isFinite(hours) && hours >= 0 && (exam === '' || /^\d{4}-\d{2}-\d{2}$/.test(exam));
  }

  function load() {
    try {
      var value = SH.storage.prefs.get(KEY, []);
      rows = Array.isArray(value) ? value.filter(isValid).slice(0, MAX) : [];
    } catch (err) { rows = []; }
    renderRows();
  }

  function save() {
    try { SH.storage.prefs.set(KEY, rows); } catch (err) { /* private mode */ }
  }

  function isoDay(offset) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function daysToExam(exam) {
    if (!exam) return null;
    var parts = exam.split('-');
    var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function levelFor(score) {
    return score >= 60 ? 'High' : score >= 35 ? 'Watch' : 'On track';
  }

  function analyse(row) {
    var gap = Number(row.target) - Number(row.current);
    var coverageGap = 100 - Number(row.coverage);
    var days = daysToExam(row.exam);
    var urgency = days === null ? 0 : days <= 14 ? 25 : days <= 30 ? 15 : days <= 60 ? 8 : 0;
    var hoursRisk = Number(row.hours) < 3 ? 10 : 0;
    var score = Math.min(100, Math.max(0, gap + coverageGap * 0.35 + urgency + hoursRisk));
    var rawHours = gap <= 0 && Number(row.coverage) >= 90 ? 1 :
      2 + Math.max(0, gap) / 10 + coverageGap / 25 + (days === null ? 0 : days <= 14 ? 3 : days <= 30 ? 2 : days <= 60 ? 1 : 0);
    rawHours = Math.round(Math.max(0.5, Math.min(rawHours, 16)) * 2) / 2;
    return {
      id: row.id, subject: row.subject, credits: Number(row.credits), current: Number(row.current),
      target: Number(row.target), coverage: Number(row.coverage), exam: row.exam, hoursAvailable: Number(row.hours),
      gap: gap, coverageGap: coverageGap, days: days, score: score, level: levelFor(score), rawHours: rawHours, hours: rawHours
    };
  }

  function compute() {
    var capacity = T.number('sr-capacity');
    if (!isFinite(capacity) || capacity < 0) capacity = 0;
    var list = rows.map(analyse);
    var raw = list.reduce(function (sum, item) { return sum + item.rawHours; }, 0);
    var scaled = capacity > 0 && raw > capacity;
    var factor = scaled ? capacity / raw : 1;
    list.forEach(function (item) {
      item.hours = capacity === 0 ? 0 : Math.round(Math.max(0.5, item.rawHours * factor) * 2) / 2;
    });
    var allocated = list.reduce(function (sum, item) { return sum + item.hours; }, 0);
    var credits = list.reduce(function (sum, item) { return sum + item.credits; }, 0);
    var currentAvg = credits ? list.reduce(function (sum, item) { return sum + item.current * item.credits; }, 0) / credits : 0;
    var targetAvg = credits ? list.reduce(function (sum, item) { return sum + item.target * item.credits; }, 0) / credits : 0;
    return {
      list: list, capacity: capacity, raw: raw, allocated: allocated, scaled: scaled,
      credits: credits, currentAvg: currentAvg, targetAvg: targetAvg,
      atRisk: list.filter(function (item) { return item.level === 'High' || item.level === 'Watch'; }).length
    };
  }

  function stat(label, value) {
    return SH.el('div', { class: 'sr-stat' }, [
      SH.el('strong', { text: value }), SH.el('span', { text: label })
    ]);
  }

  function renderRows() {
    var box = document.getElementById('sr-rows');
    box.textContent = '';
    document.getElementById('sr-count').textContent = rows.length + (rows.length === 1 ? ' subject' : ' subjects');
    if (!rows.length) {
      box.appendChild(SH.el('p', { class: 'field-hint', text: 'No subjects saved yet. Add one above or load the example.' }));
      return;
    }
    rows.forEach(function (row) {
      var item = SH.el('div', { class: 'sr-row' + (editing === row.id ? ' is-editing' : '') });
      var meta = SH.el('div', { class: 'sr-row-meta' }, [
        SH.el('strong', { text: row.subject }),
        SH.el('span', { text: T.fmt(row.credits, 1) + ' credits  ·  ' + T.fmt(row.current, 1) + '% → ' + T.fmt(row.target, 1) + '%  ·  ' + T.fmt(row.coverage, 0) + '% covered' + (row.exam ? '  ·  exam ' + row.exam : '') })
      ]);
      var edit = SH.el('button', { type: 'button', class: 'sr-row-btn', 'data-edit': row.id, text: editing === row.id ? 'Editing' : 'Edit' });
      var remove = SH.el('button', { type: 'button', class: 'sr-row-btn sr-row-remove', 'data-remove': row.id, text: 'Remove' });
      item.appendChild(meta);
      item.appendChild(SH.el('div', { class: 'sr-row-actions' }, [edit, remove]));
      box.appendChild(item);
    });
  }

  function clearEditor() {
    ['sr-subject', 'sr-current', 'sr-coverage', 'sr-hours', 'sr-exam'].forEach(function (id) {
      document.getElementById(id).value = '';
    });
    document.getElementById('sr-credits').value = '3';
    document.getElementById('sr-target').value = '80';
    editing = null;
    document.getElementById('sr-add').textContent = 'Add subject';
    renderRows();
  }

  function addOrUpdate() {
    var subject = T.value('sr-subject');
    var credits = T.number('sr-credits'), current = T.number('sr-current'), target = T.number('sr-target');
    var coverage = T.number('sr-coverage'), hours = T.number('sr-hours');
    var exam = T.value('sr-exam');
    if (!subject) return T.error('result', 'Enter a subject name.');
    if (!isFinite(credits) || credits <= 0) return T.error('result', 'Credits or weight must be greater than zero.');
    if (!isFinite(current) || current < 0 || current > 100) return T.error('result', 'Current grade must be between 0 and 100.');
    if (!isFinite(target) || target < 0 || target > 100) return T.error('result', 'Target grade must be between 0 and 100.');
    if (!isFinite(coverage) || coverage < 0 || coverage > 100) return T.error('result', 'Syllabus coverage must be between 0 and 100.');
    if (!isFinite(hours) || hours < 0) return T.error('result', 'Hours for this subject cannot be negative.');
    if (exam && !/^\d{4}-\d{2}-\d{2}$/.test(exam)) return T.error('result', 'Choose a valid exam date or leave it empty.');
    var row = {
      id: editing || Date.now() + Math.random(), subject: subject.slice(0, 60), credits: credits,
      current: current, target: target, coverage: coverage, hours: hours, exam: exam
    };
    var wasEditing = !!editing;
    if (wasEditing) {
      var index = rows.findIndex(function (item) { return item.id === editing; });
      if (index === -1) return T.error('result', 'That subject is no longer in the list.');
      rows[index] = row;
    } else {
      if (rows.length >= MAX) return T.error('result', 'This device already holds ' + MAX + ' subjects. Remove one first.');
      rows.push(row);
    }
    save();
    clearEditor();
    T.result('result', wasEditing ? 'Subject updated' : 'Subject added', [
      { label: 'Subject', value: row.subject },
      { label: 'Saved subjects', value: String(rows.length) }
    ], 'Saved on this device only. Choose Build report to refresh the dashboard.', 'success');
  }

  function startEdit(id) {
    var row = rows.find(function (item) { return item.id === id; });
    if (!row) return;
    editing = row.id;
    document.getElementById('sr-subject').value = row.subject;
    document.getElementById('sr-credits').value = String(row.credits);
    document.getElementById('sr-current').value = String(row.current);
    document.getElementById('sr-target').value = String(row.target);
    document.getElementById('sr-coverage').value = String(row.coverage);
    document.getElementById('sr-hours').value = String(row.hours);
    document.getElementById('sr-exam').value = row.exam || '';
    document.getElementById('sr-add').textContent = 'Save changes';
    renderRows();
    document.getElementById('sr-subject').focus();
  }

  function removeRow(id) {
    var row = rows.find(function (item) { return item.id === id; });
    if (!row) return;
    rows = rows.filter(function (item) { return item.id !== id; });
    if (editing === id) editing = null;
    save();
    if (!editing) document.getElementById('sr-add').textContent = 'Add subject';
    renderRows();
    T.result('result', 'Subject removed', [{ label: 'Subject', value: row.subject }], 'The saved list on this device was updated.', 'success');
  }

  function renderStats(data) {
    var box = document.getElementById('sr-stats');
    box.textContent = '';
    [
      ['Subjects', String(data.list.length)],
      ['Current average', T.fmt(data.currentAvg, 1) + '%'],
      ['Target average', T.fmt(data.targetAvg, 1) + '%'],
      ['Need attention', String(data.atRisk)],
      ['Weekly plan', T.fmt(data.allocated, 1) + ' h']
    ].forEach(function (pair) { box.appendChild(stat(pair[0], pair[1])); });
  }

  function renderTable(data) {
    var box = document.getElementById('sr-table');
    box.textContent = '';
    var head = SH.el('tr', {}, [
      SH.el('th', { text: 'Subject' }), SH.el('th', { text: 'Credits' }), SH.el('th', { text: 'Current' }),
      SH.el('th', { text: 'Target' }), SH.el('th', { text: 'Gap' }), SH.el('th', { text: 'Coverage' }),
      SH.el('th', { text: 'Exam' }), SH.el('th', { text: 'Risk' }), SH.el('th', { text: 'Hours / wk' })
    ]);
    var body = document.createElement('tbody');
    data.list.slice().sort(function (a, b) { return b.score - a.score; }).forEach(function (item) {
      var exam = item.days === null ? '—' : item.days < 0 ? 'passed' : item.days + ' days';
      body.appendChild(SH.el('tr', {}, [
        SH.el('td', { text: item.subject }),
        SH.el('td', { text: T.fmt(item.credits, 1) }),
        SH.el('td', { text: T.fmt(item.current, 1) + '%' }),
        SH.el('td', { text: T.fmt(item.target, 1) + '%' }),
        SH.el('td', { text: (item.gap > 0 ? '+' : '') + T.fmt(item.gap, 1) + ' pts' }),
        SH.el('td', { text: T.fmt(item.coverage, 0) + '%' }),
        SH.el('td', { text: exam }),
        SH.el('td', {}, [SH.el('span', { class: 'sr-risk sr-risk-' + item.level.toLowerCase().replace(' ', '-'), text: item.level })]),
        SH.el('td', { text: T.fmt(item.hours, 1) + ' h' })
      ]));
    });
    var table = SH.el('table', { class: 'sr-table' }, [SH.el('thead', {}, [head]), body]);
    box.appendChild(SH.el('div', { class: 'sr-table-wrap' }, [table]));
    var note = 'No capacity set, so no hours were allocated.';
    if (data.capacity > 0 && data.scaled) {
      note = 'Scaled from ' + T.fmt(data.raw, 1) + ' h to fit your ' + T.fmt(data.capacity, 1) + ' h weekly capacity.';
    } else if (data.capacity > 0) {
      note = T.fmt(data.capacity - data.allocated, 1) + ' hours remain in your weekly capacity.';
    }
    document.getElementById('sr-fit-note').textContent = note;
  }

  function renderChart(data) {
    var box = document.getElementById('sr-chart');
    box.textContent = '';
    if (!data.list.length) return;
    data.list.forEach(function (item) {
      var width = Math.min(100, Math.max(0, item.gap));
      var fill = SH.el('i', { class: item.gap > 0 ? 'sr-fill' : 'sr-fill sr-fill-good' });
      fill.style.width = width + '%';
      box.appendChild(SH.el('div', { class: 'sr-bar-row' }, [
        SH.el('span', { class: 'sr-bar-label', text: item.subject }),
        SH.el('span', { class: 'sr-bar-track' }, [fill]),
        SH.el('strong', { class: 'sr-bar-value', text: (item.gap > 0 ? '+' : '') + T.fmt(item.gap, 1) + ' pts' })
      ]));
    });
  }

  function renderActions(data) {
    var box = document.getElementById('sr-actions');
    box.textContent = '';
    var top = data.list.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
    if (!top.length) return;
    var list = document.createElement('ol');
    list.className = 'sr-actions-list';
    top.forEach(function (item) {
      var text = item.gap > 0
        ? 'Close a ' + T.fmt(item.gap, 1) + '-point gap to ' + T.fmt(item.target, 1) + '%.'
        : 'Maintain ' + T.fmt(item.current, 1) + '% against a ' + T.fmt(item.target, 1) + '% target.';
      if (item.coverageGap > 10) text += ' Cover the remaining ' + T.fmt(item.coverageGap, 0) + '% of the syllabus.';
      if (item.days !== null && item.days >= 0) text += ' Exam in ' + item.days + ' days.';
      text += ' Plan ' + T.fmt(item.hours, 1) + ' hours a week.';
      list.appendChild(SH.el('li', {}, [SH.el('strong', { text: item.subject + ': ' }), document.createTextNode(text)]));
    });
    box.appendChild(list);
  }

  function calculate() {
    if (!rows.length) return T.error('result', 'Add at least one subject before building the report.');
    var data = compute();
    renderStats(data);
    renderTable(data);
    renderChart(data);
    renderActions(data);
    document.getElementById('sr-report').hidden = false;
    T.result('result', 'Semester report ready', [
      { label: 'Subjects', value: String(data.list.length) },
      { label: 'Current average', value: T.fmt(data.currentAvg, 1) + '%' },
      { label: 'Target average', value: T.fmt(data.targetAvg, 1) + '%' },
      { label: 'Need attention', value: String(data.atRisk) },
      { label: 'Weekly plan', value: T.fmt(data.allocated, 1) + ' hours' }
    ], 'Calculated on this device from the numbers you entered.', 'success');
  }

  function csvCell(value) {
    var text = String(value);
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function exportCsv() {
    if (!rows.length) return T.error('result', 'There are no saved subjects to export.');
    var data = compute();
    var csv = 'Subject,Credits,Current %,Target %,Gap,Coverage %,Exam,Days to exam,Risk,Suggested hours\n';
    csv += data.list.map(function (item) {
      return [item.subject, item.credits, item.current, item.target, item.gap.toFixed(2), item.coverage,
        item.exam, item.days === null ? '' : item.days, item.level, item.hours].map(csvCell).join(',');
    }).join('\n');
    var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    var link = SH.el('a', { href: url, download: 'studenthub-semester-risk-dashboard.csv' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.result('result', 'CSV exported', [{ label: 'Subjects', value: String(data.list.length) }], 'The file was downloaded to your device.', 'success');
  }

  function loadExample() {
    rows = [
      { id: 1, subject: 'Mathematics', credits: 4, current: 68, target: 82, coverage: 70, hours: 4, exam: isoDay(21) },
      { id: 2, subject: 'Biology', credits: 3, current: 74, target: 80, coverage: 55, hours: 3, exam: isoDay(9) },
      { id: 3, subject: 'English', credits: 2, current: 88, target: 85, coverage: 95, hours: 2, exam: '' },
      { id: 4, subject: 'Chemistry', credits: 3, current: 61, target: 78, coverage: 62, hours: 3, exam: isoDay(45) }
    ];
    editing = null;
    document.getElementById('sr-capacity').value = '12';
    save();
    clearEditor();
    calculate();
  }

  function clearAll() {
    if (!rows.length) return T.error('result', 'There are no saved subjects to clear.');
    var count = rows.length;
    rows = [];
    editing = null;
    document.getElementById('sr-add').textContent = 'Add subject';
    save();
    renderRows();
    document.getElementById('sr-stats').textContent = '';
    document.getElementById('sr-report').hidden = true;
    T.result('result', 'Subjects cleared', [{ label: 'Subjects removed', value: String(count) }], 'This device no longer holds those numbers.', 'success');
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('semester-risk-dashboard');
    load();
    document.getElementById('sr-add').addEventListener('click', addOrUpdate);
    document.getElementById('sr-rows').addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-edit], [data-remove]') : null;
      if (!button) return;
      if (button.hasAttribute('data-edit')) startEdit(Number(button.getAttribute('data-edit')));
      else removeRow(Number(button.getAttribute('data-remove')));
    });
    document.getElementById('semester-risk-dashboard-form').addEventListener('submit', function (event) {
      event.preventDefault();
      calculate();
    });
    document.getElementById('sr-demo').addEventListener('click', loadExample);
    document.getElementById('sr-export').addEventListener('click', exportCsv);
    document.getElementById('sr-clear').addEventListener('click', clearAll);
  });
})();
