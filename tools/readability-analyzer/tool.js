(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;

  var SAMPLE = 'Clear writing helps students learn. Short sentences keep ideas simple. Use familiar words, check each claim, and explain technical terms before using them. When a sentence becomes long, split it into two sentences.';

  function wordsIn(text) {
    return String(text || '').match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || [];
  }

  function sentencesIn(text) {
    var raw = String(text || '').split(/[.!?…]+/);
    return raw.filter(function (part) { return wordsIn(part).length > 0; });
  }

  function syllablesIn(word) {
    var cleaned = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!cleaned) return 0;
    if (cleaned.length <= 3) return 1;

    /* Silent endings are a simple local heuristic; exact syllables vary. */
    cleaned = cleaned.replace(/(?:[^aeiouy]es|[^aeiouy]e|ed)$/, '');
    cleaned = cleaned.replace(/^y/, '');
    var groups = cleaned.match(/[aeiouy]+/g);
    return Math.max(1, groups ? groups.length : 1);
  }

  function readingBand(score) {
    if (score >= 90) return 'Very easy';
    if (score >= 80) return 'Easy';
    if (score >= 70) return 'Fairly easy';
    if (score >= 60) return 'Standard';
    if (score >= 50) return 'Fairly difficult';
    if (score >= 30) return 'Difficult';
    return 'Very difficult';
  }

  function analyze(text) {
    var words = wordsIn(text);
    if (!words.length) return null;

    var sentences = sentencesIn(text);
    var sentenceCount = Math.max(1, sentences.length);
    var syllables = words.reduce(function (sum, word) { return sum + syllablesIn(word); }, 0);
    var complexWords = words.filter(function (word) { return syllablesIn(word) >= 3; }).length;

    var wordCount = words.length;
    var wordsPerSentence = wordCount / sentenceCount;
    var syllablesPerWord = syllables / wordCount;
    var complexShare = complexWords / wordCount * 100;

    var readingEase = 206.835 - (1.015 * wordsPerSentence) - (84.6 * syllablesPerWord);
    readingEase = Math.max(0, Math.min(100, readingEase));

    var gradeLevel = (0.39 * wordsPerSentence) + (11.8 * syllablesPerWord) - 15.59;
    gradeLevel = Math.max(0, gradeLevel);

    var suggestions = [];
    if (wordsPerSentence > 20) suggestions.push('Shorten long sentences. Split sentences with more than about 20 words into two clearer sentences.');
    if (complexShare > 10) suggestions.push('Replace some complex words with shorter, familiar wording, or explain technical terms the first time you use them.');
    if (gradeLevel > 12) suggestions.push('Aim for simpler structure if the audience is not advanced. Reduce jargon and tighten each sentence.');
    if (readingEase < 50) suggestions.push('Check whether a shorter sample or clearer punctuation would make the text easier to follow.');
    if (!suggestions.length) suggestions.push('The sample is already fairly readable. Keep sentences short, use plain words and verify accuracy.');
    suggestions.push('Readability is not correctness. Check facts, citations, tone and audience before using the text.');

    return {
      words: wordCount,
      sentences: sentenceCount,
      syllables: syllables,
      complexWords: complexWords,
      complexShare: complexShare,
      wordsPerSentence: wordsPerSentence,
      syllablesPerWord: syllablesPerWord,
      readingEase: readingEase,
      gradeLevel: gradeLevel,
      readingMinutes: wordCount / 200,
      band: readingBand(readingEase),
      suggestions: suggestions
    };
  }

  function metric(label, value, note) {
    return SH.el('div', { class: 'readability-metric' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label }),
      SH.el('small', { text: note })
    ]);
  }

  function renderAdvanced(box, a) {
    box.textContent = '';
    box.hidden = false;
    box.setAttribute('data-tone', 'normal');

    var card = SH.el('div', { class: 'result-card readability-card' });
    var head = SH.el('div', { class: 'readability-head' }, [
      SH.el('div', {}, [
        SH.el('h3', { class: 'result-title', text: 'Advanced readability report' }),
        SH.el('p', { class: 'result-note', text: a.band + ' reading level. Syllables are local estimates.' })
      ]),
      SH.el('span', { class: 'readability-badge', text: T.fmt(a.readingEase, 1) + ' / 100' })
    ]);
    card.appendChild(head);

    var meter = SH.el('div', { class: 'readability-meter', 'aria-label': 'Reading ease ' + T.fmt(a.readingEase, 1) + ' out of 100' });
    var fill = SH.el('span', {});
    fill.style.width = a.readingEase.toFixed(0) + '%';
    meter.appendChild(fill);
    card.appendChild(meter);

    var grid = SH.el('div', { class: 'readability-grid' }, [
      metric('Reading ease', T.fmt(a.readingEase, 1), 'Higher is easier'),
      metric('Grade level', T.fmt(a.gradeLevel, 1), 'Approximate US grade'),
      metric('Words', String(a.words), 'Total words'),
      metric('Sentences', String(a.sentences), 'Total sentences'),
      metric('Avg. sentence', T.fmt(a.wordsPerSentence, 1) + ' words', 'Words per sentence'),
      metric('Avg. syllables', T.fmt(a.syllablesPerWord, 2), 'Per word'),
      metric('Complex words', String(a.complexWords), T.fmt(a.complexShare, 1) + '% of words'),
      metric('Reading time', T.fmt(a.readingMinutes, 1) + ' min', 'At 200 wpm')
    ]);
    card.appendChild(grid);

    var insights = SH.el('section', { class: 'readability-insights', 'aria-labelledby': 'readability-suggestions' }, [
      SH.el('h4', { id: 'readability-suggestions', text: 'Revision suggestions' }),
      SH.el('ul', { class: 'readability-suggestions' }, a.suggestions.map(function (suggestion) {
        return SH.el('li', { text: suggestion });
      }))
    ]);
    card.appendChild(insights);

    box.appendChild(card);
    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'readability-analyzer' });
  }

  function reportText(a) {
    return [
      'Readability report',
      'Reading ease: ' + T.fmt(a.readingEase, 1) + ' / 100 (' + a.band + ')',
      'Grade level: ' + T.fmt(a.gradeLevel, 1),
      'Words: ' + a.words,
      'Sentences: ' + a.sentences,
      'Average sentence length: ' + T.fmt(a.wordsPerSentence, 1) + ' words',
      'Average syllables per word: ' + T.fmt(a.syllablesPerWord, 2),
      'Complex words: ' + a.complexWords + ' (' + T.fmt(a.complexShare, 1) + '%)',
      'Reading time: ' + T.fmt(a.readingMinutes, 1) + ' minutes',
      '',
      'Revision suggestions:',
      a.suggestions.map(function (s) { return '- ' + s; }).join('\n')
    ].join('\n');
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('readability-analyzer');

    var form = document.getElementById('readability-analyzer-form');
    var text = document.getElementById('ra-text');
    var result = document.getElementById('result');
    var sampleButton = document.getElementById('ra-sample');
    var copyButton = document.getElementById('ra-copy');
    var lastAnalysis = null;

    function run() {
      var analysis = analyze(text.value);
      if (!analysis) {
        T.error(result, 'Enter at least one word in a complete sentence. Longer samples give a more reliable readability estimate.');
        return;
      }
      lastAnalysis = analysis;
      renderAdvanced(result, analysis);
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

    form.addEventListener('reset', function () {
      lastAnalysis = null;
      window.setTimeout(function () {
        result.textContent = '';
        result.hidden = false;
      }, 0);
    });
  });
})();
