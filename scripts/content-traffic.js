'use strict';
const { f } = require('./helpers');

/* High-demand tools built to answer common student searches locally:
   typing speed, test grades, sleep timing, BMI, compound interest,
   password generation and random numbers. */
module.exports = {
  'typing-speed-test': {
    h1: 'Typing Speed Test',
    seoTitle: 'Typing Speed Test - Free WPM Test With Accuracy',
    desc: 'Measure typing speed in words per minute with live accuracy, errors and a saved personal best. Free, private and fully local.',
    keywords: 'typing speed test, typing test, wpm test, words per minute test, typing accuracy test, free typing practice, how fast can i type',
    intro: 'Take a timed typing test and see your words per minute, accuracy, error count and personal best. Choose a short sprint or a two-minute test, pick a text type and type the passage exactly as it appears. Everything is measured and saved on this device only.',
    icon: 'clock',
    form: `
      <div class="form-grid">
        <div class="field"><label for="ty-duration">Test length</label><select id="ty-duration"><option value="15">15 seconds</option><option value="30" selected>30 seconds</option><option value="60">60 seconds</option><option value="120">2 minutes</option></select></div>
        <div class="field"><label for="ty-sample">Text type</label><select id="ty-sample"><option value="everyday">Everyday English</option><option value="academic">Academic study</option><option value="science">Science and maths</option></select></div>
      </div>
      <div class="typing-box">
        <div id="typing-text" class="typing-text" aria-label="Text to type"></div>
        <label class="visually-hidden" for="typing-input">Type the text above</label>
        <textarea id="typing-input" class="typing-input" rows="3" spellcheck="false" autocomplete="off" placeholder="Choose Start test, then type here."></textarea>
      </div>
      <div class="typing-bar"><div class="progress" aria-hidden="true"><span id="typing-progress"></span></div><span id="typing-clock" class="typing-clock">30s</span></div>
      <div class="form-actions"><button class="btn btn-primary" type="submit" id="ty-start">Start test</button><button class="btn btn-secondary" type="button" id="ty-finish" hidden>Finish now</button><button class="btn btn-secondary" type="button" id="ty-reset">Reset</button></div>
      <div class="stat-grid" id="ty-stats" aria-live="polite"></div>
      <p class="field-hint" id="ty-best"></p>`,
    formula: `<p>Net typing speed uses correct characters only: <code>WPM = (correct characters / 5) / minutes</code>. Raw WPM counts every typed character. Five characters are treated as one word, which is the usual typing-test convention.</p>
      <p>Accuracy is <code>correct characters / typed characters &times; 100</code>. A character is only correct when it matches the target at the same position. Mistakes are counted as errors, including extra characters typed past the end of the passage.</p>`,
    example: `<p><strong>Example:</strong> you type 250 characters in one minute and 240 of them match the target. Net speed = 250 / 5 = <strong>50 WPM</strong>, accuracy = 240 / 250 &times; 100 = <strong>96%</strong>, and 10 characters count as errors.</p>`,
    steps: ['Choose a test length and text type.', 'Select Start test and begin typing the passage in the box.', 'Watch the live speed, accuracy and time left.', 'Select Finish now or wait for the timer to see your final result and personal best.'],
    faq: [
      ['How is WPM calculated?', 'Net WPM uses correct characters divided by five, then divided by the elapsed time in minutes. Raw WPM uses every character you typed, including mistakes.'],
      ['Where is my personal best stored?', 'In LocalStorage on this device. It is included when you export your workspace data and removed when you clear all personal data.'],
      ['Why is my score different from another typing site?', 'Sites differ in how they count errors, whether they use net or raw WPM, and how long the test runs. Compare scores from the same site and settings instead.'],
      ['Does the test work offline?', 'Yes. The passage, timer and scoring all run in your browser after the page has loaded once.']
    ]
  },
  'test-grade-calculator': {
    h1: 'Test Grade Calculator',
    seoTitle: 'Test Grade Calculator - Score, Percentage and Letter Grade',
    desc: 'Turn test questions or points into a percentage and letter grade, and see how many more answers you need for your target score.',
    keywords: 'test grade calculator, quiz grade calculator, test score calculator, percentage grade calculator, letter grade calculator, how many questions did i get wrong',
    intro: 'Enter the number of questions and how many you got right, or switch to points for exams marked out of a total. The calculator returns the percentage, letter grade, number wrong and the extra correct answers needed to reach an optional target.',
    icon: 'calculator',
    form: `
      <div class="tab-list" role="tablist" aria-label="Test grade input mode">
        <button class="tab-button" type="button" role="tab" aria-selected="true" data-tg-mode="questions" id="tg-tab-questions">Questions</button>
        <button class="tab-button" type="button" role="tab" aria-selected="false" data-tg-mode="points" id="tg-tab-points">Points</button>
      </div>
      <div data-tg-panel="questions">
        <div class="form-grid">
          ${f('tg-total', 'Total questions', 'number', 'min="1" step="1" placeholder="e.g. 40"')}
          ${f('tg-correct', 'Questions correct', 'number', 'min="0" step="1" placeholder="e.g. 34"')}
        </div>
      </div>
      <div data-tg-panel="points" hidden>
        <div class="form-grid">
          ${f('tg-earned', 'Points earned', 'number', 'min="0" step="0.01" placeholder="e.g. 84"')}
          ${f('tg-possible', 'Points possible', 'number', 'min="0.01" step="0.01" placeholder="e.g. 100"')}
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="tg-scale">Letter grade scale</label><select id="tg-scale"><option value="standard">Standard (A 90, B 80, C 70, D 60)</option><option value="plusminus">Plus/minus (A+ 97 ... F)</option><option value="strict">Strict (A 93, B 85, C 77, D 70)</option></select></div>
        ${f('tg-target', 'Target score (%) - optional', 'number', 'min="0" max="100" step="0.1" placeholder="e.g. 90"')}
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate test grade</button><button class="btn btn-secondary" type="reset">Clear</button></div>`,
    formula: `<p><code>Percentage = correct / total &times; 100</code> in questions mode, or <code>points earned / points possible &times; 100</code> in points mode.</p>
      <p>The letter grade comes from the selected boundary table. If you enter a target, the extra correct answers needed are <code>ceil(target% &times; total / 100) - correct</code>. In points mode the same idea uses points instead of questions.</p>`,
    example: `<p><strong>Example:</strong> 34 correct out of 40 = <strong>85%</strong>, which is a B on the standard scale. A 90% target needs 36 correct, so you would need <strong>2 more correct answers</strong>. The same test scored as 68 out of 80 points is also 85%.</p>`,
    steps: ['Choose Questions or Points to match how the test is marked.', 'Enter the total and the number correct, or the points earned and possible.', 'Pick the letter-grade scale used by your school if you know it.', 'Optionally add a target percentage, then calculate.'],
    faq: [
      ['Does this handle extra credit?', 'Points mode allows earned points above the possible total, so the percentage can exceed 100. The letter grade then uses the top boundary.'],
      ['Which letter-grade scale should I choose?', 'Use your school syllabus or grading policy. Standard, plus/minus and strict scales are included as common examples, not official rules.'],
      ['Can I calculate a single quiz question?', 'Yes. Set total questions to the number on the quiz and enter how many you answered correctly.'],
      ['Is this an official grade?', 'No. It is a planning estimate from the numbers you enter. Only your teacher or institution can issue an official grade.']
    ]
  },
  'sleep-calculator': {
    h1: 'Sleep Calculator',
    seoTitle: 'Sleep Calculator - Best Bedtime and Wake-Up Times',
    desc: 'Find the best bedtime or wake-up time from 90-minute sleep cycles, with age-based sleep guidance and a realistic fall-asleep buffer.',
    keywords: 'sleep calculator, bedtime calculator, wake up time calculator, sleep cycle calculator, what time should i go to bed, best time to wake up',
    intro: 'Work backwards from your alarm or forwards from bedtime using typical 90-minute sleep cycles. Add the time you usually need to fall asleep, and the calculator suggests several bedtimes or wake-up times with the sleep length for each option.',
    icon: 'clock',
    form: `
      <div class="tab-list" role="tablist" aria-label="Sleep calculator mode">
        <button class="tab-button" type="button" role="tab" aria-selected="true" data-sl-mode="wake" id="sl-tab-wake">I need to wake at</button>
        <button class="tab-button" type="button" role="tab" aria-selected="false" data-sl-mode="sleep" id="sl-tab-sleep">I am going to bed at</button>
      </div>
      <div data-sl-panel="wake">
        <div class="form-grid">
          <div class="field"><label for="sl-wake">Wake-up time</label><input id="sl-wake" type="time" value="07:00"></div>
        </div>
      </div>
      <div data-sl-panel="sleep" hidden>
        <div class="form-grid">
          <div class="field"><label for="sl-bed">Bedtime</label><input id="sl-bed" type="time" value="23:00"></div>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="sl-age">Age group</label><select id="sl-age"><option value="teen">Teen (14-17)</option><option value="adult" selected>Adult (18-64)</option><option value="senior">Older adult (65+)</option></select></div>
        ${f('sl-latency', 'Minutes to fall asleep', 'number', 'min="0" max="120" step="1" value="15"')}
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate sleep times</button></div>`,
    formula: `<p><code>Bedtime = wake time - (90 minutes &times; cycles) - fall-asleep minutes</code>. Going the other way, <code>wake time = bedtime + fall-asleep minutes + (90 minutes &times; cycles)</code>.</p>
      <p>The calculator uses four, five and six cycles, which correspond to 6, 7.5 and 9 hours of sleep. A 90-minute cycle is a common planning approximation; real sleep cycles vary through the night.</p>`,
    example: `<p><strong>Example:</strong> you want to wake at 07:00 and usually need 15 minutes to fall asleep. Five cycles need 7.5 hours, so the suggested bedtime is <strong>23:15 the previous evening</strong>. Six cycles suggests 21:45, and four cycles suggests 00:45.</p>`,
    steps: ['Choose whether you know your wake-up time or your bedtime.', 'Enter the time and how long you usually take to fall asleep.', 'Pick an age group for the sleep-duration guidance.', 'Select Calculate sleep times and choose the option that fits your routine.'],
    faq: [
      ['Why 90 minutes per cycle?', 'A sleep cycle is often about 90 minutes, but it varies between people and across the night. Treat the result as a planning guide, not a medical measurement.'],
      ['Should I count the time it takes to fall asleep?', 'Yes. The fall-asleep buffer is subtracted from bedtime or added to wake time so the suggested schedule reflects time in bed.'],
      ['Does it handle times after midnight?', 'Yes. Times wrap around midnight, so a 23:15 bedtime for a 07:00 alarm is handled correctly.'],
      ['Is this medical advice?', 'No. Persistent sleep problems, daytime sleepiness or snoring should be discussed with a qualified health professional.']
    ]
  },
  'bmi-calculator': {
    h1: 'BMI Calculator',
    seoTitle: 'BMI Calculator - Metric and Imperial Body Mass Index',
    desc: 'Calculate BMI from metric or imperial measurements, see your category and the healthy weight range for your height, with clear caveats.',
    keywords: 'bmi calculator, body mass index calculator, bmi chart, healthy weight calculator, metric bmi, imperial bmi, bmi for students',
    intro: 'Enter your height and weight in metric or imperial units to calculate body mass index. The result shows your BMI, the standard category and the weight range usually associated with a healthy BMI for your height.',
    icon: 'calculator',
    form: `
      <div class="field"><label for="bmi-units">Units</label><select id="bmi-units"><option value="metric">Metric (kg, cm)</option><option value="imperial">Imperial (lb, ft/in)</option></select></div>
      <div data-bmi-panel="metric">
        <div class="form-grid">
          ${f('bmi-kg', 'Weight (kg)', 'number', 'min="10" max="500" step="0.1" value="70"')}
          ${f('bmi-cm', 'Height (cm)', 'number', 'min="50" max="250" step="0.1" value="175"')}
        </div>
      </div>
      <div data-bmi-panel="imperial" hidden>
        <div class="form-grid">
          ${f('bmi-lb', 'Weight (lb)', 'number', 'min="22" max="1100" step="0.1" value="154"')}
          ${f('bmi-ft', 'Height (ft)', 'number', 'min="1" max="8" step="1" value="5"')}
          ${f('bmi-in', 'Height (in)', 'number', 'min="0" max="11.9" step="0.1" value="9"')}
        </div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate BMI</button><button class="btn btn-secondary" type="reset">Clear</button></div>`,
    formula: `<p><code>BMI = weight in kilograms / (height in metres)<sup>2</sup></code>. For imperial input, pounds are multiplied by 0.45359237 and inches by 0.0254 before the same formula is used.</p>
      <p>The standard adult categories are under 18.5 (underweight), 18.5 to 24.9 (healthy weight), 25 to 29.9 (overweight) and 30 or above (obesity). The healthy weight range is calculated from 18.5 and 24.9 at your height.</p>`,
    example: `<p><strong>Example:</strong> 70 kg and 175 cm gives a height of 1.75 m. BMI = 70 / (1.75 &times; 1.75) = <strong>22.9</strong>, which falls in the healthy weight range. At the same height, the healthy range is about 56.7 kg to 76.3 kg.</p>`,
    steps: ['Choose metric or imperial units.', 'Enter your weight and height in the matching fields.', 'Select Calculate BMI to see the index, category and healthy weight range.', 'Read the caveat below the result before drawing conclusions.'],
    faq: [
      ['Is BMI accurate for athletes?', 'Not always. Muscle is denser than fat, so muscular people can have a high BMI while carrying little body fat. BMI is a population screening measure, not a body-composition test.'],
      ['Can I use this for children?', 'No. Children and teenagers need age- and sex-specific BMI percentiles from a clinician. This calculator uses adult categories.'],
      ['What is the healthy weight range?', 'It is the weight range that would place you between BMI 18.5 and 24.9 at your height. It is a broad reference range, not a personal target.'],
      ['Is this medical advice?', 'No. Use BMI as one general signal only. Discuss weight, growth or health concerns with a qualified professional.']
    ]
  },
  'compound-interest-calculator': {
    h1: 'Compound Interest Calculator',
    seoTitle: 'Compound Interest Calculator - Growth With Monthly Deposits',
    desc: 'Calculate compound interest growth with optional monthly contributions, yearly balances and the effective annual rate. Free and local.',
    keywords: 'compound interest calculator, savings calculator, monthly deposit calculator, investment growth calculator, effective annual rate, compound interest formula',
    intro: 'See how a starting balance grows with compound interest and optional monthly contributions. The calculator shows the final balance, total paid in, interest earned, the effective annual rate and a year-by-year table so you can compare scenarios.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        ${f('ci-principal', 'Starting amount', 'number', 'min="0" step="0.01" value="1000"')}
        ${f('ci-rate', 'Annual interest rate (%)', 'number', 'min="0" max="100" step="0.01" value="5"')}
        ${f('ci-years', 'Years', 'number', 'min="0" max="60" step="1" value="10"')}
        ${f('ci-contribution', 'Monthly contribution', 'number', 'min="0" step="0.01" value="50"')}
        <div class="field"><label for="ci-frequency">Compounding frequency</label><select id="ci-frequency"><option value="12" selected>Monthly</option><option value="4">Quarterly</option><option value="2">Half-yearly</option><option value="1">Yearly</option><option value="365">Daily</option></select></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate growth</button><button class="btn btn-secondary" type="button" id="ci-demo">Fill example</button></div>
      <div id="ci-table" class="ci-table"></div>`,
    formula: `<p>For a lump sum with no contributions, <code>A = P(1 + r / n)^(n &times; t)</code>, where P is the starting amount, r is the annual rate as a decimal, n is compounds per year and t is years.</p>
      <p>Monthly contributions are added at the end of each month. The monthly rate is <code>(1 + r / n)^(n / 12) - 1</code>, which keeps the effective annual rate consistent with the chosen compounding frequency. The effective annual rate is <code>(1 + r / n)^n - 1</code>.</p>`,
    example: `<p><strong>Example:</strong> 1,000 at 5% compounded monthly for 10 years, with 50 added each month, grows to about <strong>9,411</strong>. You paid in 7,000, so the interest is about <strong>2,411</strong>. Changing the contribution or the term shows how sensitive long-term growth is to regular saving.</p>`,
    steps: ['Enter the starting amount, annual rate and number of years.', 'Add a monthly contribution if you plan to save regularly.', 'Choose how often interest compounds.', 'Select Calculate growth for the summary and yearly table.'],
    faq: [
      ['Are contributions added at the start or end of the month?', 'At the end of each month. Adding at the start would produce a slightly higher balance.'],
      ['What does the effective annual rate mean?', 'It is the actual yearly growth rate after compounding, which is useful for comparing accounts that compound at different frequencies.'],
      ['Does this include tax or inflation?', 'No. It is a pre-tax, nominal-interest projection. Real returns will be lower if tax, fees or inflation are included.'],
      ['Is this investment advice?', 'No. It is a mathematical projection from the values you enter, not a recommendation or a guarantee of future returns.']
    ]
  },
  'password-generator': {
    h1: 'Password Generator',
    seoTitle: 'Password Generator - Strong Random Passwords',
    desc: 'Create strong random passwords with custom length, character sets and ambiguity filtering, plus an entropy-based strength estimate.',
    keywords: 'password generator, strong password generator, random password generator, 16 character password, secure password maker, easy to read password',
    intro: 'Generate random passwords in your browser with the length and character sets you choose. The tool guarantees at least one character from every selected set, avoids look-alike characters if you prefer, and estimates password strength from the size of the character pool.',
    icon: 'shield',
    form: `
      <div class="form-grid">
        ${f('pw-length', 'Password length', 'number', 'min="8" max="64" step="1" value="16"')}
        <div class="field"><label for="pw-count">How many</label><select id="pw-count"><option value="1">1 password</option><option value="3" selected>3 passwords</option><option value="5">5 passwords</option><option value="10">10 passwords</option></select></div>
      </div>
      <fieldset class="fieldset"><legend>Include characters</legend>
        <label class="checkbox-row"><input type="checkbox" id="pw-upper" checked> Uppercase letters</label>
        <label class="checkbox-row"><input type="checkbox" id="pw-lower" checked> Lowercase letters</label>
        <label class="checkbox-row"><input type="checkbox" id="pw-numbers" checked> Numbers</label>
        <label class="checkbox-row"><input type="checkbox" id="pw-symbols" checked> Symbols</label>
        <label class="checkbox-row"><input type="checkbox" id="pw-exclude" checked> Exclude look-alikes (0, O, 1, l, I)</label>
      </fieldset>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Generate passwords</button><button class="btn btn-secondary" type="button" id="pw-copy">Copy first</button></div>
      <div id="pw-list" class="pw-list" aria-live="polite"></div>`,
    formula: `<p>Password entropy is estimated as <code>length &times; log2(pool size)</code>, where the pool is the combined set of allowed characters. A larger pool or a longer password increases entropy.</p>
      <p>Randomness comes from your browser's <code>crypto.getRandomValues</code> source where available. The generator guarantees at least one character from each selected set, then shuffles the result so the required characters are not in a predictable position.</p>`,
    example: `<p><strong>Example:</strong> a 16-character password using uppercase, lowercase, numbers and symbols has a pool of about 94 characters. Estimated entropy is 16 &times; log2(94) = <strong>104 bits</strong>, which is labelled very strong. Removing symbols or shortening the password lowers the estimate.</p>`,
    steps: ['Choose a length and how many passwords you need.', 'Select the character sets you want to include.', 'Optionally exclude look-alike characters for easier reading.', 'Generate passwords and copy the one you want to use.'],
    faq: [
      ['Are the passwords stored anywhere?', 'No. Passwords are created in memory and shown on this page. Nothing is saved to LocalStorage, and nothing is uploaded.'],
      ['Is the random source secure?', 'The generator uses crypto.getRandomValues when the browser provides it. That is the same secure random source used for cryptographic tasks, not Math.random.'],
      ['Why exclude look-alike characters?', 'Characters such as 0 and O or 1 and l can be confused when you read or type a password by hand. Excluding them makes manual entry less error-prone.'],
      ['Should I use a password manager?', 'Yes, for important accounts. A manager can store long unique passwords and reduce reuse. This page is a generator, not a password vault.']
    ]
  },
  'random-number-generator': {
    h1: 'Random Number Generator',
    seoTitle: 'Random Number Generator - Pick Numbers in Any Range',
    desc: 'Generate random whole numbers in any range, with duplicate control, sorting and copy. Uses your browser secure random source.',
    keywords: 'random number generator, random number picker, random integer generator, number generator 1 to 100, lottery number generator, pick a random number',
    intro: 'Pick one number or a whole set from any whole-number range. Choose whether duplicates are allowed, sort the result and copy the list. The generator uses the browser secure random source where available and runs entirely on this page.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        ${f('rn-min', 'Minimum', 'number', 'step="1" value="1"')}
        ${f('rn-max', 'Maximum', 'number', 'step="1" value="100"')}
        ${f('rn-count', 'How many numbers', 'number', 'min="1" max="100" step="1" value="6"')}
        <div class="field"><label for="rn-sort">Order</label><select id="rn-sort"><option value="random">Random order</option><option value="asc">Low to high</option><option value="desc">High to low</option></select></div>
      </div>
      <label class="checkbox-row"><input type="checkbox" id="rn-unique" checked> No duplicate numbers</label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Generate numbers</button><button class="btn btn-secondary" type="button" id="rn-copy">Copy numbers</button></div>
      <div id="rn-list" class="number-list" aria-live="polite"></div>`,
    formula: `<p>Each value is a whole number between the minimum and maximum inclusive. With duplicates allowed, every pick is independent. With duplicates off, the tool samples without replacement, so a number cannot appear twice.</p>
      <p>Randomness comes from <code>crypto.getRandomValues</code> where available. Values are generated with rejection sampling to avoid the bias that a simple modulo operation can introduce.</p>`,
    example: `<p><strong>Example:</strong> generate 6 unique numbers from 1 to 100. The result might be 4, 19, 27, 58, 73 and 91. The summary also shows the total, average, smallest and largest value so you can check the set at a glance.</p>`,
    steps: ['Enter a whole-number minimum and maximum.', 'Choose how many numbers you need and whether duplicates are allowed.', 'Pick the output order.', 'Generate, then copy the list if you need it elsewhere.'],
    faq: [
      ['Can I generate decimal numbers?', 'This tool generates whole numbers only. For decimals, multiply the range by a power of ten and divide the results afterwards.'],
      ['What happens if I ask for more unique numbers than the range holds?', 'The tool shows a clear message instead of looping forever. Reduce the quantity or widen the range.'],
      ['Are the numbers saved?', 'No. The current list stays in the page only. Nothing is stored in LocalStorage or sent anywhere.'],
      ['Is this suitable for a lottery?', 'Treat it as an entertainment and study tool. Real lotteries have their own rules and independent draws; no generator can improve your odds.']
    ]
  },
  'readability-analyzer': {
    h1: 'Readability Analyzer',
    seoTitle: 'Readability Analyzer - Reading Ease and Grade Level',
    desc: 'Check reading ease, grade level, sentence length, complex words and reading time for any text. Free, private and fully local.',
    keywords: 'readability analyzer, reading ease calculator, flesch kincaid calculator, grade level checker, text complexity checker, writing analysis',
    intro: 'Paste a note, article, essay, handout or exam answer to see how difficult it is to read. The advanced report shows Flesch Reading Ease, Flesch-Kincaid grade level, word and sentence counts, average sentence length, complex-word share, reading time and practical revision notes. Everything runs in your browser.',
    icon: 'text',
    form: `
      <div class="field">
        <label for="ra-text">Text to analyze</label>
        <textarea id="ra-text" rows="12" placeholder="Paste your essay, notes, article or study explanation here."></textarea>
        <span class="field-hint">Use at least one word and one sentence. Longer samples give a more stable result.</span>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Analyze readability</button><button class="btn btn-secondary" type="button" id="ra-sample">Load sample</button><button class="btn btn-secondary" type="button" id="ra-copy">Copy report</button><button class="btn btn-secondary" type="reset">Clear</button></div>`,
    formula: `<p><strong>Flesch Reading Ease</strong> = <code>206.835 - 1.015 &times; (words / sentences) - 84.6 &times; (syllables / words)</code>. Higher scores are easier to read.</p>
      <p><strong>Flesch-Kincaid Grade Level</strong> = <code>0.39 &times; (words / sentences) + 11.8 &times; (syllables / words) - 15.59</code>. The result approximates the US school grade needed to understand the text.</p>
      <p>Syllables are estimated locally from spelling, including silent endings and common endings. Complex words are words with three or more estimated syllables. Reading time uses 200 words per minute. These are heuristics, not a guarantee of comprehension or an official reading-level assessment.</p>`,
    example: `<p><strong>Example:</strong> "Students revise every day. They read notes and check examples." has simple words and short sentences, so it scores much higher on reading ease and lower on grade level than a dense paragraph with long sentences and technical vocabulary.</p>`,
    steps: ['Paste the text you want to check.', 'Use a representative sample; short snippets are less reliable.', 'Select Analyze readability.', 'Review the advanced metric cards and revision notes, then shorten sentences or replace complex words where useful.'],
    faq: [
      ['Is my text uploaded?', 'No. The analysis runs in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['What does Flesch Reading Ease mean?', 'Scores near 100 are very easy; 60-70 is plain English; scores near 0 are very difficult. The score is clamped to 0-100 in this tool.'],
      ['Can syllable counting be perfect?', 'No. Spelling rules vary, especially for names, technical terms and silent letters. Treat syllables and grade level as estimates.'],
      ['Does a lower grade level always mean better writing?', 'Not always. Readability is one signal. Clear purpose, accurate content, logical structure and appropriate vocabulary matter too.']
    ]
  },
  'keyword-frequency-analyzer': {
    h1: 'Keyword Frequency Analyzer',
    seoTitle: 'Keyword Frequency Analyzer - Word Count and Density',
    desc: 'Scan any text for word and keyword frequency, density, repeated words and unique words. Free, private and fully local.',
    keywords: 'keyword frequency analyzer, word frequency checker, keyword density checker, repeated words checker, text scanner, word count by word',
    intro: 'Paste notes, an essay, a speech, a transcript or any text to see which words appear most often. The advanced local report shows total words, unique words, repeated words, hapax words, average word length, optional keyword occurrences and keyword density, plus a ranked frequency table. Everything runs in your browser.',
    icon: 'text',
    form: `
      <div class="field">
        <label for="kfa-text">Text to scan</label>
        <textarea id="kfa-text" rows="12" placeholder="Paste your notes, essay, transcript or study text here."></textarea>
        <span class="field-hint">Use at least one word. Longer samples make repetition and density easier to see.</span>
      </div>
      <div class="form-grid">
        <div class="field"><label for="kfa-keyword">Optional keyword or phrase</label><input id="kfa-keyword" type="text" placeholder="e.g. student, climate change"><span class="field-hint">Whole-word and phrase matching; case is ignored.</span></div>
        <div class="field"><label for="kfa-limit">Rows to show</label><input id="kfa-limit" type="number" min="1" max="50" step="1" value="10"></div>
      </div>
      <label class="checkbox-row"><input type="checkbox" id="kfa-ignore-stopwords" checked> Hide common words such as the, and, is, you and your</label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Analyze keywords</button><button class="btn btn-secondary" type="button" id="kfa-sample">Load sample</button><button class="btn btn-secondary" type="button" id="kfa-copy">Copy report</button><button class="btn btn-secondary" type="button" id="kfa-csv">Download CSV</button><button class="btn btn-secondary" type="reset">Clear</button></div>`,
    formula: `<p><strong>Frequency</strong> = number of times a word or phrase appears. <strong>Keyword density</strong> = keyword occurrences / total words &times; 100.</p>
      <p>Words are matched case-insensitively. Curly apostrophes and plain apostrophes are normalised, and surrounding punctuation is ignored. Common stopwords can be hidden so content words stand out. Keyword density is a writing aid, not a search-ranking guarantee.</p>`,
    example: `<p><strong>Example:</strong> if "student" appears 8 times in a 200-word essay, its keyword density is 8 / 200 &times; 100 = <strong>4%</strong>. The frequency table still shows whether the word appears once at the end or repeatedly throughout.</p>`,
    steps: ['Paste a representative text sample.', 'Optionally enter a keyword or phrase to count exact occurrences.', 'Choose how many rows to show and whether common words should be hidden.', 'Review the advanced metric cards and ranked frequency table.'],
    faq: [
      ['Is my text uploaded?', 'No. Everything runs in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['Does keyword density help SEO?', 'It is only a local writing aid. Search engines use many other signals; keyword stuffing is not recommended.'],
      ['What is a hapax word?', 'A word that appears exactly once in the sample.'],
      ['Can keyword matching find phrases?', 'Yes. Enter a multi-word phrase and occurrences are counted case-insensitively with punctuation ignored.']
    ]
  },
  'seo-meta-tag-generator': {
    h1: 'SEO Meta Tag Generator',
    seoTitle: 'SEO Meta Tag Generator - Open Graph, Twitter and JSON-LD',
    desc: 'Generate canonical, robots, keywords, Open Graph, Twitter Card and schema.org JSON-LD tags. Free, private and fully local.',
    keywords: 'seo meta tag generator, meta tag generator, open graph generator, twitter card generator, canonical tag generator, json ld generator, schema markup generator',
    intro: 'Create a clean copy-paste `<head>` snippet with title, description, keywords, canonical URL, robots directives, language, Open Graph, Twitter Card and schema.org JSON-LD. Use it for student websites, portfolios, project pages, blogs and documentation. No page content is uploaded and no external library is required.',
    icon: 'text',
    form: `
      <div class="form-grid">
        <div class="field"><label for="seo-title">Page title</label><input id="seo-title" type="text" maxlength="120" placeholder="e.g. Free GPA Calculator"></div>
        <div class="field"><label for="seo-url">Canonical page URL</label><input id="seo-url" type="url" placeholder="https://example.com/page/"></div>
      </div>
      <div class="field"><label for="seo-description">Meta description</label><textarea id="seo-description" rows="3" maxlength="320" placeholder="A clear 150-160 character description that says what the page offers."></textarea></div>
      <div class="form-grid">
        <div class="field"><label for="seo-keywords">Keywords (comma-separated)</label><input id="seo-keywords" type="text" placeholder="gpa calculator, grade calculator, student tools"></div>
        <div class="field"><label for="seo-site-name">Site name</label><input id="seo-site-name" type="text" value="StudentHub"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="seo-image">Social image URL</label><input id="seo-image" type="url" placeholder="https://example.com/image.png"></div>
        <div class="field"><label for="seo-image-alt">Image alt text</label><input id="seo-image-alt" type="text" placeholder="What the social image shows"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="seo-locale">Locale</label><input id="seo-locale" type="text" value="en_US"></div>
        <div class="field"><label for="seo-type">Page type</label><select id="seo-type"><option value="website">Website</option><option value="article">Article</option></select></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="seo-robots">Robots directives</label><select id="seo-robots"><option value="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1">index, follow + rich previews</option><option value="index,follow">index, follow</option><option value="noindex,follow">noindex, follow</option><option value="index,nofollow">index, nofollow</option><option value="noindex,nofollow">noindex, nofollow</option></select></div>
        <div class="field"><label for="seo-twitter">Twitter handle (optional)</label><input id="seo-twitter" type="text" placeholder="@example"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Generate SEO tags</button><button class="btn btn-secondary" type="button" id="seo-copy">Copy generated tags</button><button class="btn btn-secondary" type="button" id="seo-download">Download snippet</button></div>`,
    formula: `<p>The generator escapes HTML in text and attribute values, emits <code>&lt;title&gt;</code>, <code>name="description"</code>, <code>name="keywords"</code>, <code>name="robots"</code>, <code>rel="canonical"</code>, <code>hreflang</code>, <code>property="og:*"</code>, <code>name="twitter:*"</code>, <code>rel="sitemap"</code>, and <code>application/ld+json</code> schema.org data.</p>
      <p>No network request is made. Metadata readiness is not a ranking guarantee: useful original content, valid accessibility, fast loading and truthful descriptions still matter.</p>`,
    example: `<p><strong>Example:</strong> title <em>Free GPA Calculator</em>, canonical <code>https://example.com/gpa/</code>, description <em>Calculate weighted GPA from your grades and credits in seconds, privately in your browser.</em> produces title, description, canonical, robots, keywords, Open Graph, Twitter Card and WebPage JSON-LD tags ready to paste inside <code>&lt;head&gt;</code>.</p>`,
    steps: ['Enter an accurate page title and concise description.', 'Set the canonical URL and optional social image.', 'Choose truthful robots directives and locale.', 'Generate, review the output, then paste it inside the page `<head>`.'],
    faq: [
      ['Is generated output sent anywhere?', 'No. Everything is generated in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['Does this guarantee more traffic?', 'No. It helps make pages valid and shareable. Search engines still need unique helpful content, technical accessibility, internal links, reputation and time to discover pages.'],
      ['What is canonical used for?', 'It tells search engines which URL is the preferred version when duplicate or similar pages exist.'],
      ['Do keywords still matter?', 'The tag is supported syntax, but search engines may not use it as a ranking signal. Accurate visible content and structure are more important.']
    ]
  },
  'sitemap-xml-generator': {
    h1: 'Sitemap XML Generator',
    seoTitle: 'Sitemap XML Generator - Create sitemap.xml Locally',
    desc: 'Build a sitemap.xml file locally from a base URL and page list, with lastmod, changefreq, priority and hreflang alternates.',
    keywords: 'sitemap xml generator, sitemap generator, create sitemap.xml, xml sitemap generator, seo sitemap, lastmod changefreq priority',
    intro: 'Paste a base URL and one page per line to generate a valid XML sitemap. Add optional last modified date, change frequency, priority and hreflang x-default alternates. Save the output as `sitemap.xml` and submit that URL in your search-engine tools. Everything runs in your browser.',
    icon: 'text',
    form: `
      <div class="form-grid">
        <div class="field"><label for="sm-base-url">Base URL</label><input id="sm-base-url" type="url" value="https://example.com" placeholder="https://example.com"></div>
        <div class="field"><label for="sm-lastmod">Last modified date (optional)</label><input id="sm-lastmod" type="date"></div>
      </div>
      <div class="field"><label for="sm-paths">Pages, one per line</label><textarea id="sm-paths" rows="10" placeholder="/&#10;/about/&#10;/contact/&#10;https://example.com/full-url/"></textarea><span class="field-hint">Relative paths are resolved against the base URL. Absolute http(s) URLs are kept.</span></div>
      <div class="form-grid">
        <div class="field"><label for="sm-changefreq">Change frequency</label><select id="sm-changefreq"><option value="">Omit</option><option value="always">always</option><option value="hourly">hourly</option><option value="daily">daily</option><option value="weekly" selected>weekly</option><option value="monthly">monthly</option><option value="yearly">yearly</option><option value="never">never</option></select></div>
        <div class="field"><label for="sm-priority">Priority</label><input id="sm-priority" type="number" min="0" max="1" step="0.1" value="0.5"></div>
      </div>
      <label class="checkbox-row"><input type="checkbox" id="sm-alternate" checked> Include hreflang x-default alternate for each URL</label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Generate sitemap.xml</button><button class="btn btn-secondary" type="button" id="sm-copy">Copy XML</button><button class="btn btn-secondary" type="button" id="sm-download">Download sitemap.xml</button></div>`,
    formula: `<p>The output uses <code>http://www.sitemaps.org/schemas/sitemap/0.9</code>, <code>&lt;url&gt;</code>, <code>&lt;loc&gt;</code>, optional <code>&lt;lastmod&gt;</code>, <code>&lt;changefreq&gt;</code>, <code>&lt;priority&gt;</code>, and <code>xmlns:xhtml</code> hreflang alternates.</p>
      <p>URLs are XML-escaped. Duplicate URLs are removed after normalisation. Priority is clamped to 0.0-1.0. A sitemap helps discovery; it does not force indexing or guarantee traffic.</p>`,
    example: `<p><strong>Example:</strong> base <code>https://example.com</code> with <code>/</code>, <code>/about/</code>, <code>/tools/</code> produces three <code>&lt;url&gt;</code> entries under <code>https://example.com</code>. Save as <code>sitemap.xml</code> at the site root.</p>`,
    steps: ['Enter your production base URL.', 'Paste real canonical pages, one per line.', 'Choose truthful optional metadata.', 'Save as `sitemap.xml`, reference it from `robots.txt`, and submit it in search-engine tools.'],
    faq: [
      ['Is my page list uploaded?', 'No. XML is generated in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['Does a sitemap guarantee indexing?', 'No. It is a hint for discovery. Pages must be reachable, canonical, not blocked by robots, useful and allowed by search engines.'],
      ['What about noindex pages?', 'Do not include noindex pages in a sitemap. Keep the sitemap focused on canonical URLs you want considered.'],
      ['What counts as a valid changefreq?', 'always, hourly, daily, weekly, monthly, yearly or never. Treat values as a hint, not a strict schedule.']
    ]
  },
  'robots-txt-generator': {
    h1: 'Robots.txt Generator',
    seoTitle: 'Robots.txt Generator - robots.txt for Fast Easy Discovery',
    desc: 'Generate a robots.txt file locally with allow/disallow rules, crawl delay, sitemap and host directives.',
    keywords: 'robots txt generator, robots.txt generator, robots file generator, seo robots, disallow generator, crawl delay, sitemap robots',
    intro: 'Create a clean `robots.txt` for your site without touching your server. Choose user agents, allow and disallow paths, optional crawl delay, sitemap and host. Copy or download the output, then save it at your site root as `robots.txt`. Everything runs in your browser.',
    icon: 'text',
    form: `
      <div class="form-grid">
        <div class="field"><label for="rb-user-agent">User agent</label><input id="rb-user-agent" type="text" value="*"><span class="field-hint"><code>*</code> applies to all crawlers.</span></div>
        <div class="field"><label for="rb-crawl-delay">Crawl delay seconds (optional)</label><input id="rb-crawl-delay" type="number" min="0" max="86400" step="0.1"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="rb-base-url">Base URL (optional)</label><input id="rb-base-url" type="url" placeholder="https://example.com"></div>
        <div class="field"><label for="rb-sitemap">Sitemap URL (optional)</label><input id="rb-sitemap" type="url" placeholder="https://example.com/sitemap.xml"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="rb-disallow">Disallow paths, one per line</label><textarea id="rb-disallow" rows="8" placeholder="/admin/&#10;/private/&#10;/search"></textarea></div>
        <div class="field"><label for="rb-allow">Allow paths, one per line</label><textarea id="rb-allow" rows="8" placeholder="/public/&#10;/assets/"></textarea></div>
      </div>
      <div class="field"><label for="rb-host">Host (optional)</label><input id="rb-host" type="text" placeholder="example.com"></div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Generate robots.txt</button><button class="btn btn-secondary" type="button" id="rb-copy">Copy robots.txt</button><button class="btn btn-secondary" type="button" id="rb-download">Download robots.txt</button></div>`,
    formula: `<p>The output uses <code>User-agent</code>, <code>Allow</code>, <code>Disallow</code>, optional <code>Crawl-delay</code>, <code>Sitemap</code>, and <code>Host</code>. Empty disallow means no restriction; <code>Disallow: /</code> blocks crawling. More specific <code>Allow</code> rules can override broader blocks.</p>
      <p>Save as <code>robots.txt</code> at the site root. A robots file guides crawlers; it is not a security boundary, does not remove already indexed pages, and cannot force inclusion or traffic.</p>`,
    example: `<p><strong>Example:</strong> <code>User-agent: *</code>, <code>Disallow: /admin/</code>, <code>Allow: /assets/</code>, <code>Sitemap: https://example.com/sitemap.xml</code>. Save as <code>https://example.com/robots.txt</code>.</p>`,
    steps: ['Choose a user agent.', 'Add only paths you intentionally want to block.', 'Optionally add crawl delay, sitemap, host and allow rules.', 'Copy or download as `robots.txt` at the site root.'],
    faq: [
      ['Is my robots.txt uploaded?', 'No. Everything is generated in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['Can robots.txt make pages disappear?', 'It can ask crawlers not to crawl paths. Already indexed pages may need noindex, removal, or authentication.'],
      ['Does robots.txt block all bots?', 'No. Only compliant crawlers obey it. Use access control for private data.'],
      ['What is crawl-delay?', 'A hint requesting a pause between requests. Not every crawler supports it.']
    ]
  },
  'seo-audit-checklist': {
    h1: 'SEO Audit Checklist',
    seoTitle: 'SEO Audit Checklist - Metadata Readiness Score',
    desc: 'Score title, description, canonical, robots, keyword use, content length, image alt, schema, sitemap, mobile and speed readiness locally.',
    keywords: 'seo audit checklist, seo checker, metadata readiness score, title description canonical check, keyword check, schema check, mobile speed seo',
    intro: 'Paste a page title, description, canonical URL, robots, keyword, visible content and signals to get a local advanced SEO readiness score and checklist. No crawling, network request, ranking prediction, account, or external library is used.',
    icon: 'text',
    form: `
      <div class="form-grid">
        <div class="field"><label for="sa-keyword">Target keyword (optional)</label><input id="sa-keyword" type="text" placeholder="e.g. free GPA calculator"></div>
        <div class="field"><label for="sa-title">Page title</label><input id="sa-title" type="text" maxlength="140"></div>
      </div>
      <div class="field"><label for="sa-description">Meta description</label><textarea id="sa-description" rows="3"></textarea></div>
      <div class="form-grid">
        <div class="field"><label for="sa-canonical">Canonical URL</label><input id="sa-canonical" type="url" placeholder="https://example.com/page/"></div>
        <div class="field"><label for="sa-robots">Robots</label><input id="sa-robots" type="text" value="index,follow"></div>
      </div>
      <div class="field"><label for="sa-content">Visible page content</label><textarea id="sa-content" rows="8" placeholder="Paste the main text. Longer, original, clear pages score better."></textarea></div>
      <div class="checkbox-row"><label><input type="checkbox" id="sa-image-alt"> Page has useful image alt text where images need it</label></div>
      <div class="checkbox-row"><label><input type="checkbox" id="sa-schema"> Page has valid schema.org JSON-LD</label></div>
      <div class="checkbox-row"><label><input type="checkbox" id="sa-sitemap"> Page is in a sitemap and not blocked in robots</label></div>
      <div class="checkbox-row"><label><input type="checkbox" id="sa-mobile"> Page is responsive / mobile-friendly</label></div>
      <div class="checkbox-row"><label><input type="checkbox" id="sa-speed"> Page is fast on a real connection (for example LCP within target)</label></div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Run SEO audit</button><button class="btn btn-secondary" type="button" id="sa-copy">Copy checklist</button></div>`,
    formula: `<p>This is a local readiness heuristic, not a search-engine ranking score. It checks title length, description length, canonical URL, noindex, keyword presence in title/description/content, content length, image alt, schema, sitemap, mobile and speed signals.</p>
      <p>No page is fetched. Verify real performance with a real browser, check Core Web Vitals in field data, validate schema, inspect crawl logs, and confirm indexing in search-engine tools. Keyword checks are simple case-insensitive matches, not keyword research.</p>`,
    example: `<p><strong>Example:</strong> title <em>Free GPA Calculator - Calculate Weighted GPA</em>, description <em>Calculate weighted GPA from grades and credits privately in your browser.</em>, canonical <code>https://example.com/gpa/</code>, keyword <em>GPA calculator</em>, clear visible content, schema, sitemap, mobile and speed checks can score highly without guaranteeing traffic.</p>`,
    steps: ['Enter truthful page metadata and visible content.', 'Add a target keyword only if it naturally belongs on the page.', 'Check only signals you have verified.', 'Fix failed checks, then measure real traffic.'],
    faq: [
      ['Is my content uploaded?', 'No. The audit runs in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['Does a high score guarantee ranking?', 'No. It is a local checklist only. Search ranking depends on many factors.'],
      ['Can this replace real speed testing?', 'No. Verify Core Web Vitals and real user metrics with a real browser and field data.'],
      ['Can this replace schema validation?', 'No. Validate JSON-LD with a schema validator and confirm what search engines report.']
    ]
  },
  'matrix-calculator': {
    h1: 'Matrix Calculator',
    seoTitle: 'Matrix Calculator - Determinant, Inverse and Multiply 2x2 or 3x3',
    desc: 'Add, subtract, multiply, transpose and invert 2x2 or 3x3 matrices, with the determinant, trace and a clear local result.',
    keywords: 'matrix calculator, determinant calculator, inverse matrix calculator, matrix multiplication calculator, transpose matrix, 2x2 matrix, 3x3 matrix, linear algebra',
    intro: 'Work with 2x2 or 3x3 matrices in your browser. Choose an operation, enter the values and get the result matrix, determinant, trace and a short explanation. No account, upload or external maths library is used.',
    icon: 'calculator',
    form: `
      <div class="form-grid">
        <div class="field"><label for="mx-size">Matrix size</label><select id="mx-size"><option value="2">2 x 2</option><option value="3" selected>3 x 3</option></select></div>
        <div class="field"><label for="mx-op">Operation</label><select id="mx-op"><option value="add">A + B</option><option value="subtract">A - B</option><option value="multiply" selected>A x B</option><option value="determinant">Determinant of A</option><option value="inverse">Inverse of A</option><option value="transpose">Transpose of A</option><option value="scalar">Scalar x A</option></select></div>
      </div>
      <div class="field" id="mx-scalar-field" hidden><label for="mx-scalar">Scalar value</label><input id="mx-scalar" type="number" step="any" value="2"></div>
      <fieldset class="matrix-fieldset"><legend>Matrix A</legend><div class="matrix-input" id="mx-a-grid" data-size="3">
        <input id="mx-a-0" type="number" step="any" value="2" aria-label="Matrix A row 1 column 1">
        <input id="mx-a-1" type="number" step="any" value="1" aria-label="Matrix A row 1 column 2">
        <input id="mx-a-2" type="number" step="any" value="0" aria-label="Matrix A row 1 column 3">
        <input id="mx-a-3" type="number" step="any" value="1" aria-label="Matrix A row 2 column 1">
        <input id="mx-a-4" type="number" step="any" value="3" aria-label="Matrix A row 2 column 2">
        <input id="mx-a-5" type="number" step="any" value="1" aria-label="Matrix A row 2 column 3">
        <input id="mx-a-6" type="number" step="any" value="0" aria-label="Matrix A row 3 column 1">
        <input id="mx-a-7" type="number" step="any" value="1" aria-label="Matrix A row 3 column 2">
        <input id="mx-a-8" type="number" step="any" value="2" aria-label="Matrix A row 3 column 3">
      </div></fieldset>
      <fieldset class="matrix-fieldset" id="mx-b-fieldset"><legend>Matrix B</legend><div class="matrix-input" id="mx-b-grid" data-size="3">
        <input id="mx-b-0" type="number" step="any" value="1" aria-label="Matrix B row 1 column 1">
        <input id="mx-b-1" type="number" step="any" value="0" aria-label="Matrix B row 1 column 2">
        <input id="mx-b-2" type="number" step="any" value="0" aria-label="Matrix B row 1 column 3">
        <input id="mx-b-3" type="number" step="any" value="0" aria-label="Matrix B row 2 column 1">
        <input id="mx-b-4" type="number" step="any" value="1" aria-label="Matrix B row 2 column 2">
        <input id="mx-b-5" type="number" step="any" value="0" aria-label="Matrix B row 2 column 3">
        <input id="mx-b-6" type="number" step="any" value="0" aria-label="Matrix B row 3 column 1">
        <input id="mx-b-7" type="number" step="any" value="0" aria-label="Matrix B row 3 column 2">
        <input id="mx-b-8" type="number" step="any" value="1" aria-label="Matrix B row 3 column 3">
      </div></fieldset>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate matrix</button><button class="btn btn-secondary" type="button" id="mx-copy">Copy result</button><button class="btn btn-secondary" type="reset">Clear</button></div>`,
    formula: `<p>Addition and subtraction work element by element. Multiplication uses row-by-column sums: <code>(A x B)[i][j] = sum of A[i][k] x B[k][j]</code>. The transpose swaps rows and columns.</p>
      <p>For a 2x2 matrix <code>[[a,b],[c,d]]</code> the determinant is <code>ad - bc</code>. For 3x3, each element of the first row multiplies the determinant of its 2x2 minor, with alternating signs. The inverse is <code>adj(A) / det(A)</code> and only exists when the determinant is not zero.</p>`,
    example: `<p><strong>Example:</strong> A = <code>[[2,1],[1,3]]</code>. The determinant is <code>2 x 3 - 1 x 1 = 5</code>, the trace is 5 and the inverse is <code>[[0.6,-0.2],[-0.2,0.4]]</code>. Multiplying A by the 2x2 identity returns A, which is a useful check.</p>`,
    steps: ['Choose 2 x 2 or 3 x 3.', 'Select the operation and enter every value in matrix A, plus matrix B when needed.', 'Select Calculate matrix to see the result, determinant and trace.', 'Use Copy result to keep the values in your notes.'],
    faq: [
      ['Is my matrix uploaded?', 'No. All arithmetic runs in your browser. Nothing is saved in LocalStorage or sent to a server.'],
      ['Why is the inverse unavailable?', 'A matrix has an inverse only when its determinant is not zero. A zero determinant means the matrix is singular.'],
      ['Can I use decimals and negative numbers?', 'Yes. Inputs accept decimals and negative values.'],
      ['Does this solve systems of equations?', 'Not directly. It performs matrix operations. You can use the inverse of a coefficient matrix to solve a small system by hand.']
    ]
  },
  'probability-calculator': {
    h1: 'Probability Calculator',
    seoTitle: 'Probability Calculator - Union, Intersection and Conditional Chance',
    desc: 'Calculate union, intersection, complement, exactly-one and conditional probability for two events, plus combinations and permutations.',
    keywords: 'probability calculator, union intersection calculator, conditional probability, complement probability, independent events, mutually exclusive events, combinations calculator, permutations calculator, ncr npr',
    intro: 'Enter the chance of two events and choose how they relate. The calculator returns P(A or B), P(A and B), complements, exactly-one chance, conditional probabilities and optional combinations and permutations. Everything runs locally in your browser.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        <div class="field"><label for="pb-a">P(A), from 0 to 1</label><input id="pb-a" type="number" min="0" max="1" step="any" value="0.5"></div>
        <div class="field"><label for="pb-b">P(B), from 0 to 1</label><input id="pb-b" type="number" min="0" max="1" step="any" value="0.5"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="pb-mode">How the events relate</label><select id="pb-mode"><option value="independent" selected>Independent</option><option value="exclusive">Mutually exclusive</option><option value="custom">Custom intersection</option></select></div>
        <div class="field" id="pb-intersection-field" hidden><label for="pb-intersection">P(A and B) for custom</label><input id="pb-intersection" type="number" min="0" max="1" step="any" value="0.2"></div>
      </div>
      <details class="tool-disclosure"><summary>Combinations and permutations (optional)</summary>
        <div class="form-grid">
          <div class="field"><label for="pb-n">Total items n</label><input id="pb-n" type="number" min="0" step="1" placeholder="e.g. 10"></div>
          <div class="field"><label for="pb-r">Chosen items r</label><input id="pb-r" type="number" min="0" step="1" placeholder="e.g. 3"></div>
        </div>
      </details>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate probability</button><button class="btn btn-secondary" type="button" id="pb-copy">Copy result</button></div>`,
    formula: `<p>For any two events, <code>P(A or B) = P(A) + P(B) - P(A and B)</code>. Independent events multiply: <code>P(A and B) = P(A) x P(B)</code>. Mutually exclusive events cannot happen together, so the intersection is zero.</p>
      <p>Complements are <code>P(not A) = 1 - P(A)</code>. Exactly one event is <code>P(A) + P(B) - 2 x P(A and B)</code>. Conditional probability is <code>P(A|B) = P(A and B) / P(B)</code> when P(B) is above zero. Combinations are <code>n! / (r! x (n-r)!)</code>; permutations are <code>n! / (n-r)!</code>.</p>`,
    example: `<p><strong>Example:</strong> independent events with P(A) = 0.5 and P(B) = 0.5 give an intersection of 0.25, a union of 0.75 and exactly-one chance of 0.5. For n = 10 and r = 3, there are 120 combinations and 720 permutations.</p>`,
    steps: ['Enter both probabilities as decimals from 0 to 1.', 'Choose independent, mutually exclusive or a custom intersection.', 'Add n and r only if you also want combinations and permutations.', 'Select Calculate probability, then copy the report if needed.'],
    faq: [
      ['Are my probabilities uploaded?', 'No. The calculation is local. Nothing is saved in LocalStorage or sent to a server.'],
      ['What does mutually exclusive mean?', 'The events cannot both happen at the same time, so P(A and B) is zero. Their union is P(A) + P(B).'],
      ['Why can a custom intersection be invalid?', 'The intersection cannot exceed either probability, and the union cannot exceed 1. The calculator checks both.'],
      ['Does this replace a statistics course?', 'No. It is a transparent calculator for the formulas shown. Check the assumptions behind your events before relying on the result.']
    ]
  },
  'ohms-law-calculator': {
    h1: "Ohm's Law Calculator",
    seoTitle: "Ohm's Law Calculator - Voltage, Current, Resistance and Power",
    desc: 'Enter any two of voltage, current, resistance or power to solve the other two, with formulas and consistency checks.',
    keywords: "ohms law calculator, voltage current resistance calculator, electrical power calculator, v=ir, watts volts amps ohms, physics calculator",
    intro: "Solve simple electrical circuits with Ohm's law and the power equation. Enter any two known values and leave the rest blank. The calculator finds the missing voltage, current, resistance and power, then checks the result against the formulas.",
    icon: 'calculator',
    form: `
      <div class="form-grid">
        <div class="field"><label for="ol-voltage">Voltage V (volts)</label><input id="ol-voltage" type="number" step="any" min="0" placeholder="e.g. 12"></div>
        <div class="field"><label for="ol-current">Current I (amps)</label><input id="ol-current" type="number" step="any" min="0" placeholder="leave blank to solve"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label for="ol-resistance">Resistance R (ohms)</label><input id="ol-resistance" type="number" step="any" min="0" placeholder="e.g. 4"></div>
        <div class="field"><label for="ol-power">Power P (watts)</label><input id="ol-power" type="number" step="any" min="0" placeholder="leave blank to solve"></div>
      </div>
      <p class="field-hint">Enter any two values. The other two are calculated. Voltage and resistance cannot be zero when they are used as divisors.</p>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Solve circuit</button><button class="btn btn-secondary" type="button" id="ol-copy">Copy result</button></div>`,
    formula: `<p>Ohm's law is <code>V = I x R</code>. Electrical power is <code>P = V x I</code>, which also becomes <code>P = I x I x R</code> and <code>P = V x V / R</code>. Any two independent values determine the other two.</p>
      <p>The calculator uses a known pair, fills the missing values, then checks every supplied value against the formulas. A warning is shown if the entries are inconsistent, rather than silently replacing your numbers.</p>`,
    example: `<p><strong>Example:</strong> a 12 V supply across a 4 ohm resistor gives <code>I = V / R = 3 A</code> and <code>P = V x I = 36 W</code>. The same circuit also satisfies <code>P = I x I x R = 36 W</code>.</p>`,
    steps: ['Enter at least two of voltage, current, resistance and power.', 'Leave the values you want calculated blank.', 'Select Solve circuit to see all four values and the formulas used.', 'Check the warning if your supplied values do not agree.'],
    faq: [
      ['Are my values uploaded?', 'No. The calculation is local. Nothing is saved in LocalStorage or sent to a server.'],
      ["Why do I need two values?", "Ohm's law and the power equation link four quantities. One value alone is not enough to determine the rest."],
      ['What if I enter three values?', 'The calculator checks them. If they disagree, it shows a warning so you can correct the circuit data.'],
      ['Does this work for AC circuits?', 'No. It uses simple DC resistance. AC circuits with reactance, phase and impedance need a different model.']
    ]
  }
};
