'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(ROOT, rel));

function toolIds() {
  const core = read('assets/js/core.js');
  const match = core.match(/var TOOLS = (\[[\s\S]*?\n  \]);/);
  assert.ok(match, 'tool registry found');
  return new Function('return ' + match[1])().map(t => t.id); // trusted local source
}
const IDS = toolIds();
const SITE = (read('scripts/generate.js').match(/const SITE = '([^']+)'/) || [])[1];
assert.ok(SITE, 'production URL configured in generator');
const PAGES = [
  'index.html', 'advanced.html', 'about.html', 'contact.html', 'privacy-policy.html', 'terms.html', 'offline.html', '404.html', 'workspace.html',
  ...IDS.map(id => `tools/${id}/index.html`),
  ...['study-tips', 'active-recall', 'spaced-repetition', 'exam-preparation'].map(s => `articles/${s}/index.html`)
];

test('all 86 tool pages and scripts exist', () => {
  assert.equal(IDS.length, 86);
  assert.equal(PAGES.length, 99);
  IDS.forEach(id => {
    assert.ok(exists(`tools/${id}/index.html`), `${id} page exists`);
    assert.ok(exists(`tools/${id}/tool.js`), `${id} script exists`);
  });
});

test('every page has unique title, description, canonical and one H1', () => {
  const titles = new Set(), descriptions = new Set();
  PAGES.forEach(page => {
    const html = read(page);
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    const desc = (html.match(/<meta name="description" content="([^"]+)">/) || [])[1];
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    const h1 = (html.match(/<h1[^>]*>/g) || []).length;
    assert.ok(title && title.length > 10, `${page}: title`);
    assert.ok(desc && desc.length >= 25 && desc.length <= 160, `${page}: description 25-160 characters`);
    assert.ok(canonical && canonical.startsWith(SITE + '/'), `${page}: canonical`);
    assert.ok(html.includes('<meta name="google-site-verification" content="WPy7or4AwCbkixtA55pqg55hMDhLUFs1vPnR8EgH-rA" />'), `${page}: Google Site Verification meta`);
    assert.ok(html.includes('<meta name="msvalidate.01" content="E6A421577F1424D7259F8EE6AA3E0786" />'), `${page}: Bing Webmaster Tools meta`);
    assert.equal(h1, 1, `${page}: exactly one H1`);
    assert.ok(html.includes('property="og:title"'), `${page}: Open Graph`);
    assert.ok(html.includes('property="og:description"'), `${page}: OG description`);
    assert.ok(html.includes('property="og:url"'), `${page}: OG URL`);
    assert.ok(html.includes('<meta name="robots" content="'), `${page}: robots directive`);
    assert.ok(html.includes('<meta name="googlebot" content="'), `${page}: Googlebot directive`);
    assert.ok(html.includes('<meta name="bingbot" content="'), `${page}: Bingbot directive`);
    assert.ok(html.includes('<meta name="keywords" content="'), `${page}: keywords meta`);
    assert.ok(html.includes('<meta name="publisher" content="StudentHub">'), `${page}: publisher meta`);
    assert.ok(html.includes('<meta name="creator" content="StudentHub">'), `${page}: creator meta`);
    assert.ok(html.includes('<meta name="subject" content="'), `${page}: subject meta`);
    assert.ok(html.includes('<meta name="category" content="'), `${page}: category meta`);
    assert.ok(html.includes('<meta name="classification" content="'), `${page}: classification meta`);
    assert.ok(html.includes('<meta name="abstract" content="'), `${page}: abstract meta`);
    assert.ok(html.includes('<link rel="sitemap" type="application/xml" href="' + SITE + '/sitemap.xml">'), `${page}: sitemap link`);
    assert.ok(html.includes('<meta name="author" content="StudentHub">'), `${page}: author meta`);
    const pageDepth = page.split('/').length - 1;
    assert.ok(html.includes('<link rel="apple-touch-icon" href="' + '../'.repeat(pageDepth) + 'assets/icons/icon-192.png">'), `${page}: Apple touch icon`);
    assert.ok(html.includes('<meta property="og:image" content="' + SITE + '/assets/icons/icon-512.png">'), `${page}: OG image`);
    assert.ok(html.includes('<meta property="og:image:secure_url" content="' + SITE + '/assets/icons/icon-512.png">'), `${page}: OG secure image`);
    assert.ok(html.includes('<meta property="og:image:type" content="image/png">'), `${page}: OG image type`);
    assert.ok(html.includes('<meta name="image" content="' + SITE + '/assets/icons/icon-512.png">'), `${page}: image meta`);
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), `${page}: Twitter card`);
    assert.ok(html.includes('"@type":"WebSite"') && html.includes('"@type":"Organization"'), `${page}: brand entities`);
    assert.ok(html.includes('"alternateName"') && html.includes('"logo"'), `${page}: brand name and logo`);
    assert.ok(html.includes('<meta name="twitter:title" content="' + title + '">'), `${page}: Twitter title`);
    assert.ok(html.includes('<meta name="twitter:description" content="' + desc + '">'), `${page}: Twitter description`);
    assert.ok(html.includes('<meta name="twitter:image" content="' + SITE + '/assets/icons/icon-512.png">'), `${page}: Twitter image`);
    assert.ok(html.includes('<meta name="twitter:image:alt" content="StudentHub free study tools">'), `${page}: Twitter image alt`);
    titles.add(title); descriptions.add(desc);
  });
  assert.equal(titles.size, PAGES.length, 'titles are unique');
  assert.equal(descriptions.size, PAGES.length, 'descriptions are unique');
});

