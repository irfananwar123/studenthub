'use strict';
const { f, icon } = require('./helpers');

module.exports = {
  'final-grade-calculator': {
    h1: 'Final Grade Calculator',
    seoTitle: 'Final Grade Calculator — What Score Do You Need on the Final?',
    desc: 'Find the exact mark you need on a weighted final exam to reach your target course grade, with clear feasibility checks.',
    intro: 'Work backwards from the grade you want. Enter your current grade, how much the final exam counts and your target. The calculator shows the raw score you need on the final, whether it is achievable, and what is already secured.',
    icon: 'target',
    form: `
        <div class="form-grid">
          ${f('fg-current', 'Current grade before the final (%)', 'number', 'min="0" max="100" step="0.1" value="78"')}
          ${f('fg-weight', 'Final exam weight (%)', 'number', 'min="0" max="100" step="1" value="20"')}
          ${f('fg-target', 'Target overall grade (%)', 'number', 'min="0" max="100" step="0.1" value="80"')}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate required score</button><button class="btn btn-secondary" type="button" id="fg-demo">${icon('spark', 16)} Fill example</button><button class="btn btn-secondary" type="button" id="fg-save">Save locally</button></div>

      <div class="stat-grid" id="fg-stats" style="margin-top:1.2rem"></div>
      <div class="notice notice-warning" id="fg-note" hidden></div>
      <p class="field-hint" id="fg-loaded" style="margin-top:.8rem"></p>`,
    formula: `<p>Your current grade contributes <code>current × (100 − final weight) ÷ 100</code> to the course. The required final mark is <code>(target − current contribution) ÷ (final weight ÷ 100)</code>.</p>
      <p>A negative requirement means the target is already secured. A result above 100 means the target is impossible with that final; the page says so plainly instead of showing a misleading number.</p>`,
    example: `<p><strong>Example:</strong> a current grade of 78% with a final worth 20% contributes 62.4 points. Reaching an overall 80% needs <code>(80 − 62.4) ÷ 0.2 = 88%</code> on the final.</p>`,
    steps: ['Enter your grade before the final and the final’s stated weight.', 'Set the overall grade you are aiming for.', 'Read the required mark, the achievable/ impossible status, and save the inputs on this device if useful.'],
    faq: [
      ['Does this use my school’s rounding rules?', 'No. It uses the exact percentages you enter. Check your institution’s rounding policy before treating a borderline result as final.'],
      ['What if there are several assessments left?', 'Combine their remaining weight into the final box, or use the Weighted Grade Calculator for separate categories.'],
      ['Is my grade uploaded anywhere?', 'No. The calculation runs in your browser and an optional save stays in this browser’s LocalStorage.']
    ]
  },
  'weighted-grade-calculator': {
    h1: 'Weighted Grade Calculator',
    seoTitle: 'Weighted Grade Calculator — Category Grades and Overall Average',
    desc: 'Enter category weights and scores to calculate an overall weighted grade, check the total weight and measure the gap to your target.',
    intro: 'Most courses are not a simple average. Give each category its weight and your score, then see its true contribution, your overall grade and how far you are from the target you entered.',
    icon: 'chart',
    form: `
        <div class="field"><label for="wg-rows">Categories — one per line: Name | weight % | score %</label><textarea id="wg-rows" rows="5" spellcheck="false">Homework | 20 | 90
Midterm | 30 | 80
Final project | 50 | 88</textarea><p class="field-hint">Pipes or commas both work. Blank lines and lines starting with # are ignored.</p></div>
        <div class="form-grid" style="margin-top:1rem">
          ${f('wg-target', 'Target overall grade (%)', 'number', 'min="0" max="100" step="0.1" value="85"')}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate weighted grade</button><button class="btn btn-secondary" type="button" id="wg-demo">${icon('spark', 16)} Fill example</button><button class="btn btn-secondary" type="button" id="wg-save">Save rows</button><button class="btn btn-secondary" type="button" id="wg-load">Load saved</button></div>

      <div class="stat-grid" id="wg-stats" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Category contributions</h3>
      <div id="wg-breakdown"></div>
      <div class="notice notice-warning" id="wg-note" hidden></div>`,
    formula: `<p>Each category contributes <code>score × weight ÷ 100</code> points. The overall grade is <code>total contributions ÷ total weight × 100</code>.</p>
      <p>The calculator does not assume your weights add to 100. It shows the declared total and warns when they do not, so you can spot a missing category.</p>`,
    example: `<p><strong>Example:</strong> Homework 20% at 90, Midterm 30% at 80 and Final project 50% at 88 contribute 18 + 24 + 44 = 86 points. With a target of 85, the result is 1 point above target.</p>`,
    steps: ['Write one category per line with its weight and score.', 'Add the overall grade you are aiming for.', 'Calculate, review each contribution, then save the rows locally if you want to return to them.'],
    faq: [
      ['Can I use commas instead of pipes?', 'Yes. Lines may be written as Name, weight, score or Name | weight | score.'],
      ['What if my weights add to 80?', 'The overall grade is calculated over the 80 points you declared, and a warning explains that a category may be missing.'],
      ['Does it replace my school’s official grade?', 'No. It is a transparent estimate based only on the numbers you enter.']
    ]
  },
  'student-budget-planner': {
    h1: 'Student Budget Planner',
    seoTitle: 'Student Budget Planner — Monthly Expenses and Weekly Allowance',
    desc: 'Plan a monthly student budget from real expenses, then see what is left, your savings rate and a safe weekly allowance.',
    intro: 'Turn a list of costs into a budget you can actually follow. Enter your monthly income, add expenses, and get a clear remainder, savings rate and weekly allowance based on the weeks you choose.',
    icon: 'folder',
    form: `
        <div class="form-grid">
          ${f('budget-income', 'Monthly income (your currency)', 'number', 'min="0" step="0.01" value="1200"')}
          ${f('budget-weeks', 'Weeks per month to spread over', 'number', 'min="1" max="6" step="0.01" value="4.33"')}
        </div>
        <div class="field" style="margin-top:1rem"><label for="budget-rows">Expenses — one per line: Name | amount</label><textarea id="budget-rows" rows="5" spellcheck="false">Rent | 500
Food | 250
Transport | 80
Books | 70</textarea></div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Build budget</button><button class="btn btn-secondary" type="button" id="budget-demo">${icon('spark', 16)} Fill example</button><button class="btn btn-secondary" type="button" id="budget-save">Save locally</button><button class="btn btn-secondary" type="button" id="budget-load">Load saved</button></div>

      <div class="stat-grid" id="budget-stats" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Largest expenses first</h3>
      <div id="budget-list"></div>
      <p class="field-hint" id="budget-caveat" style="margin-top:1rem">Amounts are entered in your own currency. This is a planning aid, not financial advice.</p>`,
    formula: `<p>Total expenses are <code>Σ amounts</code>. The remainder is <code>income − total expenses</code>, the savings rate is <code>remainder ÷ income × 100</code>, and the weekly allowance is <code>remainder ÷ weeks per month</code>.</p>
      <p>Using 4.33 weeks per month reflects the average month length rather than assuming exactly four weeks.</p>`,
    example: `<p><strong>Example:</strong> 1,200 of income with 500 rent, 250 food, 80 transport and 70 books leaves 300. That is a 25% savings rate and about 69.28 per week over 4.33 weeks.</p>`,
    steps: ['Enter the income you realistically receive each month.', 'List recurring costs, one per line.', 'Choose how many weeks to spread the remainder over, then build and review the budget.'],
    faq: [
      ['Which currency does it use?', 'Whatever currency you enter. The tool does not convert or fetch exchange rates.'],
      ['Can I plan an over-budget month?', 'Yes. A negative remainder shows clearly and the weekly allowance becomes negative so you can see the gap.'],
      ['Where are saved budgets stored?', 'Only in this browser’s LocalStorage, and only if you choose Save locally.']
    ]
  },
  'student-loan-calculator': {
    h1: 'Student Loan Calculator',
    seoTitle: 'Student Loan Calculator — Repayments, Interest and Extra Payments',
    desc: 'Estimate monthly student loan repayments, total interest and payoff date, including the effect of extra monthly payments.',
    intro: 'See what a loan actually costs before you commit. Enter the principal, annual rate and term, then compare the standard payment with an extra monthly payment and the interest it could save.',
    icon: 'calculator',
    form: `
        <div class="form-grid">
          ${f('loan-principal', 'Loan principal', 'number', 'min="1" step="1" value="10000"')}
          ${f('loan-rate', 'Annual interest rate (%)', 'number', 'min="0" max="40" step="0.01" value="6"')}
          ${f('loan-years', 'Term (years)', 'number', 'min="0.1" max="40" step="0.5" value="10"')}
          ${f('loan-extra', 'Extra payment each month', 'number', 'min="0" step="1" value="0"')}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate repayment</button><button class="btn btn-secondary" type="button" id="loan-demo">${icon('spark', 16)} Fill example</button><button class="btn btn-secondary" type="button" id="loan-save">Save locally</button></div>

      <div class="stat-grid" id="loan-stats" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Remaining balance by year</h3>
      <div class="bar-chart" id="loan-chart"></div>
      <div id="loan-summary" style="margin-top:1.2rem"></div>
      <p class="field-hint" id="loan-note" style="margin-top:1rem">An estimate only. Real loans may have fees, variable rates or different compounding rules.</p>`,
    formula: `<p>With a monthly rate <code>r</code> and <code>n</code> months, the standard payment is <code>principal × r ÷ (1 − (1 + r)⁻ⁿ)</code>, or <code>principal ÷ n</code> when the rate is zero.</p>
      <p>The tool then simulates each month: interest is added, principal is repaid, and any extra payment goes straight to principal. Interest saved is the difference from the standard schedule.</p>`,
    example: `<p><strong>Example:</strong> 10,000 at 6% over 10 years needs about 111.02 per month and roughly 3,322.46 in interest. Adding 50 per month shortens the payoff to about 75 months and saves about 1,318.42 in interest.</p>`,
    steps: ['Enter the principal, annual rate and term from your loan offer.', 'Add a monthly extra payment if you plan to overpay.', 'Calculate, compare total interest, and save the scenario on this device if useful.'],
    faq: [
      ['Is this a loan offer?', 'No. It is an estimate from the numbers you enter and is not financial advice.'],
      ['How are extra payments applied?', 'They are applied to principal immediately in the monthly simulation, which is why interest falls.'],
      ['Does it fetch live rates?', 'No. No network request is made; the rate is the one you enter.']
    ]
  },
  'random-group-generator': {
    h1: 'Random Group Generator',
    seoTitle: 'Random Group Generator — Balanced Student Teams From a Class List',
    desc: 'Split names into balanced random groups with a repeatable seed, so class activities are fair and easy to reproduce.',
    intro: 'Stop counting off by hand. Paste a class list, choose how many groups you need, and get balanced teams. A seed makes any draw repeatable when you need to defend the split or restore it later.',
    icon: 'star',
    form: `
        <div class="field"><label for="group-names">Names — one per line</label><textarea id="group-names" rows="6" spellcheck="false">Amara
Ben
Chloe
Diego
Elena
Farid</textarea></div>
        <div class="form-grid" style="margin-top:1rem">
          ${f('group-count', 'Number of groups', 'number', 'min="1" max="50" step="1" value="2"')}
          ${f('group-seed', 'Seed (blank for a fresh draw)', 'number', 'min="0" step="1" placeholder="e.g. 7"')}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Generate groups</button><button class="btn btn-secondary" type="button" id="group-shuffle">${icon('reset', 16)} Shuffle again</button><button class="btn btn-secondary" type="button" id="group-save">Save set</button><button class="btn btn-secondary" type="button" id="group-load">Load saved</button></div>

      <div class="stat-grid" id="group-stats" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Groups</h3>
      <div id="group-list"></div>`,
    formula: `<p>Names are shuffled with a seeded pseudo-random generator, then handed out round-robin. Round-robin placement guarantees group sizes differ by at most one.</p>
      <p>The same seed and the same list always produce the same groups, which makes the draw reproducible without saving personal data on a server.</p>`,
    example: `<p><strong>Example:</strong> six names split into two groups produce two teams of three. If eight names are split into three groups, the sizes are three, three and two.</p>`,
    steps: ['Paste one name per line.', 'Choose the number of groups and optionally enter a seed.', 'Generate, then save a set locally if you want to reuse that exact split.'],
    faq: [
      ['Are the groups truly balanced?', 'Yes. Sizes differ by at most one because names are assigned round-robin after the shuffle.'],
      ['Why is there a seed?', 'A seed makes a random result repeatable, which is useful when you need to recreate the same draw later.'],
      ['Are names uploaded?', 'No. Everything happens in your browser and saved sets stay in LocalStorage.']
    ]
  },
  'essay-outline-builder': {
    h1: 'Essay Outline Builder',
    seoTitle: 'Essay Outline Builder — Word Budgets and Printable Section Prompts',
    desc: 'Build a printable essay scaffold with realistic word budgets and clear prompts for every section, without ghost-writing the essay.',
    intro: 'A good essay starts with structure. Choose a type, enter your total word count and list your main points. The builder creates a balanced outline with word budgets and prompts you can print or save locally.',
    icon: 'pencil',
    form: `
        <div class="form-grid">
          <div class="field"><label for="outline-type">Essay type</label><select id="outline-type"><option value="argumentative">Argumentative</option><option value="analytical">Analytical</option><option value="reflective">Reflective</option></select></div>
          ${f('outline-words', 'Target word count', 'number', 'min="100" max="10000" step="50" value="1000"')}
        </div>
        <div class="field" style="margin-top:1rem"><label for="outline-points">Main points — one per line</label><textarea id="outline-points" rows="5" spellcheck="false">A clear thesis
Evidence from the text
A practical example</textarea></div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Build outline</button><button class="btn btn-secondary" type="button" id="outline-demo">${icon('spark', 16)} Fill example</button><button class="btn btn-secondary" type="button" id="outline-save">Save locally</button><button class="btn btn-secondary" type="button" id="outline-load">Load saved</button><button class="btn btn-secondary" type="button" id="outline-print">${icon('print', 16)} Print</button></div>

      <div class="stat-grid" id="outline-stats" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Section plan</h3>
      <div id="outline-list"></div>
      <p class="field-hint" id="outline-caveat" style="margin-top:1rem">This builds a scaffold and prompts. You still write, check and submit your own work.</p>`,
    formula: `<p>Argumentative essays use 10% introduction, 55% body, 15% counter-argument and 20% conclusion. Analytical essays use 10/70/20, and reflective essays use 10/65/25.</p>
      <p>Body words are split across your points with any remainder given to the earliest sections, so the budgets always add up to your target word count.</p>`,
    example: `<p><strong>Example:</strong> a 1,000-word argumentative essay with three points gets 100 words for the introduction, about 183–184 per body point, 150 for a counter-argument and 200 for the conclusion.</p>`,
    steps: ['Choose the essay type and total word count.', 'List the main points you want to cover.', 'Build the outline, then save or print it before writing your own draft.'],
    faq: [
      ['Does it write the essay for me?', 'No. It creates structure, word budgets and prompts. The ideas and wording are yours.'],
      ['Can I change the percentages?', 'The templates are fixed defaults. You can edit your own notes after printing or saving the plan.'],
      ['Where is the outline saved?', 'Only in this browser when you choose Save locally; printing uses your device’s normal print dialog.']
    ]
  }
};
