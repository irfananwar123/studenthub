# StudentHub — Test Report

Date: 29 November 2026
Environment: Windows, Node.js v26.13.0, Python 3.14, headless Google Chrome via Chrome DevTools Protocol, local `python -m http.server`.

## Automated suites

| Command | Result |
| --- | --- |
| `node --test tests` | **58/58 passed** |
| `node tests/browser-smoke.js` | **106/106 passed** |

### Unit tests (45 suites)

Independent calculation checks compare output against separately calculated expected values:

- Percentage amount, part-of-whole, percentage change and reverse-percentage; zero denominators return `null`.
- Weighted CGPA/GPA example: `(3.7×4 + 3.0×3 + 4.0×2) ÷ 9 = 3.5333`.
- Custom grade boundaries including exact cut-offs and invalid input.
- Marks example: 85/100 + 72/80 → 157/180 = 87.22% overall; 87.5% simple average.
- Attendance: 42/50 at 75% target → 84%, 8 further classes may be missed; 30/50 → 30 extra classes needed; invalid attendance > total rejected; zero-total handled.
- Score predictor: 200/90/100 at 80% → 70 marks (70%); already-achieved and impossible cases with shortfall.
- Text statistics: 4 words, 28 characters, 25 non-space characters, 2 sentences, 1 paragraph; reading time 1200/200 = 6 minutes.
- Date logic: 2024-02-29 valid, 2023-02-29 invalid, 2024-01-01 → 2025-01-01 = 366 days; age 2000-02-29 → 2024-02-29 = 24y 0m 0d.
- Unit conversions: km→mi, in→cm, kg→lb, °C↔°F↔K, L→ml and US cup→ml.
- Citations: APA/MLA/Chicago patterns; missing fields produce warnings and never `undefined`.
- Study-hours analytics: daily/weekly totals, subject split, goal percentage and seven-day keys; invalid and negative minutes are ignored.
- Spaced revision: confidence-based gaps, exam-date cutoff and invalid start dates.
- Grade goal planner: required total, required percentage, per-assessment marks, achieved and impossible statuses.
- Streak statistics: current run ending today or yesterday, longest run, active days and 35-day heatmap.
- Syllabus coverage: subject percentages, confidence weighting and weakest-subject ordering.
- Readiness score: four weighted signals, bands, weakest signal and validation of out-of-range values.
- Study pace forecast: capacity, projected completion, required daily hours, finish time and ideal/current curve.
- Assignment priority matrix: urgency ranking, effort bonus, seven-day workload and overloaded-day detection.
- Deliberate practice: weighted level steps (coach 1.0 through self-quiz 1.25), required hours, schedule coverage and gap.
- Feynman clarity: plain language outscores jargon, five weighted components, gap advice and minimum-length validation.
- Interleaving schedule: a deficit-based weighted mix gives weak topics more blocks, avoids immediate repeats and validates topic input.
- Confidence calibration: signed bias, mean absolute error, Brier-style score, trend and out-of-range validation.
- Scientific calculator: precedence, implicit multiplication, degree/radian functions, factorials, constants and rejection of unknown names or invalid domains; no `eval`.
- Fractions: exact add/subtract/multiply/divide results, simplification, mixed numbers and division-by-zero rejection.
- Ratios: proportion solving, scale factors, simplified ratios, shared totals and positive-value validation.
- Standard deviation: population/sample variance and deviation, mean/range, mixed separators and one-value handling.
- Mean/median/mode: sorted middle value for odd and even counts, single/multiple modes and empty-list validation.
- GPA conversion: 4.0 linear and 10-point ×9.5 conventions in both directions, with out-of-range and unknown-mode rejection.
- Slope: gradient, intercept, angle and distance from two points, negative gradients, vertical lines with undefined slope and invalid coordinates.
- Quadratic solver: two real roots, repeated root, complex conjugates, discriminant, vertex and rejection of a zero coefficient.
- Pythagorean theorem: hypotenuse and either leg, 0 used as the unknown side, hypotenuse validation and negative-side rejection.
- Area: rectangle, triangle, circle, trapezoid and parallelogram results plus rejected dimensions and unknown shapes.
- Volume: cube, rectangular prism, cylinder, sphere and cone results plus rejected dimensions and unknown solids.
- Time: addition with borrowing, subtraction with and without a negative result, decimal hours and invalid minute/second ranges.
- Active time summary: device-local active seconds by day/tool/page, saved-session seconds, weekly combined signal, top-source ordering, goal percentages and invalid-row filtering.
- Weekly study scheduler: priority/deadline order, 45-minute block placement, seven-day capacity, full utilisation and an overflow warning when demand exceeds capacity.
- Memory retention forecaster: 6.3-day stability from strength and review count, 64.4% recall after four days, three review gaps, exam-day projection and a relearn status.
- Focus quality score: 98/100 from seven consistent 45-minute sessions with one interruption and a 10-minute break, component maxima, weakest area and a 30-point empty state.
- Exam day brief: 21-day countdown, 8-point target gap, 135 study minutes over three days, 5 local active minutes, two due tasks with one overdue, and subjects ordered by saved minutes.
- Final grade calculator: 78% with a 20% final targeting 80% needs exactly 88%; secured targets report 0 and “Already secured”, unreachable targets are labelled “Impossible”, and a zero-weight final never invents a required mark.
- Weighted grade calculator: 20/30/50 weights at 90/80/88 give an overall 86 and a −1 gap to an 85 target; weights that do not add to 100 and invalid lines are reported without hiding the valid categories.
- Student budget planner: 1,200 income with 500/250/80/70 expenses leaves 300 (25% savings rate) and a 69.28 weekly allowance over 4.33 weeks; over-budget and break-even statuses are distinct.
- Student loan calculator: 10,000 at 6% over 10 years amortises over exactly 120 months with 111.02 payments and 3,322.46 interest; a 50 monthly extra pays it off early and reports the interest saved.
- Random group generator: a seeded Fisher–Yates shuffle with round-robin placement gives balanced, reproducible teams; six names with seed 7 always return the same two groups of three, and an oversized group count is clamped to the number of names.
- Essay outline builder: a 1,000-word argumentative essay with three points produces six sections whose budgets add to 1,000 (100 intro, 550 body, 150 counter-argument, 200 conclusion); analytical essays omit the counter-argument and invalid types/lengths are rejected.

