(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;
  var SCHEMA_CONTEXT = 'https://schema.org';

  function value(id) {
    var node = document.getElementById(id);
    return node ? String(node.value || '').trim() : '';
  }

  function escapeText(value) {
    return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function attr(value) {
    return escapeText(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function normalizeTwitter(value) {
    var cleaned = String(value || '').trim().replace(/^@+/, '');
    return cleaned ? '@' + cleaned : '';
  }

  function resolveUrl(raw, base) {
    var cleaned = String(raw || '').trim();
    if (!cleaned) return '';
    try {
      return new URL(cleaned, base || undefined).href;
    } catch (e) {
      return cleaned;
    }
  }

  function originOf(raw) {
    try {
      return new URL(raw).origin;
    } catch (e) {
      return '';
    }
  }

  function generateTags() {
    var title = value('seo-title') || 'Untitled page';
    var description = value('seo-description');
    var keywords = value('seo-keywords');
    var siteName = value('seo-site-name') || 'Website';
    var canonical = resolveUrl(value('seo-url'), window.location.href);
    var image = resolveUrl(value('seo-image'), canonical || window.location.href);
    var imageAlt = value('seo-image-alt') || title;
    var locale = value('seo-locale') || 'en_US';
    var pageType = value('seo-type') === 'article' ? 'article' : 'website';
    var robots = value('seo-robots') || 'index,follow';
    var twitter = normalizeTwitter(value('seo-twitter'));
    var origin = originOf(canonical) || originOf(window.location.href);
    var sitemap = origin ? origin + '/sitemap.xml' : '';

    var lines = [
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<title>' + escapeText(title) + '</title>',
      '<meta name="description" content="' + attr(description) + '">'
    ];

    if (keywords) lines.push('<meta name="keywords" content="' + attr(keywords) + '">');
    lines.push('<meta name="robots" content="' + attr(robots) + '">');
    lines.push('<meta name="googlebot" content="' + attr(robots) + '">');
    lines.push('<meta name="bingbot" content="' + attr(robots) + '">');
    lines.push('<meta name="publisher" content="' + attr(siteName) + '">');
    lines.push('<meta name="creator" content="' + attr(siteName) + '">');
    lines.push('<meta name="application-name" content="' + attr(siteName) + '">');
    lines.push('<meta name="subject" content="' + attr(siteName + ' web page') + '">');
    lines.push('<meta name="category" content="' + attr(siteName) + '">');
    lines.push('<meta name="classification" content="Web page">');
    lines.push('<meta name="abstract" content="' + attr(description) + '">');
    lines.push('<meta name="language" content="en">');

    if (canonical) {
      lines.push('<link rel="canonical" href="' + attr(canonical) + '">');
      lines.push('<link rel="alternate" hreflang="en" href="' + attr(canonical) + '">');
      lines.push('<link rel="alternate" hreflang="x-default" href="' + attr(canonical) + '">');
    }
    if (sitemap) lines.push('<link rel="sitemap" type="application/xml" href="' + attr(sitemap) + '">');

    lines.push('<meta property="og:type" content="' + pageType + '">');
    lines.push('<meta property="og:site_name" content="' + attr(siteName) + '">');
    lines.push('<meta property="og:title" content="' + attr(title) + '">');
    lines.push('<meta property="og:description" content="' + attr(description) + '">');
    lines.push('<meta property="og:url" content="' + attr(canonical) + '">');
    lines.push('<meta property="og:locale" content="' + attr(locale) + '">');
    if (image) {
      lines.push('<meta property="og:image" content="' + attr(image) + '">');
      lines.push('<meta property="og:image:secure_url" content="' + attr(image) + '">');
      lines.push('<meta property="og:image:alt" content="' + attr(imageAlt) + '">');
    }

    lines.push('<meta name="twitter:card" content="' + (image ? 'summary_large_image' : 'summary') + '">');
    lines.push('<meta name="twitter:title" content="' + attr(title) + '">');
    lines.push('<meta name="twitter:description" content="' + attr(description) + '">');
    if (canonical) lines.push('<meta name="twitter:url" content="' + attr(canonical) + '">');
    if (image) {
      lines.push('<meta name="twitter:image" content="' + attr(image) + '">');
      lines.push('<meta name="twitter:image:alt" content="' + attr(imageAlt) + '">');
    }
    if (twitter) {
      lines.push('<meta name="twitter:site" content="' + attr(twitter) + '">');
      lines.push('<meta name="twitter:creator" content="' + attr(twitter) + '">');
    }

    var webPage = {
      '@context': SCHEMA_CONTEXT,
      '@type': 'WebPage',
      '@id': canonical ? canonical + '#webpage' : undefined,
      url: canonical || undefined,
      name: title,
      description: description || undefined,
      inLanguage: 'en',
      isAccessibleForFree: true,
      keywords: keywords || undefined,
      image: image || undefined,
      publisher: { '@type': 'Organization', name: siteName },
      isPartOf: origin ? { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: siteName } : undefined
    };

    var website = origin ? {
      '@context': SCHEMA_CONTEXT,
      '@type': 'WebSite',
      '@id': origin + '/#website',
      url: origin + '/',
      name: siteName,
      publisher: { '@type': 'Organization', name: siteName }
    } : null;

    var organization = origin ? {
      '@context': SCHEMA_CONTEXT,
      '@type': 'Organization',
      '@id': origin + '/#organization',
      name: siteName,
      url: origin + '/'
    } : null;

    var graph = [webPage];
    if (website) graph.push(website);
    if (organization) graph.push(organization);

    lines.push('<script type="application/ld+json">' + JSON.stringify(graph).replace(/</g, '\\u003c') + '</script>');

    return lines.join('\n');
  }

  function render(markup) {
    var result = document.getElementById('result');
    result.textContent = '';
    result.hidden = false;
    result.setAttribute('data-tone', 'normal');

    var card = SH.el('div', { class: 'result-card readability-card seo-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: 'Generated SEO tags' }),
      SH.el('span', { class: 'readability-badge', text: 'Copy inside <head>' })
    ]));
    var pre = SH.el('pre', { class: 'seo-output', text: markup });
    card.appendChild(pre);
    result.appendChild(card);
    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'seo-meta-tag-generator' });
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
    T.init('seo-meta-tag-generator');
    var form = document.getElementById('seo-meta-tag-generator-form');
    var copyButton = document.getElementById('seo-copy');
    var downloadButton = document.getElementById('seo-download');

    function run() {
      render(generateTags());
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
      if (output && output.textContent) downloadFile('seo-tags.html', output.textContent, 'text/html;charset=utf-8');
    });
  });
})();
