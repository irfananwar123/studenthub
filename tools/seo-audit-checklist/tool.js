(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;
  var lastReport = null;

  function value(id) {
    var node = document.getElementById(id);
    return node ? String(node.value || '').trim() : '';
  }

  function checked(id) {
    var node = document.getElementById(id);
    return !!(node && node.checked);
  }

  function wordsIn(text) {
    return String(text || '').match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || [];
  }

  function normalize(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function containsKeyword(text, keyword) {
    if (!keyword) return false;
    return normalize(text).indexOf(normalize(keyword)) !== -1;
  }

  function isValidUrl(raw) {
    try {
      var url = new URL(raw);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  function analyze() {
    var keyword = value('sa-keyword');
    var title = value('sa-title');
    var description = value('sa-description');
    var canonical = value('sa-canonical');
    var robots = value('sa-robots') || 'index,follow';
    var content = value('sa-content');
    var contentWords = wordsIn(content).length;
    var robotsLower = robots.toLowerCase();
    var noindex = robotsLower.indexOf('noindex') !== -1;

    var checks = [
      { label: 'Title present', ok: !!title, hint: 'Use a unique clear title.' },
      { label: 'Title length 30-60 chars', ok: title.length >= 30 && title.length <= 60, hint: title.length + ' characters.' },
      { label: 'Description present', ok: !!description, hint: 'Use a concise useful summary.' },
      { label: 'Description length 120-160', ok: description.length >= 120 && description.length <= 160, hint: description.length + ' characters.' },
      { label: 'Canonical valid http(s)', ok: isValidUrl(canonical), hint: 'Set one canonical URL.' },
      { label: 'Not noindex', ok: !noindex, hint: 'Noindex blocks consideration.' },
      { label: 'Keyword in title', ok: containsKeyword(title, keyword), hint: keyword ? keyword : 'No keyword entered.' },
      { label: 'Keyword in description', ok: containsKeyword(description, keyword), hint: keyword ? keyword : 'No keyword entered.' },
      { label: 'Keyword in visible content', ok: containsKeyword(content, keyword), hint: keyword ? keyword : 'No keyword entered.' },
      { label: 'Content length 300+ words', ok: contentWords >= 300, hint: contentWords + ' words.' },
      { label: 'Useful image alt', ok: checked('sa-image-alt'), hint: 'Add alt where images need it.' },
      { label: 'schema.org JSON-LD', ok: checked('sa-schema'), hint: 'Validate markup.' },
      { label: 'Sitemap + crawlable', ok: checked('sa-sitemap'), hint: 'Include canonical page.' },
      { label: 'Mobile / responsive', ok: checked('sa-mobile'), hint: 'Verify real mobile.' },
      { label: 'Fast loading', ok: checked('sa-speed'), hint: 'Measure real Core Web Vitals.' }
    ];

    var passed = checks.filter(function (c) { return c.ok; }).length;
    return {
      keyword: keyword, title: title, description: description, canonical: canonical, robots: robots,
      contentWords: contentWords, checks: checks, passed: passed, total: checks.length,
      score: Math.round(passed / checks.length * 100)
    };
  }

  function metric(label, value, note) {
    return SH.el('div', { class: 'readability-metric' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label }),
      SH.el('small', { text: note })
    ]);
  }

  function checklistText(a) {
    return [
      'SEO readiness score: ' + a.score + '% (' + a.passed + '/' + a.total + ')',
      '',
      a.checks.map(function (c) { return (c.ok ? '[x] ' : '[ ] ') + c.label + ' - ' + c.hint; }).join('\n')
    ].join('\n');
  }

  function render(a) {
    var result = document.getElementById('result');
    result.textContent = '';
    result.hidden = false;
    result.setAttribute('data-tone', 'normal');

    var card = SH.el('div', { class: 'result-card readability-card seo-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: 'Advanced SEO readiness report' }),
      SH.el('span', { class: 'readability-badge', text: a.score + '% readiness' })
    ]));

    card.appendChild(SH.el('div', { class: 'readability-grid' }, [
      metric('SEO score', a.score + '%', a.passed + ' / ' + a.total + ' checks'),
      metric('Title', a.title ? String(a.title.length) + ' chars' : 'Missing', '30-60 recommended'),
      metric('Description', a.description ? String(a.description.length) + ' chars' : 'Missing', '120-160 recommended'),
      metric('Content', String(a.contentWords) + ' words', '300+ recommended'),
      metric('Canonical', isValidUrl(a.canonical) ? 'Valid' : 'Check', 'http(s) URL'),
      metric('Robots', a.robots.toLowerCase().indexOf('noindex') !== -1 ? 'noindex' : 'Indexable', a.robots)
    ]));

    var list = SH.el('ul', { class: 'seo-check-list' });
    a.checks.forEach(function (c) {
      list.appendChild(SH.el('li', { class: c.ok ? 'seo-check-pass' : 'seo-check-fail' }, [
        SH.el('strong', { text: c.ok ? 'Pass' : 'Fix' }),
        SH.el('span', { text: c.label + ' — ' + c.hint })
      ]));
    });
    card.appendChild(SH.el('section', { class: 'readability-insights', 'aria-labelledby': 'seo-check-list-heading' }, [
      SH.el('h4', { id: 'seo-check-list-heading', text: 'Local SEO checklist' }),
      list
    ]));

    result.appendChild(card);
    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'seo-audit-checklist' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('seo-audit-checklist');
    var form = document.getElementById('seo-audit-checklist-form');
    var copyButton = document.getElementById('sa-copy');

    function run() {
      lastReport = analyze();
      render(lastReport);
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      run();
    });

    copyButton.addEventListener('click', function () {
      if (!lastReport) run();
      if (lastReport) T.copyText(checklistText(lastReport), copyButton);
    });
  });
})();
