/* StudentHub shared core: tool registry, tiny DOM helpers, analytics-free utilities. */
(function (global) {
  'use strict';

  var SITE = { name: 'StudentHub', url: 'https://studenthub-2gs.pages.dev' };

  var TOOLS = [
    { id: 'percentage-calculator', name: 'Percentage Calculator', category: 'Academic Calculators', desc: 'Find percentages, percentage change and the original value.', tags: 'percent increase decrease original value maths' },
    { id: 'cgpa-calculator', name: 'CGPA Calculator', category: 'Academic Calculators', desc: 'Calculate credit-weighted CGPA with your own grading scale.', tags: 'cumulative grade point average semester credits' },
    { id: 'gpa-calculator', name: 'GPA Calculator', category: 'Academic Calculators', desc: 'Weighted GPA calculator with editable grade points.', tags: 'grade point average subject credits scale' },
    { id: 'grade-calculator', name: 'Grade Calculator', category: 'Academic Calculators', desc: 'Turn marks into a letter grade using custom boundaries.', tags: 'letter grade boundaries percentage marks scale' },
    { id: 'marks-calculator', name: 'Marks Calculator', category: 'Academic Calculators', desc: 'Totals, percentages and averages across your subjects.', tags: 'subject marks total maximum average percentage' },
    { id: 'attendance-calculator', name: 'Attendance Calculator', category: 'Academic Calculators', desc: 'Check attendance percentage and classes needed for a target.', tags: 'classes attended missed target percentage college' },
    { id: 'exam-score-predictor', name: 'Exam Score Predictor', category: 'Academic Calculators', desc: 'See the score needed to reach a target, with honest feasibility checks.', tags: 'target score required marks remaining exams estimate' },
    { id: 'study-timetable-maker', name: 'Study Timetable Maker', category: 'Study Planning', desc: 'Build an editable weekly study schedule with conflict detection.', tags: 'schedule planner weekly hours subjects conflicts print' },
    { id: 'pomodoro-timer', name: 'Pomodoro Timer', category: 'Study Planning', desc: 'Focus sessions with custom work and break lengths.', tags: 'focus timer work break sessions sound' },
    { id: 'exam-countdown', name: 'Exam Countdown', category: 'Study Planning', desc: 'Track multiple exams with a live, time-zone-safe countdown.', tags: 'exam date countdown deadline timer' },
    { id: 'study-tracker', name: 'Daily Study Tracker', category: 'Study Planning', desc: 'Log study sessions and see daily and weekly progress.', tags: 'study log hours minutes subject weekly chart' },
    { id: 'assignment-planner', name: 'Assignment Planner', category: 'Study Planning', desc: 'Organise tasks by deadline and priority, and edit as you go.', tags: 'homework todo deadline priority tasks upcoming' },
    { id: 'flashcard-maker', name: 'Flashcard Maker', category: 'Learning Tools', desc: 'Create decks, flip cards, shuffle and track difficult cards.', tags: 'flashcards deck flip shuffle spaced revision' },
    { id: 'quiz-maker', name: 'Quiz Maker', category: 'Learning Tools', desc: 'Build four-option quizzes, score them and review answers.', tags: 'multiple choice questions mcq explanations score' },
    { id: 'revision-notes', name: 'Revision Notes', category: 'Learning Tools', desc: 'Write, search and export notes organised by subject.', tags: 'notes editor autosave subject search export' },
    { id: 'question-picker', name: 'Random Question Picker', category: 'Learning Tools', desc: 'Pick a question at random without immediate repeats.', tags: 'random question selector practice classroom' },
    { id: 'vocabulary-trainer', name: 'Vocabulary Trainer', category: 'Learning Tools', desc: 'Build word collections and quiz yourself on definitions.', tags: 'vocabulary words definitions practice language' },
    { id: 'word-counter', name: 'Word Counter', category: 'Writing Tools', desc: 'Words, characters, sentences, paragraphs and reading time.', tags: 'word count essay character sentence paragraph' },
    { id: 'character-counter', name: 'Character Counter', category: 'Writing Tools', desc: 'Live character count with spaces included or excluded.', tags: 'character count letters spaces copy clear' },
    { id: 'reading-time-calculator', name: 'Reading Time Calculator', category: 'Writing Tools', desc: 'Estimate reading time from word count and your reading speed.', tags: 'reading speed wpm minutes words estimate' },
    { id: 'text-case-converter', name: 'Text Case Converter', category: 'Writing Tools', desc: 'Uppercase, lowercase, title case and sentence case.', tags: 'capitalize uppercase lowercase title sentence case' },
    { id: 'citation-formatter', name: 'Citation Formatter', category: 'Writing Tools', desc: 'Format basic APA, MLA and Chicago references from your details.', tags: 'apa mla chicago bibliography reference style' },
    { id: 'age-calculator', name: 'Age Calculator', category: 'Student Utilities', desc: 'Exact age in years, months and days from two dates.', tags: 'birthdate age years months days leap year' },
    { id: 'date-calculator', name: 'Date Difference Calculator', category: 'Student Utilities', desc: 'Count days between dates and shift a date by a number of days.', tags: 'date difference days between add subtract date' },
    { id: 'unit-converter', name: 'Unit Converter', category: 'Student Utilities', desc: 'Convert length, mass, temperature and volume units.', tags: 'meters feet kilograms pounds celsius fahrenheit liters gallons' },
    { id: 'study-hours-tracker', name: 'Study Hours Tracker', category: 'Study Planning', desc: 'Run a real study timer, save sessions and analyse hours by day and subject.', tags: 'study hours timer live stopwatch sessions goal chart heatmap analytics' },
    { id: 'spaced-revision-scheduler', name: 'Spaced Revision Scheduler', category: 'Study Planning', desc: 'Generate spaced review dates before an exam and track completed revisions.', tags: 'spaced repetition revision schedule review dates exam plan intervals' },
    { id: 'grade-goal-planner', name: 'Grade Goal Planner', category: 'Academic Calculators', desc: 'Work out the marks you need on every remaining assessment to hit a target.', tags: 'target grade required marks remaining assessments weighted goal planner' },
    { id: 'focus-streak-habits', name: 'Focus Streak & Habits', category: 'Study Planning', desc: 'Build daily study habits with streaks, a consistency heatmap and history.', tags: 'streak habit daily tracker consistency heatmap focus routine' },
    { id: 'syllabus-coverage-tracker', name: 'Syllabus Coverage Tracker', category: 'Study Planning', desc: 'Track syllabus topics by subject, status and confidence, then find what needs attention next.', tags: 'syllabus coverage topics subject progress confidence tracker plan' },
    { id: 'exam-readiness-score', name: 'Exam Readiness Score', category: 'Academic Calculators', desc: 'Combine marks, syllabus coverage, revision and consistency into one honest readiness score.', tags: 'exam readiness score weighted marks revision consistency dashboard' },
    { id: 'study-pace-forecaster', name: 'Study Pace Forecaster', category: 'Study Planning', desc: 'Forecast completion from your real pace and see the daily hours needed to finish on time.', tags: 'pace forecast workload completion deadline daily hours projection' },
    { id: 'assignment-priority-matrix', name: 'Assignment Priority Matrix', category: 'Study Planning', desc: 'Rank assignments by deadline and priority, then spot overloaded days before they happen.', tags: 'assignment priority matrix deadline urgency workload overload planner' },
    { id: 'deliberate-practice-planner', name: 'Deliberate Practice Planner', category: 'Learning Tools', desc: 'Plan focused practice hours from your current level to a target, with feedback weighting and weekly steps.', tags: 'deliberate practice theory skill level feedback weekly plan genius learning' },
    { id: 'feynman-clarity-score', name: 'Feynman Clarity Score', category: 'Learning Tools', desc: 'Score an explanation with the Feynman technique using simple words, short sentences, examples and gaps.', tags: 'feynman technique explain simply clarity score jargon gaps learning' },
    { id: 'interleaving-schedule-builder', name: 'Interleaving Schedule Builder', category: 'Study Planning', desc: 'Build a mixed-topic study schedule that spaces weak areas more often and avoids back-to-back repetition.', tags: 'interleaving spaced practice mixed topics schedule weak areas study plan' },
    { id: 'confidence-calibrator', name: 'Confidence Calibrator', category: 'Academic Calculators', desc: 'Compare predicted and actual quiz scores to find overconfidence, underconfidence and improving estimates.', tags: 'confidence calibration dunning kruger predicted actual quiz bias accuracy' },
    { id: 'scientific-calculator', name: 'Scientific Calculator', category: 'Academic Calculators', desc: 'Evaluate trigonometry, logs, powers, roots and factorials online with degree or radian modes and history.', tags: 'scientific calculator sin cos tan log ln sqrt powers roots factorial pi memory' },
    { id: 'fraction-calculator', name: 'Fraction Calculator', category: 'Academic Calculators', desc: 'Add, subtract, multiply and divide fractions online, with simplified answers, mixed numbers and decimals.', tags: 'fraction calculator add subtract multiply divide simplify mixed number decimal' },
    { id: 'ratio-calculator', name: 'Ratio Calculator', category: 'Academic Calculators', desc: 'Solve proportions and simplify ratios online, including sharing a total in a given ratio.', tags: 'ratio calculator proportion solve simplify share total a:b c:d' },
    { id: 'standard-deviation-calculator', name: 'Standard Deviation Calculator', category: 'Academic Calculators', desc: 'Calculate population and sample standard deviation, variance, mean and range from any list of numbers.', tags: 'standard deviation calculator variance population sample mean range statistics' },
    { id: 'mean-median-mode-calculator', name: 'Mean Median Mode Calculator', category: 'Academic Calculators', desc: 'Find mean, median, mode, range and spread for a list of numbers, with clear step-by-step results.', tags: 'mean median mode calculator average range min max statistics central tendency' },
    { id: 'gpa-percentage-converter', name: 'GPA Percentage Converter', category: 'Academic Calculators', desc: 'Convert GPA to percentage and percentage to GPA on 4.0 and 10-point CGPA scales, with honest caveats.', tags: 'gpa to percentage calculator percentage to gpa cgpa converter 4.0 10 point' },
    { id: 'slope-calculator', name: 'Slope Calculator', category: 'Academic Calculators', desc: 'Find the slope and y-intercept from two points, with the line equation, angle and distance in one free calculator.', tags: 'slope calculator two points gradient y intercept line equation rise run linear' },
    { id: 'quadratic-equation-solver', name: 'Quadratic Equation Solver', category: 'Academic Calculators', desc: 'Solve quadratic equations instantly, including real, repeated and complex roots, discriminant and vertex, with clear steps.', tags: 'quadratic equation solver roots discriminant vertex complex roots ax2 bx c' },
    { id: 'pythagorean-theorem-calculator', name: 'Pythagorean Theorem Calculator', category: 'Academic Calculators', desc: 'Find a missing side of a right triangle using the Pythagorean theorem, with the formula, square roots and checks.', tags: 'pythagorean theorem calculator right triangle hypotenuse missing leg a2 b2 c2' },
    { id: 'area-calculator', name: 'Area Calculator', category: 'Academic Calculators', desc: 'Calculate the area of rectangles, triangles, circles, trapezoids and parallelograms with formulas and worked examples.', tags: 'area calculator rectangle triangle circle trapezoid parallelogram square metres' },
    { id: 'volume-calculator', name: 'Volume Calculator', category: 'Academic Calculators', desc: 'Find the volume of cubes, prisms, cylinders, spheres and cones online, with the formula and units explained.', tags: 'volume calculator cube rectangular prism cylinder sphere cone cubic units' },
    { id: 'time-calculator', name: 'Time Calculator', category: 'Academic Calculators', desc: 'Add or subtract hours, minutes and seconds with a free time calculator that handles borrowing and decimal hours.', tags: 'time calculator add subtract hours minutes seconds duration decimal hours timesheet' },
    { id: 'website-time-tracker', name: 'Website Time Tracker', category: 'Study Planning', desc: 'See real active time spent on StudentHub today and this week, with local trends and top tools and pages.', tags: 'website time tracker active tab time on site study dashboard local privacy daily goal' },
    { id: 'study-time-analytics', name: 'Study Time Analytics', category: 'Study Planning', desc: 'Combine saved study sessions with active StudentHub time to see goals, trends and subject totals on this device.', tags: 'study time analytics saved sessions active website time goal trend subject totals local' },
    { id: 'weekly-study-scheduler', name: 'Weekly Study Scheduler', category: 'Study Planning', desc: 'Turn subject hours, priorities and deadlines into a realistic seven-day plan that fits your daily capacity.', tags: 'weekly study scheduler deadline planner priority blocks capacity seven day plan' },
    { id: 'memory-retention-forecaster', name: 'Memory Retention Forecaster', category: 'Learning Tools', desc: 'Forecast recall decay and next review dates from review history with a clear, local-only forgetting model.', tags: 'memory retention forecaster forgetting curve spaced review next revision date' },
    { id: 'focus-quality-score', name: 'Focus Quality Score', category: 'Study Planning', desc: 'Score saved study sessions for consistency, regularity, volume and interruptions with a transparent breakdown.', tags: 'focus quality score study session analytics consistency interruptions local dashboard' },
    { id: 'exam-day-brief', name: 'Exam Day Brief', category: 'Academic Calculators', desc: 'Build a printable final exam brief from your saved sessions, tasks, active site time and target gap.', tags: 'exam day brief final exam plan target gap task load local study evidence' },
    { id: 'final-grade-calculator', name: 'Final Grade Calculator', category: 'Academic Calculators', desc: 'Work out the exact score you need on a weighted final exam to reach your target grade.', tags: 'final grade calculator what grade do i need final exam weighted target score' },
    { id: 'weighted-grade-calculator', name: 'Weighted Grade Calculator', category: 'Academic Calculators', desc: 'Combine graded categories by weight and see how close you are to your target overall grade.', tags: 'weighted grade calculator category weights assignment points overall grade average' },
    { id: 'student-budget-planner', name: 'Student Budget Planner', category: 'Student Utilities', desc: 'Plan a realistic monthly student budget and turn the remainder into a weekly spending allowance.', tags: 'student budget planner monthly expenses allowance savings calculator college' },
    { id: 'student-loan-calculator', name: 'Student Loan Calculator', category: 'Student Utilities', desc: 'Estimate monthly repayments, total interest and early payoff from extra monthly payments.', tags: 'student loan calculator monthly payment amortization interest extra payoff' },
    { id: 'random-group-generator', name: 'Random Group Generator', category: 'Student Utilities', desc: 'Split a class list into balanced random groups with a repeatable seed for fair activities.', tags: 'random group generator team maker class groups balanced student picker' },
    { id: 'essay-outline-builder', name: 'Essay Outline Builder', category: 'Writing Tools', desc: 'Build a printable essay scaffold with word budgets and prompts for each section, saved locally.', tags: 'essay outline builder structure planner word budget thesis argument body conclusion' },
    { id: 'grade-trend-analyzer', name: 'Grade Trend Analyzer', category: 'Academic Calculators', desc: 'Track marks over time with local trend charts, subject averages and a simple next-score forecast on this device.', tags: 'grade trend analyzer marks chart analytics forecast subject averages local tracker' },
    { id: 'semester-risk-dashboard', name: 'Semester Risk Dashboard', category: 'Academic Calculators', desc: 'See which subjects need attention from grades, coverage, study hours and exam dates, with a clear priority list and weekly plan.', tags: 'semester risk dashboard subject grade target coverage weekly hours exam priority report' },
    { id: 'study-load-balancer', name: 'Study Load Balancer', category: 'Study Planning', desc: 'Spread deadlines and study hours across the coming weeks, with overload warnings, a searchable saved list and a clear priority order.', tags: 'study load balancer deadline workload weekly capacity overload planner priority search effort' },
    { id: 'typing-speed-test', name: 'Typing Speed Test', category: 'Learning Tools', desc: 'Measure words per minute, accuracy and errors in a timed typing test, with a saved personal best.', tags: 'typing speed test wpm words per minute accuracy practice keyboard' },
    { id: 'test-grade-calculator', name: 'Test Grade Calculator', category: 'Academic Calculators', desc: 'Turn test questions or points into a percentage and letter grade, and see what a target needs.', tags: 'test grade calculator quiz score percentage letter grade target questions points' },
    { id: 'sleep-calculator', name: 'Sleep Calculator', category: 'Student Utilities', desc: 'Find a sensible bedtime or wake-up time from 90-minute sleep cycles and your fall-asleep time.', tags: 'sleep calculator bedtime wake up time sleep cycle 90 minutes rest' },
    { id: 'bmi-calculator', name: 'BMI Calculator', category: 'Student Utilities', desc: 'Calculate body mass index in metric or imperial units, with category and healthy weight range.', tags: 'bmi calculator body mass index metric imperial healthy weight kg cm' },
    { id: 'compound-interest-calculator', name: 'Compound Interest Calculator', category: 'Student Utilities', desc: 'Grow a savings balance with compound interest and monthly contributions, with a yearly table.', tags: 'compound interest calculator savings monthly contribution investment growth effective annual rate' },
    { id: 'password-generator', name: 'Password Generator', category: 'Student Utilities', desc: 'Create strong random passwords with custom length, character sets and an entropy estimate.', tags: 'password generator strong random secure 16 character symbols entropy' },
    { id: 'random-number-generator', name: 'Random Number Generator', category: 'Student Utilities', desc: 'Pick random whole numbers in any range, with duplicate control, sorting and copy.', tags: 'random number generator picker integer range lottery 1 to 100 unique' },
    { id: 'readability-analyzer', name: 'Readability Analyzer', category: 'Writing Tools', desc: 'Check reading ease, grade level, sentence length, complex words and reading time for any student text, locally.', tags: 'readability analyzer flesch reading ease grade level sentence length complex words writing check text' },
    { id: 'keyword-frequency-analyzer', name: 'Keyword Frequency Analyzer', category: 'Writing Tools', desc: 'Scan any text for word and keyword frequency, density, repeated words and unique words, with an advanced local report.', tags: 'keyword frequency analyzer word frequency text scanner keyword density repeated words unique words writing check' },
    { id: 'seo-meta-tag-generator', name: 'SEO Meta Tag Generator', category: 'Student Utilities', desc: 'Generate canonical, robots, keywords, Open Graph, Twitter Card and schema.org JSON-LD tags for fast private websites.', tags: 'seo meta tag generator open graph twitter card canonical robots json ld schema keywords website seo' },
    { id: 'sitemap-xml-generator', name: 'Sitemap XML Generator', category: 'Student Utilities', desc: 'Build a sitemap.xml file locally from a base URL and page list, with lastmod, changefreq, priority and hreflang alternates.', tags: 'sitemap xml generator sitemap generator xml sitemap seo url list lastmod changefreq priority hreflang' },
    { id: 'robots-txt-generator', name: 'Robots.txt Generator', category: 'Student Utilities', desc: 'Generate a robots.txt file locally with allow/disallow rules, crawl delay, sitemap and host directives for fast easy discovery.', tags: 'robots txt generator robots.txt seo crawl disallow allow sitemap crawl-delay' },
    { id: 'seo-audit-checklist', name: 'SEO Audit Checklist', category: 'Student Utilities', desc: 'Score title, description, canonical, robots, keyword use, content length, image alt, schema, sitemap, mobile and speed readiness locally.', tags: 'seo audit checklist seo checker metadata readiness title description canonical keywords schema image alt mobile speed' },
    { id: 'matrix-calculator', name: 'Matrix Calculator', category: 'Academic Calculators', desc: 'Add, subtract, multiply, transpose and invert 2x2 or 3x3 matrices, with the determinant and a clear step-by-step result.', tags: 'matrix calculator determinant inverse transpose multiply add subtract 2x2 3x3 linear algebra' },
    { id: 'probability-calculator', name: 'Probability Calculator', category: 'Academic Calculators', desc: 'Find union, intersection, complement, conditional probability and exactly-one chance for two events, plus combinations and permutations.', tags: 'probability calculator union intersection conditional complement independent mutually exclusive combinations permutations ncr npr' },
    { id: 'ohms-law-calculator', name: "Ohm's Law Calculator", category: 'Academic Calculators', desc: 'Enter any two of voltage, current, resistance or power and solve the other two, with formulas and consistency checks.', tags: "ohms law calculator voltage current resistance power electrical physics watts volts amps" },
    { id: 'discount-calculator', name: 'Discount Calculator', category: 'Student Utilities', desc: 'Calculate sale price, stacked discounts, tax and savings with a clear local cost breakdown.', tags: 'discount calculator sale price percent off savings tax final price original price shopping deal compare' },
    { id: 'simple-interest-calculator', name: 'Simple Interest Calculator', category: 'Academic Calculators', desc: 'Calculate simple interest, total amount and monthly interest from principal, rate and time.', tags: 'simple interest calculator principal rate time amount finance maths loan savings si' },
    { id: 'tip-calculator', name: 'Tip Calculator', category: 'Student Utilities', desc: 'Split a bill and calculate tip amount, total and per-person cost in seconds.', tags: 'tip calculator bill split gratuity per person restaurant total percentage service' },
    { id: 'prime-number-checker', name: 'Prime Number Checker', category: 'Academic Calculators', desc: 'Check if a number is prime, find factors and see the next prime number instantly.', tags: 'prime number checker factors composite next prime math is prime test' },
    { id: 'roman-numeral-converter', name: 'Roman Numeral Converter', category: 'Student Utilities', desc: 'Convert numbers to Roman numerals and Roman numerals back to numbers with validation.', tags: 'roman numeral converter number roman convert numerals I V X L C D M history' },
    { id: 'study-workflow-planner', name: 'Study Workflow Planner', category: 'Study Planning', desc: 'Turn exam dates, topic confidence and available time into a checkable seven-day study workflow with local progress and replanning.', tags: 'study workflow planner exam date confidence topic seven day plan checklist progress replan local' }
  ];

  var ICONS = {
    calculator: 'M4 19V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z M8 7h8 M8 12h2 M14 12h2 M8 17h2 M14 17h2',
    chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 6v6l4 2',
    book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z',
    pencil: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
    text: 'M4 6h16 M4 12h16 M4 18h10',
    calendar: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M16 2v4 M8 2v4 M3 10h18',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
    star: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z M21 21l-4.3-4.3',
    check: 'm5 12 5 5L20 7',
    arrow: 'M5 12h14 M13 6l6 6-6 6',
    menu: 'M4 6h16 M4 12h16 M4 18h16',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z',
    home: 'm3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z M9 22v-7h6v7',
    download: 'M12 3v12 M7 10l5 5 5-5 M4 21h16',
    upload: 'M12 21V9 M7 14l5-5 5 5 M4 3h16',
    trash: 'M3 6h18 M8 6V4h8v2 M6 6l1 15h10l1-15',
    print: 'M6 9V3h12v6 M6 18H4a2 2 0 0 1-2-2v-4a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v4a2 2 0 0 1-2 2h-2 M6 14h12v7H6Z',
    play: 'm7 4 13 8-13 8Z',
    pause: 'M8 5v14 M16 5v14',
    reset: 'M3 12a9 9 0 1 0 3-6.7 M3 4v5h5',
    plus: 'M12 5v14 M5 12h14',
    checkcircle: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M8 12l3 3 5-6',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 11v6 M12 7h.01',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
    spark: 'M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8Z M19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7Z'
  };

  var SVG_NS = 'http://www.w3.org/2000/svg';
  function icon(name, size) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size || 20));
    svg.setAttribute('height', String(size || 20));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('sh-icon');
    var paths = (ICONS[name] || ICONS.calculator).split(' M').map(function (p, i) { return i === 0 ? p : 'M' + p; });
    paths.forEach(function (d) {
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (key) {
      if (key === 'class') node.className = attrs[key];
      else if (key === 'text') node.textContent = attrs[key];
      else if (attrs[key] !== null && attrs[key] !== undefined) node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }
  /* Each page carries data-base (empty at the root, ../../ in tool folders).
     Building URLs from it keeps links working on a static host, under a
     subpath and when the HTML files are opened directly from disk. */
  function base() { return document.documentElement.getAttribute('data-base') || ''; }
  function rootUrl(p) { return base() + String(p || '').replace(/^\//, ''); }
  function homeUrl(hash) { return rootUrl('index.html') + (hash || ''); }
  function toolUrl(id) { return rootUrl('tools/' + id + '/index.html'); }
  function findTool(id) { return TOOLS.find(function (t) { return t.id === id; }) || null; }
  var searchIndex = TOOLS.map(function (t, index) {
    return {
      tool: t, index: index,
      name: String(t.name || '').toLowerCase(),
      idText: String(t.id || '').replace(/-/g, ' ').toLowerCase(),
      category: String(t.category || '').toLowerCase(),
      desc: String(t.desc || '').toLowerCase(),
      tags: String(t.tags || '').toLowerCase(),
      hay: [t.name, t.category, t.desc, t.tags, t.id.replace(/-/g, ' ')].join(' ').toLowerCase()
    };
  });
  function searchTools(query) {
    var q = String(query || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!q) return TOOLS.slice();
    var words = q.split(' ').filter(Boolean);
    var scored = [];
    searchIndex.forEach(function (entry) {
      var matched = words.every(function (w) { return entry.hay.indexOf(w) !== -1; });
      if (!matched) return;
      var name = entry.name, idText = entry.idText, tags = entry.tags;
      var score = 0;
      if (name === q) score += 140;
      else if (name.indexOf(q) === 0) score += 95;
      else if (name.indexOf(q) !== -1) score += 70;
      if (idText === q) score += 60;
      else if (idText.indexOf(q) === 0) score += 42;
      else if (idText.indexOf(q) !== -1) score += 26;
      if (tags.indexOf(q) !== -1) score += 24;
      if (entry.category.indexOf(q) !== -1) score += 16;
      if (entry.desc.indexOf(q) !== -1) score += 9;
      words.forEach(function (w) {
        if (name.indexOf(w) === 0) score += 12;
        else if (name.indexOf(w) !== -1) score += 8;
        if (tags.indexOf(w) !== -1) score += 4;
        if (idText.indexOf(w) !== -1) score += 3;
      });
      scored.push({ tool: entry.tool, score: score, index: entry.index });
    });
    scored.sort(function (a, b) { return b.score - a.score || a.index - b.index; });
    return scored.map(function (item) { return item.tool; });
  }
  function related(id, count) {
    var current = findTool(id);
    var same = TOOLS.filter(function (t) { return t.id !== id && (!current || t.category === current.category); });
    var others = TOOLS.filter(function (t) { return t.id !== id && (current && t.category !== current.category); });
    return same.concat(others).slice(0, count || 4);
  }
  function categories() {
    var order = [];
    var map = {};
    TOOLS.forEach(function (t) {
      if (!map[t.category]) { map[t.category] = []; order.push(t.category); }
      map[t.category].push(t);
    });
    return order.map(function (name) { return { name: name, tools: map[name], icon: { 'Academic Calculators': 'calculator', 'Study Planning': 'calendar', 'Learning Tools': 'book', 'Writing Tools': 'pencil', 'Student Utilities': 'chart' }[name] || 'star' }; });
  }

  global.StudentHub = global.StudentHub || {};
  Object.assign(global.StudentHub, {
    SITE: SITE, TOOLS: TOOLS, ICONS: ICONS, icon: icon, el: el,
    base: base, rootUrl: rootUrl, homeUrl: homeUrl,
    toolUrl: toolUrl, findTool: findTool, searchTools: searchTools,
    related: related, categories: categories
  });
})(window);