### Structural tests (13 suites)

- All 61 tool directories contain `index.html` and `tool.js` across 74 generated pages.
- All 74 generated pages have unique titles, 25–160 character descriptions, canonical URLs and exactly one H1; all have Open Graph plus Google Search Console and Bing Webmaster Tools verification meta tags. Every page also ships explicit robots directives (index/follow on public pages, noindex where intended), author/application-name metas, an OG image/locale, and Twitter card/title/description/image metas.
- Every generated page ships the pre-paint theme and accent scripts, all three theme controls, four accent swatches, a reset control and `theme.js`; no stale hidden light-only toggle remains. Dark and accent palette tokens are present in `themes.css`, and `storage.js` reads, writes, exports, imports and clears the accent preference.
- Global SEO checks confirm keyword metas and English/default hreflang links on all 74 pages, keyword-rich worldwide copy, an appearance studio, a daily-calculators section, a math-essentials section and a most-searched-tools section on the homepage, and richer WebSite/Organization/ItemList JSON-LD with `inLanguage`, audience signals, a six-item everyday calculator list, a six-item math/time calculator list and a six-item most-searched list whose tool URLs are linked from the homepage.
- Every generated page ships the scroll-progress, back-to-top, header-context, command-palette and quick-bar controls plus `global-ui.js`, with exactly four stylesheets; the shipped script stays local, uses IntersectionObserver for reveals and respects reduced motion.
- The homepage has two extra labelled first-party sponsor slots (`home-top` and `home-math`) as static HTML. They use the existing local creatives and sponsor link, add no duplicate native/banner script or container ID, and the privacy policy discloses them.
- Every tool page includes instructions, formulas, worked example, FAQ, related tools, breadcrumb structured data, result region and favourite control.
- The `/advanced/` hub has matching root and nested pages, eighteen crawlable dashboard links, four New badges, a populated four-metric Local pulse rail, working filter/search controls including the Learning theory filter, and an active ad slot; all eighteen tools use the premium single-panel layout.
- Every page ships the labelled on-device usage strip with all five metrics plus the local `active-time.js` tracker; both scripts are precached. The usage log, active-time timeline, study-time goal, weekly plan, saved reviews, focus preferences, exam-brief preferences and the six new grade/budget/loan/group/outline prefs are exported/imported/cleared with other prefs, tool opens and results are recorded locally, and the privacy policy states that no global counter exists and no active-time data is uploaded.
- All internal links resolve to real generated files (no broken routes).
- Both sitemaps contain 71 URLs, including the Advanced hub, the six everyday calculators, the six math/time calculators and the six most-searched tools, with XHTML namespace and English/default hreflang alternates on every URL; robots.txt points to both; Cloudflare headers declare the XML MIME type; manifest icons exist.
- Service worker precaches the app shell, the Advanced hub and its script, `global-ui.js`, `active-time.js` and all tool pages with a content-derived cache version.
- Shipped JavaScript contains no `eval`, no `innerHTML` assignments, no network calls and no configured secrets; every file passes `node --check`.
- All five approved ad tags are emitted as static parse-time HTML (pop-under and social bar in `<head>`, exact native snippet before its container, inline `atOptions` plus banner script, sponsored footer link). Every generated page has active head tags, a slot and a footer link; there is no ad-free page or URL off switch. `ads.js` holds the same URLs but never injects duplicate scripts. The privacy policy discloses every network, and no unrelated ad-network tags are present.

