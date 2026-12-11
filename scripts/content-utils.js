'use strict';
const { f } = require('./helpers');

module.exports = {
  'age-calculator': {
    h1: 'Age Calculator',
    seoTitle: 'Age Calculator — Exact Age in Years, Months and Days',
    desc: 'Calculate exact age from a date of birth to any date, in years, months and days, including total days and leap-year-safe date handling.',
    intro: 'Find an exact age for forms, records or curiosity. Enter a date of birth and an “as of” date, and the calculator returns completed years, months and days plus the total number of days.',
    icon: 'calendar',
    form: `
      <div class="form-grid">
        <div class="field"><label for="age-birth">Date of birth</label><input id="age-birth" type="date"></div>
        <div class="field"><label for="age-asof">Age as of</label><input id="age-asof" type="date"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate age</button><button class="btn btn-secondary" type="button" id="age-today">Use today</button></div>`,
    formula: `<p>Borrow days from the previous month when the day of the “as of” date is earlier than the birth day, then borrow 12 months when the month difference is negative. Total days are the difference between the two dates in whole days.</p>`,
    example: `<p><strong>Example:</strong> born 29 February 2000, as of 28 February 2025 → 24 years, 11 months, 30 days in a non-leap year; as of 29 February 2024 → 24 years, 0 months, 0 days. The calculator validates real calendar dates, so 30 February is rejected.</p>`,
    steps: ['Enter a valid date of birth.', 'Choose the date at which age should be measured.', 'Select Calculate age for the full breakdown.'],
    faq: [
      ['How are leap-day birthdays handled?', 'The calculation uses real calendar dates. A 29 February birth date is valid only in leap years; results borrow days from February in non-leap years.'],
      ['Can I calculate age on a past date?', 'Yes, as long as the “as of” date is on or after the birth date.'],
      ['Is the result used for legal purposes?', 'No. Legal age rules can differ; use the official source for any legal decision.']
    ]
  },
  'date-calculator': {
    h1: 'Date Difference Calculator',
    seoTitle: 'Date Difference Calculator — Days Between Dates and Date Shifts',
    desc: 'Count the exact number of days between two dates, with week and month equivalents, and add or subtract days from a chosen date.',
    intro: 'Plan a deadline or measure the gap between two events. This tool counts whole calendar days between dates and can also shift a date forward or backward by a number of days.',
    icon: 'calendar',
    form: `
      <div class="tab-list" role="tablist" aria-label="Date calculator modes">
        <button class="tab-button" type="button" role="tab" aria-selected="true" aria-controls="date-mode-diff" id="date-tab-diff" data-date-tab="diff">Days between</button>
        <button class="tab-button" type="button" role="tab" aria-selected="false" aria-controls="date-mode-shift" id="date-tab-shift" data-date-tab="shift">Add or subtract days</button>
      </div>
      <div id="date-mode-diff" role="tabpanel" aria-labelledby="date-tab-diff" data-date-panel="diff">
        <div class="form-grid">
          <div class="field"><label for="dc-from">Start date</label><input id="dc-from" type="date"></div>
          <div class="field"><label for="dc-to">End date</label><input id="dc-to" type="date"></div>
        </div>
      </div>
      <div id="date-mode-shift" role="tabpanel" aria-labelledby="date-tab-shift" data-date-panel="shift" hidden>
        <div class="form-grid">
          <div class="field"><label for="dc-base">Starting date</label><input id="dc-base" type="date"></div>
          ${f('dc-days', 'Days to add (negative to subtract)', 'number', 'step="1" placeholder="e.g. 30"')}
        </div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate</button><button class="btn btn-secondary" type="reset">Clear</button></div>`,
    formula: `<p>Days between dates: <code>(end date − start date) in whole days</code>. Weeks are <code>days ÷ 7</code>. A date shift adds the entered number of days to the starting date, using UTC-based calendar arithmetic to avoid daylight-saving changes.</p>`,
    example: `<p><strong>Example:</strong> 1 January 2024 to 1 January 2025 is 366 days because 2024 is a leap year — about 52.29 weeks. Adding 30 days to 15 March 2024 gives 14 April 2024.</p>`,
    steps: ['Choose Days between or Add or subtract days.', 'Enter real calendar dates.', 'Select Calculate to see the exact result.'],
    faq: [
      ['Does the count include the start date?', 'No. It counts whole days elapsed between the two dates.'],
      ['Are leap years handled?', 'Yes. The browser validates dates and the calculation uses UTC dates.'],
      ['Can I subtract days?', 'Yes. Enter a negative number of days in the shift mode.']
    ]
  },
  'unit-converter': {
    h1: 'Unit Converter',
    seoTitle: 'Unit Converter — Length, Mass, Temperature and Volume',
    desc: 'Convert between common length, mass, temperature and volume units in your browser, with precise conversion factors.',
    intro: 'A quick converter for everyday science and maths questions. Choose a category, enter a value and pick the units to convert between. All conversions use published standard factors and run locally.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        <div class="field"><label for="uc-category">Category</label><select id="uc-category"><option value="length">Length</option><option value="mass">Mass</option><option value="temperature">Temperature</option><option value="volume">Volume</option></select></div>
        ${f('uc-value', 'Value', 'number', 'step="any" placeholder="e.g. 10"')}
        <div class="field"><label for="uc-from">From</label><select id="uc-from"></select></div>
        <div class="field"><label for="uc-to">To</label><select id="uc-to"></select></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Convert</button><button class="btn btn-secondary" type="button" id="uc-swap">Swap units</button></div>`,
    formula: `<p>Length, mass and volume convert through a base unit: <code>result = value × factor(from) ÷ factor(to)</code>. For example 1 inch = 0.0254 metres exactly.</p>
      <p>Temperature uses offsets: <code>°F = °C × 9/5 + 32</code> and <code>K = °C + 273.15</code>.</p>`,
    example: `<p><strong>Example:</strong> 10 kilometres = 10,000 metres = about 6.21 miles. 100 °C = 212 °F = 373.15 K. 2 US cups = about 473.18 millilitres.</p>`,
    steps: ['Choose a measurement category.', 'Enter a value and select the source and target units.', 'Select Convert and check the precision note.'],
    faq: [
      ['Which gallon and cup are used?', 'US customary units are used for volume. UK imperial measures differ.'],
      ['How precise are the results?', 'Factors such as the inch and pound are exact; results are displayed to six significant digits at most.'],
      ['Can I convert temperature differences?', 'No. This tool converts temperature readings, not differences between temperatures.']
    ]
  },
  'discount-calculator': {
    h1: 'Discount Calculator',
    seoTitle: 'Discount Calculator — Sale Price, Percent Off and Tax',
    desc: 'Calculate sale price, stacked discounts, tax and total savings from an original price, with a clear local breakdown.',
    intro: 'Use this calculator to check a sale before you pay. It handles a simple percentage discount, a second stacked discount, sales tax and the final price, then shows exactly how much you save.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        <div class="field"><label for="dc-price">Original price</label><input id="dc-price" type="number" min="0" step="any" placeholder="e.g. 120"></div>
        <div class="field"><label for="dc-first">First discount (%)</label><input id="dc-first" type="number" min="0" max="100" step="any" placeholder="e.g. 20"></div>
        <div class="field"><label for="dc-second">Second discount (%)</label><input id="dc-second" type="number" min="0" max="100" step="any" placeholder="optional"></div>
        <div class="field"><label for="dc-tax">Sales tax (%)</label><input id="dc-tax" type="number" min="0" step="any" placeholder="e.g. 8"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate savings</button><button class="btn btn-secondary" type="button" id="dc-demo">Try an example</button><button class="btn btn-secondary" type="reset">Clear</button></div>
      <div class="stat-grid" id="dc-stats" aria-live="polite" style="margin-top:1rem"></div>
      <div id="dc-breakdown" aria-live="polite" style="margin-top:.6rem"></div>`,
    formula: `<p>First discount: <code>price after first = original × (1 − first% ÷ 100)</code>. A second discount applies to the already discounted price: <code>price after both = price after first × (1 − second% ÷ 100)</code>.</p>
      <p>Tax is added last: <code>final price = discounted price × (1 + tax% ÷ 100)</code>. Savings are <code>original price − discounted price</code>, before tax.</p>`,
    example: `<p><strong>Example:</strong> a 120 item with 20% off becomes 96. A further 10% discount makes 86.40. With 8% tax, the final price is 93.31 and the total saving before tax is 33.60.</p>`,
    steps: ['Enter the original price and any discounts, each from 0 to 100%.', 'Add the sales tax rate for your location.', 'Select Calculate savings for the final price and a full breakdown.'],
    faq: [
      ['Are stacked discounts added together?', 'No. The second discount applies to the price after the first discount, just as most shops calculate it. A 20% and 10% stack is 28% off, not 30%.'],
      ['Does tax apply before or after discounts?', 'This tool adds tax after discounts, which is the usual retail order. Local tax rules can differ, so check your receipt.'],
      ['Is this tool connected to any shop?', 'No. It is a local calculation only. No price, product or browsing data is sent anywhere.']
    ]
  },
  'simple-interest-calculator': {
    h1: 'Simple Interest Calculator',
    seoTitle: 'Simple Interest Calculator - Interest and Total Amount',
    desc: 'Calculate simple interest and the total amount from principal, annual rate and time, with a clear breakdown.',
    intro: 'Use this free simple interest calculator to find how much interest you will earn or owe. Enter the principal, annual rate and time, then see interest, total amount and monthly interest.',
    icon: 'calculator',
    form: `
      <div class="form-grid">
        <div class="field"><label for="si-principal">Principal amount</label><input id="si-principal" type="number" min="0" step="any" placeholder="e.g. 5000"></div>
        <div class="field"><label for="si-rate">Annual interest rate (%)</label><input id="si-rate" type="number" min="0" step="any" placeholder="e.g. 5"></div>
        <div class="field"><label for="si-time">Time (years)</label><input id="si-time" type="number" min="0" step="any" placeholder="e.g. 3"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate interest</button><button class="btn btn-secondary" type="button" id="si-demo">Try an example</button><button class="btn btn-secondary" type="reset">Clear</button></div>
      <div class="stat-grid" id="si-stats" aria-live="polite" style="margin-top:1rem"></div>`,
    formula: `<p>Simple interest: <code>I = P x R x T / 100</code>, where P is principal, R is annual rate (%) and T is time in years.</p><p>Total amount: <code>A = P + I</code>.</p>`,
    example: `<p><strong>Example:</strong> 5,000 at 5% for 3 years gives interest 5,000 x 5 x 3 / 100 = 750, so the total amount is 5,750.</p>`,
    steps: ['Enter the principal amount, annual interest rate and time in years.', 'Select Calculate interest.', 'Review the interest, total amount and monthly interest.'],
    faq: [
      ['What is simple interest?', 'Simple interest is calculated only on the original principal, not on interest that has already been added.'],
      ['How is this different from compound interest?', 'Compound interest earns interest on interest. Use the Compound Interest Calculator when interest is reinvested.'],
      ['Is this saved anywhere?', 'No. The calculation runs locally in your browser.']
    ]
  },
  'tip-calculator': {
    h1: 'Tip Calculator',
    seoTitle: 'Tip Calculator - Bill Split and Per Person Total',
    desc: 'Calculate tip, total bill and per-person cost quickly. Useful for restaurants, group meals and shared expenses.',
    intro: "Split a bill fairly with this free tip calculator. Enter the bill amount, tip percentage and number of people to see the tip, total and each person's share.",
    icon: 'calculator',
    form: `
      <div class="form-grid">
        <div class="field"><label for="tip-bill">Bill amount</label><input id="tip-bill" type="number" min="0" step="any" placeholder="e.g. 48.50"></div>
        <div class="field"><label for="tip-percent">Tip (%)</label><input id="tip-percent" type="number" min="0" step="any" placeholder="e.g. 15" value="15"></div>
        <div class="field"><label for="tip-people">Number of people</label><input id="tip-people" type="number" min="1" step="1" placeholder="e.g. 2" value="1"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Calculate tip</button><button class="btn btn-secondary" type="button" id="tip-demo">Try an example</button><button class="btn btn-secondary" type="reset">Clear</button></div>
      <div class="stat-grid" id="tip-stats" aria-live="polite" style="margin-top:1rem"></div>`,
    formula: `<p>Tip: <code>tip = bill x tip% / 100</code>. Total: <code>total = bill + tip</code>. Per person: <code>total / people</code>.</p>`,
    example: `<p><strong>Example:</strong> a 48.50 bill with 15% tip is 7.28 tip and 55.78 total. Split between 2 people, each pays 27.89.</p>`,
    steps: ['Enter the bill amount and tip percentage.', 'Enter how many people are splitting the bill.', 'Select Calculate tip to see totals per person.'],
    faq: [
      ['Can I split the bill between people?', "Yes. Set the number of people and the calculator shows each person's share."],
      ['Does this include tax?', 'Enter the bill amount you want to tip on. If you want to tip on the after-tax amount, include tax in the bill.'],
      ['Is my bill data stored?', 'No. Everything is calculated locally.']
    ]
  },
  'prime-number-checker': {
    h1: 'Prime Number Checker',
    seoTitle: 'Prime Number Checker - Is This Number Prime?',
    desc: 'Check whether a number is prime, see its factors and find the next prime number. Fast and local.',
    intro: 'Check any whole number instantly. This prime number checker tells you whether a number is prime or composite, lists factors for small numbers and shows the next prime.',
    icon: 'calculator',
    form: `
      <div class="form-grid">
        <div class="field"><label for="pr-number">Number</label><input id="pr-number" type="number" min="0" step="1" placeholder="e.g. 97"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Check number</button><button class="btn btn-secondary" type="button" id="pr-demo">Try an example</button><button class="btn btn-secondary" type="reset">Clear</button></div>
      <div class="stat-grid" id="pr-stats" aria-live="polite" style="margin-top:1rem"></div>
      <div id="pr-extra" aria-live="polite" style="margin-top:.6rem"></div>`,
    formula: `<p>A prime number is a whole number greater than 1 that has exactly two factors: 1 and itself. A composite number has more factors.</p>`,
    example: `<p><strong>Example:</strong> 97 is prime because its only factors are 1 and 97. 98 is composite because it is divisible by 2 and 7.</p>`,
    steps: ['Enter a whole number.', 'Select Check number.', 'See whether it is prime, its factors and the next prime.'],
    faq: [
      ['Is 1 a prime number?', 'No. Prime numbers must be greater than 1 and have exactly two factors.'],
      ['What is the next prime after a number?', 'The tool checks the next whole numbers until it finds one that is prime.'],
      ['Is there a size limit?', 'Very large numbers are checked for primality, but factor lists are shown only for reasonably small numbers to keep the page fast.']
    ]
  },
  'roman-numeral-converter': {
    h1: 'Roman Numeral Converter',
    seoTitle: 'Roman Numeral Converter - Number to Roman and Back',
    desc: 'Convert numbers to Roman numerals and Roman numerals to numbers. Supports standard values from 1 to 3999.',
    intro: 'Convert between numbers and Roman numerals instantly. This tool supports standard Roman numerals from I (1) to MMMCMXCIX (3999) and validates input.',
    icon: 'pencil',
    form: `
      <div class="form-grid">
        <div class="field"><label for="rn-number">Number (1-3999)</label><input id="rn-number" type="number" min="1" max="3999" step="1" placeholder="e.g. 2026"></div>
        <div class="field"><label for="rn-roman">Roman numeral</label><input id="rn-roman" type="text" placeholder="e.g. MMXXVI" autocomplete="off"></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit" id="rn-to-roman">Number to Roman</button><button class="btn btn-secondary" type="button" id="rn-to-number">Roman to Number</button><button class="btn btn-secondary" type="button" id="rn-demo">Try an example</button><button class="btn btn-secondary" type="reset">Clear</button></div>
      <div class="stat-grid" id="rn-stats" aria-live="polite" style="margin-top:1rem"></div>`,
    formula: `<p>Standard Roman numerals use I, V, X, L, C, D and M. Subtractive pairs like IV (4), IX (9), XL (40), XC (90), CD (400) and CM (900) are used to avoid repeating a symbol four times.</p>`,
    example: `<p><strong>Example:</strong> 2026 becomes MMXXVI (2000 + 20 + 6). MMXXVI converts back to 2026.</p>`,
    steps: ['Enter a number from 1 to 3999, or enter a Roman numeral.', 'Choose the conversion direction.', 'See the converted value and a quick breakdown.'],
    faq: [
      ['Why does it stop at 3999?', 'Standard Roman numerals without overlines represent values up to 3999 (MMMCMXCIX).'],
      ['Are lowercase Roman numerals accepted?', 'Yes. The tool converts input to uppercase before validating.'],
      ['Does this tool save my input?', 'No. It runs locally in your browser.']
    ]
  }
};
