(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;

  function value(id) {
    var node = document.getElementById(id);
    return node ? String(node.value || '').trim() : '';
  }

  function escapeXml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function normalizeBase(raw) {
    var base = String(raw || '').trim() || window.location.origin;
    if (!/^https?:\/\//i.test(base)) throw new Error('Base URL must start with http:// or https://.');
    var url = new URL(base);
    url.hash = '';
    if (url.pathname !== '/' && !/\/$/.test(url.pathname)) url.pathname += '/';
    return url.href;
  }

  function resolvePage(raw, base) {
    var cleaned = String(raw || '').trim();
    if (!cleaned) return '';
    var url = new URL(cleaned, base);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    url.hash = '';
    return url.href;
  }

  function clampPriority(raw) {
    var n = Number(raw);
    if (!isFinite(n)) n = 0.5;
    n = Math.max(0, Math.min(1, n));
    return n.toFixed(1);
  }

  function generateSitemap() {
    var base = normalizeBase(value('sm-base-url'));
    var lastmod = value('sm-lastmod');
    var changefreq = value('sm-changefreq');
    var priority = clampPriority(value('sm-priority'));
    var includeAlternate = document.getElementById('sm-alternate').checked;
    var lines = value('sm-paths').split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
    if (!lines.length) lines = ['/'];

    var seen = {};
    var urls = [];
    lines.forEach(function (line) {
      var loc = resolvePage(line, base);
      if (!loc || seen[loc]) return;
      seen[loc] = true;
      urls.push(loc);
    });
    if (!urls.length) urls.push(base);

    var allowedFreq = { always: true, hourly: true, daily: true, weekly: true, monthly: true, yearly: true, never: true };
    if (!allowedFreq[changefreq]) changefreq = '';

    var xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' + (includeAlternate ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : '') + '>'];
    urls.forEach(function (loc) {
      xml.push('  <url>');
      xml.push('    <loc>' + escapeXml(loc) + '</loc>');
      if (lastmod) xml.push('    <lastmod>' + escapeXml(lastmod) + '</lastmod>');
      if (changefreq) xml.push('    <changefreq>' + changefreq + '</changefreq>');
      xml.push('    <priority>' + priority + '</priority>');
      if (includeAlternate) xml.push('    <xhtml:link rel="alternate" hreflang="x-default" href="' + escapeXml(loc) + '" />');
      xml.push('  </url>');
    });
    xml.push('</urlset>');
    return xml.join('\n');
  }

  function render(xml) {
    var result = document.getElementById('result');
    result.textContent = '';
    result.hidden = false;
    result.setAttribute('data-tone', 'normal');

    var card = SH.el('div', { class: 'result-card readability-card seo-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: 'Generated sitemap.xml' }),
      SH.el('span', { class: 'readability-badge', text: 'Save as sitemap.xml' })
    ]));
    card.appendChild(SH.el('pre', { class: 'seo-output', text: xml }));
    result.appendChild(card);
    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'sitemap-xml-generator' });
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
    T.init('sitemap-xml-generator');
    var form = document.getElementById('sitemap-xml-generator-form');
    var copyButton = document.getElementById('sm-copy');
    var downloadButton = document.getElementById('sm-download');

    function run() {
      try {
        render(generateSitemap());
      } catch (err) {
        T.error(document.getElementById('result'), err && err.message ? err.message : 'Check the base URL and page list.');
      }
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
      if (output && output.textContent) downloadFile('sitemap.xml', output.textContent, 'application/xml;charset=utf-8');
    });
  });
})();
