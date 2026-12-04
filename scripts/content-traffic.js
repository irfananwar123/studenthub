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
  }
};
