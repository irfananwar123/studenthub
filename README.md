# StudentHub

A complete, free, browser-based student productivity platform: 86 working tools with dashboard-style analytics, a filterable/sortable tool directory, saved compact density, real on-device study and website timing, grade trend charts, learning-theory planners, math and everyday calculators, high-demand grade/budget/loan/group/essay planners, typing, sleep, health, savings, password and random-number utilities, a dedicated Advanced hub, a private local workspace, search, a global scroll/command interface with recent tools, theme/density/print quick actions and intent-based page warming, an honest on-device live usage strip and seven-day sparkline, PWA/offline support, SEO-ready pages and responsive design. Heavy tool scripts load only where they are used, so browsing pages start lighter. Saved Light / White / Dark / Auto, accent colour and density choices control the whole interface, including charts, ad slots and study panels. Keyword-rich copy, hreflang signals and sitemap alternates help students everywhere discover the site. Built with HTML5, modern CSS3 and vanilla JavaScript. No paid APIs, no backend, no account. The site is funded by third-party advertising; those scripts are listed in the privacy policy.

**Production URL used for canonical tags:** `https://studenthub-2gs.pages.dev`

---

## 1. Project structure

```
studenthub/
├── index.html                  Homepage
├── advanced.html               Advanced dashboard hub (/advanced/)
├── about.html, contact.html, privacy-policy.html, terms.html
├── offline.html, 404.html, workspace.html
├── about/, contact/, privacy-policy/, terms/, offline/, 404/, workspace/, advanced/
│   └── index.html              Pretty-URL copies (so /about/ works on any static host)
├── robots.txt, sitemap.xml, manifest.webmanifest, sw.js, _headers
├── assets/
│   ├── css/                    themes.css, main.css, components.css, responsive.css
│   ├── js/                     core.js, calculations.js, storage.js, theme.js,
│   │                           navigation.js, search.js, tool-base.js, pwa.js,
│   │                           ads.js, app.js, home.js, contact.js,
│   │                           workspace.js, config.js, advanced.js, usage.js,
│   │                           global-ui.js, active-time.js
│   └── icons/                  favicon.svg, icon-192.png, icon-512.png
├── tools/<86 tools>/           index.html + tool.js for each tool
├── articles/<4 guides>/        index.html
├── scripts/
│   ├── generate.js             Regenerates all HTML, sitemap, robots and service worker
│   ├── content-*.js            Unique SEO content for each tool
│   ├── helpers.js, make-icons.py
└── tests/                      Unit, structural and real-browser smoke tests
```

### Important: generated files

The HTML pages, `sitemap.xml`, `robots.txt` and `sw.js` are generated from `scripts/`. After editing shared markup or tool content, regenerate with:

```bash
node scripts/generate.js
python scripts/make-icons.py   # only if you change the icons
```

The generated files are committed, so deployment needs **no build step**. Pages are real static HTML and crawlable.

---

## 2. Local preview

Any static server works. From the project root:

```bash
python -m http.server 8765
```

Open `http://127.0.0.1:8765/`. Service workers are enabled on localhost/127.0.0.1 and on HTTPS.

You can also open `index.html` directly (double-click it) and browse the whole site from disk. Every page uses URLs relative to its own folder, so CSS, JavaScript, tools and internal links all work without a server. Only install/offline features (service worker and web manifest) require HTTP(S) or localhost.

---

## 3. Before publishing

1. **Keep the final URL in sync.** If you change domain, search for `https://studenthub-2gs.pages.dev` in:
   - `scripts/generate.js` (`SITE`)
   - `assets/js/core.js` (`SITE.url`)
   Then run `node scripts/generate.js` so every canonical, Open Graph URL, sitemap entry and structured-data URL is updated. The `studenthub.pages.dev` name is taken by an unrelated site, so do not use it.
