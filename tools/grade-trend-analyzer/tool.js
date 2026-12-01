/* Grade Trend Analyzer: local marks history with charts and a simple forecast.
   Entries stay in this browser's LocalStorage through the generic prefs API;
   nothing is uploaded and no external library is used. */
(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool;
  var KEY = 'gradeTrendEntries';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var MAX = 100;
  var entries = [];

  function isValid(entry) {
    return entry && typeof entry.subject === 'string' && entry.subject.length > 0 &&
      typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
      isFinite(Number(entry.score)) && isFinite(Number(entry.total)) && Number(entry.total) > 0;
  }
  function pct(entry) {
    return Number(entry.score) / Number(entry.total) * 100;
  }
  function sorted() {
    return entries.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return Number(a.id) - Number(b.id);
    });
  }
  function load() {
    try {
      var value = SH.storage.prefs.get(KEY, []);
      entries = Array.isArray(value) ? value.filter(isValid).slice(-MAX) : [];
    } catch (err) { entries = []; }
    render();
  }
  function save() {
    try { SH.storage.prefs.set(KEY, entries.slice(-MAX)); } catch (err) { /* private mode */ }
  }
  function stat(label, value) {
    return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
  }
  function svgNode(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'text') node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    return node;
  }
  function isoDay(offset) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function csvCell(value) {
    var text = String(value);
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function renderStats(list) {
    var box = document.getElementById('gt-stats');
    box.textContent = '';
    if (!list.length) {
      box.appendChild(SH.el('p', { class: 'field-hint', text: 'No saved results yet. Add a mark or load the example.' }));
      return;
    }
    var values = list.map(pct);
    var avg = values.reduce(function (a, b) { return a + b; }, 0) / values.length;
    var latest = values[values.length - 1];
    var best = Math.max.apply(null, values);
    var change = list.length > 1 ? latest - values[0] : 0;
    [
      ['Results saved', String(list.length)],
      ['Average', T.fmt(avg, 1) + '%'],
      ['Latest', T.fmt(latest, 1) + '%'],
      ['Best', T.fmt(best, 1) + '%'],
      ['First to latest', (change >= 0 ? '+' : '') + T.fmt(change, 1) + ' pts']
    ].forEach(function (pair) { box.appendChild(stat(pair[0], pair[1])); });
  }

  function renderTrend(list) {
    var box = document.getElementById('gt-trend');
    box.textContent = '';
    if (!list.length) {
      box.appendChild(SH.el('p', { class: 'field-hint', text: 'The trend line appears after you add a result.' }));
      return;
    }
    var svg = svgNode('svg', {
      viewBox: '0 0 320 120', width: '100%', height: '140', role: 'img',
      'aria-label': 'Marks trend for ' + list.length + ' saved results'
    });
    svg.style.maxWidth = '100%';
    [0, 50, 100].forEach(function (value) {
      var y = 105 - value / 100 * 80;
      svg.appendChild(svgNode('line', { x1: '28', y1: String(y), x2: '310', y2: String(y), stroke: 'currentColor', 'stroke-opacity': '.18' }));
      svg.appendChild(svgNode('text', { x: '2', y: String(y + 4), fill: 'currentColor', 'font-size': '9', text: String(value) }));
    });
    var count = list.length;
    var points = list.map(function (entry, i) {
      var x = count === 1 ? 170 : 28 + i * (282 / (count - 1));
      var y = 105 - Math.max(0, Math.min(100, pct(entry))) / 100 * 80;
      return [x, y];
    });
    svg.appendChild(svgNode('polyline', {
      points: points.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '),
      fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
    }));
    points.forEach(function (point, i) {
      var dot = svgNode('circle', { cx: point[0].toFixed(1), cy: point[1].toFixed(1), r: '3.5', fill: 'currentColor' });
      dot.appendChild(svgNode('title', { text: list[i].date + ': ' + T.fmt(pct(list[i]), 1) + '% in ' + list[i].subject }));
      svg.appendChild(dot);
    });
    box.appendChild(svg);
    box.appendChild(SH.el('p', { class: 'field-hint', text: 'Vertical scale is percent. Points are joined in date order.' }));
  }

  function renderSubjects() {
    var box = document.getElementById('gt-subjects');
    box.textContent = '';
    var groups = {};
    entries.forEach(function (entry) {
      var name = entry.subject.trim();
      if (!groups[name]) groups[name] = { score: 0, total: 0 };
      groups[name].score += Number(entry.score);
      groups[name].total += Number(entry.total);
    });
    var names = Object.keys(groups).sort(function (a, b) {
      return groups[b].score / groups[b].total - groups[a].score / groups[a].total;
    });
    if (!names.length) {
      box.appendChild(SH.el('p', { class: 'field-hint', text: 'Subject averages appear after the first result.' }));
      return;
    }
    var max = Math.max.apply(null, names.map(function (name) { return groups[name].score / groups[name].total * 100; }));
    names.forEach(function (name) {
      var average = groups[name].score / groups[name].total * 100;
      var row = SH.el('div', { class: 'breakdown-row' }, [
        SH.el('span', { text: name }),
        SH.el('div', { class: 'split-bar' }, [SH.el('span', { style: 'width:' + Math.round(average / max * 100) + '%' })]),
        SH.el('strong', { text: T.fmt(average, 1) + '%' })
      ]);
      row.title = T.fmt(groups[name].score, 2) + ' / ' + T.fmt(groups[name].total, 2) + ' marks combined';
      box.appendChild(row);
    });
  }

  function renderForecast(list) {
    var box = document.getElementById('gt-forecast');
    box.textContent = '';
    if (list.length < 2) {
      box.appendChild(SH.el('p', { class: 'field-hint', text: 'Add at least two results to see a forecast.' }));
      return;
    }
    var recent = list.slice(-8);
    var n = recent.length, sx = 0, sy = 0, sxy = 0, sxx = 0;
    recent.forEach(function (entry, i) {
      var y = pct(entry);
      sx += i; sy += y; sxy += i * y; sxx += i * i;
    });
    var denominator = n * sxx - sx * sx;
    var slope = denominator === 0 ? 0 : (n * sxy - sx * sy) / denominator;
    var intercept = (sy - slope * sx) / n;
    var projected = Math.max(0, Math.min(100, intercept + slope * n));
    var direction = slope > 0.1 ? 'rising' : slope < -0.1 ? 'falling' : 'steady';
    box.appendChild(SH.el('p', {
      class: 'field-hint',
      text: 'Recent direction: ' + direction + '. A straight-line estimate for the next result is ' + T.fmt(projected, 1) + '%, based on the newest ' + n + ' entries. Use it to spot direction, not as a guaranteed mark.'
    }));
  }

  function renderRows(list) {
    var body = document.getElementById('gt-rows');
    body.textContent = '';
    if (!list.length) {
      var empty = SH.el('tr', {}, [SH.el('td', { colspan: '5', class: 'field-hint', text: 'No saved results yet.' })]);
      body.appendChild(empty);
      return;
    }
    list.slice().reverse().forEach(function (entry) {
      var remove = SH.el('button', {
        type: 'button', class: 'btn btn-secondary btn-small',
        'aria-label': 'Remove ' + entry.subject + ' result from ' + entry.date
      }, ['Remove']);
      remove.addEventListener('click', function () {
        entries = entries.filter(function (row) { return String(row.id) !== String(entry.id); });
        save(); render();
        T.result('result', 'Result removed', [
          { label: 'Subject', value: entry.subject },
          { label: 'Saved results now', value: String(entries.length) }
        ], 'The entry was removed from this browser.', 'success');
      });
      body.appendChild(SH.el('tr', {}, [
        SH.el('td', { text: entry.date }),
        SH.el('td', { text: entry.subject }),
        SH.el('td', { text: T.fmt(entry.score, 2) + ' / ' + T.fmt(entry.total, 2) }),
        SH.el('td', { text: T.fmt(pct(entry), 1) + '%' }),
        SH.el('td', {}, [remove])
      ]));
    });
  }

  function render() {
    var list = sorted();
    renderStats(list);
    renderTrend(list);
    renderSubjects();
    renderForecast(list);
    renderRows(list);
  }

  function addResult() {
    var subject = T.value('gt-subject');
    var score = T.number('gt-score');
    var total = T.number('gt-total');
    var date = T.value('gt-date');
    if (!subject) return T.error('result', 'Enter a subject name.');
    if (!isFinite(score) || score < 0) return T.error('result', 'Enter marks obtained of zero or more.');
    if (!isFinite(total) || total <= 0) return T.error('result', 'Total marks must be greater than zero.');
    if (score > total) return T.error('result', 'Marks obtained cannot be greater than total marks.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return T.error('result', 'Choose a valid date.');
    entries.push({
      id: Date.now() + Math.random(),
      subject: subject.slice(0, 60),
      score: score,
      total: total,
      date: date
    });
    if (entries.length > MAX) entries = entries.slice(-MAX);
    save(); render();
    document.getElementById('gt-subject').value = '';
    document.getElementById('gt-score').value = '';
    T.result('result', 'Result added', [
      { label: 'Subject', value: subject.slice(0, 60) },
      { label: 'Percent', value: T.fmt(score / total * 100, 1) + '%' },
      { label: 'Saved results', value: String(entries.length) }
    ], 'Stored on this device only.', 'success');
  }

  function exportCsv() {
    if (!entries.length) return T.error('result', 'There are no saved results to export.');
    var csv = 'Date,Subject,Marks,Total,Percent\n' + sorted().map(function (entry) {
      return [entry.date, csvCell(entry.subject), entry.score, entry.total, pct(entry).toFixed(2)].join(',');
    }).join('\n');
    var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    var link = SH.el('a', { href: url, download: 'studenthub-grade-trend-analyzer.csv' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.result('result', 'CSV exported', [{ label: 'Rows', value: String(entries.length) }], 'The file was downloaded to your device.', 'success');
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('grade-trend-analyzer');
    document.getElementById('gt-date').value = isoDay(0);
    load();
    document.getElementById('gt-add').addEventListener('click', addResult);
    document.getElementById('gt-demo').addEventListener('click', function () {
      entries = [
        { id: 1, subject: 'Mathematics', score: 68, total: 100, date: isoDay(-28) },
        { id: 2, subject: 'Biology', score: 42, total: 50, date: isoDay(-21) },
        { id: 3, subject: 'Mathematics', score: 76, total: 100, date: isoDay(-14) },
        { id: 4, subject: 'English', score: 88, total: 100, date: isoDay(-7) },
        { id: 5, subject: 'Mathematics', score: 82, total: 100, date: isoDay(0) }
      ];
      save(); render();
      T.result('result', 'Example loaded', [
        { label: 'Results', value: String(entries.length) },
        { label: 'Subjects', value: '3' }
      ], 'Replace these entries by adding your own marks.', 'success');
    });
    document.getElementById('gt-export').addEventListener('click', exportCsv);
    document.getElementById('gt-clear').addEventListener('click', function () {
      if (!entries.length) return T.error('result', 'There are no saved results to clear.');
      var count = entries.length;
      entries = [];
      save(); render();
      T.result('result', 'Saved results cleared', [{ label: 'Entries removed', value: String(count) }], 'This device no longer holds those marks.', 'success');
    });
    document.getElementById('grade-trend-analyzer-form').addEventListener('submit', function (event) {
      event.preventDefault();
      addResult();
    });
  });
})();
