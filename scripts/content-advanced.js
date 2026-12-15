'use strict';
const { f, icon } = require('./helpers');

module.exports = {
  'study-hours-tracker': {
    h1: 'Study Hours Tracker',
    seoTitle: 'Study Hours Tracker — Live Timer, Goals and Study Analytics',
    desc: 'Track real study hours with a live timer, save sessions by subject, set a weekly goal and analyse your effort with charts and a 35-day heatmap.',
    intro: 'Start a real timer, study, then save the session. StudentHub totals your hours by day and subject, measures progress against a weekly goal and shows consistency over the last 35 days. Everything is calculated in your browser and stored only on this device.',
    icon: 'clock',
    form: `
      <div class="form-grid">
        ${f('sh-subject', 'Subject', 'text', 'placeholder="e.g. Organic Chemistry"')}
        ${f('sh-goal', 'Weekly goal (minutes)', 'number', 'value="120" min="1" max="10080" step="5"')}
      </div>
      <div class="timer-console" id="sh-console">
        <div class="timer-display" id="sh-clock">00:00:00</div>
        <p class="timer-ring-text" id="sh-state">Ready when you are. Choose a subject, then start the timer.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="sh-start">${icon('play', 16)} Start session</button>
          <button type="button" class="btn btn-secondary" id="sh-pause" hidden>Pause</button>
          <button type="button" class="btn btn-secondary" id="sh-resume" hidden>Resume</button>
          <button type="button" class="btn btn-danger" id="sh-stop" hidden>Stop &amp; save</button>
        </div>
      </div>
      <div class="dashboard-grid" id="sh-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="sh-ring"><span id="sh-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="sh-goal-copy">No study time logged yet</strong><span>Weekly goal progress</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Last 7 days</h3>
      <div class="bar-chart" id="sh-chart"></div>
      <h3 style="margin-top:1.4rem">Subject breakdown</h3>
      <div id="sh-subjects"></div>
      <h3 style="margin-top:1.4rem">Study consistency (35 days)</h3>
      <div class="heatmap" id="sh-heatmap"></div>
      <h3 style="margin-top:1.4rem">Add a past session</h3>
      <div class="form-grid">
        ${f('sh-manual-subject', 'Subject', 'text', 'placeholder="e.g. Biology"')}
        ${f('sh-manual-minutes', 'Minutes', 'number', 'min="1" max="1440" step="1"')}
        <div class="field"><label for="sh-manual-date">Date</label><input id="sh-manual-date" type="date"></div>
      </div>
      <div class="form-actions"><button type="button" class="btn btn-secondary" id="sh-manual-add">${icon('plus', 16)} Add past session</button></div>
      <h3 style="margin-top:1.4rem">Session history</h3>
      <div id="sh-list"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="sh-export">Export CSV</button><button type="button" class="btn btn-danger btn-small" id="sh-clear">Clear sessions</button></div>`,
    formula: `<p>A saved session stores <code>seconds</code> measured by the live timer and a rounded <code>minutes</code> value used for totals. Daily total is <code>Σ minutes for that date</code>; the weekly total covers the last seven calendar days including today. Goal progress is <code>weekly minutes ÷ weekly goal × 100</code>, capped at 100% in the progress ring but shown unrounded in the statistics. The heatmap colours each day by the number of sessions logged on it.</p>`,
    example: `<p><strong>Example:</strong> A weekly goal of 120 minutes with 45 minutes of Maths on Monday, 30 minutes of Biology on Tuesday and 60 minutes of Maths today gives 135 minutes this week. That is <code>135 ÷ 120 × 100 = 112.5%</code> of the goal, with 105 minutes of Maths and 30 minutes of Biology in the subject breakdown.</p>`,
    steps: [
      'Enter the subject you are studying and set a weekly goal in minutes.',
      'Select Start session. Pause and resume whenever you need a break; paused time is excluded.',
      'Select Stop & save to store the elapsed time. You can also add older sessions manually.',
      'Review today, the last seven days, the goal ring, subject bars, heatmap and full history.',
      'Export a CSV for your own spreadsheet or clear every session from this device.'
    ],
    faq: [
      ['Does the timer keep running if I close the tab?', 'No. The timer runs only while this page is open. Stop and save before you leave, or use manual entry for sessions finished elsewhere.'],
      ['Is paused time included?', 'No. Only the time between Start and Pause (or Stop) is counted. Resume starts a new active segment.'],
      ['What does the heatmap show?', 'Each square is one day in the last 35 days. Darker squares mean more sessions were logged on that day.'],
      ['Can other study tools use these sessions?', 'Sessions are saved in the same local collection used by the Daily Study Tracker, so both tools read the same history.']
    ]
  },

  'spaced-revision-scheduler': {
    h1: 'Spaced Revision Scheduler',
    seoTitle: 'Spaced Revision Scheduler — Automatic Review Dates Before an Exam',
    desc: 'Generate spaced revision dates for any topic, cap the plan at your exam date, mark reviews complete and track upcoming study sessions locally.',
    intro: 'Turn a topic and an exam date into a practical review plan. Choose how confident you feel and the scheduler spaces your revisions further apart as you improve. Completed reviews are saved on your device, so you always know what is due next.',
    icon: 'calendar',
    form: `
      <div class="form-grid">
        ${f('rs-topic', 'Topic', 'text', 'placeholder="e.g. Photosynthesis"')}
        <div class="field"><label for="rs-exam">Exam date (optional)</label><input id="rs-exam" type="date"></div>
        <div class="field"><label for="rs-strength">Confidence</label><select id="rs-strength"><option value="hard">Hard — review more often</option><option value="medium" selected>Medium — balanced gaps</option><option value="easy">Easy — longer gaps</option></select></div>
      </div>
      <div class="form-actions"><button type="button" class="btn btn-primary" id="rs-generate">${icon('plus', 16)} Generate plan</button></div>
      <div class="dashboard-grid" id="rs-stats"></div>
      <h3 style="margin-top:1.4rem">Review schedule</h3>
      <div id="rs-list"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="rs-export">Export CSV</button><button type="button" class="btn btn-danger btn-small" id="rs-clear">Clear plans</button></div>`,
    formula: `<p>The plan starts from today and adds fixed gaps depending on confidence: hard <code>1, 2, 4, 8, 15</code> days; medium <code>1, 2, 5, 10, 21</code> days; easy <code>1, 3, 7, 14, 30</code> days. Any review later than the exam date is omitted, so every scheduled session happens before the exam. A review is counted as done when you mark it complete on this device.</p>`,
    example: `<p><strong>Example:</strong> A medium-confidence topic started on 25 November 2026 with an exam on 20 December produces reviews on 26 and 27 November, 30 November, 5 December and 16 December. If the exam were 5 December, only the first four reviews would appear in the plan.</p>`,
    steps: [
      'Enter one topic and, if you know it, the exam date.',
      'Choose your confidence so the scheduler can pick short or longer gaps.',
      'Select Generate plan to create the review dates.',
      'Mark each review done as you complete it and watch the upcoming count update.',
      'Export the schedule as CSV or clear all saved plans.'
    ],
    faq: [
      ['Why are some reviews missing?', 'Reviews scheduled after your exam date are deliberately left out because they would not help before the exam.'],
      ['Can I edit a date?', 'Plans are generated from today. Delete the plan and generate a new one if your exam date or confidence changes.'],
      ['Does this replace flashcards?', 'No. It tells you when to review; the Flashcard Maker and Revision Notes tools hold the material itself.'],
      ['Where are my plans stored?', 'In this browser’s IndexedDB. Nothing is uploaded and there is no account.']
    ]
  },

  'grade-goal-planner': {
    h1: 'Grade Goal Planner',
    seoTitle: 'Grade Goal Planner — Required Marks for Every Remaining Assessment',
    desc: 'Work out the exact marks needed on all remaining assessments to reach a target grade, with achieved, possible and impossible scenarios.',
    intro: 'Set a target percentage, enter the marks you already have and list what is still to come. The planner calculates the marks you need overall, the percentage required across remaining work and a fair per-assessment target. It is honest when a goal is already secured or no longer reachable.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        ${f('gg-target', 'Target percentage', 'number', 'value="80" min="0" max="100" step="1"')}
        ${f('gg-earned', 'Marks earned so far', 'number', 'min="0" step="0.5" placeholder="e.g. 60"')}
        ${f('gg-possible', 'Marks available so far', 'number', 'min="0" step="0.5" placeholder="e.g. 80"')}
      </div>
      <h3 style="margin-top:1.4rem">Remaining assessments</h3>
      <div id="gg-rows"></div>
      <div class="form-actions"><button type="button" class="btn btn-secondary" id="gg-add-row">${icon('plus', 16)} Add assessment</button><button type="submit" class="btn btn-primary">Calculate required marks</button></div>
      <div class="dashboard-grid" id="gg-plan" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Assessment targets</h3>
      <div id="gg-scenarios"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="gg-save">Save plan on this device</button><button type="button" class="btn btn-danger btn-small" id="gg-reset">Reset</button></div>`,
    formula: `<p>Grand total is <code>marks available so far + Σ remaining maximum marks</code>. Required total is <code>target percentage ÷ 100 × grand total</code>. Needed from remaining work is <code>required total − marks earned so far</code>. If that number is positive and no greater than the remaining marks available, the required percentage is <code>needed ÷ remaining available × 100</code>, and each assessment gets <code>needed ÷ remaining available × that assessment’s maximum</code>.</p>`,
    example: `<p><strong>Example:</strong> You have 60 out of 80 so far and one assessment worth 20 marks remains. To finish at 80% overall you need 80 of 100 marks in total, so you must score <code>80 − 60 = 20</code> from the last assessment — 100% of it. If you already had 90 of 80 (including bonus marks), the target would be secured; if only 5 marks remained, the target would be impossible.</p>`,
    steps: [
      'Enter your target percentage and the marks you have earned and could have earned so far.',
      'Add each remaining assessment with the maximum marks it offers.',
      'Select Calculate required marks.',
      'Read the overall target, the percentage needed from remaining work and each assessment target.',
      'Save the plan locally to restore it next time, or reset to start again.'
    ],
    faq: [
      ['What does “impossible” mean?', 'Even full marks on all remaining assessments would not reach the target. The planner shows the shortfall so you can revise the goal honestly.'],
      ['What if I have already passed the target?', 'The result says the target is already secured and shows your current percentage above the goal.'],
      ['Can I use weighted modules?', 'Enter each module’s maximum marks as an assessment. Maximum marks act as the weight in the calculation.'],
      ['Is my plan uploaded?', 'No. The last plan is kept in LocalStorage on this device and never transmitted.']
    ]
  },

  'focus-streak-habits': {
    h1: 'Focus Streak & Habits',
    seoTitle: 'Focus Streak & Habits — Daily Study Streaks and Consistency Heatmap',
    desc: 'Log daily study habits, build real day streaks, see your longest run and review a 35-day consistency heatmap. All history stays on your device.',
    intro: 'Small repeated actions beat occasional cramming. Log a completed habit for any date, then use the streak counter, longest run and 35-day heatmap to see whether your routine is actually happening. Every entry is stored locally in your browser.',
    icon: 'checkcircle',
    form: `
      <div class="form-grid">
        ${f('fs-habit', 'Habit or focus task', 'text', 'placeholder="e.g. 25 minutes of revision"')}
        <div class="field"><label for="fs-date">Date completed</label><input id="fs-date" type="date"></div>
      </div>
      <div class="form-actions"><button type="button" class="btn btn-primary" id="fs-add">${icon('plus', 16)} Log completion</button></div>
      <div class="dashboard-grid" id="fs-stats"></div>
      <h3 style="margin-top:1.4rem">35-day consistency</h3>
      <div class="heatmap" id="fs-heatmap"></div>
      <div class="legend" id="fs-legend"></div>
      <h3 style="margin-top:1.4rem">Completion history</h3>
      <div id="fs-list"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="fs-export">Export CSV</button><button type="button" class="btn btn-danger btn-small" id="fs-clear">Clear history</button></div>`,
    formula: `<p>A day counts once it has at least one logged habit. The current streak counts consecutive days ending today, or ending yesterday if today is not yet complete. The longest streak is the greatest run of consecutive logged days in your history. The heatmap shows the number of habits completed on each of the last 35 days, with darker cells for busier days.</p>`,
    example: `<p><strong>Example:</strong> Logging habits on 23, 24 and 25 November gives a current streak of 3 days and a longest streak of at least 3. If the next entry is on 27 November, the current streak resets to 1 but the longest streak stays 3.</p>`,
    steps: [
      'Type the habit you completed and choose the date it happened.',
      'Select Log completion. You can log the same habit on many different days.',
      'Review the current streak, longest streak, total active days and 35-day heatmap.',
      'Remove any mistaken entry from the history, export a CSV or clear everything.'
    ],
    faq: [
      ['Does a missed day break the streak?', 'Yes. The current streak only continues while each previous calendar day has at least one logged habit. The longest streak is never lost.'],
      ['Can I log several habits on one day?', 'Yes. Multiple entries on the same date make that heatmap cell darker but still count as one day for streaks.'],
      ['Can I backfill earlier dates?', 'Yes. Choose any past date before logging the completion.'],
      ['Where is this history stored?', 'In this browser’s IndexedDB together with your other local task collections. It is never uploaded.']
    ]
  },

  'syllabus-coverage-tracker': {
    h1: 'Syllabus Coverage Tracker',
    seoTitle: 'Syllabus Coverage Tracker — Topic Progress by Subject',
    desc: 'Track every syllabus topic by subject, status and confidence, then see coverage percentages and the areas that need attention next.',
    intro: 'A syllabus is easier to manage when every topic has a clear status. Add topics once, mark them as not started, in progress or done, and this dashboard shows overall coverage, the weakest subjects and what deserves your next session.',
    icon: 'target',
    form: `
      <div class="form-grid">
        ${f('sc-subject', 'Subject', 'text', 'placeholder="e.g. Biology"')}
        ${f('sc-topic', 'Topic', 'text', 'placeholder="e.g. Cell division"')}
        <div class="field"><label for="sc-status">Status</label><select id="sc-status"><option value="not-started">Not started</option><option value="in-progress">In progress</option><option value="done">Done</option></select></div>
        <div class="field"><label for="sc-confidence">Confidence</label><select id="sc-confidence"><option value="low">Low — needs review</option><option value="medium" selected>Medium — nearly there</option><option value="high">High — secure</option></select></div>
      </div>
      <div class="form-actions"><button type="button" class="btn btn-primary" id="sc-add">${icon('plus', 16)} Save topic</button></div>
      <div class="dashboard-grid" id="sc-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="sc-ring"><span id="sc-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="sc-goal-copy">No topics tracked yet</strong><span>Syllabus completed</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Subject breakdown</h3>
      <div id="sc-subjects"></div>
      <h3 style="margin-top:1.4rem">Focus next</h3>
      <div id="sc-focus"></div>
      <h3 style="margin-top:1.4rem">Tracked topics</h3>
      <div id="sc-list"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="sc-export">Export CSV</button><button type="button" class="btn btn-danger btn-small" id="sc-clear">Clear topics</button></div>`,
    formula: `<p>Coverage is <code>done topics ÷ all topics × 100</code>. Each subject gets its own coverage percentage using the same calculation. Confidence is weighted as low <code>0.4</code>, medium <code>0.7</code> and high <code>1</code>, then averaged across all topics. The focus list sorts subjects by lowest coverage first, with larger subjects ahead of smaller ones when coverage is equal.</p>`,
    example: `<p><strong>Example:</strong> Four Biology topics and three Chemistry topics, with three Biology and one Chemistry topic done, give <code>4 ÷ 7 = 57.1%</code> overall coverage. Biology is 75% complete and Chemistry is 33.3%, so Chemistry appears first in Focus next.</p>`,
    steps: [
      'Enter a subject and one topic from your syllabus.',
      'Choose the current status and how confident you feel, then save the topic.',
      'Repeat for the rest of the syllabus. Saving the same subject and topic updates that row.',
      'Read the ring, subject bars and Focus next list to plan the next study session.',
      'Export the topic list as CSV or clear all tracked topics.'
    ],
    faq: [
      ['Can I update a topic?', 'Yes. Save the same subject and topic again with a new status or confidence and the existing row is updated.'],
      ['Does confidence change coverage?', 'No. Coverage only counts done topics. Confidence is a separate quality signal shown beside the percentage.'],
      ['Are these topics shared with the assignment planner?', 'No. Syllabus rows are typed separately, so your assignments stay in their own list.'],
      ['Where are the topics stored?', 'In this browser’s IndexedDB. Nothing is uploaded, and the export button creates a plain CSV on your device.']
    ]
  },

  'exam-readiness-score': {
    h1: 'Exam Readiness Score',
    seoTitle: 'Exam Readiness Score — Weighted Study Signals in One Dashboard',
    desc: 'Combine marks, syllabus coverage, revision and consistency into one weighted readiness score, with the weakest signal and next actions.',
    intro: 'One percentage rarely tells the whole story. This dashboard combines four signals you can control — marks, syllabus coverage, revision and consistency — into a single readiness score, then points to the weakest area so you know what to fix next.',
    icon: 'spark',
    form: `
      <div class="form-grid">
        ${f('er-exam', 'Exam or course (optional)', 'text', 'placeholder="e.g. Biology final"')}
        ${f('er-marks', 'Marks average %', 'number', 'min="0" max="100" step="0.5" placeholder="e.g. 78"')}
        ${f('er-coverage', 'Syllabus coverage %', 'number', 'min="0" max="100" step="0.5" placeholder="e.g. 60"')}
        ${f('er-revision', 'Revision completed %', 'number', 'min="0" max="100" step="0.5" placeholder="e.g. 80"')}
        ${f('er-consistency', 'Study consistency %', 'number', 'min="0" max="100" step="0.5" placeholder="e.g. 50"')}
      </div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Calculate readiness</button><button type="button" class="btn btn-secondary" id="er-load">Use my saved study data</button></div>
      <div class="dashboard-grid" id="er-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="er-ring"><span id="er-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="er-goal-copy">No score calculated yet</strong><span>Weighted readiness</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Signal breakdown</h3>
      <div id="er-signals"></div>
      <h3 style="margin-top:1.4rem">Next actions</h3>
      <div id="er-actions"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="er-save">Save draft on this device</button></div>`,
    formula: `<p>The score is a weighted average: marks <code>35%</code>, syllabus coverage <code>25%</code>, revision completed <code>25%</code> and study consistency <code>15%</code>. Each signal must be between 0 and 100. Bands are <code>80+</code> exam ready, <code>65–79.9</code> on track, <code>45–64.9</code> needs focus and below <code>45</code> high risk. The lowest signal decides the first suggested action.</p>`,
    example: `<p><strong>Example:</strong> Marks 90, coverage 60, revision 80 and consistency 50 give <code>90×0.35 + 60×0.25 + 80×0.25 + 50×0.15 = 74%</code>. That is on track, but consistency is the weakest signal, so the first action is to log another focused study day.</p>`,
    steps: [
      'Enter your four percentages. Leave the exam name blank if you only want a general score.',
      'Select Calculate readiness to see the weighted score and band.',
      'Use Use my saved study data to fill coverage, revision and consistency from other StudentHub tools.',
      'Read the signal bars and next actions, then save the draft if you want to return to it later.'
    ],
    faq: [
      ['Is this an official prediction?', 'No. It is a planning signal based only on the numbers you enter or save locally. It does not guarantee a result.'],
      ['Why are marks weighted most heavily?', 'Marks reflect assessed performance. The other signals show whether your current habits support improvement.'],
      ['What does Use my saved study data fill in?', 'Coverage comes from the Syllabus Coverage Tracker, revision from the Spaced Revision Scheduler and consistency from logged habits and study sessions. Marks stay manual.'],
      ['Is my draft uploaded?', 'No. The last draft is stored only in LocalStorage on this device.']
    ]
  },

  'study-pace-forecaster': {
    h1: 'Study Pace Forecaster',
    seoTitle: 'Study Pace Forecaster — Required Daily Hours and Completion Forecast',
    desc: 'Forecast when your current study pace finishes a syllabus and calculate the daily hours needed to hit your deadline.',
    intro: 'A deadline feels much clearer when you can see the pace it requires. Enter the work left, your realistic units per hour, daily study time and days remaining. The forecaster compares your current pace with the pace you need and shows the gap honestly.',
    icon: 'clock',
    form: `
      <div class="form-grid">
        ${f('sp-total', 'Total units', 'number', 'value="100" min="1" step="1" placeholder="e.g. 100 topics"')}
        ${f('sp-completed', 'Units completed', 'number', 'value="40" min="0" step="1"')}
        ${f('sp-rate', 'Units per hour', 'number', 'value="2" min="0.1" step="0.1"')}
        ${f('sp-daily', 'Hours available each day', 'number', 'value="2" min="0.1" step="0.25"')}
        ${f('sp-days', 'Days left', 'number', 'value="10" min="1" step="1"')}
      </div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Forecast my pace</button><button type="button" class="btn btn-secondary" id="sp-demo">Fill example</button></div>
      <div class="dashboard-grid" id="sp-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="sp-ring"><span id="sp-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="sp-goal-copy">No forecast yet</strong><span>Projected completion</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Ideal vs current pace</h3>
      <div class="forecast-chart" id="sp-chart"></div>
      <div class="legend"><span>Today</span><i class="legend-key ideal"></i> Ideal pace <i class="legend-key projected"></i> Current pace</div>
      <div id="sp-plan" style="margin-top:1rem"></div>`,
    formula: `<p>Daily capacity is <code>units per hour × hours available each day</code>. Projected units are <code>completed + capacity × days left</code>, capped at the total. Required units per day are <code>remaining units ÷ days left</code>, and required hours are <code>required units per day ÷ units per hour</code>. If projected units reach the total, the tool also shows the spare days in your schedule.</p>`,
    example: `<p><strong>Example:</strong> 100 total units with 40 done, 2 units per hour, 2 hours a day and 10 days left gives a capacity of 4 units a day. You would finish at 80 units, so you are behind. You need <code>60 ÷ 10 = 6</code> units a day, or <code>6 ÷ 2 = 3</code> hours a day.</p>`,
    steps: [
      'Decide what one unit means: a topic, a chapter, a past paper or a page group.',
      'Enter the total units, completed units, your realistic rate, daily hours and days left.',
      'Select Forecast my pace.',
      'Compare the projected percentage with the required hours per day and adjust your plan.',
      'Use Fill example to see a complete worked forecast before entering your own numbers.'
    ],
    faq: [
      ['What is a unit?', 'Any consistent piece of work you can count. Use topics for revision or pages for essays, but keep the same meaning in every field.'],
      ['Does the forecast include breaks?', 'No. Enter the hours you can genuinely study after breaks, not the hours you are merely awake.'],
      ['What does a negative buffer mean?', 'It does not appear in that case; the result says behind and shows the extra hours each day you would need.'],
      ['Is anything saved?', 'No. The forecast is calculated in this page and is not stored or uploaded.']
    ]
  },

  'assignment-priority-matrix': {
    h1: 'Assignment Priority Matrix',
    seoTitle: 'Assignment Priority Matrix — Urgency, Workload and Overload Alerts',
    desc: 'Rank saved assignments by deadline, priority and effort, then spot overloaded days in the next seven days before they happen.',
    intro: 'Not all urgent work is important, and not all important work is urgent. This matrix reads the assignments you already saved in StudentHub, scores each one and shows the next seven days of workload so you can move work before a deadline becomes a crisis.',
    icon: 'folder',
    form: `
      <div class="form-grid">
        ${f('pm-title', 'Assignment', 'text', 'placeholder="e.g. Lab report"')}
        <div class="field"><label for="pm-due">Due date</label><input id="pm-due" type="date"></div>
        <div class="field"><label for="pm-priority">Priority</label><select id="pm-priority"><option value="high">High</option><option value="medium" selected>Medium</option><option value="low">Low</option></select></div>
        ${f('pm-hours', 'Estimated hours', 'number', 'value="2" min="0.25" step="0.25"')}
        ${f('pm-subject', 'Subject (optional)', 'text', 'placeholder="e.g. Chemistry"')}
        ${f('pm-capacity', 'Hours available per day', 'number', 'value="4" min="0.25" step="0.25"')}
      </div>
      <div class="form-actions"><button type="button" class="btn btn-primary" id="pm-add">${icon('plus', 16)} Add assignment</button><button type="button" class="btn btn-secondary" id="pm-refresh">Refresh matrix</button></div>
      <div class="dashboard-grid" id="pm-stats"></div>
      <div id="pm-alert"></div>
      <h3 style="margin-top:1.4rem">Ranked actions</h3>
      <div id="pm-list"></div>
      <h3 style="margin-top:1.4rem">Next 7 days</h3>
      <div class="bar-chart" id="pm-chart"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="pm-export">Export CSV</button></div>
      <p class="field-hint">This tool reads the same saved assignments as the Assignment Planner. Completed assignments are left out of the matrix.</p>`,
    formula: `<p>Urgency is 4 for work due today or overdue, 3 within two days, 2 within seven days and 1 later. Importance is high <code>3</code>, medium <code>2</code> and low <code>1</code>. A small effort bonus adds 2 for one hour or less, 1 for up to three hours and 0 for longer tasks. Priority score is <code>urgency × importance + effort bonus</code>. Any day whose estimated hours exceed your available hours is marked as overloaded.</p>`,
    example: `<p><strong>Example:</strong> A high-priority essay due today with three hours of work scores <code>4 × 3 + 1 = 13</code>. A medium quiz due in two days with one hour of work scores <code>3 × 2 + 2 = 8</code>, so the essay should be started first.</p>`,
    steps: [
      'Add an assignment with its due date, priority, estimated hours and optional subject.',
      'Set the hours you realistically have available each day.',
      'Select Refresh matrix at any time to reload assignments saved in this browser.',
      'Work down the ranked actions and inspect the seven-day bars for overloaded days.',
      'Export the ranked list as a CSV for your own planning.'
    ],
    faq: [
      ['Why does a small task outrank a bigger one?', 'Short tasks receive a small effort bonus because finishing them quickly can clear your list and reduce the number of open deadlines.'],
      ['Does this replace the Assignment Planner?', 'No. It reads the same local assignments and adds ranking plus workload warnings. Use the Assignment Planner to edit or complete them.'],
      ['What happens to completed assignments?', 'They are hidden from the matrix because they no longer need scheduling.'],
      ['Where is this data stored?', 'In this browser’s IndexedDB with your other assignments. The CSV export is created locally.']
    ]
  },

  'deliberate-practice-planner': {
    h1: 'Deliberate Practice Planner',
    seoTitle: 'Deliberate Practice Planner — Focused Hours That Build Skill',
    desc: 'Plan deliberate practice hours from your current level to a target, with feedback weighting and a focused weekly schedule.',
    intro: 'Deliberate practice means working just beyond your current ability, getting quick feedback and repeating the weak part. This planner turns a skill level and a weekly routine into an honest estimate of the hours required — and tells you when your current schedule is not enough.',
    icon: 'target',
    form: `
      <div class="form-grid">
        ${f('dp-skill', 'Skill or topic', 'text', 'placeholder="e.g. Organic chemistry mechanisms"')}
        ${f('dp-current', 'Current level (1–10)', 'number', 'value="6" min="1" max="10" step="1"')}
        ${f('dp-target', 'Target level (1–10)', 'number', 'value="7" min="1" max="10" step="1"')}
        ${f('dp-weak', 'Weakest subskill (optional)', 'text', 'placeholder="e.g. reaction arrows"')}
        ${f('dp-sessions', 'Sessions each week', 'number', 'value="3" min="1" max="21" step="1"')}
        ${f('dp-minutes', 'Minutes per session', 'number', 'value="30" min="5" max="240" step="5"')}
        ${f('dp-weeks', 'Weeks available', 'number', 'value="6" min="1" max="52" step="1"')}
        <div class="field"><label for="dp-feedback">Feedback source</label><select id="dp-feedback"><option value="coach" selected>Coach or teacher — fastest</option><option value="peer">Peer review</option><option value="past-paper">Past paper with answers</option><option value="self-quiz">Self-quiz only — slowest</option></select></div>
      </div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Build practice plan</button><button type="button" class="btn btn-secondary" id="dp-demo">Fill example</button></div>
      <div class="dashboard-grid" id="dp-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="dp-ring"><span id="dp-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="dp-goal-copy">No plan calculated yet</strong><span>Schedule coverage</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Level steps</h3>
      <div id="dp-steps"></div>
      <h3 style="margin-top:1.4rem">Next four sessions</h3>
      <div id="dp-plan"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="dp-save">Save draft on this device</button></div>`,
    formula: `<p>Each level step needs <code>3 + current level × 1.5</code> hours before feedback weighting. A coach multiplies the step by <code>1.0</code>, a peer by <code>1.1</code>, a past paper by <code>1.15</code> and a self-quiz by <code>1.25</code>, because practice without feedback takes longer to correct. Weekly hours are <code>sessions × minutes ÷ 60</code>, available hours are <code>weekly hours × weeks</code>, and coverage is <code>available ÷ required × 100</code>. The weakest subskill is placed first in the session list.</p>`,
    example: `<p><strong>Example:</strong> Moving from level 6 to level 7 with coach feedback needs <code>3 + 6 × 1.5 = 12</code> hours. Three 30-minute sessions provide <code>1.5</code> hours a week, so six weeks offer 9 hours — 75% of the plan. You need about 3 extra hours or one more week to close the gap.</p>`,
    steps: [
      'Name a skill and rate your current and target level from 1 to 10.',
      'Add the weakest subskill, your weekly sessions, session length and available weeks.',
      'Choose the feedback you can actually get, then select Build practice plan.',
      'Read the required hours, schedule coverage and each level step.',
      'Use the four-session loop to start, and save the draft if you want to return to it.'
    ],
    faq: [
      ['Is this an exact prediction?', 'No. It is a planning model based on consistent practice and feedback. Real progress depends on the task, your focus and the quality of feedback.'],
      ['Why does feedback change the hours?', 'Deliberate practice depends on knowing what was wrong. Without prompt feedback, mistakes can be repeated for longer before they are corrected.'],
      ['Can I lower the level target?', 'Yes. Set the target to any level above your current one, or equal to it if your goal is maintenance.'],
      ['Is my draft uploaded?', 'No. The last draft stays in LocalStorage on this device.']
    ]
  },

  'feynman-clarity-score': {
    h1: 'Feynman Clarity Score',
    seoTitle: 'Feynman Clarity Score — Explain It Simply and Find the Gaps',
    desc: 'Score your explanation with the Feynman technique using simple words, short sentences, examples and gaps in understanding.',
    intro: 'The Feynman technique says you only understand something when you can explain it simply. Write a short explanation in your own words, name the concept, and this dashboard scores clarity from sentence length, everyday language, examples, questions and jargon. It then tells you exactly what to rewrite.',
    icon: 'pencil',
    form: `
      <div class="form-grid">
        ${f('fx-concept', 'Concept to explain', 'text', 'placeholder="e.g. Photosynthesis"')}
      </div>
      <div class="field"><label for="fx-text">Your explanation in plain language</label><textarea id="fx-text" rows="7" placeholder="Explain it as if you were teaching a curious beginner..."></textarea><span class="field-hint">Aim for at least 30 characters. Short, concrete sentences usually score better than formal ones.</span></div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Score clarity</button><button type="button" class="btn btn-secondary" id="fx-demo">Fill example</button></div>
      <div class="dashboard-grid" id="fx-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="fx-ring"><span id="fx-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="fx-goal-copy">No explanation scored yet</strong><span>Clarity score</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Score breakdown</h3>
      <div id="fx-breakdown"></div>
      <h3 style="margin-top:1.4rem">What to fix next</h3>
      <div id="fx-gaps"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="fx-save">Save draft on this device</button></div>`,
    formula: `<p>The score blends five parts: sentence clarity <code>25%</code>, simple-word share <code>30%</code>, teaching signals from examples and questions <code>20%</code>, a jargon and long-word penalty <code>15%</code>, and concept coverage <code>10%</code>. Simple words are words of six letters or fewer. Sentence clarity starts at 100 and loses 5 points for each word above 14 in the average sentence. The jargon penalty removes 15 points per flagged term and 3 points per word longer than 12 letters.</p>`,
    example: `<p><strong>Example:</strong> “Photosynthesis is how a plant makes food. Imagine a tiny kitchen inside a leaf: light is the power, water and carbon dioxide are the ingredients, and sugar is the food. For example, a leaf in bright sun makes more sugar than a leaf in shade.” This names the concept, uses short words and includes an analogy and an example, so it scores well.</p>`,
    steps: [
      'Type the concept you want to understand.',
      'Write an explanation as if you were teaching a beginner, without copying a textbook.',
      'Select Score clarity and read the overall band and five-part breakdown.',
      'Work through the gaps list and rewrite the weakest part.',
      'Save the draft on this device if you want to improve it in another session.'
    ],
    faq: [
      ['Does a high score mean I really understand it?', 'It means your explanation is clear and simple. Understanding still needs active testing, so try teaching it aloud without looking afterwards.'],
      ['Why are long words penalised?', 'The Feynman technique favours plain language. If a technical word is unavoidable, explain it in the next sentence.'],
      ['Do questions help the score?', 'Yes. A question you would ask a beginner often reveals the exact gap you still need to close.'],
      ['Where is my text stored?', 'Only in this page and, if you choose Save draft, in LocalStorage on this device. It is never uploaded.']
    ]
  },

  'interleaving-schedule-builder': {
    h1: 'Interleaving Schedule Builder',
    seoTitle: 'Interleaving Schedule Builder — Mixed-Topic Practice That Sticks',
    desc: 'Build a mixed-topic study schedule that spaces weak areas more often and avoids practising the same subject back to back.',
    intro: 'Blocked practice feels smooth; interleaving feels harder and remembered better. Enter your topics with a confidence level and this builder creates a day-by-day schedule that mixes them, gives weak topics more slots and avoids repeating the same topic in consecutive sessions.',
    icon: 'calendar',
    form: `
      <div class="field"><label for="ib-topics">Topics, one per line</label><textarea id="ib-topics" rows="5" placeholder="Biology|low&#10;Chemistry|medium&#10;Physics|high"></textarea><span class="field-hint">Use Topic|low, Topic|medium or Topic|high. At least two topics are needed.</span></div>
      <div class="form-grid">
        ${f('ib-days', 'Days to schedule', 'number', 'value="7" min="1" max="90" step="1"')}
        ${f('ib-minutes', 'Minutes each day', 'number', 'value="60" min="10" max="480" step="5"')}
        ${f('ib-session', 'Minutes per topic block', 'number', 'value="30" min="5" max="120" step="5"')}
        <div class="field"><label for="ib-mode">Mix style</label><select id="ib-mode"><option value="weighted" selected>Weighted mix — weak areas more often</option><option value="weak-first">Weak first — rebuild confidence early</option><option value="strict">Strict rotation — equal turns</option></select></div>
      </div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Build schedule</button><button type="button" class="btn btn-secondary" id="ib-demo">Fill example</button></div>
      <div class="dashboard-grid" id="ib-stats"></div>
      <h3 style="margin-top:1.4rem">Daily practice blocks</h3>
      <div id="ib-days" class="interleave-days"></div>
      <h3 style="margin-top:1.4rem">Time by topic</h3>
      <div id="ib-totals"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="ib-save">Save draft on this device</button></div>`,
    formula: `<p>Confidence is converted into weighting: low <code>3</code>, medium <code>2</code> and high <code>1</code>. Each day contains <code>available minutes ÷ block length</code> topic blocks, capped at four. For each block the builder picks the topic furthest below its confidence-based share that is different from the previous block, so weak areas genuinely receive more practice without consecutive repetition. The mix score is <code>different adjacent topic pairs ÷ all adjacent pairs × 100</code>.</p>`,
    example: `<p><strong>Example:</strong> Biology marked low, Chemistry medium and Physics high, with 60 minutes a day and 30-minute blocks, gives two blocks each day. Biology is selected more often than Physics, and a Biology block is never immediately followed by another Biology block.</p>`,
    steps: [
      'List at least two topics with a confidence level after a pipe, such as Biology|low.',
      'Set the number of days, daily minutes and length of each topic block.',
      'Choose a mix style and select Build schedule.',
      'Follow the daily blocks, then check the time-by-topic totals for balance.',
      'Save the topic list as a local draft if you want to rebuild the schedule later.'
    ],
    faq: [
      ['Why does interleaving feel harder?', 'Switching topics forces your brain to retrieve each method again. That extra effort is why it often improves long-term recall even though practice feels less smooth.'],
      ['Can I use more than three topics?', 'Yes. Add one topic per line. The builder keeps mixing them and prevents immediate repeats where possible.'],
      ['What if my daily minutes are not a multiple of the block length?', 'The final block is shortened to use the remaining time, so no minute in your daily budget is wasted.'],
      ['Is the schedule uploaded?', 'No. All dates and totals are calculated in your browser from the topics you type.']
    ]
  },

  'confidence-calibrator': {
    h1: 'Confidence Calibrator',
    seoTitle: 'Confidence Calibrator — Predicted vs Actual Quiz Scores',
    desc: 'Compare predicted and actual quiz scores to find overconfidence, underconfidence and whether your estimates are improving.',
    intro: 'Good students are not always good judges of their own understanding. Enter a prediction and a real score for each quiz, and this dashboard measures the gap, the direction of your bias and whether your estimates are getting better over time. It turns guesswork into a habit you can improve.',
    icon: 'chart',
    form: `
      <div class="field"><label for="cc-rows">Quiz results, one per line</label><textarea id="cc-rows" rows="6" placeholder="Quiz 1|85|70&#10;Quiz 2|80|65&#10;Quiz 3|75|68"></textarea><span class="field-hint">Use Quiz name|predicted %|actual %. Enter at least one result with values from 0 to 100.</span></div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Check calibration</button><button type="button" class="btn btn-secondary" id="cc-demo">Fill example</button></div>
      <div class="dashboard-grid" id="cc-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="cc-ring"><span id="cc-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="cc-goal-copy">No calibration checked yet</strong><span>Estimation accuracy</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Quiz by quiz</h3>
      <div id="cc-list"></div>
      <h3 style="margin-top:1.4rem">What to change</h3>
      <div id="cc-advice"></div>
      <div class="btn-row no-print" style="margin-top:1rem"><button type="button" class="btn btn-secondary btn-small" id="cc-save">Save draft on this device</button></div>`,
    formula: `<p>For each quiz, error is <code>predicted − actual</code>; a positive error means overconfidence. Mean absolute error is the average of the absolute errors, and accuracy is <code>100 − mean absolute error</code>. Bias is the average signed error: above <code>+5</code> is overconfident, below <code>−5</code> is underconfident, and anything between is well calibrated. The Brier-style score averages <code>(error ÷ 100)²</code>, where lower is better. Trend compares the average absolute error of the first half with the second half.</p>`,
    example: `<p><strong>Example:</strong> Predictions of 85, 80 and 75 against actual scores of 70, 65 and 68 give errors of +15, +15 and +7. Bias is about <code>+12.3</code>, so this student is overconfident, while accuracy is about <code>87.7%</code> and the trend is improving because the last gap is smaller.</p>`,
    steps: [
      'Before each quiz, write down the percentage you genuinely expect.',
      'After the result, add a line with the quiz name, prediction and actual score.',
      'Select Check calibration to see bias, accuracy and trend.',
      'Read the quiz-by-quiz list to find where your estimate drifted most.',
      'Follow the advice and save the draft to keep improving your prediction habit.'
    ],
    faq: [
      ['What is a good accuracy?', 'Higher is better, but the direction matters more. A steady bias near zero means your confidence tracks your real performance, even if accuracy changes.'],
      ['Why does the Brier score use squares?', 'Squaring penalises large misses more heavily, so one wildly wrong prediction cannot hide behind several close ones.'],
      ['Do I need many quizzes?', 'Three or more give a useful first read. More results make the trend more reliable.'],
      ['Are my scores stored anywhere?', 'Only in this page and, if you choose Save draft, in LocalStorage on this device.']
    ]
  },

  'website-time-tracker': {
    h1: 'Website Time Tracker',
    seoTitle: 'Website Time Tracker — Real Active Time on StudentHub',
    desc: 'See the real active time you spend on StudentHub today and this week, with local daily trends and your most-used tools and pages.',
    intro: 'This dashboard measures the time you actively spend on StudentHub on this device. It counts seconds only while the tab is visible, the window has focus and you are not idle; background tabs and two minutes without input are excluded. Every total stays in this browser.',
    icon: 'clock',
    form: `
      <div class="form-grid">
        ${f('wt-goal', 'Daily active-time goal (minutes)', 'number', 'value="60" min="1" max="1440" step="5"')}
      </div>
      <div class="timer-console" id="wt-console">
        <div class="timer-display" id="wt-clock">00:00:00</div>
        <p class="timer-ring-text" id="wt-state">Measuring this tab. Paused when hidden, unfocused or idle.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="wt-save">${icon('check', 16)} Save now</button>
          <button type="button" class="btn btn-secondary" id="wt-refresh">Refresh dashboard</button>
          <button type="button" class="btn btn-danger" id="wt-clear">Clear local timeline</button>
        </div>
      </div>
      <div class="dashboard-grid" id="wt-stats"></div>
      <div class="progress-row">
        <div class="progress-ring" id="wt-ring"><span id="wt-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="wt-goal-copy">No active time saved yet</strong><span>Today’s active-time goal</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Last 7 days</h3>
      <div class="bar-chart" id="wt-chart"></div>
      <h3 style="margin-top:1.4rem">Most-used tools &amp; pages</h3>
      <div id="wt-top"></div>
      <p class="field-hint">Totals update automatically while you study. Use Refresh to redraw them immediately.</p>`,
    formula: `<p>A segment starts when this page becomes visible and focused, and stops when the tab is hidden, the window loses focus or no keyboard, pointer, touch or scroll input happens for two minutes. Elapsed time is measured with <code>Date.now()</code>, rounded down to whole seconds and stored as one daily total per tool or page. Today’s goal progress is <code>today’s active seconds ÷ (goal minutes × 60) × 100</code>, capped at 100% in the ring.</p>`,
    example: `<p><strong>Example:</strong> You revise for 20 minutes on the Study Hours Tracker, read an article for 10 minutes and use the dashboard for 5 minutes. Today shows 35 minutes of active StudentHub time. With a 60-minute goal, the ring shows <code>35 ÷ 60 × 100 = 58.3%</code>, and the top-tools list ranks the tracker first.</p>`,
    steps: [
      'Leave this tab open while you study; the live clock shows the current active segment.',
      'Switch tabs, minimise the window or stop interacting for two minutes to pause counting.',
      'Choose Save now if you want the current partial segment written immediately.',
      'Read today’s goal ring, the seven-day bars and the most-used tools and pages.',
      'Change the daily goal or clear the local timeline at any time; all data stays on this device.'
    ],
    faq: [
      ['Does this count time in other tabs or after I close the site?', 'No. Only the currently visible, focused StudentHub tab is counted. Time in other websites or after this site is closed is never included.'],
      ['Does reading without clicking still count?', 'Yes, up to two minutes without input. The two-minute idle limit stops a forgotten open tab from inflating your totals.'],
      ['Is this shared with other students?', 'No. There is no account, upload or global leaderboard. The timeline is stored in LocalStorage and included only in your own backup export.'],
      ['Can I remove the data?', 'Yes. Clear local timeline removes the active-time log on this device, and clearing all workspace data removes it too.']
    ]
  },

  'study-time-analytics': {
    h1: 'Study Time Analytics',
    seoTitle: 'Study Time Analytics — Local Study Sessions and Active Site Time',
    desc: 'Combine your saved study sessions with active StudentHub time to see goals, seven-day trends and subject totals on this device.',
    intro: 'Real study minutes and real website time are different signals. This dashboard brings both together: saved timed sessions from the Study Hours Tracker and active StudentHub time measured on this device. You can see goal progress, seven-day trends, subject totals and which tools you use most without sending anything anywhere.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        ${f('sa-goal', 'Weekly study goal (minutes)', 'number', 'value="120" min="1" max="10080" step="5"')}
      </div>
      <div class="btn-row no-print">
        <button type="button" class="btn btn-primary" id="sa-refresh">${icon('reset', 16)} Refresh data</button>
        <button type="button" class="btn btn-secondary" id="sa-export">Export CSV</button>
      </div>
      <div class="dashboard-grid" id="sa-stats" style="margin-top:1.2rem"></div>
      <div class="progress-row">
        <div class="progress-ring" id="sa-ring"><span id="sa-ring-label">0%</span></div>
        <div class="progress-copy"><strong id="sa-goal-copy">No local study signal yet</strong><span>Weekly goal progress</span></div>
      </div>
      <h3 style="margin-top:1.4rem">Seven-day trend</h3>
      <div class="bar-chart" id="sa-chart"></div>
      <h3 style="margin-top:1.4rem">Where the time comes from</h3>
      <div id="sa-split"></div>
      <h3 style="margin-top:1.4rem">Study time by subject</h3>
      <div id="sa-subjects"></div>
      <h3 style="margin-top:1.4rem">Most-used tools &amp; pages</h3>
      <div id="sa-top"></div>
      <div class="notice">${icon('info', 18)} The combined figure adds both local signals. A session you time on StudentHub can appear in both, so treat it as an activity signal rather than a unique total.</div>`,
    formula: `<p>Saved sessions use the exact <code>seconds</code> field when present, otherwise <code>minutes × 60</code>. Active site time comes from device-local segments counted only while the tab is visible, focused and not idle. The seven-day chart adds both for each calendar day; goal progress is <code>weekly combined seconds ÷ (weekly goal minutes × 60) × 100</code>. Subject totals come only from saved sessions, while the tool list comes only from active site time.</p>`,
    example: `<p><strong>Example:</strong> This week you saved 90 minutes of Biology and 30 minutes of Maths, and spent 120 active minutes on StudentHub. The combined weekly signal is 240 minutes. With a 120-minute goal, the ring shows 200%, but the honest reading is that both signals overlap and subject totals remain 90 minutes of Biology and 30 minutes of Maths.</p>`,
    steps: [
      'Run a real session in the Study Hours Tracker, or add a past session there, to create study data.',
      'Keep StudentHub open in an active tab while you work so on-site time is measured honestly.',
      'Set a weekly goal and select Refresh data to combine the two local signals.',
      'Compare the seven-day bars, source split, subject totals and most-used tools.',
      'Export the dashboard as CSV or adjust the goal; nothing is uploaded.'
    ],
    faq: [
      ['Why can the goal show more than 100%?', 'Because the combined signal can include the same minutes twice: once as a saved session and once as active time on this site. The source split keeps the two figures separate.'],
      ['Which study sessions are included?', 'All sessions in the same local collection used by the Daily Study Tracker and Study Hours Tracker, including timer and manually added sessions.'],
      ['Does idle time count as website time?', 'No. Segments pause when the tab is hidden, the window loses focus or there is no input for two minutes.'],
      ['Is any of this sent to a server?', 'No. The sessions and active-time totals live in IndexedDB and LocalStorage on this device and appear only in your own export.']
    ]
  },

  'weekly-study-scheduler': {
    h1: 'Weekly Study Scheduler',
    seoTitle: 'Weekly Study Scheduler — Build a Realistic Seven-Day Plan',
    desc: 'Turn subject hours, priorities and deadlines into a seven-day study plan that fits your real daily capacity and session length.',
    intro: 'List what you need to cover, how strong the priority is and when it is due. This scheduler ranks the work, splits it into realistic blocks and places those blocks into seven days without pretending you have more hours than you entered. Anything that cannot fit is reported clearly.',
    icon: 'calendar',
    form: `
      <div class="form-grid">
        ${f('ws-daily', 'Hours available each day', 'number', 'value="3" min="0.5" max="16" step="0.5"')}
        ${f('ws-block', 'Minutes per study block', 'number', 'value="45" min="10" max="180" step="5"')}
        ${f('ws-start', 'Plan starts on', 'date', 'value=""')}
      </div>
      <div class="field"><label for="ws-subjects">Subjects to schedule</label><textarea id="ws-subjects" rows="6" spellcheck="false" placeholder="Biology | 4 | high | 2026-12-06">Biology | 4 | high | 2026-12-06
Maths | 3 | medium |
English | 2 | low |</textarea><small class="field-hint">One per line: Subject | hours | high/medium/low | deadline (optional)</small></div>
      <div class="btn-row"><button type="submit" class="btn btn-primary">${icon('spark', 16)} Build schedule</button><button type="button" class="btn btn-secondary" id="ws-demo">Fill example</button><button type="button" class="btn btn-secondary" id="ws-save">Save plan locally</button></div>
      <div class="dashboard-grid" id="ws-stats"></div>
      <h3 style="margin-top:1.4rem">Seven-day schedule</h3>
      <div class="week-grid" id="ws-days"></div>
      <div id="ws-load" style="margin-top:1rem"></div>`,
    formula: `<p>Each subject is scored by priority, deadline urgency and size. Blocks are then placed into the earliest day with enough free minutes. A high-priority task due within two days outranks a low-priority task with no deadline. The planner never exceeds <code>daily hours × 60</code>; surplus minutes appear as unplaced demand instead of being silently dropped.</p>`,
    example: `<p><strong>Example:</strong> With 3 hours a day and 45-minute blocks, Biology at 4 hours and high priority is placed first, Maths at 3 hours second and English at 2 hours third. The plan uses eight 45-minute blocks and one shorter final block, and shows each day’s total before you commit to it.</p>`,
    steps: [
      'Enter the hours you can genuinely study each day and your preferred block length.',
      'Add one subject per line with hours, priority and an optional deadline.',
      'Choose Build schedule and read the daily columns and capacity warning.',
      'Save the plan on this device if you want to return to it later.',
      'Adjust the inputs and rebuild whenever your availability changes.'
    ],
    faq: [
      ['Does this sync with my calendar?', 'No. The plan is calculated and saved only in this browser. Copy the blocks into your own calendar if you need reminders.'],
      ['What if the work does not fit?', 'The unplaced hours are shown with a clear warning. Increase daily capacity, shorten the block length or reduce the subject hours.'],
      ['Can I use commas instead of pipes?', 'Yes. Lines may use either pipes or commas as separators, and blank lines or lines starting with # are ignored.'],
      ['Is the plan saved online?', 'No. Save plan locally uses LocalStorage on this device and is included only in your own workspace export.']
    ]
  },

  'memory-retention-forecaster': {
    h1: 'Memory Retention Forecaster',
    seoTitle: 'Memory Retention Forecaster — Forgetting Curve and Review Dates',
    desc: 'Forecast recall decay from your review history and get three suggested review dates using a clear, local forgetting model.',
    intro: 'Memory fades at different speeds depending on how strong a topic is and how often you have reviewed it. Enter a topic, its strength, the last review date and a review count to see an estimated recall curve, three next review dates and an optional exam-day projection. Every estimate is calculated here and explained on the page.',
    icon: 'book',
    form: `
      <div class="form-grid">
        ${f('mr-topic', 'Topic', 'text', 'placeholder="e.g. Mitosis stages"')}
        <div class="field"><label for="mr-strength">Current strength</label><select id="mr-strength"><option value="new">New — first exposure</option><option value="learning" selected>Learning — recalled with effort</option><option value="strong">Strong — recalled easily</option></select></div>
        ${f('mr-last', 'Last reviewed', 'date', 'value=""')}
        ${f('mr-count', 'Completed reviews', 'number', 'value="2" min="0" max="20" step="1"')}
        ${f('mr-exam', 'Exam date (optional)', 'date', 'value=""')}
      </div>
      <div class="btn-row"><button type="submit" class="btn btn-primary">${icon('chart', 16)} Forecast retention</button><button type="button" class="btn btn-secondary" id="mr-demo">Fill example</button><button type="button" class="btn btn-secondary" id="mr-save">Save review locally</button></div>
      <div class="dashboard-grid" id="mr-stats"></div>
      <div class="progress-row"><div class="progress-ring" id="mr-ring"><span id="mr-ring-label">0%</span></div><div class="progress-copy"><strong id="mr-status">No forecast yet</strong><span>Estimated recall today</span></div></div>
      <h3 style="margin-top:1.4rem">Suggested reviews</h3>
      <div id="mr-reviews"></div>
      <h3 style="margin-top:1.4rem">Saved topics</h3>
      <div id="mr-saved"></div>
      <div class="notice">${icon('info', 18)} This is a planning model, not a memory test. Actual recall depends on sleep, attention and how you practise.</div>`,
    formula: `<p>Stability starts at 1 day for new material, 3 days for learning material and 7 days for strong material. Each completed review multiplies stability by <code>1 + 0.55 × reviews</code>. Estimated recall is <code>100 × 2^(−days since review ÷ stability)</code>. The first review is suggested when recall approaches 80%, with later gaps increasing by 1.6×.</p>`,
    example: `<p><strong>Example:</strong> A learning topic reviewed 2 times has an estimated stability of 6.3 days. After 4 days, recall is about <code>100 × 2^(−4 ÷ 6.3) ≈ 64%</code>. The dashboard suggests reviewing soon and schedules the next three dates around 2, 4 and 6 days from today.</p>`,
    steps: [
      'Enter a topic and choose how well you can currently recall it.',
      'Add the last review date and how many completed reviews it has had.',
      'Add an exam date if you want a projected recall for that day.',
      'Read the recall ring and the three suggested review dates.',
      'Save the topic locally to keep its next review visible when you return.'
    ],
    faq: [
      ['Is the recall percentage exact?', 'No. It is a simple exponential estimate based on the strength and review count you enter. Use it to plan review timing, not as a grade.'],
      ['Why is my new topic already below 100%?', 'Even new material begins to fade in the model as soon as time passes without a review.'],
      ['Where are saved topics stored?', 'In LocalStorage on this device. They are included in your own workspace export and removed by clear-all.'],
      ['Can I use this with flashcards?', 'Yes. Enter the topic name you use in your flashcard deck and follow the suggested review dates here.']
    ]
  },

  'focus-quality-score': {
    h1: 'Focus Quality Score',
    seoTitle: 'Focus Quality Score — Measure the Shape of Your Study Sessions',
    desc: 'Score your saved study sessions for consistency, regularity, volume and interruptions with a transparent local breakdown.',
    intro: 'Hours alone do not tell you whether your study pattern is working. This dashboard reads the sessions you already saved, then scores the shape of that work: consistent session length, regular days, daily volume, interruptions you enter and break balance. Every component is shown separately so you can see exactly what to improve.',
    icon: 'target',
    form: `
      <div class="form-grid">
        <div class="field"><label for="fq-window">Review window</label><select id="fq-window"><option value="7" selected>Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select></div>
        ${f('fq-target', 'Target minutes per session', 'number', 'value="45" min="15" max="180" step="5"')}
        ${f('fq-interruptions', 'Interruptions today', 'number', 'value="1" min="0" max="20" step="1"')}
        ${f('fq-break', 'Average break minutes', 'number', 'value="10" min="0" max="60" step="1"')}
      </div>
      <div class="btn-row"><button type="button" class="btn btn-primary" id="fq-refresh">${icon('reset', 16)} Score my sessions</button><button type="button" class="btn btn-secondary" id="fq-demo">Add example session</button></div>
      <div class="dashboard-grid" id="fq-stats" style="margin-top:1.2rem"></div>
      <div class="progress-row"><div class="progress-ring" id="fq-ring"><span id="fq-ring-label">0%</span></div><div class="progress-copy"><strong id="fq-status">No saved sessions yet</strong><span>Focus quality band</span></div></div>
      <h3 style="margin-top:1.4rem">Score breakdown</h3>
      <div id="fq-parts"></div>
      <h3 style="margin-top:1.4rem">Daily minutes</h3>
      <div class="bar-chart" id="fq-chart"></div>
      <div class="notice">${icon('info', 18)} This scores study habits, not intelligence or marks. Interruptions and breaks are self-reported because nobody else can observe them on your device.</div>`,
    formula: `<p>Consistency earns up to 25 points for keeping session lengths near the target. Regularity earns 25 points for the share of days with a session. Volume earns 20 points for approaching the target on active days. Low interruptions earns 20 points and break balance earns 10. Both interruptions and breaks are capped before scoring, and each component is shown next to its maximum.</p>`,
    example: `<p><strong>Example:</strong> Seven sessions across seven days with similar lengths earn strong consistency and regularity. One interruption leaves 18 of 20 attention points, and a 10-minute break earns all 10 break points. Small, honest adjustments can raise the score without adding extra hours.</p>`,
    steps: [
      'Save timed sessions in the Study Hours Tracker or use the example button.',
      'Choose a review window and a realistic target length per session.',
      'Enter how often you were interrupted and your usual break length.',
      'Select Score my sessions and inspect each component.',
      'Follow the single next action shown under the breakdown.'
    ],
    faq: [
      ['Where do the sessions come from?', 'The same IndexedDB session collection used by the Daily Study Tracker and Study Hours Tracker, including timer and manually added sessions.'],
      ['Does a high score mean I learned more?', 'No. It means the shape of your study time is consistent. Learning still depends on what you do during the session.'],
      ['Why are interruptions self-reported?', 'StudentHub has no camera, microphone or desktop monitoring. Entering them yourself keeps the tool honest and private.'],
      ['Is any data uploaded?', 'No. Sessions stay in IndexedDB and the quality score is calculated in this page only.']
    ]
  },

  'exam-day-brief': {
    h1: 'Exam Day Brief',
    seoTitle: 'Exam Day Brief — Printable Local Evidence Sheet',
    desc: 'Build a printable final exam sheet from saved sessions, tasks, active site time and your target gap, all on this device.',
    intro: 'Before an exam, you need a clear picture rather than another score to chase. This brief gathers your last 14 days of saved study, current streak, local active time and tasks due before the exam, then places your target gap beside the evidence. It is designed to print or save as a PDF and never uploads anything.',
    icon: 'shield',
    form: `
      <div class="form-grid">
        ${f('ed-exam', 'Exam name', 'text', 'placeholder="e.g. Biology final"')}
        ${f('ed-date', 'Exam date', 'date', 'value=""')}
        ${f('ed-marks', 'Current marks (%)', 'number', 'value="72" min="0" max="100" step="1"')}
        ${f('ed-target', 'Target marks (%)', 'number', 'value="80" min="0" max="100" step="1"')}
      </div>
      <div class="btn-row"><button type="button" class="btn btn-primary" id="ed-build">${icon('check', 16)} Build brief</button><button type="button" class="btn btn-secondary" id="ed-refresh">Refresh local data</button></div>
      <div class="dashboard-grid" id="ed-stats" style="margin-top:1.2rem"></div>
      <div class="progress-row"><div class="progress-ring" id="ed-ring"><span id="ed-ring-label">0%</span></div><div class="progress-copy"><strong id="ed-status">No brief yet</strong><span>Target progress</span></div></div>
      <h3 style="margin-top:1.4rem">Evidence lines</h3>
      <div id="ed-evidence"></div>
      <h3 style="margin-top:1.4rem">Final actions</h3>
      <div id="ed-actions"></div>
      <div class="notice">${icon('info', 18)} The brief reports local evidence and a target gap. It cannot predict an official result or replace your institution’s grading rules.</div>`,
    formula: `<p>The target gap is <code>target marks − current marks</code>. Study evidence uses saved sessions dated in the last 14 days, a streak from those session dates and active StudentHub seconds from the local activity log. Tasks count only if their due date falls on or before the exam date; earlier due dates are flagged as overdue. Each line is reported separately rather than blended into a guaranteed score.</p>`,
    example: `<p><strong>Example:</strong> With current marks of 72% and a target of 80%, the gap is 8 percentage points. If 180 study minutes, a 3-day streak, 95 active minutes and 2 overdue tasks are saved locally, the brief recommends clearing overdue work, then using targeted past papers to close the gap.</p>`,
    steps: [
      'Enter the exam name, date, current marks and target marks.',
      'Select Refresh local data to read saved sessions, tasks and active site time.',
      'Select Build brief to render the printable evidence sheet.',
      'Read the target gap beside the study and task evidence.',
      'Use Print in the page header to save the brief as a PDF.'
    ],
    faq: [
      ['Does this calculate my official grade?', 'No. It reports the gap between the marks you entered and your target. Official results always come from your institution.'],
      ['Which tasks are included?', 'Tasks saved in the Assignment Planner whose due date is on or before the exam date. Overdue tasks are counted separately.'],
      ['What counts as study evidence?', 'Saved sessions from the last 14 days and the active StudentHub time measured on this device. The two signals may overlap.'],
      ['Can I print it offline?', 'Yes. The generated pages are cached by the service worker, and printing uses the browser with no network request.']
    ]
  },

  'grade-trend-analyzer': {
    h1: 'Grade Trend Analyzer',
    seoTitle: 'Grade Trend Analyzer — Local Marks Charts and Forecast',
    desc: 'Track marks over time with local trend charts, subject averages and a simple next-score forecast on this device.',
    intro: 'Add marks as you go and watch the story behind them: a local trend line, subject averages, best and latest results, and a simple next-score forecast. Everything is calculated in your browser and saved only on this device.',
    icon: 'chart',
    form: `
      <div class="form-grid">
        ${f('gt-subject', 'Subject', 'text', 'maxlength="60" placeholder="e.g. Mathematics" autocomplete="off"')}
        ${f('gt-score', 'Marks obtained', 'number', 'min="0" step="0.01" placeholder="78"')}
        ${f('gt-total', 'Total marks', 'number', 'min="1" step="0.01" value="100"')}
        <div class="field"><label for="gt-date">Date</label><input id="gt-date" name="gt-date" type="date"></div>
      </div>
      <div class="btn-row no-print">
        <button type="button" class="btn btn-primary" id="gt-add">${icon('plus', 16)} Add result</button>
        <button type="button" class="btn btn-secondary" id="gt-demo">Load example</button>
        <button type="button" class="btn btn-secondary" id="gt-export">Export CSV</button>
        <button type="button" class="btn btn-secondary" id="gt-clear">Clear saved results</button>
      </div>
      <div class="dashboard-grid" id="gt-stats" style="margin-top:1.2rem"></div>
      <h3 style="margin-top:1.4rem">Marks trend</h3>
      <div id="gt-trend" aria-label="Marks trend chart"></div>
      <h3 style="margin-top:1.4rem">Subject averages</h3>
      <div id="gt-subjects"></div>
      <h3 style="margin-top:1.4rem">Forecast</h3>
      <div id="gt-forecast"></div>
      <h3 style="margin-top:1.4rem">Saved results</h3>
      <div class="table-wrap" style="overflow-x:auto"><table class="data-table"><thead><tr><th>Date</th><th>Subject</th><th>Marks</th><th>Percent</th><th><span class="visually-hidden">Remove</span></th></tr></thead><tbody id="gt-rows"></tbody></table></div>
      <div class="notice">${icon('info', 18)} This tool stores its entries in this browser only. They are included in your own workspace backup and are never uploaded.</div>`,
    formula: `<p>Each result is converted to <code>marks obtained ÷ total marks × 100</code>. The trend line joins results in date order. Subject bars aggregate raw marks first, then divide by the summed totals, so a 40/50 result carries the same weight as 80/100. The forecast uses a straight-line least-squares fit over the newest eight results; it is a study signal, not a guarantee.</p>`,
    example: `<p><strong>Example:</strong> Maths results of 70/100, 76/100 and 82/100 give an average of 76%, a latest score of 82% and a +12 point change from first to latest. The line chart shows the rise, and the forecast projects the next point from that slope.</p>`,
    steps: [
      'Enter a subject, obtained marks, total marks and date, then choose Add result.',
      'Load the example to explore the charts before adding your own marks.',
      'Compare the trend line, subject averages and forecast to spot direction, not certainty.',
      'Export the entries as CSV or clear them from this device at any time.'
    ],
    faq: [
      ['Does the forecast predict my real exam mark?', 'No. It extends the recent trend only. Use it to see direction, not as a guaranteed result.'],
      ['Why do subject bars use total marks?', 'Combining raw marks first prevents a small quiz from counting as much as a full exam.'],
      ['Are my marks included in backup and clear-all?', 'Yes. The saved entries are part of this device’s workspace export, import and clear-all. You can also export a CSV directly from the tool.'],
      ['Can I recover cleared entries?', 'No. Clearing removes them from this browser. Export a CSV first if you want a separate copy.']
    ]
  },

  'semester-risk-dashboard': {
    h1: 'Semester Risk Dashboard',
    seoTitle: 'Semester Risk Dashboard - Subject Priorities from Your Own Marks',
    desc: 'Turn grades, coverage, study hours and exam dates into one clear semester report with at-risk subjects and a weekly hour plan.',
    intro: 'A single place to see which subjects need attention this semester. Enter each subject once, set the grade you are aiming for, and the dashboard produces a credit-weighted average, a transparent risk score, an ordered priority list and a weekly study plan that fits your available hours. Everything stays on this device.',
    icon: 'shield',
    form: `
      <div class="sr-workspace">
        <div class="sr-toolbar">
          <div class="sr-capacity">
            <label for="sr-capacity">Weekly study hours available</label>
            <input id="sr-capacity" type="number" value="12" min="0" max="80" step="0.5">
          </div>
          <div class="btn-row sr-toolbar-actions">
            <button type="button" class="btn btn-secondary btn-small" id="sr-demo">Load example</button>
            <button type="button" class="btn btn-secondary btn-small" id="sr-clear">Clear all</button>
          </div>
        </div>
        <div class="sr-editor">
          <div class="sr-section-head"><h3>Add a subject</h3><span>One row per subject you are taking</span></div>
          <div class="sr-form-grid">
            ${f('sr-subject', 'Subject', 'text', 'maxlength="60" placeholder="e.g. Mathematics" autocomplete="off"')}
            ${f('sr-credits', 'Credits / weight', 'number', 'value="3" min="0.5" max="20" step="0.5"')}
            ${f('sr-current', 'Current grade %', 'number', 'min="0" max="100" step="0.5" placeholder="68"')}
            ${f('sr-target', 'Target grade %', 'number', 'value="80" min="0" max="100" step="0.5"')}
            ${f('sr-coverage', 'Syllabus covered %', 'number', 'min="0" max="100" step="1" placeholder="70"')}
            ${f('sr-hours', 'Hours you can give it', 'number', 'min="0" max="40" step="0.5" placeholder="4"')}
            <div class="field"><label for="sr-exam">Exam date (optional)</label><input id="sr-exam" name="sr-exam" type="date"></div>
          </div>
          <div class="btn-row sr-editor-actions">
            <button type="button" class="btn btn-primary" id="sr-add">${icon('plus', 16)} Add subject</button>
            <button type="submit" class="btn btn-secondary" id="sr-calculate">Build report</button>
          </div>
        </div>
        <div class="sr-rows-head"><h3>Subjects on this device</h3><span id="sr-count">0 subjects</span></div>
        <div id="sr-rows" class="sr-rows"></div>
        <div class="sr-stats" id="sr-stats"></div>
        <div id="sr-report" class="sr-report" hidden>
          <section class="sr-report-section"><h3>Semester overview</h3><div id="sr-table"></div><p class="sr-note" id="sr-fit-note"></p></section>
          <section class="sr-report-section"><h3>Grade gap by subject</h3><div id="sr-chart"></div></section>
          <section class="sr-report-section"><h3> Recommended next steps</h3><div id="sr-actions"></div></section>
        </div>
        <div class="btn-row no-print sr-export-row">
          <button type="button" class="btn btn-secondary btn-small" id="sr-export">Export CSV</button>
        </div>
        <div class="notice">${icon('info', 18)} This report uses only the numbers you enter and saves them in this browser. It is a planning signal, not an official grade or prediction.</div>
      </div>`,
    formula: `<p>The current and target averages are credit-weighted: <code>&Sigma;(grade &times; credits) &divide; &Sigma;credits</code>. Each subject gets a transparent risk score from four parts: <code>target - current</code> points, <code>(100 - coverage) &times; 0.35</code> for uncovered syllabus, up to 25 urgency points when the exam is within 60 days, and 10 points when you have fewer than three hours a week for that subject. The score is capped at 100: 60 or more is <strong>High</strong>, 35 or more is <strong>Watch</strong>, and anything lower is <strong>On track</strong>.</p><p>Recommended hours start at two hours plus one hour for each ten grade points to close, one hour for each 25% of uncovered syllabus and up to three extra hours as the exam approaches. If the total is above your weekly capacity, the plan scales each subject proportionally so the hours still add up.</p>`,
    example: `<p><strong>Example:</strong> Biology is at 74% with an 80% target, 55% syllabus coverage, an exam in nine days and three hours a week. Its risk score is <code>6 + 15.75 + 25 = 46.75</code>, so it is <strong>Watch</strong>. The recommended allocation is about <code>2 + 0.6 + 1.8 + 3 = 7.4</code> hours a week; if your whole capacity is 12 hours, the plan reduces this and the other subjects to fit.</p>`,
    steps: [
      'Set the total hours you can study each week, then add each subject with its credits, current grade, target, coverage and exam date.',
      'Load the example first if you want to see a filled report before entering your own numbers.',
      'Choose Build report to calculate the credit-weighted average, risk levels and priority list.',
      'Edit or remove a subject from the saved list if your numbers change, then rebuild the report.',
      'Export the report as CSV or clear every subject from this device.'
    ],
    faq: [
      ['Is this an official grade or prediction?', 'No. It combines the numbers you enter into a planning signal. Your institution always decides the official result.'],
      ['Why do credits change the average?', 'A four-credit subject should count more than a one-credit subject. The dashboard weights both averages by the credits you enter.'],
      ['What happens if my hours do not fit?', 'The plan scales every subject proportionally to your weekly capacity and tells you underneath the overview table.'],
      ['Where are my subjects saved?', 'In this browser only. They are part of your workspace export, import and clear-all, and no data is uploaded.']
    ]
  },

  'study-load-balancer': {
    h1: 'Study Load Balancer',
    seoTitle: 'Study Load Balancer - Weekly Deadline and Workload Planner',
    desc: 'Turn deadlines, effort and importance into a realistic weekly study plan with overload warnings, a searchable task list and a clear priority order.',
    intro: 'A practical load plan for the weeks ahead. Add each deadline once with its estimated effort and importance, set the hours you can actually study, and the dashboard spreads the work across a weekly timeline. It flags overloaded weeks, ranks what to start first and keeps every saved deadline searchable. All calculations and saved tasks stay on this device.',
    icon: 'calendar',
    form: `
      <div class="slb-workspace">
        <div class="slb-toolbar">
          <div class="slb-setting">
            <label for="slb-capacity">Weekly study hours available</label>
            <input id="slb-capacity" type="number" value="14" min="0" max="100" step="0.5">
          </div>
          <div class="slb-setting">
            <label for="slb-horizon">Weekly plan length</label>
            <select id="slb-horizon">
              <option value="4">Next 4 weeks</option>
              <option value="6">Next 6 weeks</option>
              <option value="8" selected>Next 8 weeks</option>
              <option value="12">Next 12 weeks</option>
            </select>
          </div>
          <div class="btn-row slb-toolbar-actions">
            <button type="button" class="btn btn-secondary btn-small" id="slb-demo">Load example</button>
            <button type="button" class="btn btn-secondary btn-small" id="slb-clear">Clear all</button>
          </div>
        </div>
        <div class="slb-editor">
          <div class="slb-section-head"><h3>Add a deadline</h3><span>Effort, importance and due date drive the plan</span></div>
          <div class="slb-form-grid">
            ${f('slb-title', 'Task or deadline', 'text', 'maxlength="60" placeholder="e.g. Statistics problem set" autocomplete="off"')}
            ${f('slb-subject', 'Subject', 'text', 'maxlength="40" placeholder="e.g. Mathematics" autocomplete="off"')}
            <div class="field"><label for="slb-due">Due date</label><input id="slb-due" name="slb-due" type="date"></div>
            ${f('slb-hours', 'Estimated hours', 'number', 'min="0.5" max="200" step="0.5" placeholder="8"')}
            <div class="field"><label for="slb-importance">Importance</label><select id="slb-importance" name="slb-importance"><option value="5">5 · Critical</option><option value="4" selected>4 · High</option><option value="3">3 · Medium</option><option value="2">2 · Low</option><option value="1">1 · Optional</option></select></div>
          </div>
          <div class="btn-row slb-editor-actions">
            <button type="button" class="btn btn-primary" id="slb-add">${icon('plus', 16)} Add deadline</button>
            <button type="submit" class="btn btn-secondary" id="slb-calculate">Build load plan</button>
          </div>
        </div>
        <div class="slb-rows-head"><h3>Saved deadlines</h3><span id="slb-count">0 deadlines</span></div>
        <div class="slb-viewbar">
          <label class="slb-search">${icon('search', 17)}<span class="visually-hidden">Search saved deadlines</span><input id="slb-search" type="search" placeholder="Search deadlines or subjects" autocomplete="off"></label>
          <label class="slb-select"><span class="visually-hidden">Filter saved deadlines by risk</span><select id="slb-risk-filter"><option value="all">All risks</option><option value="high">High</option><option value="watch">Watch</option><option value="on-track">On track</option><option value="done">Done</option></select></label>
          <label class="slb-select"><span class="visually-hidden">Sort saved deadlines</span><select id="slb-sort"><option value="priority">Priority</option><option value="due">Due date</option><option value="hours">Hours</option><option value="name">A–Z</option></select></label>
        </div>
        <div id="slb-rows" class="slb-rows"></div>
        <div class="slb-stats" id="slb-stats"></div>
        <div id="slb-report" class="slb-report" hidden>
          <section class="slb-report-section"><h3>Weekly load against capacity</h3><div id="slb-chart" class="slb-chart"></div><p class="slb-note" id="slb-fit-note"></p></section>
          <section class="slb-report-section"><h3>Deadline priority</h3><div id="slb-table"></div></section>
          <section class="slb-report-section"><h3>Recommended next steps</h3><div id="slb-actions"></div></section>
        </div>
        <div class="btn-row no-print slb-export-row"><button type="button" class="btn btn-secondary btn-small" id="slb-export">Export CSV</button></div>
        <div class="notice">${icon('info', 18)} This plan uses only the deadlines you enter and saves them in this browser. It is a workload signal, not an official deadline or grade record.</div>
      </div>`,
    formula: `<p>Each open deadline gets a priority score: <code>importance &times; 12 + urgency</code>. Urgency adds 60 points when the deadline has passed, 45 within three days, 30 within a week, 18 within two weeks and 8 within a month, plus up to 20 points for effort. The weekly need is <code>hours &divide; weeks left</code>, with a minimum of one week.</p><p>Risk is <strong>High</strong> when a deadline is overdue, when its weekly need is more than 60% of your capacity, or when a large task is due within three days. It is <strong>Watch</strong> when weekly need is above 30% of capacity or the due date is within a week; otherwise it is <strong>On track</strong>. The timeline spreads each task evenly across its remaining weeks and compares the total with your weekly capacity, so overloaded weeks are visible before they arrive.</p>`,
    example: `<p><strong>Example:</strong> a six-hour lab report due in three days is <strong>High</strong> at six hours a week. An eight-hour problem set due in ten days needs about four hours a week, a ten-hour presentation due in three weeks needs about 3.3 hours, and a fourteen-hour literature review due in five weeks needs about 2.8 hours. With a 12-hour weekly capacity, the first week totals roughly 16.1 hours, so the plan highlights an overload of about 4.1 hours and puts the lab report first.</p>`,
    steps: [
      'Set the hours you can realistically study each week and choose how many weeks the plan should show.',
      'Add each deadline with its subject, due date, estimated effort and importance, or load the example first.',
      'Choose Build load plan to calculate priorities, weekly needs, overloaded weeks and a recommended order.',
      'Use the saved-list search, risk filter and sort controls to find a task, then edit it, mark it done or remove it.',
      'Rebuild the plan after changes, or export the current view as a CSV file for your own records.'
    ],
    faq: [
      ['Is this an official deadline tracker?', 'No. It is a planning aid built from the dates and hours you enter. Always keep your institution’s official deadline list.'],
      ['How are hours spread across weeks?', 'Each task is divided evenly across the weeks between today and its due date. The chart adds those shares together and compares the weekly total with your capacity.'],
      ['What happens to tasks due beyond the timeline?', 'The part that falls outside the selected horizon is reported separately in the fit note, so a long deadline is not hidden.'],
      ['Can I search and filter saved deadlines?', 'Yes. The saved list has its own search, risk filter and sort controls, and those choices only affect the list, not the calculations.'],
      ['Where is my data stored?', 'In this browser only. Saved deadlines are included in workspace export, import and clear-all, and nothing is uploaded.']
    ]
  },

  'study-workflow-planner': {
    h1: 'Study Workflow Planner',
    seoTitle: 'Study Workflow Planner - Seven-Day Plan from Exams and Confidence',
    desc: 'Plan a checkable seven-day study workflow from exam dates, topic confidence and the time you really have, with local progress and replanning.',
    intro: 'A study plan only works if you can follow it. Add each subject once with its exam date, the topic you are least sure about, your confidence and a realistic target. The planner ranks the work, builds an interleaved seven-day checklist, keeps a local progress ring and lets you replan only the unfinished minutes when the week goes sideways. Nothing is uploaded and no account is needed.',
    icon: 'checkcircle',
    form: `
      <div class="swp-workspace">
        <div class="swp-toolbar">
          <div class="swp-setting">
            <label for="swp-daily">Minutes available each day</label>
            <input id="swp-daily" type="number" value="120" min="15" max="600" step="5">
          </div>
          <div class="swp-setting">
            <label for="swp-session">Minutes per focus block</label>
            <input id="swp-session" type="number" value="40" min="15" max="180" step="5">
          </div>
          <div class="swp-setting">
            <label for="swp-start">Plan starts</label>
            <input id="swp-start" type="date">
          </div>
          <div class="swp-setting">
            <label for="swp-mode">Planning focus</label>
            <select id="swp-mode">
              <option value="balanced" selected>Balanced</option>
              <option value="exam-first">Exam-first</option>
              <option value="weak-first">Weak areas first</option>
            </select>
          </div>
          <div class="swp-setting swp-setting-check">
            <label class="swp-toggle" for="swp-skip-weekends"><input id="swp-skip-weekends" type="checkbox"> Skip weekends</label>
          </div>
        </div>
        <div class="swp-editor">
          <div class="swp-section-head"><h3>Add a subject</h3><span>Exam date, confidence and a weekly target</span></div>
          <div class="swp-form-grid">
            ${f('swp-name', 'Subject', 'text', 'maxlength="60" placeholder="e.g. Biology" autocomplete="off"')}
            ${f('swp-topic', 'Topic to strengthen', 'text', 'maxlength="60" placeholder="e.g. Cell division" autocomplete="off"')}
            <div class="field"><label for="swp-exam">Exam date (optional)</label><input id="swp-exam" name="swp-exam" type="date"></div>
            <div class="field"><label for="swp-confidence">Confidence</label><input id="swp-confidence" name="swp-confidence" type="range" min="0" max="100" step="5" value="50"><output class="swp-confidence-out" id="swp-confidence-out" for="swp-confidence">50%</output></div>
            ${f('swp-minutes', 'Minutes this cycle', 'number', 'value="180" min="15" max="1200" step="15"')}
          </div>
          <div class="btn-row swp-editor-actions">
            <button type="button" class="btn btn-secondary" id="swp-add">${icon('plus', 16)} Add subject</button>
            <button type="button" class="btn btn-secondary" id="swp-cancel" hidden>Cancel edit</button>
            <button type="submit" class="btn btn-primary" id="swp-build">${icon('checkcircle', 16)} Build workflow</button>
            <button type="button" class="btn btn-secondary" id="swp-demo">Load example</button>
            <button type="button" class="btn btn-secondary" id="swp-clear">Clear plan</button>
          </div>
        </div>
        <div class="swp-rows-head"><h3>Your subjects</h3><span id="swp-count">0 subjects</span></div>
        <div id="swp-rows" class="swp-rows"></div>
        <div class="stat-grid" id="swp-stats"></div>
        <div id="swp-report" class="swp-report" hidden>
          <section class="swp-today">
            <div class="swp-today-head">
              <div>
                <span class="swp-kicker">Today's focus</span>
                <h3 id="swp-today-title">No plan yet</h3>
                <p id="swp-next" class="swp-next">Add a subject, then build the workflow.</p>
              </div>
              <div class="progress-ring" id="swp-ring" aria-label="Cycle progress"><span id="swp-ring-label">0%</span></div>
            </div>
            <div id="swp-today-tasks" class="swp-today-tasks"></div>
          </section>
          <section class="swp-plan-section">
            <div class="swp-section-head">
              <div>
                <h3>Seven-day workflow</h3>
                <span id="swp-plan-meta"></span>
              </div>
              <label class="swp-toggle"><input id="swp-open-only" type="checkbox"> Show open tasks only</label>
            </div>
            <div id="swp-days" class="swp-days"></div>
          </section>
          <section class="swp-subjects-section">
            <div class="swp-section-head"><h3>Subject progress</h3><span>Completed against each target</span></div>
            <div id="swp-progress" class="swp-progress"></div>
          </section>
          <div id="swp-warnings" class="swp-warnings"></div>
        </div>
        <div class="btn-row no-print swp-export-row">
          <button type="button" class="btn btn-secondary btn-small" id="swp-mark-today">Mark today done</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-replan">${icon('reset', 15)} Replan remaining</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-reset">Reset progress</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-uncheck">Clear checkmarks</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-copy">Copy plan</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-ics">Export calendar</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-csv">Export CSV</button>
          <button type="button" class="btn btn-secondary btn-small" id="swp-print">Print plan</button>
        </div>
        <div class="notice">${icon('info', 18)} Everything here runs in this browser. Subjects, check-offs and progress are saved only on this device and are included in your own workspace export.</div>
      </div>`,
    formula: `<p>Each subject receives a priority score: <code>urgency &times; 0.62 + (100 &minus; confidence) &times; 0.38</code>. Urgency rises from 24 for a subject with no exam to 58 within ten days, 76 within five days and 100 on exam day or after. A low-confidence subject therefore still earns attention even when no exam is close.</p><p>The target minutes are split into blocks around your session length, with a short remainder kept together so a final fragment does not become its own session. Blocks are ordered one subject at a time in a round-robin so the week interleaves topics instead of stacking one subject. Each block goes to the day with the most free capacity that does not repeat the same subject back-to-back, and pre-exam work is kept before the exam where the window allows it. The planner never exceeds <code>daily minutes &times; 7</code>; work that does not fit is reported as unplaced, and work that has to fall after an exam is called out instead of being hidden. Checking a block adds its minutes to local progress, and <strong>Replan remaining</strong> moves only the unfinished minutes into a fresh seven-day cycle.</p>`,
    example: `<p><strong>Example:</strong> Biology has an exam in four days, 45% confidence and a 180-minute target. Maths has no exam, 65% confidence and a 120-minute target. With 120 minutes a day and 40-minute blocks, Biology is ranked first and cycles through exam-drill, recall and practice blocks, while Maths receives strengthen and practice blocks. The plan spreads both subjects across the seven days, shows each day's total against 120 minutes and keeps every block checkable. If the first day is missed, replanning keeps the completed minutes and schedules only what is left.</p>`,
    steps: [
      'Set the minutes you can genuinely study each day, your preferred block length, the day the cycle starts, and whether weekends should be skipped.',
      'Add each subject with its exam date, the topic you want to strengthen, a confidence score and a realistic target for the week.',
      'Choose Build workflow to rank the work and create an interleaved seven-day checklist.',
      'Tick blocks off as you finish them, use Show open tasks only to focus, and watch the progress ring and subject bars update on this device.',
      'Use Mark today done when you finish a day, or Replan remaining when the week slips.',
      'Copy the plan, export a calendar (.ics) or CSV, or print it if you want a paper copy.'
    ],
    faq: [
      ['What makes this different from a weekly timetable?', 'This is a workflow: every block is a concrete task you can check off, progress is stored locally, and unfinished minutes can be replanned without losing the work you already completed.'],
      ['How is confidence used?', 'Confidence feeds the priority score and chooses the focus type. Low confidence produces rebuild, diagnose and recall blocks; higher confidence moves toward practice and exam-style drills.'],
      ['Does the planner sync with my calendar?', 'It does not connect to an online calendar, but you can export a local .ics calendar file, copy the plan, export CSV or print it. Everything stays on your device.'],
      ['Where is my progress saved?', 'In LocalStorage in this browser. It is included in your own workspace export and removed by clear-all. Nothing is uploaded or attached to an account.'],
      ['What happens if I miss a day?', 'Press Replan remaining. Completed minutes stay counted, and only the unfinished work is placed into a new seven-day plan using your current capacity.']
    ]
  }
};
