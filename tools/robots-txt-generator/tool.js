(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;

  function value(id) {
    var node = document.getElementById(id);
    return node ? String(node.value || '').trim() : '';
  }

  function lines(id) {
    return value(id).split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
  }

  function normalizePath(raw) {
    var cleaned = String(raw || '').trim();
    if (!cleaned) return '';
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
    if (cleaned.charAt(0) !== '/') return '/' + cleaned;
    return cleaned;
  }

  function generateRobots() {
    var userAgent = value('rb-user-agent') || '*';
    var disallow = lines('rb-disallow').map(normalizePath);
    var allow = lines('rb-allow').map(normalizePath);
    var crawlDelay = value('rb-crawl-delay');
    var baseUrl = value('rb-base-url').replace(/\/$/, '');
    var sitemap = value('rb-sitemap');
    var host = value('rb-host');
    if (!sitemap && baseUrl) sitemap = baseUrl + '/sitemap.xml';

    var output = ['User-agent: ' + userAgent];
    if (crawlDelay && isFinite(Number(crawlDelay)) && Number(crawlDelay) >= 0) output.push('Crawl-delay: ' + Number(crawlDelay));
    allow.forEach(function (path) { output.push('Allow: ' + path); });
    disallow.forEach(function (path) { output.push('Disallow: ' + path); });
    if (!disallow.length) output.push('Disallow:');
    output.push('');
    if (sitemap) output.push('Sitemap: ' + sitemap);
    if (host) output.push('Host: ' + host);
    output.push('');
    return output.join('\n');
  }

  function render(text) {
    var result = document.getElementById('result');
    result.textContent = '';
    result.hidden = false;
    result.setAttribute('data-tone', 'normal');
    var card = SH.el('div', { class: 'result-card readability-card seo-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: 'Generated robots.txt' }),
      SH.el('span', { class: 'readability-badge', text: 'Save at /robots.txt' })
    ]));
    card.appendChild(SH.el('pre', { class: 'seo-output', text: text }));
    result.appendChild(card);
    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'robots-txt-generator' });
  }

  function downloadFile(filename, text, mime) {
    var blob = new Blob([text], { type: mime });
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
    T.init('robots-txt-generator');
    var form = document.getElementById('robots-txt-generator-form');
    var copyButton = document.getElementById('rb-copy');
    var downloadButton = document.getElementById('rb-download');

    function run() {
      render(generateRobots());
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      run();
    });

    copyButton.addEventListener('click', function () {
      var output = document.querySelector('.seo-output');
      T.copyText(output ? output.textContent : '', copyButton);
    });

    downloadButton.addEventListener('click', function () {
      var output = document.querySelector('.seo-output');
      if (output && output.textContent) downloadFile('robots.txt', output.textContent, 'text/plain;charset=utf-8');
    });

    form.addEventListener('reset', function () {
      window.setTimeout(function () {
        document.getElementById('result').textContent = '';
      }, 0);
    });
  });
})();