test('light, white, dark, auto and saved accent controls are shipped on every page', () => {
  const themeJs = read('assets/js/theme.js');
  ['studenthub:theme', 'studenthub:accent', 'studenthub:uiDensity', 'prefers-color-scheme', "'light'", 'white: true', "'dark'", "'auto'",
    "'blue'", 'violet', 'teal', 'amber', "'comfortable'", "'compact'", 'data-accent-option',
    'data-density-option', 'data-theme-reset'].forEach(needle => {
    assert.ok(themeJs.includes(needle), `theme.js: ${needle}`);
  });
  const themesCss = read('assets/css/themes.css');
  assert.ok(themesCss.includes('html[data-theme="dark"]'), 'dark tokens exist');
  assert.ok(themesCss.includes('html[data-theme="white"]'), 'white tokens exist');
  assert.ok(themesCss.includes('html[data-accent="violet"]'), 'accent palettes exist');
  const storageJs = read('assets/js/storage.js');
  ['getAccent', 'setAccent', "'accent'", 'getUiDensity', 'setUiDensity', "'uiDensity'"].forEach(needle => assert.ok(storageJs.includes(needle), `storage.js: ${needle}`));
  PAGES.forEach(page => {
    const html = read(page);
    assert.ok(html.includes('data-theme-preference="auto"'), `${page}: default preference`);
    assert.ok(html.includes('data-accent="blue"'), `${page}: default accent`);
    assert.ok(html.includes("localStorage.getItem('studenthub:theme')"), `${page}: pre-paint theme script`);
    assert.ok(html.includes("localStorage.getItem('studenthub:accent')"), `${page}: pre-paint accent script`);
    assert.ok(html.includes("localStorage.getItem('studenthub:uiDensity')"), `${page}: pre-paint density script`);
    assert.ok(html.includes('data-density="comfortable"'), `${page}: comfortable default`);
    ['light', 'white', 'dark', 'auto'].forEach(mode => assert.ok(html.includes(`data-theme-option="${mode}"`), `${page}: ${mode} control`));
    ['blue', 'violet', 'teal', 'amber'].forEach(accent => assert.ok(html.includes(`data-accent-option="${accent}"`), `${page}: ${accent} swatch`));
    ['comfortable', 'compact'].forEach(density => assert.ok(html.includes(`data-density-option="${density}"`), `${page}: ${density} density control`));
    assert.ok(html.includes('data-theme-reset'), `${page}: reset control`);
    assert.ok(html.includes('theme.js'), `${page}: theme script`);
    assert.ok(!html.includes('data-theme-toggle'), `${page}: no stale hidden toggle`);
  });
});

test('clean UI palette and advanced dashboard polish ship', () => {
  const themesCss = read('assets/css/themes.css');
  assert.ok(themesCss.includes('html[data-theme="light"]'), 'clean light palette exists');
  assert.ok(themesCss.includes('--bg: #f6f8fb'), 'light page uses a near-white base');
  assert.ok(themesCss.includes('--shadow-glow: 0 0 0 transparent'), 'light glow is neutralised');
  const componentsCss = read('assets/css/components.css');
  ['Clean UI pass', 'Advanced UI v3', 'section-head::before',
    'body[data-ui-advanced="true"] .advanced-index',
    'body[data-ui-advanced="true"] .advanced-filter.is-active',
    'body[data-ui-advanced="true"] .advanced-card {',
    '.site-header::after { display: none; }',
    '.page-hero::before {'].forEach(needle => {
    assert.ok(componentsCss.includes(needle), `components.css: ${needle}`);
  });
  assert.ok(componentsCss.indexOf('Clean UI pass') < componentsCss.indexOf('html[data-theme="white"] body'), 'White theme still overrides the clean pass');
});

