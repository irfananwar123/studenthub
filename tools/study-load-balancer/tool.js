/* Study Load Balancer: spreads saved deadlines across a weekly timeline.
   Everything is calculated in this browser and saved through the generic
   prefs API, so workspace export, import and clear-all include it. */
(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool;
  var KEY = 'studyLoadRows';
  var MAX = 20;
  var rows = [];
  var editing = null;

  function normalise(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function isValid(row) {
    if (!row || typeof row.title !== 'string' || !row.title.trim()) return false;
    if (row.subject != null && typeof row.subject !== 'string') return false;
    var hours = Number(row.hours), importance = Number(row.importance);
    return /^\d{4}-\d{2}-\d{2}$/.test(String(row.due || '')) &&
      isFinite(hours) && hours > 0 && hours <= 200 &&
      isFinite(importance) && importance >= 1 && importance <= 5;
  }
  function clean(row) {
    return {
      id: String(row.id == null ? Date.now() + '-' + Math.random().toString(36).slice(2, 7) : row.id),
      title: String(row.title).trim().slice(0, 60),
      subject: String(row.subject || '').trim().slice(0, 40),
      due: String(row.due),
      hours: Number(row.hours),
      importance: Math.round(Number(row.importance)),
      done: row.done === true
    };
  }
  function load() {
    try {
      var value = SH.storage.prefs.get(KEY, []);
      rows = Array.isArray(value) ? value.filter(isValid).slice(0, MAX).map(clean) : [];
    } catch (err) { rows = []; }
    renderRows();
  }
  function save() {
    try { SH.storage.prefs.set(KEY, rows); } catch (err) { /* private mode */ }
  }

  function today() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  function parseDay(value) {
    var p = String(value).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function dayDiff(value) {
    return Math.round((parseDay(value).getTime() - today().getTime()) / 86400000);
  }
  function isoDay(offset) {
    var d = today();
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dueText(days) {
    if (days < 0) return 'Overdue by ' + Math.abs(days) + (Math.abs(days) === 1 ? ' day' : ' days');
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return 'Due in ' + days + ' days';
  }
  function riskClass(risk) {
    return String(risk).toLowerCase().replace(/\s+/g, '-');
  }

  function analyse(row, capacity) {
    var days = dayDiff(row.due);
    var hours = Number(row.hours);
    var importance = Number(row.importance);
    var weeksLeft = days < 0 ? 1 : Math.max(1, Math.ceil((days + 1) / 7));
    var weeklyNeed = row.done ? 0 : hours / weeksLeft;
    var urgency = days < 0 ? 60 : days <= 3 ? 45 : days <= 7 ? 30 : days <= 14 ? 18 : days <= 30 ? 8 : 0;
    var priority = row.done ? 0 : importance * 12 + urgency + Math.min(20, hours / 5);
    var risk = 'On track';
    if (row.done) risk = 'Done';
    else if (days < 0) risk = 'High';
    else if (capacity <= 0 && hours > 0) risk = 'High';
    else if (weeklyNeed > capacity * 0.6) risk = 'High';
    else if (days <= 3 && hours >= 4) risk = 'High';
    else if (weeklyNeed > capacity * 0.3 || days <= 7 || (importance >= 5 && days <= 14)) risk = 'Watch';
    return {
      id: row.id, title: row.title, subject: row.subject, due: row.due,
      hours: hours, importance: importance, done: row.done === true,
      days: days, weeksLeft: weeksLeft, weeklyNeed: weeklyNeed,
      priority: priority, risk: risk,
      dailyMinutes: row.done ? 0 : Math.min(480, Math.ceil(hours * 60 / Math.max(1, days + 1))),
      allocated: 0, beyond: 0
    };
  }

  function compute() {
    var capacity = T.number('slb-capacity');
    if (!isFinite(capacity) || capacity < 0) capacity = 0;
    var horizon = Number(T.value('slb-horizon')) || 8;
    horizon = Math.max(2, Math.min(16, horizon));
    var list = rows.map(function (row) { return analyse(row, capacity); });
    var open = list.filter(function (item) { return !item.done; });
    var weeks = [];
    for (var i = 0; i < horizon; i++) {
      weeks.push({ start: isoDay(i * 7), load: 0, tasks: 0 });
    }
    open.forEach(function (item) {
      var count = item.days < 0 ? 1 : Math.min(item.weeksLeft, horizon);
      var share = item.hours / (item.days < 0 ? 1 : item.weeksLeft);
      for (var w = 0; w < count; w++) {
        weeks[w].load += share;
        weeks[w].tasks += 1;
      }
      item.allocated = share * count;
      item.beyond = Math.max(0, item.hours - item.allocated);
    });
    var peak = weeks.reduce(function (max, week) { return Math.max(max, week.load); }, 0);
    var overloaded = weeks.filter(function (week) { return capacity > 0 && week.load > capacity + 0.01; });
    var overloadHours = weeks.reduce(function (sum, week) { return sum + Math.max(0, week.load - capacity); }, 0);
    var scheduled = weeks.reduce(function (sum, week) { return sum + week.load; }, 0);
    var beyond = open.reduce(function (sum, item) { return sum + item.beyond; }, 0);
    var totalHours = open.reduce(function (sum, item) { return sum + item.hours; }, 0);
    var note;
    if (capacity <= 0) note = 'No weekly capacity set, so the plan cannot check for overload. Add the hours you can study each week.';
    else if (overloadHours > 0.05) {
      note = 'Peak week is ' + T.fmt(peak, 1) + ' h. The timeline is ' + T.fmt(overloadHours, 1) +
        ' h above your ' + T.fmt(capacity, 1) + ' h weekly capacity in ' + overloaded.length +
        (overloaded.length === 1 ? ' week.' : ' weeks.');
    } else {
      note = 'Peak week is ' + T.fmt(peak, 1) + ' h, within your ' + T.fmt(capacity, 1) + ' h weekly capacity. ' +
        T.fmt(Math.max(0, capacity * horizon - scheduled), 1) + ' h remain across the ' + horizon + '-week window.';
    }
    if (beyond > 0.05) note += ' ' + T.fmt(beyond, 1) + ' h fall beyond the selected window.';
    return {
      list: list, open: open, weeks: weeks, capacity: capacity, horizon: horizon,
      peak: peak, overloaded: overloaded, overloadHours: overloadHours,
      scheduled: scheduled, beyond: beyond, totalHours: totalHours,
      done: list.filter(function (item) { return item.done; }).length, note: note
    };
  }

  function filtered(data) {
    var query = normalise(T.value('slb-search'));
    var risk = T.value('slb-risk-filter') || 'all';
    var mode = T.value('slb-sort') || 'priority';
    var list = data.list.filter(function (item) {
      if (query && normalise(item.title + ' ' + item.subject).indexOf(query) === -1) return false;
      if (risk === 'done') return item.done;
      if (risk !== 'all') return !item.done && riskClass(item.risk) === risk;
      return true;
    });
    list.sort(function (a, b) {
      if (mode === 'due') return a.days - b.days || b.priority - a.priority;
      if (mode === 'hours') return b.hours - a.hours || b.priority - a.priority;
      if (mode === 'name') return a.title.localeCompare(b.title);
      return b.priority - a.priority || a.days - b.days;
    });
    return list;
  }

  function stat(label, value) {
    return SH.el('div', { class: 'slb-stat' }, [
      SH.el('strong', { text: value }), SH.el('span', { text: label })
    ]);
  }
  function riskBadge(item) {
    return SH.el('span', {
      class: 'slb-risk slb-risk-' + (item.done ? 'done' : riskClass(item.risk)),
      text: item.done ? 'Done' : item.risk
    });
  }

  function renderRows() {
    var data = compute();
    var list = filtered(data);
    var box = document.getElementById('slb-rows');
    box.textContent = '';
    document.getElementById('slb-count').textContent = rows.length + (rows.length === 1 ? ' deadline' : ' deadlines');
    if (!list.length) {
      var text = rows.length
        ? 'No saved deadline matches that search or filter.'
        : 'No deadlines saved yet. Add one above or load the example.';
      box.appendChild(SH.el('p', { class: 'field-hint', text: text }));
      return;
    }
    list.forEach(function (item) {
      var meta = (item.subject || 'No subject') + ' · ' + dueText(item.days) + ' · ' +
        T.fmt(item.hours, 1) + ' h · importance ' + item.importance + '/5';
      var edit = SH.el('button', { type: 'button', class: 'slb-row-btn', 'data-edit': item.id, text: editing === item.id ? 'Editing' : 'Edit' });
      var toggle = SH.el('button', { type: 'button', class: 'slb-row-btn', 'data-toggle': item.id, text: item.done ? 'Reopen' : 'Done' });
      var remove = SH.el('button', { type: 'button', class: 'slb-row-btn slb-row-remove', 'data-remove': item.id, text: 'Remove' });
      box.appendChild(SH.el('div', {
        class: 'slb-row' + (item.done ? ' is-done' : '') + (editing === item.id ? ' is-editing' : '')
      }, [
        SH.el('div', { class: 'slb-row-main' }, [
          SH.el('div', { class: 'slb-row-title' }, [SH.el('strong', { text: item.title }), riskBadge(item)]),
          SH.el('span', { class: 'slb-row-meta', text: meta })
        ]),
        SH.el('div', { class: 'slb-row-actions' }, [edit, toggle, remove])
      ]));
    });
  }

  function clearEditor() {
    ['slb-title', 'slb-subject', 'slb-due', 'slb-hours'].forEach(function (id) {
      document.getElementById(id).value = '';
    });
    document.getElementById('slb-importance').value = '4';
    editing = null;
    document.getElementById('slb-add').textContent = 'Add deadline';
    renderRows();
  }

  function refreshReport() {
    var report = document.getElementById('slb-report');
    if (report && !report.hidden && rows.length) renderReport();
  }

  function addOrUpdate() {
    var title = T.value('slb-title');
    var subject = T.value('slb-subject');
    var due = T.value('slb-due');
    var hours = T.number('slb-hours');
    var importance = Number(T.value('slb-importance'));
    if (!title) return T.error('result', 'Enter a task or deadline name.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return T.error('result', 'Choose a valid due date.');
    if (!isFinite(hours) || hours <= 0 || hours > 200) return T.error('result', 'Estimated hours must be between 0.5 and 200.');
    if (!isFinite(importance) || importance < 1 || importance > 5) return T.error('result', 'Choose an importance from 1 to 5.');
    var wasEditing = !!editing;
    var row = {
      id: editing || String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
      title: title.slice(0, 60), subject: subject.slice(0, 40), due: due,
      hours: hours, importance: Math.round(importance), done: false
    };
    if (wasEditing) {
      var index = rows.findIndex(function (item) { return item.id === editing; });
      if (index === -1) return T.error('result', 'That deadline is no longer in the saved list.');
      row.done = rows[index].done;
      rows[index] = row;
    } else {
      if (rows.length >= MAX) return T.error('result', 'This device already holds ' + MAX + ' deadlines. Remove one first.');
      rows.push(row);
    }
    save();
    clearEditor();
    T.result('result', wasEditing ? 'Deadline updated' : 'Deadline added', [
      { label: 'Deadline', value: row.title },
      { label: 'Saved deadlines', value: String(rows.length) },
      { label: 'Due', value: row.due }
    ], 'Saved on this device only. Choose Build load plan to refresh the timeline.', 'success');
    refreshReport();
  }

  function startEdit(id) {
    var row = rows.find(function (item) { return item.id === id; });
    if (!row) return;
    editing = row.id;
    document.getElementById('slb-title').value = row.title;
    document.getElementById('slb-subject').value = row.subject;
    document.getElementById('slb-due').value = row.due;
    document.getElementById('slb-hours').value = String(row.hours);
    document.getElementById('slb-importance').value = String(row.importance);
    document.getElementById('slb-add').textContent = 'Save changes';
    renderRows();
    document.getElementById('slb-title').focus();
  }

  function toggleDone(id) {
    var row = rows.find(function (item) { return item.id === id; });
    if (!row) return;
    row.done = !row.done;
    save();
    renderRows();
    T.result('result', row.done ? 'Deadline marked done' : 'Deadline reopened', [
      { label: 'Deadline', value: row.title },
      { label: 'Status', value: row.done ? 'Done' : 'Open' }
    ], 'The weekly plan now excludes completed work.', 'success');
    refreshReport();
  }

  function removeRow(id) {
    var row = rows.find(function (item) { return item.id === id; });
    if (!row) return;
    rows = rows.filter(function (item) { return item.id !== id; });
    if (editing === id) {
      editing = null;
      document.getElementById('slb-add').textContent = 'Add deadline';
    }
    save();
    renderRows();
    T.result('result', 'Deadline removed', [{ label: 'Deadline', value: row.title }], 'The saved list on this device was updated.', 'success');
    refreshReport();
  }

  function renderStats(data) {
    var box = document.getElementById('slb-stats');
    box.textContent = '';
    [
      ['Open deadlines', String(data.open.length)],
      ['Done', String(data.done)],
      ['Hours to schedule', T.fmt(data.totalHours, 1) + ' h'],
      ['Weekly capacity', T.fmt(data.capacity, 1) + ' h'],
      ['Peak week', T.fmt(data.peak, 1) + ' h'],
      ['Overloaded weeks', String(data.overloaded.length)]
    ].forEach(function (pair) { box.appendChild(stat(pair[0], pair[1])); });
  }

  function renderChart(data) {
    var box = document.getElementById('slb-chart');
    box.textContent = '';
    var max = Math.max(data.capacity, data.peak, 1);
    var bars = SH.el('div', { class: 'slb-chart-bars' });
    data.weeks.forEach(function (week, index) {
      var over = data.capacity > 0 && week.load > data.capacity + 0.01;
      var fill = SH.el('i', { class: 'slb-fill' + (over ? ' is-over' : '') });
      fill.style.height = Math.min(100, Math.round(week.load / max * 100)) + '%';
      var bar = SH.el('span', { class: 'slb-bar' }, [fill]);
      if (data.capacity > 0) {
        var line = SH.el('span', { class: 'slb-capacity-line' });
        line.style.bottom = Math.min(100, data.capacity / max * 100) + '%';
        bar.appendChild(line);
      }
      bars.appendChild(SH.el('div', { class: 'slb-week' + (over ? ' is-over' : '') }, [
        SH.el('span', { class: 'slb-week-value', text: T.fmt(week.load, 1) + 'h' }),
        bar,
        SH.el('span', { class: 'slb-week-label', text: index === 0 ? 'This week' : 'W' + (index + 1) })
      ]));
    });
    box.appendChild(bars);
    if (data.capacity > 0) {
      box.appendChild(SH.el('p', { class: 'slb-chart-key', text: 'Dashed line marks your ' + T.fmt(data.capacity, 1) + ' h weekly capacity.' }));
    }
    document.getElementById('slb-fit-note').textContent = data.note;
  }

  function renderTable(data) {
    var box = document.getElementById('slb-table');
    box.textContent = '';
    var head = SH.el('tr', {}, [
      SH.el('th', { text: 'Deadline' }), SH.el('th', { text: 'Subject' }), SH.el('th', { text: 'Due' }),
      SH.el('th', { text: 'Hours' }), SH.el('th', { text: 'Importance' }), SH.el('th', { text: 'Weekly need' }),
      SH.el('th', { text: 'Daily mins' }), SH.el('th', { text: 'Risk' })
    ]);
    var body = document.createElement('tbody');
    data.list.slice().sort(function (a, b) { return b.priority - a.priority || a.days - b.days; }).forEach(function (item) {
      body.appendChild(SH.el('tr', { class: item.done ? 'is-done' : '' }, [
        SH.el('td', { text: item.title }),
        SH.el('td', { text: item.subject || '—' }),
        SH.el('td', { text: dueText(item.days) }),
        SH.el('td', { text: T.fmt(item.hours, 1) + ' h' }),
        SH.el('td', { text: item.importance + '/5' }),
        SH.el('td', { text: item.done ? '—' : T.fmt(item.weeklyNeed, 1) + ' h' }),
        SH.el('td', { text: item.done ? '—' : String(item.dailyMinutes) }),
        SH.el('td', {}, [riskBadge(item)])
      ]));
    });
    var table = SH.el('table', { class: 'slb-table' }, [SH.el('thead', {}, [head]), body]);
    box.appendChild(SH.el('div', { class: 'slb-table-wrap' }, [table]));
  }

  function renderActions(data) {
    var box = document.getElementById('slb-actions');
    box.textContent = '';
    var top = data.list.filter(function (item) { return !item.done; })
      .sort(function (a, b) { return b.priority - a.priority || a.days - b.days; }).slice(0, 3);
    if (!top.length) return;
    var list = document.createElement('ol');
    list.className = 'slb-actions-list';
    top.forEach(function (item) {
      var text = dueText(item.days) + '. Plan ' + T.fmt(item.hours, 1) + ' h' +
        (item.weeksLeft > 1 ? ', about ' + T.fmt(item.weeklyNeed, 1) + ' h/week' : '') +
        ', roughly ' + item.dailyMinutes + ' min/day.';
      if (item.risk === 'High') text += ' Start this first.';
      list.appendChild(SH.el('li', {}, [SH.el('strong', { text: item.title + ': ' }), document.createTextNode(text)]));
    });
    box.appendChild(list);
  }

  function renderReport() {
    var data = compute();
    renderStats(data);
    renderChart(data);
    renderTable(data);
    renderActions(data);
    document.getElementById('slb-report').hidden = false;
    return data;
  }

  function calculate() {
    if (!rows.length) return T.error('result', 'Add at least one deadline before building the plan.');
    var data = renderReport();
    var top = data.list.filter(function (item) { return !item.done; })
      .sort(function (a, b) { return b.priority - a.priority; })[0];
    T.result('result', 'Load plan ready', [
      { label: 'Open deadlines', value: String(data.open.length) },
      { label: 'Hours to schedule', value: T.fmt(data.totalHours, 1) + ' h' },
      { label: 'Peak week', value: T.fmt(data.peak, 1) + ' h' },
      { label: 'Overloaded weeks', value: String(data.overloaded.length) },
      { label: 'Start with', value: top ? top.title : 'Nothing open' }
    ], 'Calculated on this device from the deadlines you entered.', 'success');
  }

  function csvCell(value) {
    var text = String(value);
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }
  function exportCsv() {
    if (!rows.length) return T.error('result', 'There are no saved deadlines to export.');
    var data = compute();
    var csv = 'Deadline,Subject,Due,Days left,Hours,Importance,Done,Weekly need,Risk,Daily minutes,Priority\n';
    csv += data.list.slice().sort(function (a, b) { return b.priority - a.priority; }).map(function (item) {
      return [item.title, item.subject, item.due, item.days, item.hours, item.importance, item.done ? 'yes' : 'no',
        item.weeklyNeed.toFixed(2), item.risk, item.dailyMinutes, item.priority.toFixed(1)].map(csvCell).join(',');
    }).join('\n');
    var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    var link = SH.el('a', { href: url, download: 'studenthub-study-load-balancer.csv' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.result('result', 'CSV exported', [{ label: 'Deadlines', value: String(data.list.length) }], 'The file was downloaded to your device.', 'success');
  }

  function loadExample() {
    rows = [
      { id: 'example-1', title: 'Lab report', subject: 'Biology', due: isoDay(3), hours: 6, importance: 5, done: false },
      { id: 'example-2', title: 'Statistics problem set', subject: 'Mathematics', due: isoDay(10), hours: 8, importance: 4, done: false },
      { id: 'example-3', title: 'Group presentation', subject: 'Business', due: isoDay(21), hours: 10, importance: 3, done: false },
      { id: 'example-4', title: 'Literature review', subject: 'English', due: isoDay(35), hours: 14, importance: 4, done: false },
      { id: 'example-5', title: 'Vocabulary quiz', subject: 'Spanish', due: isoDay(-2), hours: 2, importance: 2, done: false }
    ];
    editing = null;
    document.getElementById('slb-capacity').value = '12';
    document.getElementById('slb-horizon').value = '8';
    save();
    clearEditor();
    calculate();
  }

  function clearAll() {
    if (!rows.length) return T.error('result', 'There are no saved deadlines to clear.');
    var count = rows.length;
    rows = [];
    editing = null;
    document.getElementById('slb-add').textContent = 'Add deadline';
    save();
    renderRows();
    document.getElementById('slb-stats').textContent = '';
    document.getElementById('slb-report').hidden = true;
    T.result('result', 'Deadlines cleared', [{ label: 'Deadlines removed', value: String(count) }], 'This device no longer holds those deadlines.', 'success');
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('study-load-balancer');
    load();
    document.getElementById('slb-add').addEventListener('click', addOrUpdate);
    document.getElementById('slb-rows').addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-edit], [data-toggle], [data-remove]') : null;
      if (!button) return;
      if (button.hasAttribute('data-edit')) startEdit(button.getAttribute('data-edit'));
      else if (button.hasAttribute('data-toggle')) toggleDone(button.getAttribute('data-toggle'));
      else removeRow(button.getAttribute('data-remove'));
    });
    document.getElementById('study-load-balancer-form').addEventListener('submit', function (event) {
      event.preventDefault();
      calculate();
    });
    document.getElementById('slb-search').addEventListener('input', renderRows);
    document.getElementById('slb-risk-filter').addEventListener('change', renderRows);
    document.getElementById('slb-sort').addEventListener('change', renderRows);
    document.getElementById('slb-capacity').addEventListener('input', refreshReport);
    document.getElementById('slb-horizon').addEventListener('change', refreshReport);
    document.getElementById('slb-demo').addEventListener('click', loadExample);
    document.getElementById('slb-export').addEventListener('click', exportCsv);
    document.getElementById('slb-clear').addEventListener('click', clearAll);
  });
})();