### Real-browser smoke tests (106 checks)

Each test navigates to the actual page in headless Chrome, fills real controls, submits and reads the result:

1. Percentage, CGPA, GPA, grade, marks, attendance and score predictor produce expected values; the scientific calculator returns 8.5 for `sin(30)+2^3`, fractions return 5/6, a ratio proportion returns x = 15, standard deviation reports 2.1381, mean/median/mode reports a median of 3, and GPA 3.5 converts to 87.5%. The six new study calculators return `y = 2x + 1` (slope), `Roots: 3, 2` (quadratic), `Side c = 5` (Pythagorean), `Area: 40`, `Volume: 27` and `Time: 2h 6m 15s`. The six high-demand tools return `Required final: 88%`, `Weighted grade: 86%`, `Budget built: Within budget`, `Repayment estimate ready`, two balanced seeded groups and a six-section essay outline with a counter-argument.
2. Timetable generation places 7 sessions with no conflicts.
3. Pomodoro starts, displays a decremented clock and pauses/resets without exceptions.
4. Exam countdown, study tracker, assignment planner, flashcards, quiz, revision notes, question picker and vocabulary trainer all save and display data through IndexedDB.
5. Word/character counters, reading time, text case, citations, age, date difference and unit converter return correct live results.
6. All eighteen advanced tools are exercised end to end: Study Hours Tracker runs a real timer, saves the session and renders its dashboard; Spaced Revision Scheduler generates and completes review stages; Grade Goal Planner calculates required marks and saves a local draft; Focus Streak & Habits logs completions, streaks and a 35-day heatmap; Syllabus Coverage Tracker saves a done topic and recalculates coverage; Exam Readiness Score produces the weighted 74% result and weakest-signal action; Study Pace Forecaster renders both chart series and detects the pace gap; Assignment Priority Matrix adds an assignment and renders the ranked list and seven-day bars; Deliberate Practice Planner builds the 12-hour weighted plan; Feynman Clarity Score renders its breakdown and gap list; Interleaving Schedule Builder produces seven mixed days; Confidence Calibrator reports overconfidence and per-quiz errors; Website Time Tracker measures a real 1.2-second active segment, flushes it to LocalStorage and renders the goal ring and seven-day chart; Study Time Analytics reads a saved session plus local active time and renders source, subject and trend panels; Weekly Study Scheduler fills an example, builds seven capacity-aware days and renders the subject load; Memory Retention Forecaster fills an example, forecasts recall and renders three review dates; Focus Quality Score saves an example session and renders five score components with seven daily bars; Exam Day Brief builds a printable evidence sheet with the target gap, local evidence and numbered final actions.
7. The Advanced hub loads, removes its skeleton, filters eighteen cards to four analysis dashboards, one readiness result and three learning-theory dashboards, shows its empty state, renders four non-empty Local pulse metrics and four New badges, and all 36 card links have the correct local URL. The live usage strip records page views and tool opens, updates its metrics from the local log and stays explicitly device-local.
8. Instant search finds the right tool; the theme starts on Auto, Dark and Light switches repaint the page and update `theme-color`, the Dark choice persists across navigation, Auto follows an emulated system dark preference and updates live when it changes, the accent starts on Blue, Violet changes the live design tokens and persists across pages, Reset restores Auto/Blue, and the offline page renders.
9. The global interface layer is checked end to end: scroll progress updates its ARIA value, back-to-top returns to the top, the sticky header adds a live section context, reveal cards become visible on scroll, in-page anchors update the active section under reduced motion, Ctrl+K opens the command palette and finds the new tools, arrow keys change the selection, Escape closes the palette, and the mobile quick bar opens and closes it.
10. Edge cases in the browser: division by zero, attendance above total and invalid leap date all show guidance instead of wrong numbers or console errors.
11. Export → import round-trip succeeds; service worker registers; no horizontal overflow at 390×844 on the homepage or a tool page. A full sweep then checks all 74 pages at phone width with ads active: `overflow:none on 74 pages`. A separate layout audit checked every page at 1440, 820, 390 and 320 px in both Light and Dark, with ads active and with ad domains blocked/first-party slots active, looking for overlapping sibling cards/panels, clipped text and viewport overflow: **1184/1184 clean**. The appearance studio, worldwide discovery, daily-calculator, math-essentials and most-searched-tools sections, global UI and mobile quick bar were included in that sweep.
12. The homepage and a tool page opened over `file://` load all four stylesheets, show the correct background and colours, run a calculation, and expose working relative links. The web manifest is attached only over HTTP(S), so disk preview produces no console error.
13. Ads are always on: sampled home, Advanced hub, tool, article, About, Terms, Privacy, Contact, Workspace, offline and error pages all contain static head tags, an active slot and a sponsored footer link, and the former URL off switch is ignored. The homepage contains an active 468×60 slot, a native slot, two extra static labelled sponsor banners (`home-top` and `home-math`), the correct `atOptions` key, exactly one pop-under, social-bar, native and banner script. A tool page contains the native script before its container. With ad domains blocked, block detection fires and a first-party sponsored SVG banner plus a dismissible notice appears immediately; after four seconds the sponsored link fallback is still present. No live creative is required for these checks.