test('global SEO ships keywords, hreflang, keyword copy and richer home data', () => {
  const home = read('index.html');
  assert.ok(home.includes('<meta name="keywords" content="'), 'homepage keywords');
  ['free online study tools', 'GPA calculator', 'grade calculator', 'attendance calculator',
    'spaced revision planner', 'exam preparation'].forEach(needle => {
    assert.ok(home.includes(needle), `homepage keyword copy: ${needle}`);
  });
  assert.ok(home.includes('id="worldwide"'), 'worldwide section anchor');
  assert.ok(home.includes('Built for students everywhere'), 'worldwide section heading');
  assert.ok(home.includes('The interface is in English'), 'honest English-first language note');
  assert.ok(home.includes('appearance-studio'), 'appearance studio section');
  ['class="container home-metrics"', '>Free tools<', '>Categories<', '>Advanced dashboards<', '>Accounts needed<',
    'class="container home-speed"', 'No framework', 'Instant search', 'Cached offline', 'Runs locally'].forEach(needle => {
    assert.ok(home.includes(needle), `homepage metric band: ${needle}`);
  });
  PAGES.forEach(page => {
    const html = read(page);
    assert.ok(html.includes('<meta name="keywords" content="'), `${page}: keywords meta`);
    assert.ok(html.includes('<link rel="alternate" hreflang="en" href="'), `${page}: English hreflang`);
    assert.ok(html.includes('<link rel="alternate" hreflang="x-default" href="'), `${page}: default hreflang`);
  });
  const ld = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ld, 'home structured data');
  const data = JSON.parse(ld[1]);
  assert.ok(Array.isArray(data['@graph']), 'home structured data uses a graph');
  const website = data['@graph'].find(x => x['@type'] === 'WebSite');
  assert.equal(website.inLanguage, 'en', 'home language signal');
  assert.ok(website.audience && /worldwide/i.test(website.audience.audienceType), 'home audience signal');
  assert.ok(website.alternateName && website.alternateName.includes('Student Hub'), 'home alternate site name');
  assert.equal(website.potentialAction.target, SITE + '/?q={search_term_string}', 'sitelinks search target');
  const organization = data['@graph'].find(x => x['@type'] === 'Organization');
  assert.ok(organization && organization.logo, 'organization logo');
  assert.equal(organization.logo.url, SITE + '/assets/icons/icon-512.png', 'organization logo image');
  assert.ok(data['@graph'].some(x => x['@type'] === 'ItemList' && x.numberOfItems === 8), 'featured tool ItemList');
  const daily = data['@graph'].find(x => x['@type'] === 'ItemList' && x.name === 'Everyday free calculators');
  assert.ok(daily, 'daily calculator ItemList');
  assert.equal(daily.numberOfItems, 6, 'six everyday calculators');
  assert.equal(new Set(daily.itemListElement.map(x => x.url)).size, 6, 'unique daily calculator URLs');
  assert.ok(home.includes('id="daily-calculators"'), 'daily calculator homepage section');
  const searched = data['@graph'].find(x => x['@type'] === 'ItemList' && x.name === 'Most searched student tools');
  assert.ok(searched, 'most-searched ItemList');
  assert.equal(searched.numberOfItems, 6, 'six high-demand student tools');
  assert.ok(searched.itemListElement.every(x => x.url.includes('/tools/')), 'high-demand tool URLs');
  assert.ok(home.includes('id="searched-tools"'), 'searched tools homepage section');
  const everyday = data['@graph'].find(x => x['@type'] === 'ItemList' && x.name === 'Everyday student tools');
  assert.ok(everyday, 'everyday tool ItemList');
  assert.equal(everyday.numberOfItems, 7, 'seven everyday student tools');
  assert.ok(everyday.itemListElement.every(x => x.url.includes('/tools/')), 'everyday tool URLs');
  assert.ok(home.includes('id="everyday-tools"'), 'everyday tools homepage section');
  ['typing-speed-test', 'test-grade-calculator', 'sleep-calculator', 'bmi-calculator',
    'compound-interest-calculator', 'password-generator', 'random-number-generator'].forEach(id => {
    assert.ok(home.includes('/tools/' + id + '/'), `homepage links ${id}`);
  });
  ['final-grade-calculator', 'weighted-grade-calculator', 'student-budget-planner',
    'student-loan-calculator', 'random-group-generator', 'essay-outline-builder'].forEach(id => {
    assert.ok(home.includes('/tools/' + id + '/'), `homepage links ${id}`);
  });
  ['scientific calculator', 'fraction calculator', 'ratio calculator', 'standard deviation calculator',
    'mean median mode calculator', 'GPA percentage converter'].forEach(needle => {
    assert.ok(home.toLowerCase().includes(needle.toLowerCase()), `homepage daily keyword: ${needle}`);
  });
  const math = data['@graph'].find(x => x['@type'] === 'ItemList' && x.name === 'Math and time calculators');
  assert.ok(math, 'math and time ItemList');
  assert.equal(math.numberOfItems, 6, 'six math and time calculators');
  assert.equal(new Set(math.itemListElement.map(x => x.url)).size, 6, 'unique math calculator URLs');
  assert.ok(home.includes('id="math-essentials"'), 'math essentials homepage section');
  ['slope calculator', 'quadratic equation solver', 'Pythagorean theorem', 'area calculator',
    'volume calculator', 'time calculator'].forEach(needle => {
    assert.ok(home.toLowerCase().includes(needle.toLowerCase()), `homepage math keyword: ${needle}`);
  });
});

