(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;
  var lastReport = '';

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    return T.fmt(n, 6);
  }

  function pct(n) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    return T.fmt(n * 100, 2) + '%';
  }

  function combination(n, r) {
    if (r < 0 || r > n) return null;
    r = Math.min(r, n - r);
    var out = 1;
    for (var i = 1; i <= r; i++) out = out * (n - r + i) / i;
    return Math.round(out);
  }

  function permutation(n, r) {
    if (r < 0 || r > n) return null;
    var out = 1;
    for (var i = 0; i < r; i++) out *= n - i;
    return out;
  }

  function metric(label, value, note) {
    return SH.el('div', { class: 'readability-metric' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label }),
      SH.el('small', { text: note })
    ]);
  }

  function range(value) {
    return typeof value === 'number' && isFinite(value) && value >= 0 && value <= 1;
  }

  function syncControls() {
    var mode = document.getElementById('pb-mode').value;
    document.getElementById('pb-intersection-field').hidden = mode !== 'custom';
  }

  function analyze() {
    var pa = T.number('pb-a');
    var pb = T.number('pb-b');
    if (!range(pa) || !range(pb)) {
      return { error: 'Enter both probabilities as decimals from 0 to 1, for example 0.5.' };
    }

    var mode = document.getElementById('pb-mode').value;
    var intersection;
    if (mode === 'independent') intersection = pa * pb;
    else if (mode === 'exclusive') intersection = 0;
    else {
      intersection = T.number('pb-intersection');
      if (!range(intersection)) return { error: 'Enter the custom intersection as a decimal from 0 to 1.' };
      if (intersection > Math.min(pa, pb) + 1e-12) {
        return { error: 'The intersection cannot be larger than P(A) or P(B).' };
      }
    }

    var union = pa + pb - intersection;
    if (union > 1 + 1e-9) {
      return { error: 'These values produce a union above 1. Check the probabilities or the intersection.' };
    }

    var exactlyOne = pa + pb - 2 * intersection;
    var neither = 1 - union;
    var aGivenB = pb > 0 ? intersection / pb : null;
    var bGivenA = pa > 0 ? intersection / pa : null;

    var nRaw = T.value('pb-n');
    var rRaw = T.value('pb-r');
    var combo = null;
    var perm = null;
    if (nRaw || rRaw) {
      if (!nRaw || !rRaw) return { error: 'Enter both n and r for combinations and permutations, or leave both blank.' };
      var n = Number(nRaw);
      var r = Number(rRaw);
      if (!isFinite(n) || !isFinite(r) || n < 0 || r < 0 || Math.floor(n) !== n || Math.floor(r) !== r) {
        return { error: 'n and r must be whole numbers of zero or more.' };
      }
      if (r > n) return { error: 'r cannot be larger than n.' };
      combo = combination(n, r);
      perm = permutation(n, r);
      if (combo === null || perm === null || !isFinite(perm)) return { error: 'The combination is too large to display. Try smaller values.' };
    }

    return {
      pa: pa, pb: pb, mode: mode, intersection: intersection, union: union,
      exactlyOne: exactlyOne, neither: neither, aGivenB: aGivenB, bGivenA: bGivenA,
      n: nRaw ? Number(nRaw) : null, r: rRaw ? Number(rRaw) : null, combo: combo, perm: perm
    };
  }

  function render(result) {
    var box = document.getElementById('result');
    box.textContent = '';
    box.hidden = false;
    box.setAttribute('data-tone', 'normal');

    var modeLabel = result.mode === 'independent' ? 'Independent' : result.mode === 'exclusive' ? 'Mutually exclusive' : 'Custom intersection';
    var card = SH.el('div', { class: 'result-card readability-card seo-card probability-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: 'Probability report' }),
      SH.el('span', { class: 'readability-badge', text: modeLabel })
    ]));

    card.appendChild(SH.el('div', { class: 'readability-grid' }, [
      metric('P(A or B)', pct(result.union), 'At least one event'),
      metric('P(A and B)', pct(result.intersection), 'Both events together'),
      metric('P(A | B)', result.aGivenB === null ? 'n/a' : pct(result.aGivenB), 'A given B'),
      metric('Exactly one', pct(result.exactlyOne), 'One event, not both')
    ]));

    var rows = [
      ['P(A)', pct(result.pa)],
      ['P(B)', pct(result.pb)],
      ['P(not A)', pct(1 - result.pa)],
      ['P(not B)', pct(1 - result.pb)],
      ['P(A and B)', pct(result.intersection)],
      ['P(A or B)', pct(result.union)],
      ['P(A only)', pct(result.pa - result.intersection)],
      ['P(B only)', pct(result.pb - result.intersection)],
      ['P(exactly one)', pct(result.exactlyOne)],
      ['P(neither)', pct(result.neither)],
      ['P(A | B)', result.aGivenB === null ? 'n/a (P(B) is zero)' : pct(result.aGivenB)],
      ['P(B | A)', result.bGivenA === null ? 'n/a (P(A) is zero)' : pct(result.bGivenA)]
    ];
    var list = SH.el('dl', { class: 'result-list probability-list' });
    rows.forEach(function (row) {
      list.appendChild(SH.el('dt', { text: row[0] }));
      list.appendChild(SH.el('dd', { text: row[1] }));
    });
    card.appendChild(SH.el('section', { class: 'readability-insights' }, [
      SH.el('h4', { text: 'All probabilities' }),
      list
    ]));

    if (result.combo !== null) {
      var comboList = SH.el('dl', { class: 'result-list probability-list' });
      comboList.appendChild(SH.el('dt', { text: 'Combinations ' + result.n + 'C' + result.r }));
      comboList.appendChild(SH.el('dd', { text: T.fmt(result.combo, 0) }));
      comboList.appendChild(SH.el('dt', { text: 'Permutations ' + result.n + 'P' + result.r }));
      comboList.appendChild(SH.el('dd', { text: T.fmt(result.perm, 0) }));
      card.appendChild(SH.el('section', { class: 'readability-insights' }, [
        SH.el('h4', { text: 'Combinations and permutations' }),
        comboList
      ]));
    }

    card.appendChild(SH.el('p', { class: 'result-note', text: 'Check that your events really are independent or mutually exclusive before using those modes. Conditional probabilities are undefined when the condition has probability zero.' }));
    box.appendChild(card);

    var lines = [
      'Probability report',
      'Relationship: ' + modeLabel,
      '',
      'P(A): ' + pct(result.pa),
      'P(B): ' + pct(result.pb),
      'P(A and B): ' + pct(result.intersection),
      'P(A or B): ' + pct(result.union),
      'P(exactly one): ' + pct(result.exactlyOne),
      'P(neither): ' + pct(result.neither),
      'P(A | B): ' + (result.aGivenB === null ? 'n/a' : pct(result.aGivenB)),
      'P(B | A): ' + (result.bGivenA === null ? 'n/a' : pct(result.bGivenA))
    ];
    if (result.combo !== null) {
      lines.push('', 'Combinations ' + result.n + 'C' + result.r + ': ' + T.fmt(result.combo, 0));
      lines.push('Permutations ' + result.n + 'P' + result.r + ': ' + T.fmt(result.perm, 0));
    }
    lastReport = lines.join('\n');

    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'probability-calculator' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('probability-calculator');
    var form = document.getElementById('probability-calculator-form');
    var copyButton = document.getElementById('pb-copy');
    syncControls();
    document.getElementById('pb-mode').addEventListener('change', syncControls);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var result = analyze();
      if (result.error) return T.error('result', result.error);
      render(result);
    });

    copyButton.addEventListener('click', function () {
      if (!lastReport) form.requestSubmit();
      if (lastReport) T.copyText(lastReport, copyButton);
    });
  });
})();