2. **Set a contact address.** Edit `assets/js/config.js`:
   ```js
   global.StudentHub.config = { contactEmail: 'you@your-domain.com' };
   ```
   No secrets belong in this file. The contact form only opens the visitor's email app; it never sends data to a server.
3. **Check the privacy policy** and update the contact details if needed.
4. **Advertising is live.** The supplied vendor tags are written into the generated HTML by `scripts/generate.js` (the `ADS` object near the top). They must be static, parse-time tags: the 468×60 tag calls `document.write`, which does nothing when injected after load.

   | Placement | Where it appears | Where to change it |
   | --- | --- | --- |
   | 468×60 display banner | Homepage slot | `ADS.bannerKey` / `ADS.banner` + `bannerAd()` |
   | Native banner | Homepage, Advanced hub, tool, article and static-page slots | `ADS.native` / `ADS.nativeContainer` + `nativeAd()` |
   | Social bar | Head of every generated page | `ADS.social` + `headAds()` |
   | Pop-under | Head of every generated page, all devices | `ADS.popunder` + `headAds()` |
   | Sponsored SmartLink | Footer of every generated page | `ADS.smartlink` + `sponsoredLink()` |

   Advertising is always on: every generated page — including the Advanced hub, Workspace, Privacy, Contact, offline and error pages — gets the static head tags, a native slot and a sponsored footer link. There are no ad-free pages and no URL switch that hides them. Setting `ADS.enabled = false` in `scripts/generate.js` and regenerating is a build-time master switch for removing every placement. `assets/js/ads.js` keeps the same URLs for reference and shows a clearly labelled first-party sponsored banner if a network returns no creative after four seconds. It also detects blocked ad scripts (via a parse-time error listener and a hidden bait element) and immediately shows those self-hosted banners plus a polite, dismissible notice asking the visitor to allow ads. The banners are plain SVG images in `assets/ads/` linking to the sponsor; they set no cookies and receive no study data. If a network replaces a tag, edit `ADS` in `scripts/generate.js`, regenerate and redeploy — editing `ads.js` alone will not change the live tags. Ad slots are richer, theme-aware dashboard cards; the networks and placement types are unchanged.

   Ad networks usually only serve creatives to approved publisher accounts and allowlisted domains. Test locally or from an unapproved domain and the scripts may return HTTP 200 while displaying nothing; the fallback link still gives visitors a working sponsored destination.

---

## 4. Tests

```bash
node --test tests          # 67 calculation + structure checks
node tests/browser-smoke.js # 151 real Chrome checks (needs Google Chrome installed)
```

The browser test starts its own local server and headless Chrome, then drives every tool, exercises the Advanced hub filters, the homepage directory filters/sorting/views and the live usage strip and sparkline, checks invalid inputs, persistence, service-worker registration, the Light/White/Dark/Auto theme (including system changes and local persistence), saved accent colours, compact density and appearance reset, scroll progress/back-to-top, sticky context, reveal-on-scroll, smooth anchors, the Ctrl+K command palette and its theme/density/print actions, the mobile quick bar, real active-time capture and local storage, mobile overflow, the bold type scale, the homepage metric/speed bands and the per-tool jump rail (structure suite), the clean light palette and advanced dashboard polish, light-page script splitting and the copy-result action, the new SEO meta tags and ad behaviour (including the extra homepage sponsor slots, always-on pages and a blocked-network simulation). It also opens pages from `file://` to confirm the UI, tools and relative links work directly from disk. It closes processes it started when finished, and reuses an already running local server if one is present. A separate layout sweep previously verified the earlier 74 routes at 1440, 820, 390 and 320 px in Light and Dark with ads active and blocked (1184/1184 clean). The current smoke suite additionally checks all 99 generated pages at phone width with no horizontal overflow.

See `TEST_REPORT.md` for the latest results and known limits.

---

## 5. GitHub upload (exact steps)

Using GitHub Desktop:

