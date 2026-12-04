(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;

  var SAMPLE = 'Student study notes help students learn. Good student notes are clear, organised and easy to review. Students who review their notes learn better.';
  var STOPWORDS = ('a about an and are as at be been but by can could did do does for from had has have he her here hers him his how i if in into is it its just me more my no not of on or our out she so some than that the their them then there these they this to too was we were what when where which who will with you your yours').split(' ').reduce(function (map, word) { map[word] = true; return map; }, {});

  function wordsIn(text) {
    return String(text || '').match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || [];
  }

  function normalizePhrase(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function wordKey(word) {
    return normalizePhrase(word);
  }

  function keywordCount(text, keyword) {
    var phrase = normalizePhrase(keyword);
    if (!phrase) return 0;
    var haystack = ' ' + normalizePhrase(text) + ' ';
    var needle = ' ' + phrase + ' ';
    var count = 0;
    var index = 0;
    while ((index = haystack.indexOf(needle, index)) !== -1) {
      count += 1;
      index += needle.length;
    }
    return count;
  }

  function analyze(text, keyword, ignoreStopwords) {
    var words = wordsIn(text);
    if (!words.length) return null;

    var keys = words.map(wordKey).filter(Boolean);
    var considered = ignoreStopwords ? keys.filter(function (word) { return !STOPWORDS[word]; }) : keys;
    var totalWords = keys.length;
    var consideredWords = considered.length;

    var frequency = {};
    considered.forEach(function (word) { frequency[word] = (frequency[word] || 0) + 1; });

    var sorted = Object.keys(frequency).map(function (word) {
      return { word: word, count: frequency[word], share: consideredWords ? frequency[word] / consideredWords * 100 : 0 };
    }).sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.word < b.word ? -1 : a.word > b.word ? 1 : 0;
    });

    var repeated = sorted.filter(function (item) { return item.count > 1; });
    var hapax = sorted.filter(function (item) { return item.count === 1; });
    var totalLength = considered.reduce(function (sum, word) { return sum + word.length; }, 0);
    var occurrences = keywordCount(text, keyword);
    var trimmedKeyword = String(keyword || '').trim();

    return {
      totalWords: totalWords,
      consideredWords: consideredWords,
      uniqueWords: sorted.length,
      repeatedWords: repeated.length,
      hapaxWords: hapax.length,
      averageLength: consideredWords ? totalLength / consideredWords : 0,
      keyword: trimmedKeyword,
      keywordOccurrences: occurrences,
      keywordDensity: totalWords ? occurrences / totalWords * 100 : 0,
      topWords: sorted,
      topWord: sorted[0] || null
    };
  }

  function metric(label, value, note) {
    return SH.el('div', { class: 'readability-metric' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label }),
      SH.el('small', { text: note })
    ]);
  }

  function renderAdvanced(box, a, limit) {
    box.textContent = '';
    box.hidden = false;
    box.setAttribute('data-tone', 'normal');

    var card = SH.el('div', { class: 'result-card readability-card frequency-card' });
    var head = SH.el('div', { class: 'readability-head' }, [
      SH.el('div', {}, [
        SH.el('h3', { class: 'result-title', text: 'Advanced keyword frequency report' }),
        SH.el('p', { class: 'result-note', text: a.totalWords + ' total words. Case and punctuation are normalised; common words can be hidden.' })
      ]),
      SH.el('span', { class: 'readability-badge', text: a.uniqueWords + ' unique' })
    ]);
    card.appendChild(head);

    var grid = SH.el('div', { class: 'readability-grid' }, [
      metric('Words', String(a.totalWords), a.consideredWords + ' considered'),
      metric('Unique words', String(a.uniqueWords), 'After filters'),
      metric('Repeated words', String(a.repeatedWords), 'Appear more than once'),
      metric('Hapax words', String(a.hapaxWords), 'Appear exactly once'),
      metric('Avg. length', T.fmt(a.averageLength, 1) + ' chars', 'Considered words'),
      metric('Keyword occurrences', String(a.keywordOccurrences), a.keyword ? a.keyword : 'No keyword entered'),
      metric('Keyword density', T.fmt(a.keywordDensity, 2) + '%', 'Occurrences / total words'),
      metric('Top word', a.topWord ? a.topWord.word : '—', a.topWord ? a.topWord.count + ' occurrences' : 'No matches')
    ]);
    card.appendChild(grid);

    var insights = SH.el('section', { class: 'readability-insights', 'aria-labelledby': 'keyword-ranking' }, [
      SH.el('h4', { id: 'keyword-ranking', text: 'Ranked keyword frequency' })
    ]);

    var tableWrap = SH.el('div', { class: 'frequency-table-wrap' });
    var table = SH.el('table', { class: 'frequency-table' });
    var thead = SH.el('thead', {}, [
      SH.el('tr', {}, [
        SH.el('th', { text: 'Word' }),
        SH.el('th', { text: 'Count' }),
        SH.el('th', { text: 'Share' })
      ])
    ]);
    var tbody = SH.el('tbody', {});

    a.topWords.slice(0, limit).forEach(function (item) {
      tbody.appendChild(SH.el('tr', {}, [
        SH.el('td', { text: item.word }),
        SH.el('td', { text: String(item.count) }),
        SH.el('td', { text: T.fmt(item.share, 1) + '%' })
      ]));
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    insights.appendChild(tableWrap);
    card.appendChild(insights);

    box.appendChild(card);
    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'keyword-frequency-analyzer' });
  }

  function csvCell(value) {
    return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
  }

  function csvFor(a) {
    return ['Word', 'Count', 'Share'].map(csvCell).join(',') + '\n' + a.topWords.map(function (item) {
      return [item.word, item.count, item.share.toFixed(1)].map(csvCell).join(',');
    }).join('\n') + '\n';
  }

  function reportText(a) {
    return [
      'Keyword frequency report',
      'Total words: ' + a.totalWords,
      'Considered words: ' + a.consideredWords,
      'Unique words: ' + a.uniqueWords,
      'Repeated words: ' + a.repeatedWords,
      'Hapax words: ' + a.hapaxWords,
      'Keyword occurrences: ' + a.keywordOccurrences,
      'Keyword density: ' + T.fmt(a.keywordDensity, 2) + '%',
      '',
      'Ranked words:',
      a.topWords.map(function (item) { return item.word + ',' + item.count + ',' + T.fmt(item.share, 1) + '%'; }).join('\n')
    ].join('\n');
  }

  function downloadCsv(filename, text) {
    var blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('keyword-frequency-analyzer');

    var form = document.getElementById('keyword-frequency-analyzer-form');
    var text = document.getElementById('kfa-text');
    var keyword = document.getElementById('kfa-keyword');
    var ignore = document.getElementById('kfa-ignore-stopwords');
    var limitInput = document.getElementById('kfa-limit');
    var result = document.getElementById('result');
    var sampleButton = document.getElementById('kfa-sample');
    var copyButton = document.getElementById('kfa-copy');
    var csvButton = document.getElementById('kfa-csv');
    var lastAnalysis = null;

    function readLimit() {
      var value = Number(limitInput.value);
      if (!isFinite(value)) return 10;
      return Math.max(1, Math.min(50, Math.round(value)));
    }

    function run() {
      var analysis = analyze(text.value, keyword.value, ignore.checked);
      if (!analysis) {
        T.error(result, 'Enter at least one word. Longer samples make frequency and density more reliable.');
        return;
      }
      lastAnalysis = analysis;
      renderAdvanced(result, analysis, readLimit());
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      run();
    });

    sampleButton.addEventListener('click', function () {
      text.value = SAMPLE;
      run();
    });

    copyButton.addEventListener('click', function () {
      if (!lastAnalysis) run();
      if (lastAnalysis) T.copyText(reportText(lastAnalysis), copyButton);
    });

    csvButton.addEventListener('click', function () {
      if (!lastAnalysis) run();
      if (lastAnalysis) downloadCsv('keyword-frequency.csv', csvFor(lastAnalysis));
    });

    form.addEventListener('reset', function () {
      lastAnalysis = null;
      window.setTimeout(function () {
        result.textContent = '';
        result.hidden = false;
      }, 0);
    });
  });
})();
