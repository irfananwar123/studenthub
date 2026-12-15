/* Study Workflow Planner: a local-only, checkable seven-day study plan.
   Subjects, progress and check-offs are stored through the generic prefs API,
   so workspace export, import and clear-all include them. Nothing is uploaded
   and no external library is used. */
(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;
  var KEY = 'studyWorkflowPlanner';
  var MAX = 12;
  var state = null;
  var lastPlan = null;
  var editing = -1;

  function pad(value) { return String(value).padStart(2, '0'); }
  function dayKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function todayKey() { return dayKey(new Date()); }
  function isDateKey(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) && !!C.parseDate(String(value));
  }
  function clampNumber(value, min, max, fallback) {
    var n = Number(value);
    if (!isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }
  function minutesText(minutes) {
    var total = Math.max(0, Math.round(Number(minutes) || 0));
    if (total < 60) return total + 'm';
    var hours = Math.floor(total / 60), rest = total % 60;
    return rest ? hours + 'h ' + rest + 'm' : hours + 'h';
  }
  function defaultState() {
    return {
      subjects: [],
      settings: { dailyMinutes: 120, sessionMinutes: 40, startDate: todayKey(), mode: 'balanced', skipWeekends: false },
      progress: {},
      checked: {}
    };
  }
  function cleanSubject(raw) {
    if (!raw || !String(raw.name || '').trim()) return null;
    var name = String(raw.name).trim().slice(0, 60);
    var rawMinutes = raw.minutes != null ? raw.minutes : Number(raw.hours) * 60;
    var exam = String(raw.exam || '').slice(0, 10);
    return {
      name: name,
      topic: String(raw.topic || '').trim().slice(0, 60),
      exam: isDateKey(exam) ? exam : '',
      confidence: clampNumber(raw.confidence, 0, 100, 50),
      minutes: clampNumber(rawMinutes, 15, 1200, 180)
    };
  }
  function sanitiseState(raw) {
    var next = defaultState();
    if (!raw || typeof raw !== 'object') return next;
    var settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    next.settings.dailyMinutes = clampNumber(settings.dailyMinutes, 15, 600, 120);
    next.settings.sessionMinutes = clampNumber(settings.sessionMinutes, 15, 180, 40);
    next.settings.startDate = isDateKey(settings.startDate) ? settings.startDate : todayKey();
    next.settings.mode = ['balanced', 'exam-first', 'weak-first'].indexOf(settings.mode) !== -1 ? settings.mode : 'balanced';
    next.settings.skipWeekends = !!settings.skipWeekends;
    var seen = {};
    (Array.isArray(raw.subjects) ? raw.subjects : []).forEach(function (row) {
      if (next.subjects.length >= MAX) return;
      var subject = cleanSubject(row);
      if (!subject) return;
      var key = subject.name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      next.subjects.push(subject);
    });
    var progress = raw.progress && typeof raw.progress === 'object' ? raw.progress : {};
    next.subjects.forEach(function (subject) {
      var value = Number(progress[subject.name]);
      if (isFinite(value) && value > 0) next.progress[subject.name] = Math.min(subject.minutes, Math.round(value));
    });
    var checked = raw.checked && typeof raw.checked === 'object' ? raw.checked : {};
    Object.keys(checked).forEach(function (id) {
      if (id && checked[id]) next.checked[id] = true;
    });
    return next;
  }
  function loadState() {
    try {
      return sanitiseState(SH.storage.prefs.get(KEY, null));
    } catch (err) {
      return defaultState();
    }
  }
  function saveState() {
    try {
      SH.storage.prefs.set(KEY, {
        subjects: state.subjects,
        settings: state.settings,
        progress: state.progress,
        checked: state.checked
      });
    } catch (err) { /* storage may be unavailable in private modes */ }
  }
  function readSettings() {
    state.settings.dailyMinutes = clampNumber(T.number('swp-daily'), 15, 600, state.settings.dailyMinutes || 120);
    state.settings.sessionMinutes = clampNumber(T.number('swp-session'), 15, 180, state.settings.sessionMinutes || 40);
    var start = T.value('swp-start');
    state.settings.startDate = isDateKey(start) ? start : todayKey();
    var mode = T.value('swp-mode');
    state.settings.mode = ['balanced', 'exam-first', 'weak-first'].indexOf(mode) !== -1 ? mode : 'balanced';
    state.settings.skipWeekends = !!document.getElementById('swp-skip-weekends').checked;
  }
  function syncFormFromState() {
    document.getElementById('swp-daily').value = String(state.settings.dailyMinutes);
    document.getElementById('swp-session').value = String(state.settings.sessionMinutes);
    document.getElementById('swp-start').value = state.settings.startDate;
    document.getElementById('swp-mode').value = state.settings.mode;
    document.getElementById('swp-skip-weekends').checked = !!state.settings.skipWeekends;
    updateConfidenceOutput();
  }
  function updateConfidenceOutput() {
    var input = document.getElementById('swp-confidence');
    var output = document.getElementById('swp-confidence-out');
    if (input && output) output.textContent = input.value + '%';
  }
  function clearEditor() {
    ['swp-name', 'swp-topic', 'swp-exam'].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.value = '';
    });
    document.getElementById('swp-confidence').value = '50';
    document.getElementById('swp-minutes').value = '180';
    updateConfidenceOutput();
    document.getElementById('swp-add').textContent = 'Add subject';
    document.getElementById('swp-cancel').hidden = true;
    editing = -1;
  }
  function examText(subject) {
    if (!subject.exam) return 'No exam date';
    if (subject.examDays < 0) return 'Exam passed ' + Math.abs(subject.examDays) + 'd ago';
    if (subject.examDays === 0) return 'Exam today';
    return 'Exam in ' + subject.examDays + 'd - ' + subject.exam;
  }
  function stat(label, value) {
    return SH.el('div', { class: 'stat' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label })
    ]);
  }

  function renderRows() {
    var box = document.getElementById('swp-rows');
    box.textContent = '';
    document.getElementById('swp-count').textContent = state.subjects.length +
      (state.subjects.length === 1 ? ' subject' : ' subjects');
    if (!state.subjects.length) {
      box.appendChild(SH.el('p', { class: 'swp-empty', text: 'No subjects yet. Add one above or load the example.' }));
      return;
    }
    state.subjects.forEach(function (subject, index) {
      var edit = SH.el('button', { type: 'button', class: 'swp-row-btn', text: editing === index ? 'Editing' : 'Edit' });
      var remove = SH.el('button', { type: 'button', class: 'swp-row-btn swp-row-remove', text: 'Remove' });
      edit.addEventListener('click', function () { startEdit(index); });
      remove.addEventListener('click', function () { removeSubject(index); });
      var examDays = subject.exam ? C.daysBetween(todayKey(), subject.exam) : null;
      var row = SH.el('div', { class: 'swp-row' + (editing === index ? ' is-editing' : '') }, [
        SH.el('div', { class: 'swp-row-main' }, [
          SH.el('div', { class: 'swp-row-title' }, [
            SH.el('strong', { text: subject.name }),
            SH.el('span', { class: 'swp-chip', text: subject.confidence + '% confident' }),
            subject.exam ? SH.el('span', { class: 'swp-chip' + (examDays !== null && examDays <= 3 ? ' is-urgent' : ''), text: examText({ exam: subject.exam, examDays: examDays }) }) : null
          ]),
          SH.el('span', { class: 'swp-row-meta', text: (subject.topic ? subject.topic + ' / ' : '') + minutesText(subject.minutes) + ' target' })
        ]),
        SH.el('div', { class: 'swp-row-actions' }, [edit, remove])
      ]);
      box.appendChild(row);
    });
  }

  function startEdit(index) {
    var subject = state.subjects[index];
    if (!subject) return;
    editing = index;
    document.getElementById('swp-name').value = subject.name;
    document.getElementById('swp-topic').value = subject.topic;
    document.getElementById('swp-exam').value = subject.exam;
    document.getElementById('swp-confidence').value = String(subject.confidence);
    document.getElementById('swp-minutes').value = String(subject.minutes);
    updateConfidenceOutput();
    document.getElementById('swp-add').textContent = 'Save subject';
    document.getElementById('swp-cancel').hidden = false;
    renderRows();
    document.getElementById('swp-name').focus();
  }

  function removeCheckedFor(name) {
    var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    Object.keys(state.checked).forEach(function (id) {
      if (id.indexOf('|' + slug + '|') !== -1) delete state.checked[id];
    });
  }

  function removeSubject(index) {
    var subject = state.subjects[index];
    if (!subject) return;
    state.subjects.splice(index, 1);
    delete state.progress[subject.name];
    removeCheckedFor(subject.name);
    if (editing === index) clearEditor();
    else if (editing > index) editing--;
    saveState();
    renderRows();
    if (state.subjects.length) build(false);
    else renderEmpty();
    T.result('result', 'Subject removed', [{ label: 'Subject', value: subject.name }], 'The saved subject list on this device was updated.', 'success');
  }

  function addOrUpdateSubject() {
    var name = T.value('swp-name');
    var minutes = T.number('swp-minutes');
    if (!name) return T.error('result', 'Enter a subject name before adding it.');
    if (!isFinite(minutes) || minutes < 15 || minutes > 1200) return T.error('result', 'The target must be between 15 and 1,200 minutes for the cycle.');
    var duplicate = false;
    state.subjects.forEach(function (subject, index) {
      if (index !== editing && subject.name.toLowerCase() === name.toLowerCase()) duplicate = true;
    });
    if (duplicate) return T.error('result', 'That subject is already in the list. Edit the existing row instead.');
    var subject = cleanSubject({
      name: name,
      topic: T.value('swp-topic'),
      exam: T.value('swp-exam'),
      confidence: T.number('swp-confidence'),
      minutes: minutes
    });
    if (!subject) return T.error('result', 'Enter a valid subject name and target.');
    var wasEditing = editing >= 0;
    if (wasEditing) {
      var old = state.subjects[editing];
      if (old && old.name !== subject.name) {
        if (state.progress[old.name] != null) {
          state.progress[subject.name] = state.progress[old.name];
          delete state.progress[old.name];
        }
        removeCheckedFor(old.name);
      }
      state.subjects[editing] = subject;
    } else {
      if (state.subjects.length >= MAX) return T.error('result', 'This planner holds up to ' + MAX + ' subjects. Remove one before adding another.');
      state.subjects.push(subject);
    }
    saveState();
    clearEditor();
    renderRows();
    var plan = build(false);
    T.result('result', wasEditing ? 'Subject updated' : 'Subject added', [
      { label: 'Subject', value: subject.name },
      { label: 'Target', value: minutesText(subject.minutes) },
      { label: 'Blocks planned', value: plan ? String(plan.taskCount) : '0' }
    ], 'Saved on this device only. Check blocks off as you finish them.', 'success');
  }

  function renderEmpty() {
    lastPlan = null;
    var stats = document.getElementById('swp-stats');
    if (stats) stats.textContent = '';
    var report = document.getElementById('swp-report');
    if (report) report.hidden = true;
    var warnings = document.getElementById('swp-warnings');
    if (warnings) { warnings.textContent = ''; warnings.hidden = true; }
  }

  function renderStats(plan) {
    var box = document.getElementById('swp-stats');
    box.textContent = '';
    var today = null;
    plan.days.forEach(function (day) { if (day.isToday) today = day; });
    var todayLeft = today ? Math.max(0, today.plannedMinutes - today.completedMinutes) : 0;
    [
      ['Cycle target', minutesText(plan.targetMinutes)],
      ['Completed', plan.progressPercent + '%'],
      ['Remaining', minutesText(plan.remainingMinutes)],
      ['Today left', today ? minutesText(todayLeft) : 'No plan today'],
      ['Open blocks', String(plan.taskCount - plan.completedTaskCount)],
      ['Unplaced', plan.unplacedMinutes ? minutesText(plan.unplacedMinutes) : 'None']
    ].forEach(function (pair) { box.appendChild(stat(pair[0], pair[1])); });
  }

  function friendlyDate(key) {
    if (!key) return '';
    if (key === todayKey()) return 'today';
    try {
      return new Date(key + 'T12:00:00Z').toLocaleDateString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC'
      });
    } catch (err) { return key; }
  }

  function taskRow(task) {
    var checkbox = SH.el('input', { type: 'checkbox', 'data-task': task.id });
    checkbox.checked = !!task.done;
    checkbox.addEventListener('change', function () { toggleTask(task.id, checkbox.checked); });
    return SH.el('label', { class: 'swp-task' + (task.done ? ' is-done' : '') }, [
      checkbox,
      SH.el('span', { class: 'swp-task-body' }, [
        SH.el('strong', { text: task.label }),
        SH.el('span', { class: 'swp-task-meta', text: minutesText(task.minutes) + ' / ' + task.subject + ' / ' + task.kind })
      ])
    ]);
  }

  function renderToday(plan) {
    var today = null;
    plan.days.forEach(function (day) { if (day.isToday) today = day; });
    var next = plan.nextTask;
    var title, copy;
    if (next) {
      title = next.label;
      copy = next.subject + ' / ' + minutesText(next.minutes) + ' / ' + (next.date ? friendlyDate(next.date) : 'not placed');
    } else if (plan.remainingMinutes === 0) {
      title = 'Cycle complete';
      copy = 'Every target in this cycle is checked off. Reset progress or raise a target to keep going.';
    } else {
      title = 'No block fits yet';
      copy = 'The remaining work is larger than the available capacity. Increase daily minutes or reduce a target.';
    }
    document.getElementById('swp-today-title').textContent = title;
    document.getElementById('swp-next').textContent = copy;
    var pct = Math.max(0, Math.min(100, plan.progressPercent));
    var ring = document.getElementById('swp-ring');
    ring.style.setProperty('--pct', pct + '%');
    document.getElementById('swp-ring-label').textContent = Math.round(pct) + '%';

    var box = document.getElementById('swp-today-tasks');
    box.textContent = '';
    var openOnly = !!(document.getElementById('swp-open-only') && document.getElementById('swp-open-only').checked);
    var tasks = today && today.tasks.length ? today.tasks.slice() : [];
    if (openOnly) tasks = tasks.filter(function (task) { return !task.done; });
    if (!tasks.length && next && (!openOnly || !next.done)) tasks = [next];
    if (!tasks.length) {
      var message = openOnly && today && today.tasks.length ? 'All blocks for today are done.' : 'No open blocks in this cycle.';
      box.appendChild(SH.el('p', { class: 'swp-empty', text: message }));
      return;
    }
    tasks.forEach(function (task) { box.appendChild(taskRow(task)); });
  }

  function renderDays(plan) {
    var box = document.getElementById('swp-days');
    box.textContent = '';
    var openOnly = !!(document.getElementById('swp-open-only') && document.getElementById('swp-open-only').checked);
    plan.days.forEach(function (day) {
      var pct = day.capacityMinutes ? Math.min(100, Math.round(day.plannedMinutes / day.capacityMinutes * 100)) : 0;
      var visible = day.tasks.filter(function (task) { return !openOnly || !task.done; });
      var column = SH.el('div', {
        class: 'swp-day' + (day.isToday ? ' is-today' : '') + (day.plannedMinutes === 0 ? ' is-free' : '')
      });
      column.appendChild(SH.el('div', { class: 'swp-day-head' }, [
        SH.el('strong', { text: day.label + ' ' + Number(day.date.slice(8)) }),
        SH.el('span', { text: day.plannedMinutes ? minutesText(day.completedMinutes) + ' / ' + minutesText(day.plannedMinutes) : 'Free' })
      ]));
      column.appendChild(SH.el('span', { class: 'swp-day-date', text: day.date }));
      var bar = SH.el('div', { class: 'swp-day-bar' }, [SH.el('span')]);
      bar.firstChild.style.width = pct + '%';
      column.appendChild(bar);
      var tasks = SH.el('div', { class: 'swp-day-tasks' });
      if (!visible.length) {
        tasks.appendChild(SH.el('p', { class: 'swp-day-empty', text: day.tasks.length && openOnly ? 'All done' : 'No blocks' }));
      } else {
        visible.forEach(function (task) { tasks.appendChild(taskRow(task)); });
      }
      column.appendChild(tasks);
      box.appendChild(column);
    });
  }

  function renderProgress(plan) {
    var box = document.getElementById('swp-progress');
    box.textContent = '';
    plan.subjects.forEach(function (subject) {
      var row = SH.el('div', { class: 'swp-subject' + (subject.progressPercent >= 100 ? ' is-complete' : '') });
      row.appendChild(SH.el('div', { class: 'swp-subject-head' }, [
        SH.el('strong', { text: subject.name }),
        SH.el('span', { class: 'swp-status', text: subject.status })
      ]));
      row.appendChild(SH.el('div', { class: 'swp-subject-meta' }, [
        SH.el('span', { text: 'Confidence ' + subject.confidence + '%' }),
        SH.el('span', { text: examText(subject) }),
        SH.el('span', { text: minutesText(subject.doneMinutes) + ' / ' + minutesText(subject.targetMinutes) })
      ]));
      var bar = SH.el('div', { class: 'split-bar' }, [SH.el('span')]);
      bar.firstChild.style.width = Math.max(0, Math.min(100, subject.progressPercent)) + '%';
      row.appendChild(bar);
      box.appendChild(row);
    });
  }

  function renderWarnings(plan) {
    var box = document.getElementById('swp-warnings');
    box.textContent = '';
    if (!plan.warnings.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    plan.warnings.forEach(function (text) {
      box.appendChild(SH.el('div', { class: 'notice notice-warning' }, [SH.icon('info', 18), ' ' + text]));
    });
  }

  function renderPlan(plan) {
    var report = document.getElementById('swp-report');
    report.hidden = false;
    document.getElementById('swp-plan-meta').textContent = plan.startDate + ' to ' + plan.endDate +
      ' / ' + plan.daysCount + ' days / ' + plan.sessionMinutes + 'm blocks' + (plan.skipWeekends ? ' / weekends skipped' : '');
    renderStats(plan);
    renderToday(plan);
    renderDays(plan);
    renderProgress(plan);
    renderWarnings(plan);
  }

  function build(showResult) {
    readSettings();
    saveState();
    if (!state.subjects.length) {
      renderEmpty();
      if (showResult) T.error('result', 'Add at least one subject before building a workflow.');
      return null;
    }
    var plan = C.studyWorkflowPlan(state.subjects, {
      dailyMinutes: state.settings.dailyMinutes,
      sessionMinutes: state.settings.sessionMinutes,
      startDate: state.settings.startDate,
      mode: state.settings.mode,
      skipWeekends: state.settings.skipWeekends,
      progress: state.progress,
      checked: state.checked
    }, todayKey());
    if (!plan) {
      renderEmpty();
      if (showResult) T.error('result', 'The planner could not read those subjects. Check the names and targets.');
      return null;
    }
    lastPlan = plan;
    renderPlan(plan);
    if (showResult) {
      var note = plan.warnings.length ? plan.warnings[0] : 'The plan fits your capacity. Check blocks off as you finish them.';
      T.result('result', 'Workflow ready', [
        { label: 'Subjects', value: String(plan.subjects.length) },
        { label: 'Blocks', value: String(plan.taskCount) },
        { label: 'Planned', value: minutesText(plan.plannedMinutes) },
        { label: 'Progress', value: plan.progressPercent + '%' }
      ], note, 'success');
    }
    return plan;
  }

  function findTask(id) {
    var found = null;
    if (lastPlan) lastPlan.tasks.forEach(function (task) { if (task.id === id) found = task; });
    return found;
  }

  function toggleTask(id, checked) {
    if (checked) state.checked[id] = true;
    else delete state.checked[id];
    saveState();
    var task = findTask(id);
    var plan = build(false);
    T.result('result', checked ? 'Block completed' : 'Block reopened', [
      { label: 'Block', value: task ? task.label : 'Study block' },
      { label: 'Minutes', value: task ? minutesText(task.minutes) : '-' },
      { label: 'Cycle progress', value: plan ? plan.progressPercent + '%' : '0%' }
    ], 'Progress is saved on this device only.', 'success');
  }

  function loadExample() {
    var now = new Date();
    state = defaultState();
    state.settings = { dailyMinutes: 120, sessionMinutes: 40, startDate: todayKey(), mode: 'balanced', skipWeekends: false };
    state.subjects = [
      { name: 'Biology', topic: 'Cell division', exam: C.isoDay(new Date(now.getTime() + 4 * 86400000)), confidence: 40, minutes: 180 },
      { name: 'Maths', topic: 'Algebra', exam: '', confidence: 65, minutes: 120 },
      { name: 'English', topic: 'Essay structure', exam: C.isoDay(new Date(now.getTime() + 9 * 86400000)), confidence: 80, minutes: 90 }
    ];
    state.progress = {};
    state.checked = {};
    editing = -1;
    clearEditor();
    saveState();
    syncFormFromState();
    renderRows();
    var plan = build(false);
    T.result('result', 'Example workflow loaded', [
      { label: 'Subjects', value: '3' },
      { label: 'Cycle target', value: minutesText(plan ? plan.targetMinutes : 390) },
      { label: 'Blocks', value: String(plan ? plan.taskCount : 0) }
    ], 'Check a block off, then try Replan remaining to see the unfinished work move forward.', 'success');
  }

  function clearAll() {
    state = defaultState();
    lastPlan = null;
    editing = -1;
    clearEditor();
    saveState();
    syncFormFromState();
    renderRows();
    renderEmpty();
    T.result('result', 'Plan cleared', [{ label: 'Saved subjects', value: '0' }], 'This tool\'s saved subjects and progress were removed from this device.', 'success');
  }

  function replan() {
    if (!lastPlan) return T.error('result', 'Build a workflow before replanning.');
    var moved = 0;
    var bySubject = {};
    lastPlan.tasks.forEach(function (task) {
      if (!task.done) return;
      bySubject[task.subject] = (bySubject[task.subject] || 0) + task.minutes;
    });
    Object.keys(bySubject).forEach(function (name) {
      var subject = null;
      state.subjects.forEach(function (item) { if (item.name === name) subject = item; });
      if (!subject) return;
      var current = Number(state.progress[name]) || 0;
      state.progress[name] = Math.min(subject.minutes, current + bySubject[name]);
      moved += bySubject[name];
    });
    state.checked = {};
    state.settings.startDate = todayKey();
    saveState();
    syncFormFromState();
    var plan = build(false);
    if (!plan) return T.error('result', 'The remaining work could not be replanned. Check your subjects and capacity.');
    T.result('result', 'Remaining work replanned', [
      { label: 'Carried forward', value: minutesText(moved) },
      { label: 'Cycle progress', value: plan.progressPercent + '%' },
      { label: 'Next cycle', value: plan.startDate + ' to ' + plan.endDate }
    ], 'Completed minutes stay counted. Only unfinished work is scheduled in the new cycle.', 'success');
  }

  function resetProgress() {
    state.progress = {};
    state.checked = {};
    state.settings.startDate = todayKey();
    saveState();
    syncFormFromState();
    var plan = build(false);
    T.result('result', 'Progress reset', [
      { label: 'Subjects kept', value: String(state.subjects.length) },
      { label: 'Cycle target', value: minutesText(plan ? plan.targetMinutes : 0) }
    ], 'Completion marks were cleared on this device; your subjects and targets were kept.', 'success');
  }

  function clearCheckmarks() {
    if (!lastPlan) return T.error('result', 'Build a workflow before clearing checkmarks.');
    var count = Object.keys(state.checked).length;
    state.checked = {};
    saveState();
    var plan = build(false);
    T.result('result', 'Checkmarks cleared', [
      { label: 'Blocks reopened', value: String(count) },
      { label: 'Cycle progress', value: plan ? plan.progressPercent + '%' : '0%' }
    ], 'Completed checkmarks were cleared. Carried progress from earlier replans was kept.', 'success');
  }

  function csvCell(value) {
    var text = String(value == null ? '' : value);
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function markTodayDone() {
    if (!lastPlan) return T.error('result', 'Build a workflow before marking today done.');
    var today = null;
    lastPlan.days.forEach(function (day) { if (day.isToday) today = day; });
    if (!today || !today.tasks.length) return T.error('result', 'There are no planned blocks for today.');
    var changed = 0;
    today.tasks.forEach(function (task) {
      if (task.done) return;
      state.checked[task.id] = true;
      changed++;
    });
    if (!changed) {
      T.result('result', 'Today already done', [{ label: 'Completed blocks', value: String(today.tasks.length) }], 'All blocks scheduled for today are already checked off.', 'success');
      return;
    }
    saveState();
    var plan = build(false);
    T.result('result', 'Today marked done', [
      { label: 'Blocks completed', value: String(changed) },
      { label: 'Cycle progress', value: plan ? plan.progressPercent + '%' : '0%' }
    ], 'Progress is saved on this device only.', 'success');
  }

  function copyPlan() {
    if (!lastPlan) return T.error('result', 'Build a workflow before copying it.');
    var lines = [
      'Study Workflow Planner',
      'Cycle: ' + lastPlan.startDate + ' to ' + lastPlan.endDate,
      'Progress: ' + lastPlan.progressPercent + '% (' + minutesText(lastPlan.doneMinutes) + ' of ' + minutesText(lastPlan.targetMinutes) + ')',
      ''
    ];
    if (lastPlan.nextTask) {
      lines.push('Next focus: ' + lastPlan.nextTask.label + ' (' + lastPlan.nextTask.subject + ', ' + minutesText(lastPlan.nextTask.minutes) + ', ' + friendlyDate(lastPlan.nextTask.date) + ')');
      lines.push('');
    }
    lastPlan.days.forEach(function (day) {
      lines.push(day.label + ' ' + day.date + (day.isToday ? ' (today)' : '') + ' - ' + (day.plannedMinutes ? minutesText(day.plannedMinutes) : 'Free'));
      if (!day.tasks.length) {
        lines.push('  - No blocks');
      } else {
        day.tasks.forEach(function (task) {
          lines.push('  - [' + (task.done ? 'x' : ' ') + '] ' + task.label + ' (' + task.subject + ', ' + minutesText(task.minutes) + ')');
        });
      }
    });
    if (lastPlan.warnings.length) {
      lines.push('');
      lines.push('Notes:');
      lastPlan.warnings.forEach(function (warning) { lines.push('- ' + warning); });
    }
    T.copyText(lines.join('\n'), document.getElementById('swp-copy'));
    T.result('result', 'Plan copied', [
      { label: 'Days', value: String(lastPlan.daysCount) },
      { label: 'Blocks', value: String(lastPlan.taskCount) }
    ], 'The plan summary was copied to your clipboard.', 'success');
  }

  function icsStamp(date) {
    function p(n) { return String(n).padStart(2, '0'); }
    return date.getUTCFullYear() + p(date.getUTCMonth() + 1) + p(date.getUTCDate()) +
      'T' + p(date.getUTCHours()) + p(date.getUTCMinutes()) + p(date.getUTCSeconds()) + 'Z';
  }
  function icsText(value) {
    return String(value || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }
  function exportIcs() {
    if (!lastPlan) return T.error('result', 'Build a workflow before exporting a calendar file.');
    var stamp = icsStamp(new Date());
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//StudentHub//Study Workflow Planner//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];
    var count = 0;
    lastPlan.days.forEach(function (day) {
      var cursor = 9 * 60;
      day.tasks.forEach(function (task) {
        var startH = Math.floor(cursor / 60), startM = cursor % 60;
        var endMin = cursor + task.minutes;
        var endH = Math.floor(endMin / 60), endM = endMin % 60;
        function dt(h, m) {
          return day.date.replace(/-/g, '') + 'T' + String(h).padStart(2, '0') + String(m).padStart(2, '0') + '00';
        }
        lines.push('BEGIN:VEVENT');
        lines.push('UID:' + icsText(task.id) + '@studenthub');
        lines.push('DTSTAMP:' + stamp);
        lines.push('DTSTART:' + dt(startH, startM));
        lines.push('DTEND:' + dt(endH, endM));
        lines.push('SUMMARY:' + icsText(task.subject + ': ' + task.label));
        lines.push('DESCRIPTION:' + icsText(task.kind + ' | ' + minutesText(task.minutes) + ' | Confidence ' + task.confidence + '%'));
        lines.push('STATUS:' + (task.done ? 'COMPLETED' : 'CONFIRMED'));
        lines.push('END:VEVENT');
        cursor = endMin;
        count++;
      });
    });
    lines.push('END:VCALENDAR');
    var url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    var link = SH.el('a', { href: url, download: 'studenthub-study-workflow.ics' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.result('result', 'Calendar exported', [
      { label: 'Blocks', value: String(count) },
      { label: 'Starts at', value: '09:00 each day' }
    ], 'The .ics file was downloaded to your device. Blocks start at 09:00 local time and follow your planned lengths.', 'success');
  }

  function exportCsv() {
    if (!lastPlan) return T.error('result', 'Build a workflow before exporting it.');
    var tasks = lastPlan.tasks.slice().sort(function (a, b) {
      return String(a.date || '9999-99-99').localeCompare(String(b.date || '9999-99-99')) ||
        a.subject.localeCompare(b.subject) || a.minutes - b.minutes;
    });
    var csv = 'Date,Day,Subject,Focus,Type,Minutes,Done\n';
    csv += tasks.map(function (task) {
      return [task.date || '', task.day || '', task.subject, task.label, task.kind, task.minutes, task.done ? 'yes' : 'no']
        .map(csvCell).join(',');
    }).join('\n');
    var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    var link = SH.el('a', { href: url, download: 'studenthub-study-workflow.csv' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.result('result', 'CSV exported', [
      { label: 'Blocks', value: String(tasks.length) },
      { label: 'Subjects', value: String(state.subjects.length) }
    ], 'The file was downloaded to your device.', 'success');
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('study-workflow-planner');
    state = loadState();
    syncFormFromState();
    renderRows();
    if (state.subjects.length) build(false);
    else renderEmpty();

    document.getElementById('swp-confidence').addEventListener('input', updateConfidenceOutput);
    document.getElementById('swp-add').addEventListener('click', addOrUpdateSubject);
    document.getElementById('swp-cancel').addEventListener('click', function () {
      clearEditor();
      renderRows();
    });
    document.getElementById('swp-demo').addEventListener('click', loadExample);
    document.getElementById('swp-clear').addEventListener('click', clearAll);
    document.getElementById('swp-mark-today').addEventListener('click', markTodayDone);
    document.getElementById('swp-replan').addEventListener('click', replan);
    document.getElementById('swp-reset').addEventListener('click', resetProgress);
    document.getElementById('swp-uncheck').addEventListener('click', clearCheckmarks);
    document.getElementById('swp-copy').addEventListener('click', copyPlan);
    document.getElementById('swp-ics').addEventListener('click', exportIcs);
    document.getElementById('swp-csv').addEventListener('click', exportCsv);
    document.getElementById('swp-print').addEventListener('click', function () { window.print(); });
    document.getElementById('swp-open-only').addEventListener('change', function () {
      if (lastPlan) renderPlan(lastPlan);
    });
    ['swp-daily', 'swp-session', 'swp-start', 'swp-mode', 'swp-skip-weekends'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', function () {
        readSettings();
        saveState();
      });
    });
    document.getElementById('study-workflow-planner-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });
  });
})();