1. Open GitHub Desktop → **File → Add Local Repository**.
2. Choose `C:\studenthub` and click **Add repository** (initialise git if asked).
3. In the left panel, write a summary such as `Initial StudentHub release` and click **Commit to main**.
4. Click **Publish repository**, choose your GitHub account, enter `studenthub` as the name, leave it public (or private if you prefer) and click **Publish repository**.

Using the command line:

```bash
cd C:\studenthub
git init
git add .
git commit -m "Initial StudentHub release"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/studenthub.git
git push -u origin main
```

Create the empty repository on GitHub first if you use the command line. Do not commit local browser data; the project stores user data only in the visitor's browser.

---

## 6. Cloudflare Pages deployment (exact steps)

1. Sign in at <https://dash.cloudflare.com> → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorise GitHub and select the `studenthub` repository.
3. **Configure build:**
   - Project name: `studenthub-2gs` (already deployed at `https://studenthub-2gs.pages.dev`; `studenthub` is taken by another site).
   - Production branch: `main`.
   - Framework preset: **None**.
   - Build command: **leave empty**.
   - Build output directory: `/` (the project root).
   - Environment variables: none.
4. Click **Save and Deploy**. Cloudflare uploads the static files. No build or npm install is needed.
5. Open the `.pages.dev` URL from the deployment panel and confirm the homepage loads.
6. Check a nested route, for example `/tools/pomodoro-timer/` and `/about/`.
7. In **Settings → Functions**, no functions are needed. `_headers` is applied automatically.
8. If you connect a custom domain later, update the canonical URL as described in section 3 and redeploy.

### Notes on nested routes

Every route has a real file: `/tools/<slug>/index.html`, `/articles/<slug>/index.html`, `/advanced/index.html` and directory copies such as `/about/index.html`. The root `404.html` is the friendly error page.

---

## 7. Features delivered

