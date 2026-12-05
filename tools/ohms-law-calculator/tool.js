(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;
  var lastReport = '';

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    return T.fmt(n, 6);
  }

  function unit(value, suffix) {
    return fmt(value) + ' ' + suffix;
  }

  function readValues() {
    var ids = { v: 'ol-voltage', i: 'ol-current', r: 'ol-resistance', p: 'ol-power' };
    var values = {};
    var supplied = {};
    for (var key in ids) {
      var raw = T.value(ids[key]);
      if (raw === '') {
        values[key] = null;
        supplied[key] = false;
      } else {
        var number = Number(raw);
        if (!isFinite(number) || number < 0) return { error: 'Enter zero or a positive number for each value you fill in.' };
        values[key] = number;
        supplied[key] = true;
      }
    }
    return { values: values, supplied: supplied };
  }

  function metric(label, value, note) {
    return SH.el('div', { class: 'readability-metric' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label }),
      SH.el('small', { text: note })
    ]);
  }

  function solve(values, supplied) {
    var v = values.v;
    var i = values.i;
    var r = values.r;
    var p = values.p;
    var formulas = [];
    var pair;

    if (supplied.v && supplied.i) {
      if (i === 0) return { error: 'Current is zero, so resistance cannot be calculated from V and I. Enter R or P instead.' };
      r = v / i;
      p = v * i;
      pair = 'Voltage and current';
      formulas = ['R = V / I', 'P = V x I'];
    } else if (supplied.v && supplied.r) {
      if (r === 0) return { error: 'Resistance is zero, so current cannot be calculated from V and R. Enter I or P instead.' };
      i = v / r;
      p = v * v / r;
      pair = 'Voltage and resistance';
      formulas = ['I = V / R', 'P = V x V / R'];
    } else if (supplied.v && supplied.p) {
      if (v === 0) return { error: 'Voltage is zero, so current cannot be calculated from V and P. Enter I or R instead.' };
      i = p / v;
      r = v * v / p;
      pair = 'Voltage and power';
      formulas = ['I = P / V', 'R = V x V / P'];
    } else if (supplied.i && supplied.r) {
      v = i * r;
      p = i * i * r;
      pair = 'Current and resistance';
      formulas = ['V = I x R', 'P = I x I x R'];
    } else if (supplied.i && supplied.p) {
      if (i === 0) return { error: 'Current is zero, so voltage cannot be calculated from I and P. Enter V or R instead.' };
      v = p / i;
      r = p / (i * i);
      pair = 'Current and power';
      formulas = ['V = P / I', 'R = P / (I x I)'];
    } else if (supplied.r && supplied.p) {
      if (r === 0) return { error: 'Resistance is zero, so power cannot be calculated from R and P. Enter V or I instead.' };
      v = Math.sqrt(p * r);
      i = Math.sqrt(p / r);
      pair = 'Resistance and power';
      formulas = ['V = square root of (P x R)', 'I = square root of (P / R)'];
    } else {
      return { error: 'Enter at least two of voltage, current, resistance and power.' };
    }

    if (![v, i, r, p].every(function (n) { return isFinite(n) && n >= 0; })) {
      return { error: 'The supplied values do not produce a finite circuit. Check the numbers.' };
    }

    var checks = [];
    var computed = { v: v, i: i, r: r, p: p };
    Object.keys(supplied).forEach(function (key) {
      if (!supplied[key]) return;
      var original = values[key];
      var difference = Math.abs(original - computed[key]);
      var tolerance = Math.max(1e-7, Math.abs(computed[key]) * 1e-6);
      if (difference > tolerance) checks.push(key);
    });

    return { v: v, i: i, r: r, p: p, pair: pair, formulas: formulas, inconsistent: checks };
  }

  function render(result) {
    var box = document.getElementById('result');
    box.textContent = '';
    box.hidden = false;
    box.setAttribute('data-tone', result.inconsistent.length ? 'error' : 'normal');

    var card = SH.el('div', { class: 'result-card readability-card seo-card ohms-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: 'Circuit result' }),
      SH.el('span', { class: 'readability-badge', text: result.pair })
    ]));

    card.appendChild(SH.el('div', { class: 'readability-grid' }, [
      metric('Voltage', unit(result.v, 'V'), 'Potential difference'),
      metric('Current', unit(result.i, 'A'), 'Flow of charge'),
      metric('Resistance', unit(result.r, 'ohm'), 'Opposition to current'),
      metric('Power', unit(result.p, 'W'), 'Energy per second')
    ]));

    var list = SH.el('dl', { class: 'result-list' });
    result.formulas.forEach(function (formula) {
      list.appendChild(SH.el('dt', { text: 'Formula used' }));
      list.appendChild(SH.el('dd', { text: formula }));
    });
    list.appendChild(SH.el('dt', { text: 'Solution' }));
    list.appendChild(SH.el('dd', { text: 'V = ' + fmt(result.v) + ' V, I = ' + fmt(result.i) + ' A, R = ' + fmt(result.r) + ' ohm, P = ' + fmt(result.p) + ' W' }));
    card.appendChild(SH.el('section', { class: 'readability-insights' }, [
      SH.el('h4', { text: 'How this was solved' }),
      list
    ]));

    if (result.inconsistent.length) {
      var names = { v: 'voltage', i: 'current', r: 'resistance', p: 'power' };
      card.appendChild(SH.el('p', { class: 'result-note', text: 'Warning: the supplied ' + result.inconsistent.map(function (key) { return names[key]; }).join(', ') + ' do not match the calculated circuit. Check the entries before using these values.' }));
    } else {
      card.appendChild(SH.el('p', { class: 'result-note', text: 'All supplied values agree with the formulas. This is a simple DC resistance model, not an AC impedance or component-tolerance analysis.' }));
    }
    box.appendChild(card);

    lastReport = [
      'Circuit result',
      'Known pair: ' + result.pair,
      'Voltage: ' + unit(result.v, 'V'),
      'Current: ' + unit(result.i, 'A'),
      'Resistance: ' + unit(result.r, 'ohm'),
      'Power: ' + unit(result.p, 'W'),
      'Formulas: ' + result.formulas.join('; '),
      result.inconsistent.length ? 'Consistency: check the supplied values' : 'Consistency: all supplied values agree'
    ].join('\n');

    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'ohms-law-calculator' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('ohms-law-calculator');
    var form = document.getElementById('ohms-law-calculator-form');
    var copyButton = document.getElementById('ol-copy');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var read = readValues();
      if (read.error) return T.error('result', read.error);
      var result = solve(read.values, read.supplied);
      if (result.error) return T.error('result', result.error);
      render(result);
    });

    copyButton.addEventListener('click', function () {
      if (!lastReport) form.requestSubmit();
      if (lastReport) T.copyText(lastReport, copyButton);
    });
  });
})();