test('global scroll, reveal, sticky, palette and quick-bar UI ships on every page', () => {
  const uiJs = read('assets/js/global-ui.js');
  ['scroll-progress', 'back-to-top', 'header-context', 'is-stuck', 'has-reveal', 'data-reveal',
    'IntersectionObserver', 'command-palette', 'palette-input', 'palette-results', 'paletteActions',
    'data-palette-action', 'Toggle compact density', 'Print this page',
    "key === 'k'", "'escape'", "'arrowdown'", "'enter'", 'quick-action'].forEach(needle => {
    assert.ok(uiJs.includes(needle), `global-ui.js: ${needle}`);
  });
  assert.ok(!/(fetch|XMLHttpRequest|\beval\s*\(|\.innerHTML\s*=)/.test(uiJs), 'global-ui.js stays local and safe');

  PAGES.concat(DIR_PAGES).forEach(page => {
    const html = read(page);
    ['data-scroll-progress', 'data-back-to-top', 'data-header-context', 'data-command-palette',
      'data-palette-input', 'data-palette-results', 'data-palette-open', 'data-palette-close',
      'data-quick-action="search"', 'data-quick-action="tools"', 'data-quick-action="workspace"',
      'data-quick-action="top"', 'assets/js/global-ui.js'].forEach(needle => {
      assert.ok(html.includes(needle), `${page}: ${needle}`);
    });
    assert.equal((html.match(/rel="stylesheet"/g) || []).length, 4, `${page}: exactly four stylesheets`);
  });

  const mainCss = read('assets/css/main.css');
  const componentsCss = read('assets/css/components.css');
  const responsiveCss = read('assets/css/responsive.css');
  ['scroll-progress', 'is-stuck', 'header-context', 'scroll-padding-top', 'has-reveal',
    'data-density="compact"', 'usage-spark'].forEach(needle => {
    assert.ok(mainCss.includes(needle), `main.css: ${needle}`);
  });
  ['command-palette', 'palette-backdrop', 'palette-panel', 'palette-results', 'quick-bar', 'back-to-top',
    'home-metrics', 'home-metric', 'home-speed', 'home-speed-item', 'result-actions',
    'tool-glance', 'font-weight: 900'].forEach(needle => {
    assert.ok(componentsCss.includes(needle), `components.css: ${needle}`);
  });
  assert.ok(uiJs.includes('recentPaletteItems') && uiJs.includes('Recent · '), 'global-ui.js: recent tools in palette');
  const navJs = read('assets/js/navigation.js');
  ['prefetch', 'pointerover', 'pointerdown', 'focusin', 'saveData', 'effectiveType'].forEach(needle => {
    assert.ok(navJs.includes(needle), `navigation.js: ${needle}`);
  });
  assert.ok(mainCss.includes('font-weight: 900'), 'main.css: bold display headings');
  assert.ok(responsiveCss.includes('.quick-bar { display: grid; }'), 'responsive.css: mobile quick bar');
  assert.ok(responsiveCss.includes('prefers-reduced-motion') || mainCss.includes('prefers-reduced-motion'), 'reduced motion support');
});

test('heavy tool scripts load only where they are needed', () => {
  IDS.forEach(id => {
    const html = read(`tools/${id}/index.html`);
    assert.ok(html.includes('assets/js/calculations.js'), `${id}: calculations bundle`);
    assert.ok(html.includes('assets/js/tool-base.js'), `${id}: form helpers`);
  });
  const lightPages = ['index.html', 'advanced.html', 'about.html', 'privacy-policy.html', 'terms.html',
    'offline.html', '404.html', 'articles/study-tips/index.html', 'articles/exam-preparation/index.html'];
  lightPages.forEach(page => {
    const html = read(page);
    assert.ok(!html.includes('assets/js/tool-base.js'), `${page}: no form helpers`);
    if (page !== 'advanced.html') assert.ok(!html.includes('assets/js/calculations.js'), `${page}: no calculation bundle`);
  });
  assert.ok(read('advanced.html').includes('assets/js/calculations.js'), 'advanced local pulse needs the calculation bundle');
  ['contact.html', 'workspace.html'].forEach(page => {
    const html = read(page);
    assert.ok(html.includes('assets/js/tool-base.js'), `${page}: clipboard helpers`);
    assert.ok(!html.includes('assets/js/calculations.js'), `${page}: no calculation bundle`);
  });
  assert.ok(read('assets/js/tool-base.js').includes('result-actions'), 'tool-base ships a copy-result action');
  assert.ok(read('assets/js/usage.js').includes('currentStreak'), 'usage strip computes its own local streak');
  assert.ok(!read('assets/js/usage.js').includes('global.SHC'), 'usage strip no longer depends on the calculation bundle');
});

test('homepage directory deck ships working filters, sorting and view controls', () => {
  const home = read('index.html');
  const js = read('assets/js/home.js');
  const componentsCss = read('assets/css/components.css');
  const responsiveCss = read('assets/css/responsive.css');
  ['data-tool-directory', 'id="directory-search"', 'data-directory-search', 'id="directory-grid"',
    'data-directory-grid', 'data-directory-status', 'data-directory-empty', 'data-directory-reset',
    'id="directory-sort"', 'data-directory-sort'].forEach(needle => {
    assert.ok(home.includes(needle), `home directory: ${needle}`);
  });
  ['all', 'Academic Calculators', 'Study Planning', 'Learning Tools', 'Writing Tools', 'Student Utilities'].forEach(name => {
    assert.ok(home.includes(`data-directory-filter="${name}"`), `directory filter: ${name}`);
  });
  ['featured', 'az', 'newest', 'used'].forEach(value => {
    assert.ok(home.includes(`<option value="${value}">`), `directory sort: ${value}`);
  });
  assert.equal((home.match(/data-directory-grid/g) || []).length, 1, 'one directory grid');
  ['setupDirectory', 'data-directory-filter', 'data-directory-view', 'data-directory-search',
    'data-directory-sort', 'data-tool-card', 'localUsage', 'getDirectoryPrefs', 'setDirectoryPrefs'].forEach(needle => {
    assert.ok(js.includes(needle), `home.js: ${needle}`);
  });
  ['directory-deck', 'directory-toolbar', 'directory-filter', 'directory-status',
    'directory-grid.is-list', 'directory-empty'].forEach(needle => {
    assert.ok(componentsCss.includes(needle), `components.css: ${needle}`);
  });
  assert.ok(responsiveCss.includes('.directory-toolbar { grid-template-columns: minmax(0, 1fr); }'), 'responsive directory toolbar');
  assert.ok(responsiveCss.includes('.directory-grid.is-list .tool-card { flex-direction: column;'), 'responsive list view');
});

test('live usage strip is on-device only and ships on every page', () => {
  const usageJs = read('assets/js/usage.js');
  ['usageEvents', "SH.storage.prefs.get(KEY", "SH.storage.all('sessions')", "SH.storage.all('tasks')",
    "currentStreak", "record('view')", 'data-usage-spark', 'setInterval(update, 30000)'].forEach(needle => {
    assert.ok(usageJs.includes(needle), `usage.js: ${needle}`);
  });
  assert.ok(!/(fetch|XMLHttpRequest|sendBeacon)\s*\(/.test(usageJs), 'usage.js makes no network calls');
  const storageJs = read('assets/js/storage.js');
  assert.equal((storageJs.match(/usageEvents/g) || []).length >= 3, true, 'usage log is exported, imported and cleared with other prefs');
  const activeJs = read('assets/js/active-time.js');
  ['Date.now()', 'document.hidden', 'blur', 'focus', 'IDLE_MS', "KEY = 'activeTime'", "prefs.set(KEY, events)"].forEach(needle => {
    assert.ok(activeJs.includes(needle), `active-time.js: ${needle}`);
  });
  assert.ok(!/(fetch|XMLHttpRequest|sendBeacon)\s*\(/.test(activeJs), 'active-time.js makes no network calls');
  assert.equal((storageJs.match(/activeTime/g) || []).length >= 3, true, 'active-time log is exported, imported and cleared');
  assert.equal((storageJs.match(/studyTimeGoal/g) || []).length >= 3, true, 'study-time goal is exported, imported and cleared');
  ['weeklyStudyPlan', 'memoryReviews', 'focusQualityPrefs', 'examDayBriefPrefs',
    'finalGradePrefs', 'weightedGradePrefs', 'studentBudgetPrefs', 'studentLoanPrefs', 'groupSets', 'essayOutlinePrefs',
    'gradeTrendEntries', 'uiDensity', 'directoryPrefs'].forEach(key => {
    assert.ok((storageJs.match(new RegExp(key, 'g')) || []).length >= 3, `${key} is exported, imported and cleared`);
  });
  const baseJs = read('assets/js/tool-base.js');
  assert.ok(baseJs.includes("record('open'") && baseJs.includes("record('result'"), 'tool use is recorded locally');
  PAGES.concat(DIR_PAGES).forEach(page => {
    const html = read(page);
    assert.ok(html.includes('id="usage-bar"'), `${page}: usage strip`);
    assert.ok(html.includes('aria-label="Live study usage on this device"'), `${page}: device-only label`);
    ['actions', 'minutes', 'streak', 'tools', 'updated'].forEach(key => {
      assert.ok(html.includes(`data-usage="${key}"`), `${page}: ${key} metric`);
    });
    assert.ok(html.includes('data-usage-spark'), `${page}: seven-day sparkline`);
    assert.ok(html.includes('assets/js/usage.js'), `${page}: usage script`);
    assert.ok(html.includes('assets/js/active-time.js'), `${page}: active-time script`);
  });
  const privacy = read('privacy-policy.html');
  assert.ok(privacy.includes('no global or cross-user counter exists'), 'privacy discloses the local-only counter');
  assert.ok(privacy.includes('Website Time Tracker measures real active time on StudentHub'), 'privacy discloses local active-time measurement');
  assert.ok(privacy.includes('No active-time data is uploaded'), 'privacy states active time is not uploaded');
});

test('tool pages contain instructions, formulas, FAQs, related links and structured data', () => {
  IDS.forEach(id => {
    const html = read(`tools/${id}/index.html`);
    ['How the calculation works', 'Worked example', 'How to use this page', 'Frequently asked questions', 'Related tools', 'BreadcrumbList', 'WebPage', 'SoftwareApplication', 'FAQPage', 'data-favorite', 'data-copy-link', 'id="result"', 'data-ad-slot="tool"',
      'class="tool-glance"', 'href="#use-tool"', 'id="use-tool"', 'id="how-it-works"', 'id="worked-example"', 'id="how-to-use"', 'id="faq"', 'Runs locally', 'No sign-up'].forEach(needle => {
      assert.ok(html.includes(needle), `${id}: ${needle}`);
    });
  });
  ['matrix-calculator', 'probability-calculator', 'ohms-law-calculator'].forEach(id => {
    assert.ok(read(`tools/${id}/index.html`).includes('data-ui-advanced="true"'), `${id}: advanced UI v2`);
  });
});

test('advanced hub ships a working filterable dashboard directory', () => {
  const ids = ['study-hours-tracker', 'spaced-revision-scheduler', 'grade-goal-planner', 'focus-streak-habits',
    'syllabus-coverage-tracker', 'exam-readiness-score', 'study-pace-forecaster', 'assignment-priority-matrix',
    'deliberate-practice-planner', 'feynman-clarity-score', 'interleaving-schedule-builder', 'confidence-calibrator',
    'website-time-tracker', 'study-time-analytics', 'weekly-study-scheduler', 'memory-retention-forecaster',
    'focus-quality-score', 'exam-day-brief', 'grade-trend-analyzer', 'semester-risk-dashboard', 'study-load-balancer'];
  const root = read('advanced.html');
  const nested = read('advanced/index.html');
  assert.equal((root.match(/<h1[^>]*>/) || [])[0], (nested.match(/<h1[^>]*>/) || [])[0], 'pretty URL copy has the same heading');
  assert.equal((root.match(/<link rel="canonical" href="([^"]+)">/) || [])[1], (nested.match(/<link rel="canonical" href="([^"]+)">/) || [])[1], 'pretty URL copy has the same canonical');
  ids.forEach(id => {
    assert.ok(root.includes(`data-tool-id="${id}"`), `${id}: featured on hub`);
    assert.ok(nested.includes(`href="../tools/${id}/index.html"`), `${id}: crawlable link from nested copy`);
    assert.ok(read(`tools/${id}/index.html`).includes('data-advanced="true"'), `${id}: premium dashboard layout`);
    assert.ok(read(`tools/${id}/index.html`).includes('data-ui-advanced="true"'), `${id}: advanced UI v2`);
  });
  ['data-advanced-filter="all"', 'data-advanced-filter="study-planning"', 'data-advanced-filter="academic-calculators"',
    'data-advanced-filter="learning-tools"', 'Search 21 dashboards',
    'id="advanced-search"', 'id="advanced-sort"', 'id="advanced-clear"', 'id="advanced-grid"', 'id="advanced-status"', 'id="advanced-skeleton"',
    'id="local-pulse"', 'data-pulse-value="activeToday"', 'data-pulse-value="activeWeek"', 'data-ui-advanced="true"',
    'data-pulse-value="sessions"', 'data-pulse-value="streak"', 'class="advanced-new"',
    'data-ad-slot="advanced"', 'src="../assets/js/advanced.js"'].forEach(needle => {
    assert.ok(nested.includes(needle), `advanced hub: ${needle}`);
  });
  assert.equal((nested.match(/class="advanced-card" data-advanced-category=/g) || []).length, 21, 'twenty-one dashboard cards');
  assert.equal((nested.match(/class="advanced-new"/g) || []).length, 6, 'six new dashboard badges');
  const js = read('assets/js/advanced.js');
  ['querySelectorAll', 'data-advanced-filter', 'data-advanced-keywords', 'data-advanced-order', 'addEventListener(\'click\'', 'addEventListener(\'input\'', 'hidden',
    'data-pulse-value', 'activeTimeSummary', "storage.all('sessions')", 'streakStats', 'sortCards', 'advanced-clear'].forEach(needle => {
    assert.ok(js.includes(needle), `advanced.js: ${needle}`);
  });
  const componentsCss = read('assets/css/components.css');
  ['local-pulse', 'advanced-new', 'local-pulse-metrics'].forEach(needle => {
    assert.ok(componentsCss.includes(needle), `components.css: ${needle}`);
  });
});

const DIR_PAGES = ['about', 'contact', 'privacy-policy', 'terms', 'offline', '404', 'workspace', 'advanced'].map(name => `${name}/index.html`);

test('all internal links and asset paths resolve to generated files', () => {
  // Pages use paths relative to their own folder so they work from disk too.
  PAGES.concat(DIR_PAGES).forEach(page => {
    const html = read(page);
    const dir = path.posix.dirname(page.replace(/\\/g, '/'));
    const paths = Array.from(html.matchAll(/(?:href|src)="([^"]*)"/g)).map(m => m[1])
      .filter(value => value && !/^(https?:|mailto:|data:|#)/.test(value));
    paths.forEach(value => {
      const relative = value.split('#')[0].split('?')[0];
      if (!relative) return;
      const resolved = path.posix.normalize(path.posix.join(dir, relative));
      assert.ok(exists(resolved) && fs.statSync(path.join(ROOT, resolved)).isFile(), `${page}: broken local path ${value}`);
    });
  });
});

test('sitemap, fallback sitemap, robots, manifest and icons are complete', () => {
  const sitemap = read('sitemap.xml');
  const fallback = read('sitemap-fallback.xml');
  IDS.forEach(id => {
    assert.ok(sitemap.includes(`<loc>${SITE}/tools/${id}/</loc>`), `${id} in sitemap`);
    assert.ok(fallback.includes(`<loc>${SITE}/tools/${id}/</loc>`), `${id} in fallback sitemap`);
  });
  assert.ok(sitemap.includes(`<loc>${SITE}/advanced/</loc>`), 'advanced hub in sitemap');
  assert.equal((sitemap.match(/<loc>/g) || []).length, 96, 'sitemap has 96 crawlable URLs');
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'sitemap declares XHTML namespace');
  assert.equal((sitemap.match(/hreflang="en"/g) || []).length, 96, 'sitemap has English alternates');
  assert.equal((sitemap.match(/hreflang="x-default"/g) || []).length, 96, 'sitemap has default alternates');
  assert.ok(fallback.includes(`<loc>${SITE}/advanced/</loc>`), 'advanced hub in fallback sitemap');
  assert.ok(fallback.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'fallback sitemap has hreflang namespace');
  assert.equal((fallback.match(/<loc>/g) || []).length, (sitemap.match(/<loc>/g) || []).length, 'fallback sitemap is identical');
  const robots = read('robots.txt');
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), 'primary sitemap in robots.txt');
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap-fallback.xml`), 'fallback sitemap in robots.txt');
  const headers = read('_headers');
  assert.ok(headers.includes('/sitemap.xml') && headers.includes('Content-Type: application/xml; charset=UTF-8'), 'sitemap MIME header');
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(i => i.sizes === '192x192'));
  assert.ok(manifest.icons.some(i => i.sizes === '512x512'));
  manifest.icons.forEach(i => assert.ok(exists(i.src.replace(/^\//, '')), `icon ${i.src}`));
});

test('service worker precaches every tool page and app shell', () => {
  const sw = read('sw.js');
  assert.ok(/var CACHE = 'studenthub-[a-f0-9]{12}'/.test(sw));
  IDS.forEach(id => {
    assert.ok(sw.includes(`/tools/${id}/`), `${id} precached`);
    assert.ok(sw.includes(`/tools/${id}/index.html`), `${id}/index.html precached`);
  });
  ['/offline/', '/advanced/', '/advanced/index.html', '/assets/css/main.css', '/assets/js/core.js', '/assets/js/calculations.js',
    '/assets/js/global-ui.js', '/assets/js/usage.js', '/assets/js/active-time.js', '/assets/js/advanced.js'].forEach(u => assert.ok(sw.includes(u), `${u} precached`));
});

test('shipped JavaScript has no eval, innerHTML or external service calls', () => {
  const files = [];
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.js')) files.push(full);
  });
  walk(path.join(ROOT, 'assets/js'));
  walk(path.join(ROOT, 'tools'));
  assert.ok(files.length >= 35);
  files.forEach(file => {
    const src = fs.readFileSync(file, 'utf8');
    assert.ok(!/\beval\s*\(/.test(src), `${file}: no eval`);
    assert.ok(!/\.innerHTML\s*=/.test(src), `${file}: no innerHTML assignment`);
    assert.ok(!/(fetch|XMLHttpRequest)\s*\(/.test(src), `${file}: no network calls`);
    assert.ok(!/(api[_-]?key|secret|token)\s*[:=]\s*['"`]/i.test(src), `${file}: no configured secrets`);
    assert.ok(!/sk-[A-Za-z0-9]{16,}/.test(src), `${file}: no API key strings`);
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  });
});