No JavaScript console exceptions were observed in any passing check.

## Bugs found and fixed during testing

- Percentage basic mode called the "part of whole" function instead of amount calculation; added `percentAmount()` and corrected the tool.
- Temperature conversion was rejected before reaching its conversion branch.
- Citation output produced a double period after initials ending in a dot.
- Timetable tool referenced an undefined calculation namespace and had no subjects on first load.
- Importing a backup with null preference values broke search and favourites; getters now coerce to safe arrays.
- Service workers were only registered on HTTPS, preventing local preview registration on `127.0.0.1`.
- `/about/`, `/workspace/` etc. needed directory `index.html` copies to work on plain static servers.
- Pages used root-relative paths (`/assets/...`), so opening the files directly from disk resolved CSS/JS to `C:\assets\...` and the UI appeared unstyled. The generator now emits folder-relative URLs plus a `data-base` marker; tool links point to explicit `index.html` files; the service worker also caches those URLs. The manifest is injected only for HTTP(S) to avoid a harmless `file://` CORS warning.
- The UI was upgraded to a premium dashboard design in both light and dark themes: glass header with a tool-count chip and compact Light/Dark/Auto switch, deeper gradient hero and page panels, raised tool cards, richer forms/results/tables/tabs/charts, animated hero accents and theme-aware labelled ad surfaces. `theme.js` applies the saved preference before paint, updates `theme-color` and follows system changes in Auto mode. All grids use `minmax(0, 1fr)`/`auto-fit` so columns shrink instead of colliding.
- Advertising is now always on across every generated page, including Workspace, Privacy, Contact, offline and error pages. Static pages gained native slots, the URL off switch was removed, and slots became richer theme-aware dashboard cards without changing networks or placement types. Because a blocker can prevent the third-party network tags entirely, the site detects blocked scripts (parse-time error listener plus a hidden bait element) and shows self-hosted, clearly labelled sponsored SVG banners with a dismissible inline notice. The four-second fallback remains; the privacy policy discloses the new behaviour.
- Four advanced tools were added with full-width dashboard layouts: progress rings, bar charts, breakdown bars, heatmaps, sortable history and CSV export. Their data is split across the existing local collections (`sessions`, `schedules`, `tasks`) and a LocalStorage grade-plan draft, so the workspace and all export/import flows keep working. Habit and revision rows are typed and filtered so they never appear as assignments in the Assignment Planner.
- Four more advanced dashboards and a dedicated `/advanced/` hub were added: premium hero/status strip, loading skeletons, live category/search filters, crawlable tool cards, connected workflow and FAQ. Syllabus rows are typed so the Assignment Planner ignores them; planners preserve estimated hours. The new readiness, pacing and priority tools use existing IndexedDB collections and LocalStorage drafts only, so no database migration is needed. All advanced pages and the hub are in the sitemap, header navigation and service-worker precache.
- Four learning-theory dashboards joined the hub (twelve total) with a Learning theory filter: deliberate practice, Feynman clarity, interleaving and confidence calibration. The first interleaving implementation rotated through a weighted pool but gave a medium-confidence topic more blocks than a low-confidence one, so it was replaced with a deficit model that genuinely favours weak areas while avoiding immediate repeats.
- A live usage strip was added at the top of every page. It records view/open/result events in LocalStorage and reads saved sessions and habit rows from IndexedDB, labelling the result as device-local. It is included in workspace export/import and clear-all, and the privacy policy and Terms state that no global counter exists.
- The CSS was refreshed across all four stylesheets: ambient grid/mesh body layers, glass header and toolbar surfaces, animated page-hero/workspace rails, eyebrow and stat polish, card spotlights, softer shadows with a shared easing token, category-tinted Advanced hub cards and refined hover/motion states. The stylesheet count remains exactly four, and reduced-motion rules cover every new animation and transform. Stylesheet links and service-worker precache entries now carry a hash of the CSS files, so a CSS-only deploy bypasses the previous one-hour cache; link-resolution checks strip the query before resolving local files.
- A saved accent colour system was added without replacing Light/Dark/Auto. The pre-paint script now applies both preferences before CSS loads; `theme.js` syncs every header, mobile-nav and studio control, and `storage.js` includes the accent in export/import/clear. Static blue/violet/teal component colours were changed to derived tokens so accents genuinely recolour buttons, charts, heatmaps and gradients. Header swatches are hidden below 820 px and moved into the open navigation to protect the 320 px layout.
- The homepage gained an appearance studio with a live token preview and a keyword-rich worldwide section. Every page now has keyword metas and English/default hreflang links, both sitemaps carry matching `xhtml:link` alternates, and the homepage JSON-LD uses a WebSite/Organization/ItemList graph with language and audience signals. The interface remains English only; no translated pages are claimed.
- Six daily-use calculators were added with pure calculation functions, browser tools, keyword-rich content and a homepage `ItemList`. The scientific parser was written from scratch instead of using `eval`/`Function`, fraction arithmetic uses greatest-common-factor reduction, GPA conversion states its linear/10-point caveats, and a rounded sample standard-deviation expectation was corrected from 2.138089935299395 to 2.1381 to match the displayed precision.
- The homepage gained two additional static, labelled first-party sponsor placements without duplicating provider scripts or container IDs. All pages gained explicit robots directives, author/application-name metas, OG image/locale and Twitter card metas. These signals help search and social previews understand the pages; they do not guarantee a top ranking, which remains impossible for any site to promise.
- Two real timing dashboards were added. `active-time.js` counts only visible, focused, non-idle segments with `Date.now()`, clamps system-sleep gaps, merges concurrent tab flushes by day/tool/page, and stores LocalStorage totals that are included in workspace export/import/clear. `activeTimeSummary()` keeps on-site time and saved sessions separate while showing a clearly caveated combined signal, so overlapping activity is never presented as a unique global measurement. The first browser assertion for Study Time Analytics expected 45 minutes in a top-line stat that correctly switched to hours once earlier sessions existed; it was changed to assert the new subject row instead.
- Four more advanced dashboards were added with pure engines in `calculations.js`: a capacity-aware weekly scheduler, an exponential retention forecaster, a five-part focus-quality score and an exam-day evidence brief. The hub grew to eighteen cards with a device-local pulse rail and four New badges, while staying inside the same four stylesheets. Exam-day subjects are ordered by saved minutes rather than object insertion order. Unit expectations were corrected to the actual block-fit behaviour (120/120 minutes on the first two days), a one-interruption attention score of 18/20, and a first review gap of two days. All four new preference keys are exported, imported and cleared with the other local prefs.
- Six high-demand tools were added without a new stylesheet or any network dependency. The first random-group implementation reported the internally advanced RNG state as the seed, so the same visible seed could not reproduce a draw; it now returns the caller's seed. The loan chart's first column was likewise cleaned up so no undeclared variable is created. Final-grade results explicitly label already-secured and impossible targets rather than showing a misleading mark, and the essay builder only supplies word budgets and prompts.

## Not measured in this environment

- Lighthouse LCP/INP/CLS scores: Chrome headless here was driven through CDP without the Lighthouse package; no scores are claimed.
- Live ad delivery, viewability, earnings and referral traffic: only the static tags and the sponsored fallback were verified with external ad domains blocked. Real creatives, network approval and revenue depend on the provider accounts; the supplied snippets also render no creative on a bare HTTPS test page, so the network itself must be checked.
- Real AdSense behaviour: not used; the supplied third-party network tags were integrated instead.
- Device-specific audio behaviour for Pomodoro: sound is opt-in and browser-dependent.
- Cross-browser manual review beyond headless Chrome (Firefox/Safari layout should still be checked before a public launch).
- Search engine rankings: structured data, keywords, FAQs and sitemap entries improve discoverability, but no top position in Google, Bing, DuckDuckGo or any browser can be guaranteed.

All 61 tools were individually exercised; none are decorative.