- **86 working tools**: percentage, CGPA, GPA, grade, marks, attendance, score predictor, timetable maker, Pomodoro, exam countdown, study tracker, assignment planner, flashcards, quiz maker, revision notes, question picker, vocabulary trainer, word counter, character counter, reading time, text case, citation formatter, age, date difference, unit converter, discount calculator, simple interest calculator, tip calculator, prime number checker, Roman numeral converter, study hours tracker, spaced revision scheduler, grade goal planner, focus streak & habits, syllabus coverage tracker, exam readiness score, study pace forecaster, assignment priority matrix, deliberate practice planner, Feynman clarity score, interleaving schedule builder, confidence calibrator, scientific calculator, fraction calculator, ratio calculator, standard deviation calculator, mean median mode calculator, GPA percentage converter, slope calculator, quadratic equation solver, Pythagorean theorem calculator, area calculator, volume calculator, time calculator, website time tracker, study time analytics, weekly study scheduler, memory retention forecaster, focus quality score, exam day brief, final grade calculator, weighted grade calculator, student budget planner, student loan calculator, random group generator, essay outline builder, grade trend analyzer, semester risk dashboard, study load balancer, typing speed test, test grade calculator, sleep calculator, BMI calculator, compound interest calculator, password generator, random number generator, readability analyzer, keyword frequency analyzer, SEO meta tag generator, sitemap XML generator, robots.txt generator, SEO audit checklist, matrix calculator, probability calculator, Ohm's law calculator and the Study Workflow Planner.
- **Everyday calculators**: a keyword-rich homepage section and six dedicated pages for searches students use daily — scientific expressions (safe parser, no `eval`), fractions, ratios/proportions, standard deviation, mean/median/mode and GPA↔percentage conversion. Each page has formulas, worked examples, FAQs, structured data and a sitemap entry.
- **Math essentials**: a second homepage section with six more fully working calculators — slope from two points, quadratic roots (including complex conjugates), Pythagorean theorem sides, five shape areas, five solid volumes and time add/subtract with decimal hours. Pure functions live in `calculations.js`, pair with unit tests and a dedicated homepage `ItemList`, and never use a server.
- **Most searched student tools**: six additional real pages for the queries students actually search - Final Grade Calculator (required mark with honest "already secured"/"impossible" states), Weighted Grade Calculator (category contributions and target gap), Student Budget Planner (monthly costs and weekly allowance), Student Loan Calculator (repayments, interest and extra-payment savings), Random Group Generator (balanced, seeded and repeatable teams) and Essay Outline Builder (word budgets and prompts, never ghost-written prose). Each has formulas, a worked example, FAQs, structured data, a homepage section and a sitemap entry.
- **Everyday student tools**: seven local pages for high-volume searches - Typing Speed Test (live WPM, accuracy, errors and a saved personal best), Test Grade Calculator (questions or points, three letter-grade scales and a target), Sleep Calculator (best bedtime or wake-up time from 90-minute cycles), BMI Calculator (metric and imperial, category and healthy weight range), Compound Interest Calculator (monthly contributions and a yearly table), Password Generator (secure random passwords and entropy estimate) and Random Number Generator (any range, duplicate control, sorting and copy). Each has formulas, a worked example, FAQs, structured data, a homepage `ItemList` and a sitemap entry.
- **Discount calculator**: a local **Student Utilities** page for checking a sale before paying. It applies a first percentage discount, an optional second stacked discount, and optional sales tax, then shows the price after each step, the savings before tax, the effective discount and the final price. A worked example uses 120 with 20% + 10% off and 8% tax. The page uses the calmer Advanced UI surface while remaining a normal library tool, with no shop connection, network call or saved data.
- **Four more local utilities**: **Simple Interest Calculator** (interest, total amount and monthly interest from principal, annual rate and years), **Tip Calculator** (tip, total and an even split between people), **Prime Number Checker** (primality, factors and the next prime with a clear size limit) and **Roman Numeral Converter** (numbers 1–3999 to standard Roman numerals and back, accepting lowercase input and rejecting malformed values). Each has a validated form, a worked example, formulas, FAQs, structured data and a sitemap entry, and all calculations stay in the browser.
- **Study Workflow Planner**: a local-only **Study Planning** page that turns exam dates, topic confidence and realistic available minutes into a checkable seven-day workflow. Add up to twelve subjects with an exam date, weak topic, confidence score and cycle target; the planner ranks them by urgency and confidence, breaks the work into focus blocks (rebuild, diagnose, strengthen, practice, recall and exam drill) and interleaves subjects across the week without exceeding the daily capacity. Today's focus, per-day loads, subject progress and warnings stay on the page. Checking a block records local progress, **Replan remaining** carries completed minutes forward and schedules only unfinished work, and CSV export or print produces a paper copy. Invalid dates, duplicates, over-capacity targets, passed exams and work that would fall after an exam are reported honestly instead of hidden.
- **Faster search and clearer brand signals**: the search index is built once when `core.js` loads, so each keystroke and the command palette reuse one lowercase index instead of rebuilding strings across 86 tools. Homepage and 404 search accept `?q=`, which matches the `SearchAction` target used by search engines. Brand metadata now includes `alternateName` entries, an `Organization` `logo` image and an Apple touch icon alongside the existing title, Open Graph and icon links. These metadata changes improve consistency and machine readability; they do not guarantee search placement.
- **Advanced STEM calculators**: Matrix Calculator (2x2/3x3 add, subtract, multiply, determinant, inverse, transpose and scalar multiplication with a copied report), Probability Calculator (union, intersection, complement, exactly-one, conditional probability and optional nCr/nPr) and Ohm's Law Calculator (solve voltage, current, resistance and power from any two values, with inconsistency warnings). All three use the calmer Advanced UI v2 surfaces, run locally and add no network dependency.
- **Full-library directory**: all 86 tools stay crawlable in static HTML and can be filtered by category, searched by name, sorted by featured order/name/newest/on-device usage and switched between grid and compact list views. Filter, sort and view choices persist locally and are included in backup export/import and clear-all; “Most used here” uses only this device’s usage log and recent tools.
- **Bold interface**: a heavier, clearer type scale across headings, cards, metrics, labels, buttons and the footer; a four-metric “at a glance” band on the homepage; a sticky-friendly jump rail on every tool page that links straight to Use the tool, the formula, a worked example and the FAQ, with “Runs locally” and “No sign-up” chips; and hover emphasis on tool titles and cards. The same four stylesheets carry the heavier weights, with Light, White, Dark and Auto all keeping their existing palettes.
- **Clean UI pass**: Light now uses a quieter near-white palette with hairline borders and short shadows, flat card and button surfaces, a single-accent page-hero rail, a calmer header and solid navy hero/footer panels. Advanced pages gain a third UI layer: hub and dashboard cards use one left accent rail, the hub index becomes a compact numbered badge, toolbars and status strips stay flat, and filter chips use a solid active state. Everything lives in the existing four stylesheets; White keeps its plain white overrides, Dark keeps its palette tokens, and Auto follows the light or dark mode it resolves to.
- **Advanced UI v4**: the advanced workspace and every tool page now share an instrument-panel language. The on-page jump rail is a segmented command bar with a live "Dashboard"/"Tool" label, advanced panels use compact monospace micro-labels and a flat top rule, stat tiles gain short accent caps, and the hub cards read metric-first with a monospace category dot, a bordered index badge and a circular arrow action that fills on hover. The hub hero mock becomes a clean local-analytics card with a labelled status, a 78% progress meter and monochrome bars, while the stat strip, Local pulse and filter toolbar stay flat and text-led. No gradient text, glass or new dependency was added; White keeps its plain overrides, Dark keeps its palette and reduced-motion still applies.
- **Global interface**: a compact scroll-progress bar, back-to-top control, context-aware sticky header, reveal-on-scroll cards, smooth in-page anchors with an active section indicator, a Ctrl+K command palette with keyboard navigation and recent tools, copy-link on every tool, and a mobile quick bar. The palette also offers working Light/White/Dark theme, compact-density toggle and print actions; actions close the palette before running. One deferred `global-ui.js` powers all of it inside the existing four stylesheets, and reduced-motion preferences disable the animation. Tool pages add a **Copy link** action beside Save/Print, and every generated result card offers a one-click **Copy result** action.
- **Fast by design**: the heavy calculation bundle and form helpers load only on the pages that use them, so the homepage, articles and static pages skip about 80 KB of JavaScript (measured: 101 KB of scripts on the homepage versus 181 KB on a tool page). Internal pages are warmed on hover, keyboard focus or touch press, slow/data-saving connections are left alone, and the service worker keeps visited pages available offline. The homepage states these choices plainly in a “No framework · Instant search · Cached offline · Runs locally” strip.
- **Advanced Studio v5 look**: the Advanced hub and advanced dashboard pages now use an editorial studio system inside the same four stylesheets. Serif display headlines and monospace labels sit on flat paper surfaces with ink rules, sharp corners and solid accent bars; the glowing hero, glass panels, gradient card washes and lift animations are replaced by a ruled masthead, a report-style readiness sheet, a ledger stat strip and index-card tiles. Light and White stay white and high-contrast, Dark keeps its palette, and reduced motion still applies. New markup is limited to a dateline, folio and section index; all filters, sorting, Local pulse metrics, links, saved preferences and ad placements are unchanged.
- **Advanced hub**: a premium, filterable `/advanced/` dashboard with live loading skeletons, category filters, keyword search, four sort modes (featured, A–Z, newest, category) and a Clear control, twenty-one linked tool cards, six “New” badges, a device-local pulse rail, a fourth “Learning theory” filter, a connected workflow and crawlable nested URLs. The **Advanced Studio v5** style uses `data-ui-advanced="true"`, flat paper surfaces, stronger scan hierarchy, ink rules and reduced decorative noise inside the same four stylesheets. The hub, its filters and all advanced tools are precached for offline use.
- **Advanced study analytics**: live study timer with saved sessions, weekly goal ring, 7-day bars, subject breakdown and 35-day heatmap; automatic spaced-review plans with completion tracking; required-marks planning for every remaining assessment; daily habit streaks with a consistency heatmap; syllabus coverage by subject and confidence; weighted exam readiness scoring; pace forecasting with ideal vs current curves; and assignment urgency/workload ranking. All charts and totals are calculated locally and stored only in the browser.
- **Grade Trend Analyzer**: log marks by subject and date, then read an SVG trend line, weighted subject-average bars, first-to-latest change and a least-squares next-score estimate. It includes a loadable example, CSV export and a clear action; entries stay in LocalStorage, are included in workspace export/import/clear-all, and are never uploaded.
- **Real timing dashboards**: Website Time Tracker measures active StudentHub tab time with visible/focused and idle-aware segments, a live clock, daily goal ring, seven-day bars and top tool/page rankings; Study Time Analytics combines those device-local totals with saved sessions, with an explicit overlap caveat, source split, subject totals, trends and CSV export. No timing data is uploaded.
- **New planning dashboards**: a capacity-aware weekly scheduler with priority/deadline ranking and overflow warnings, an exponential forgetting-curve retention forecaster with suggested review dates, a transparent five-part focus-quality score from saved sessions, and a printable exam-day evidence brief that shows the target gap beside local study, task and active-time signals. Each explains its model and saves only on this device.
- **Study Load Balancer**: add deadlines with effort and importance, set the hours you can realistically study each week, and read a week-by-week load chart against capacity. Overloaded weeks are flagged, every deadline gets a transparent priority score and weekly/daily hour target, and the saved list has its own search, risk filter and sort controls. Deadlines stay in LocalStorage, join workspace export/import/clear-all and can be exported as CSV.
- **Learning-theory dashboards**: deliberate practice planning with feedback weighting, Feynman clarity scoring with a five-part breakdown, an interleaving schedule builder that actually favours weak topics without back-to-back repeats, and confidence calibration with bias, Brier-style error and trend. Each has a local draft, an example button and a plain-language explanation of the model.
- **Live usage strip**: a top-of-page strip that recomputes interactions today, studied minutes, day streak and tools used this week from LocalStorage events and saved IndexedDB sessions. A labelled seven-bar sparkline shows the same local signals across the last seven days, with no global counter, analytics service or server upload.
- **Personal workspace**: favourites, recent tools, progress, all local collections, JSON export/import and clear-all. The usage log, active-time timeline, study-time goal, weekly plan, saved reviews, focus preferences, exam-brief preferences, directory preferences, density choice and the final-grade, weighted-grade, budget, loan, group and essay-outline drafts, grade-trend mark entries, semester-risk subjects, study-load deadlines and typing-test personal bests are included in export/import and removed by clear-all.
- **Search**: instant filtering by name, category, description and keywords with relevance ranking, so exact names and name-prefix matches appear first; keyboard arrows/Enter/Escape; recent searches; empty state; 404-page search. The Advanced hub adds its own keyword search, four sort modes and a Clear control.
- **Privacy**: no login and no server storage of study data. StudentHub's own code has no analytics; third-party ad scripts are disclosed in the privacy policy. LocalStorage for preferences, drafts, the on-device usage log and active-time totals; IndexedDB for collections. The privacy policy explains that no global user counter exists and that active timing is measured only in the current visible, focused tab.
- **PWA**: manifest, installable icons, versioned service worker, offline fallback, offline indicator and automatic cache cleanup.
- **Appearance studio**: a homepage panel with live preview plus Light/White/Dark/Auto, Blue/Violet/Teal/Amber accent and Comfortable/Compact density controls. The dedicated White option uses a plain white interface, full-strength text and bold labels while leaving Light, Dark and Auto unchanged. Theme, accent and density are applied before paint, saved in LocalStorage, included in backup export/import, cleared with workspace data and available in the mobile navigation. Accents recolour buttons, charts, cards, gradients, heatmaps and ad slots; compact density tightens spacing without shrinking text or controls.
- **Global discovery**: keyword-rich homepage and page-level keyword metas, `hreflang="en"` plus `x-default` on every page, matching `xhtml:link` alternates in both sitemaps, richer WebSite/Organization/WebPage/SoftwareApplication/FAQPage/ItemList structured data, and an honest English-first worldwide section. No translated pages are claimed.
- **SEO**: unique titles/descriptions/canonical/OG tags plus OG image/locale, secure image URL, image type/size/alt, Twitter card/image alt, explicit `robots` index/follow directives with snippet/image limits, matching `googlebot` and `bingbot`, keywords, abstract/subject/category/classification, author/publisher/creator/application-name, `rel="sitemap"`, Google Search Console and Bing Webmaster Tools verification metas, H1/H2 structure, explanatory content, formulas, worked examples, FAQs, related tools, BreadcrumbList, WebPage, WebSite, Organization, SoftwareApplication, FAQPage and ItemList structured data, primary and fallback sitemaps, and robots. The four local-only **SEO Meta Tag Generator**, **Sitemap XML Generator**, **Robots.txt Generator** and **SEO Audit Checklist** tools produce copy-paste tags, downloadable snippets/`sitemap.xml`/`robots.txt`, and a transparent readiness checklist. These improve discoverability; no meta tag can force a top search position or guarantee traffic.
- **Visual system**: token-driven UI in exactly four stylesheets - a near-white Light palette, restrained borders, flat cards and buttons, a left-rail page hero, a calmer header, solid navy hero/footer panels, a segmented tool command bar, monospace dashboard micro-labels and capped stat tiles, category-tinted Advanced dashboards with numbered hub badges, left accent rails and circular card actions, the local-pulse insight rail and card badges, refined tool workspaces and smoother easing. Stylesheets use content-derived version queries so CSS-only deploys appear immediately instead of waiting on the one-hour cache; all motion is neutralised by reduced-motion settings.
- **Accessibility**: semantic landmarks, skip link, visible focus, ARIA live results, labelled controls, reduced-motion support, keyboard search and timer controls.
- **Performance**: system fonts, no dependencies, small vanilla scripts, deferred JS, tiny PNG/SVG assets, no layout-shifting imagery, simple CSS animations only.
- **Advertising**: five live placement types (banner, native, social bar, pop-under, SmartLink) generated as static parse-time tags and active on every page, plus two extra labelled first-party sponsor banners on the homepage. All placements are disclosed in the privacy policy, and first-party banners also appear when a creative is missing or an ad blocker stops the network tags.

---

## 8. Known limitations

- No account or cloud sync by design; backups are manual JSON files.
- The interface is English only. `hreflang="en"` and `x-default` mark that honestly; translated pages are not provided.
- Citation formatting covers basic books in APA/MLA/Chicago only and is not a verified bibliography service.
- The score predictor is arithmetic, not a guarantee; institution-specific rules are not modelled.
- The timetable uses a simple priority-based placement algorithm, not constraint optimisation.
- Revision notes are plain text; there is no rich-text formatting.
- Flashcard tracking marks known/difficult but does not schedule spaced-review dates.
- There are no push notifications; deadline reminders must be added to a personal calendar.
- Google AdSense is not integrated; the supplied third-party network tags are used instead. Earnings and referral traffic are not guaranteed, and ad networks can change or block tags without notice.
- Core Web Vitals were not measured with Lighthouse in this environment; real-world values depend on hosting, device and network.
- Search engines rank pages independently; keyword-rich pages, structured data and sitemaps improve discoverability but cannot guarantee a top result in Google, Bing, DuckDuckGo or any browser. GPA conversions are estimates on a linear/common convention and must be checked against institutional rules.

The site is otherwise fully functional; no buttons are decorative or non-functional.