test('ad tags are static, parse-time and present on every generated page', () => {
  const urls = [
    'https://afders.org/1/3c0e12112693371a49e8da1ecaf03499',
    'https://arwf.org/4/f9c719598061c9d7137f077570fe38b1',
    'https://bicea.org/21/9b5ea66616f3e02be4f9a4fe968d7547',
    'https://bicea.org/14/3d7fa5667db565ec11331c4b0846ee9b',
    'https://bicea.org/22/96d3c3868be22016392b6676ae58d572',
    'https://bicea.org/22/653d696ee696480838d88981cdc22017',
    'https://bicea.org/22/2a7ae2122f6ec4bd20ef21dc2fc36549',
    'https://bicea.org/22/d3c92408460d8bbd1ef88d5b494f6591',
    'https://bicea.org/22/6366160c27925729316ab34274191670',
    'https://bicea.org/22/d355cd0cea5acd36cbf0d91d9163f459'
  ];
  const bannerKeys = [
    '96d3c3868be22016392b6676ae58d572',
    '653d696ee696480838d88981cdc22017',
    '2a7ae2122f6ec4bd20ef21dc2fc36549',
    'd3c92408460d8bbd1ef88d5b494f6591',
    '6366160c27925729316ab34274191670',
    'd355cd0cea5acd36cbf0d91d9163f459'
  ];
  const ads = read('assets/js/ads.js');
  const generator = read('scripts/generate.js');
  const offSwitch = 'no' + 'ads';
  const count = (text, needle) => text.split(needle).length - 1;
  assert.ok(ads.includes('enabled: true'), 'ads are live');
  assert.ok(!ads.includes(offSwitch), 'no URL off switch in ads.js');
  assert.ok(!generator.includes(offSwitch), 'no URL off switch in the generator');
  assert.ok(!generator.includes('ads: ' + 'false'), 'no ad-free page option');
  const home = read('index.html');
  urls.forEach(url => assert.ok(ads.includes(url), `config: ${url}`));
  bannerKeys.forEach(key => assert.ok(home.includes("'key' : '" + key + "'"), `home banner key ${key}`));
  assert.ok(ads.includes("containerId: 'container-9b5ea66616f3e02be4f9a4fe968d7547'"), 'native container id in config');
  assert.ok(ads.includes("rel: 'sponsored noopener noreferrer'"), 'sponsored rel in config');
  assert.ok(!/createElement\(['"]script/.test(ads), 'no duplicate script injection');

  assert.ok(home.includes('<script data-cfasync="false" src="' + urls[0] + '"></script>'), 'pop-under in head');
  assert.ok(home.includes('<script data-cfasync="false" src="' + urls[3] + '"></script>'), 'social bar in head');
  assert.ok(home.includes("'key' : '96d3c3868be22016392b6676ae58d572'"), 'banner atOptions at parse time');
  assert.ok(home.includes('<script data-cfasync="false" src="' + urls[4] + '"></script>'), 'banner script at parse time');
  assert.ok(home.includes('data-ad-slot="home"') && home.includes('rel="sponsored noopener noreferrer"'), 'home slot and footer link');
  assert.ok(home.includes('data-ad-slot="home-native"'), 'home native ad slot');
  assert.ok(home.includes('data-ad-slot="home-top"'), 'extra top homepage sponsor slot');
  assert.ok(home.includes('data-ad-slot="home-math"'), 'extra maths homepage sponsor slot');
  assert.equal(count(home, 'class="ad-first-party"'), 2, 'two static homepage sponsor banners');
  assert.equal(count(home, urls[2]), 1, 'extra slots add no duplicate native script');
  assert.ok(home.includes("setAttribute('data-ad-blocked','1')"), 'ad-block detection script runs before ad tags');
  ['sponsored-blue.svg', 'sponsored-teal.svg', 'sponsored-violet.svg'].forEach(name => {
    assert.ok(exists('assets/ads/' + name), `first-party creative ${name}`);
  });
  assert.ok(ads.includes("noticeStorageKey: 'studenthub:ad-notice-dismissed'"), 'dismissible notice preference');

  const allPages = [...new Set(PAGES.concat(DIR_PAGES))];
  allPages.forEach(page => {
    const html = read(page);
    assert.ok(html.includes('<script data-cfasync="false" src="' + urls[0] + '"></script>'), `${page}: pop-under head tag`);
    assert.ok(html.includes('<script data-cfasync="false" src="' + urls[3] + '"></script>'), `${page}: social bar head tag`);
    assert.equal(count(html, urls[0]), 1, `${page}: one pop-under script`);
    assert.equal(count(html, urls[3]), 1, `${page}: one social bar script`);
    assert.equal(count(html, urls[2]), 1, `${page}: one native script`);
    assert.ok(html.includes('class="ad-slot ad-slot-active"'), `${page}: active ad slot`);
    assert.ok(/data-ad-slot="[^"]+"/.test(html), `${page}: labelled slot`);
    assert.ok(html.includes('rel="sponsored noopener noreferrer"'), `${page}: sponsored footer link`);
    assert.ok(html.includes("setAttribute('data-ad-blocked','1')"), `${page}: block detection`);
    assert.ok(!html.includes(offSwitch), `${page}: no URL off switch`);
    assert.ok(!/adsbygoogle|googlesyndication|pagead2/.test(html), `${page}: no unrelated ad network tags`);
  });

  const tool = read('tools/percentage-calculator/index.html');
  assert.ok(tool.includes('data-ad-slot="tool"'), 'tool slot');
  assert.ok(tool.indexOf('src="' + urls[2] + '"') < tool.indexOf('id="container-9b5ea66616f3e02be4f9a4fe968d7547"'), 'native script before its container');
  assert.ok(read('articles/study-tips/index.html').includes('data-ad-slot="article"'), 'article slot');

  const privacy = read('privacy-policy.html');
  ['afders.org', 'arwf.org', 'bicea.org', 'Advertising and third parties', 'every generated page', 'homepage also shows two additional', 'no URL switch'].forEach(s => {
    assert.ok(privacy.includes(s), `privacy discloses ${s}`);
  });
  assert.ok(!privacy.includes('Ads are not placed'), 'privacy has no ad-free claim');
});
