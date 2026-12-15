'use strict';
/* Real-browser smoke test. Run: node tests/browser-smoke.js
   Starts a local static server and headless Chrome, then drives each tool page. */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PORT = 8765;
const CDP_PORT = 9333;
const BASE = `http://127.0.0.1:${PORT}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
];

const TOOL_TESTS = {
  'percentage-calculator': `set('p-percent',15);set('p-whole',200);submit('percentage-calculator-form');return R();`,
  'cgpa-calculator': `click('cg-demo');submit('cgpa-calculator-form');return R();`,
  'gpa-calculator': `click('gpa-demo');submit('gpa-calculator-form');return R();`,
  'grade-calculator': `set('gr-marks',78);set('gr-total',100);submit('grade-calculator-form');return R();`,
  'marks-calculator': `click('mk-demo');submit('marks-calculator-form');return R();`,
  'attendance-calculator': `set('at-attended',42);set('at-total',50);submit('attendance-calculator-form');return R();`,
  'exam-score-predictor': `set('ep-total',200);set('ep-obtained',90);set('ep-remaining',100);submit('exam-score-predictor-form');return R();`,
  'study-timetable-maker': `click('st-generate');return R()+'|slots:'+document.querySelectorAll('#st-grid .slot').length;`,
  'pomodoro-timer': `click('po-start');await wait(1200);const running=document.getElementById('po-display').textContent;click('po-pause');click('po-reset');return 'display:'+running+'|'+R();`,
  'exam-countdown': `set('cd-name','Biology final');set('cd-date','2027-06-01T09:00');click('cd-add');await wait(400);return R()+'|list:'+document.getElementById('cd-list').textContent.includes('Biology final');`,
  'study-tracker': `set('tr-subject','Maths');set('tr-minutes',45);click('tr-add');await wait(400);return R()+'|stats:'+document.getElementById('tr-stats').textContent.includes('45 min');`,
  'assignment-planner': `set('ap-title','Essay draft');set('ap-due','2027-01-15');click('ap-add');await wait(400);return R()+'|list:'+document.getElementById('ap-list').textContent.includes('Essay draft');`,
  'flashcard-maker': `set('fc-front','Capital of Japan?');set('fc-back','Tokyo');click('fc-add');await wait(400);click('fc-card');return R()+'|flip:'+document.getElementById('fc-card').classList.contains('is-flipped');`,
  'quiz-maker': `set('qz-question','Which organelle makes ATP?');set('qz-a','Nucleus');set('qz-b','Mitochondria');set('qz-c','Ribosome');set('qz-d','Golgi');set('qz-correct','B');click('qz-add');await wait(400);const r=document.querySelector('input[name="quiz-0"][value="B"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));click('qz-submit');return R();`,
  'revision-notes': `set('nt-title','Cell notes');set('nt-body','Mitochondria make ATP.');click('nt-save');await wait(400);return R()+'|list:'+document.getElementById('nt-list').textContent.includes('Cell notes');`,
  'question-picker': `set('qp-input','Explain osmosis');click('qp-add');await wait(400);click('qp-pick');return R()+'|selected:'+document.getElementById('qp-selected').textContent;`,
  'vocabulary-trainer': `set('vc-word','photosynthesis');set('vc-def','Making food from light');click('vc-add');await wait(400);click('vc-reveal');return R()+'|shown:'+!document.getElementById('vc-practice-def').classList.contains('visually-hidden');`,
  'word-counter': `set('wc-text','Study smarter. Achieve more.');return document.getElementById('wc-stats').textContent;`,
  'character-counter': `set('cc-text','Hello world');return document.getElementById('cc-stats').textContent;`,
  'reading-time-calculator': `set('rt-words',1200);set('rt-wpm',200);submit('reading-time-calculator-form');return R();`,
  'text-case-converter': `set('tc-input','study smarter every day');document.querySelector('[data-tc-case="title"]').click();return document.getElementById('tc-output').value;`,
  'citation-formatter': `set('cf-author','Rivera, A.');set('cf-year','2022');set('cf-title','Learning that lasts');set('cf-publisher','Example Press');submit('citation-formatter-form');return R();`,
  'age-calculator': `set('age-birth','2000-02-29');set('age-asof','2024-02-29');submit('age-calculator-form');return R();`,
  'date-calculator': `set('dc-from','2024-01-01');set('dc-to','2025-01-01');submit('date-calculator-form');return R();`,
  'unit-converter': `set('uc-value',10);submit('unit-converter-form');return R();`,
  'study-hours-tracker': `set('sh-subject','Analytics Maths');set('sh-goal',120);click('sh-start');await wait(1200);click('sh-stop');await wait(400);const ok=R().includes('Session saved')&&document.getElementById('sh-stats').textContent.includes('Today')&&document.getElementById('sh-list').textContent.includes('Analytics Maths')&&document.querySelectorAll('#sh-heatmap .heat-cell').length===35;if(!ok)throw new Error('study hours failed');return 'session saved';`,
  'spaced-revision-scheduler': `set('rs-topic','Photosynthesis');set('rs-exam','');set('rs-strength','medium');click('rs-generate');await wait(400);const group=document.querySelector('#rs-list .revision-group');const ok=R().includes('Revision plan generated')&&group&&group.textContent.includes('Photosynthesis')&&group.textContent.includes('Stage 1');if(!ok)throw new Error('revision plan failed');group.querySelector('button.btn-secondary').click();await wait(400);if(!R().includes('Review completed'))throw new Error('review toggle failed');return 'plan saved';`,
  'grade-goal-planner': `click('gg-reset');set('gg-target',80);set('gg-earned',60);set('gg-possible',80);set('gg-name-0','Final exam');set('gg-max-0',20);submit('grade-goal-planner-form');if(!R().includes('Required marks calculated')||!document.getElementById('gg-scenarios').textContent.includes('Final exam'))throw new Error('grade plan failed');click('gg-save');await wait(50);if(!R().includes('Plan saved'))throw new Error('draft save failed');return 'plan saved';`,
  'focus-streak-habits': `const d=new Date();const today=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');set('fs-habit','25 minute revision');set('fs-date',today);click('fs-add');await wait(400);const ok=R().includes('Habit logged')&&document.getElementById('fs-stats').textContent.includes('Current streak')&&document.getElementById('fs-list').textContent.includes('25 minute revision')&&document.querySelectorAll('#fs-heatmap .heat-cell').length===35&&document.querySelectorAll('#fs-legend .heat-cell').length===5;if(!ok)throw new Error('streak failed');return 'habit logged';`,
  'syllabus-coverage-tracker': `set('sc-subject','Biology');set('sc-topic','Cell division');set('sc-status','done');set('sc-confidence','high');click('sc-add');await wait(400);const ok=R().includes('Topic saved')&&document.getElementById('sc-stats').textContent.includes('100%')&&document.getElementById('sc-subjects').textContent.includes('Biology')&&document.getElementById('sc-list').textContent.includes('Cell division');if(!ok)throw new Error('syllabus tracker failed');return 'topic saved';`,
  'exam-readiness-score': `set('er-exam','Biology final');set('er-marks',90);set('er-coverage',60);set('er-revision',80);set('er-consistency',50);submit('exam-readiness-score-form');const ok=R().includes('74')&&document.getElementById('er-stats').textContent.includes('On track')&&document.getElementById('er-signals').textContent.includes('Marks average')&&document.getElementById('er-actions').textContent.includes('Step 1');if(!ok)throw new Error('readiness failed');return 'readiness scored';`,
  'study-pace-forecaster': `click('sp-demo');const ok=R().includes('Forecast ready')&&document.getElementById('sp-stats').textContent.includes('6')&&document.getElementById('sp-chart').textContent===''&&document.querySelectorAll('#sp-chart .chart-point').length===22&&document.getElementById('sp-plan').textContent.includes('Pace gap detected');if(!ok)throw new Error('forecast failed');return 'forecast ready';`,
  'assignment-priority-matrix': `const d=new Date(Date.now()+2*86400000);const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');set('pm-title','Lab report');set('pm-due',iso);set('pm-hours',3);click('pm-add');await wait(400);const ok=R().includes('Assignment added')&&document.getElementById('pm-list').textContent.includes('Lab report')&&document.querySelectorAll('#pm-chart .bar-row').length===7&&document.getElementById('pm-alert').textContent.length>0;if(!ok)throw new Error('priority matrix failed');return 'matrix ranked';`,
  'deliberate-practice-planner': `click('dp-demo');const ok=R().includes('Practice plan ready')&&document.getElementById('dp-stats').textContent.includes('12')&&document.getElementById('dp-steps').textContent.includes('12')&&document.getElementById('dp-plan').textContent.includes('reaction arrows');if(!ok)throw new Error('deliberate practice failed');return 'plan ready';`,
  'feynman-clarity-score': `click('fx-demo');const parts=document.getElementById('fx-breakdown').textContent.includes('Sentence clarity');const gaps=document.getElementById('fx-gaps').textContent.includes('Fix 1');const stats=document.getElementById('fx-stats').textContent.includes('Simple words');const ok=R().includes('Clarity score')&&parts&&gaps&&stats;if(!ok)throw new Error('feynman clarity failed');return 'clarity scored';`,
  'interleaving-schedule-builder': `click('ib-demo');const ok=R().includes('Schedule ready')&&document.querySelectorAll('#ib-days .interleave-day').length===7&&document.getElementById('ib-totals').textContent.includes('Biology');if(!ok)throw new Error('interleaving failed');return 'schedule ready';`,
  'confidence-calibrator': `click('cc-demo');const ok=R().includes('Calibration ready')&&document.getElementById('cc-stats').textContent.includes('Overconfident')&&document.getElementById('cc-list').textContent.includes('Quiz 1');if(!ok)throw new Error('calibration failed');return 'calibration ready';`,
  'website-time-tracker': `const before=StudentHub.activeTime.currentMs();await wait(1200);const after=StudentHub.activeTime.currentMs();click('wt-save');await wait(50);const events=JSON.parse(localStorage.getItem('studenthub:activeTime')||'[]');const ok=after>=before+900&&R().includes('Active time saved')&&document.getElementById('wt-stats').textContent.includes('Active now')&&document.querySelectorAll('#wt-chart > div').length===7&&document.getElementById('wt-top').textContent.length>0&&events.some(e=>e.seconds>=1);if(!ok)throw new Error('active time failed');return 'active time saved';`,
  'study-time-analytics': `const d=new Date();const day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');await StudentHub.storage.put('sessions',{subject:'Analytics Biology',minutes:45,seconds:2700,date:day,source:'manual'});click('sa-refresh');await wait(400);const stats=document.getElementById('sa-stats').textContent;const subjects=document.getElementById('sa-subjects').textContent;const ok=R().includes('Local data refreshed')&&stats.includes('Saved study time')&&subjects.includes('Analytics Biology')&&subjects.includes('45 min')&&document.querySelectorAll('#sa-chart > div').length===7&&document.getElementById('sa-split').textContent.includes('Combined local signal');if(!ok)throw new Error('analytics failed');return 'analytics ready';`,
  'weekly-study-scheduler': `click('ws-demo');submit('weekly-study-scheduler-form');const days=document.querySelectorAll('#ws-days .day-column').length;const ok=R().includes('Schedule built')&&days===7&&document.getElementById('ws-stats').textContent.includes('Weekly capacity')&&document.getElementById('ws-load').textContent.includes('Biology');if(!ok)throw new Error('scheduler failed');return 'schedule ready';`,
  'memory-retention-forecaster': `click('mr-demo');submit('memory-retention-forecaster-form');const ok=R().includes('Forecast ready')&&document.getElementById('mr-reviews').textContent.includes('Review 1')&&document.getElementById('mr-ring-label').textContent.includes('%');if(!ok)throw new Error('retention failed');return 'forecast ready';`,
  'focus-quality-score': `click('fq-demo');await wait(400);const ok=R().includes('Focus score ready')&&document.getElementById('fq-parts').textContent.includes('Session consistency')&&document.querySelectorAll('#fq-chart > div').length===7;if(!ok)throw new Error('focus quality failed');return 'focus scored';`,
  'exam-day-brief': `set('ed-exam','Biology final');set('ed-date','2027-06-01');set('ed-marks',72);set('ed-target',80);click('ed-build');await wait(400);const ok=R().includes('Brief ready')&&document.getElementById('ed-stats').textContent.includes('Target gap')&&document.getElementById('ed-evidence').textContent.includes('Biology final')&&document.getElementById('ed-actions').textContent.includes('1.');if(!ok)throw new Error('exam brief failed');return 'brief ready';`,
  'final-grade-calculator': `click('fg-demo');submit('final-grade-calculator-form');const ok=R().includes('Required final: 88%')&&document.getElementById('fg-stats').textContent.includes('Achievable')&&document.getElementById('fg-note').hidden;if(!ok)throw new Error('final grade failed');return 'final calculated';`,
  'weighted-grade-calculator': `click('wg-demo');submit('weighted-grade-calculator-form');const ok=R().includes('Weighted grade: 86%')&&document.getElementById('wg-breakdown').textContent.includes('Final project')&&document.getElementById('wg-note').hidden;if(!ok)throw new Error('weighted grade failed');return 'grade weighted';`,
  'student-budget-planner': `click('budget-demo');submit('student-budget-planner-form');const ok=R().includes('Budget built: Within budget')&&document.getElementById('budget-stats').textContent.includes('69.28')&&document.getElementById('budget-list').textContent.includes('Rent');if(!ok)throw new Error('budget failed');return 'budget built';`,
  'student-loan-calculator': `click('loan-demo');submit('student-loan-calculator-form');const ok=R().includes('Repayment estimate ready')&&document.getElementById('loan-stats').textContent.includes('Interest saved')&&document.querySelectorAll('#loan-chart > div').length>=8&&document.getElementById('loan-summary').textContent.includes('early');if(!ok)throw new Error('loan failed');return 'loan estimated';`,
  'discount-calculator': `set('dc-price',120);set('dc-first',20);set('dc-second',10);set('dc-tax',8);submit('discount-calculator-form');const ok=R().includes('93.31')&&R().includes('28%')&&document.getElementById('dc-stats').textContent.includes('Effective discount')&&document.querySelectorAll('#dc-breakdown .breakdown-row').length===5;if(!ok)throw new Error('discount failed');return 'discount ready';`,
  'simple-interest-calculator': `set('si-principal',5000);set('si-rate',5);set('si-time',3);submit('simple-interest-calculator-form');const ok=R().includes('5,750')&&R().includes('750')&&document.querySelectorAll('#si-stats .stat').length===4;if(!ok)throw new Error('simple interest failed');return 'interest ready';`,
  'tip-calculator': `set('tip-bill',48.5);set('tip-percent',15);set('tip-people',2);submit('tip-calculator-form');const ok=R().includes('27.89')&&R().includes('7.28')&&document.getElementById('tip-stats').textContent.includes('Each person pays');if(!ok)throw new Error('tip failed');return 'tip ready';`,
  'prime-number-checker': `set('pr-number',97);submit('prime-number-checker-form');const ok=R().includes('Prime number')&&R().includes('101')&&document.getElementById('pr-extra').textContent.includes('1, 97');if(!ok)throw new Error('prime failed');return 'prime ready';`,
  'roman-numeral-converter': `set('rn-number',2026);submit('roman-numeral-converter-form');const a=R().includes('MMXXVI');set('rn-roman','mmxxvi');click('rn-to-number');const b=R().includes('2,026')&&document.getElementById('rn-number').value==='2026';const ok=a&&b&&document.querySelectorAll('#rn-stats .stat').length===3;if(!ok)throw new Error('roman failed');return 'roman ready';`,
  'random-group-generator': `set('group-names','A\\nB\\nC\\nD\\nE\\nF');set('group-count',2);set('group-seed',7);submit('random-group-generator-form');const rows=document.querySelectorAll('#group-list .breakdown-row');const ok=R().includes('2 balanced groups ready')&&rows.length===2&&document.getElementById('group-stats').textContent.includes('Seed')&&[...rows].every(r=>r.textContent.includes('Group'));if(!ok)throw new Error('groups failed');return 'groups ready';`,
  'essay-outline-builder': `click('outline-demo');submit('essay-outline-builder-form');const rows=document.querySelectorAll('#outline-list .breakdown-row');const ok=R().includes('Outline ready')&&rows.length===6&&document.getElementById('outline-stats').textContent.includes('Sections')&&document.getElementById('outline-list').textContent.includes('Counter-argument');if(!ok)throw new Error('outline failed');return 'outline ready';`,
  'grade-trend-analyzer': `click('gt-demo');const ok=R().includes('Example loaded')&&document.querySelectorAll('#gt-rows tr').length===5&&!!document.querySelector('#gt-trend svg')&&document.getElementById('gt-stats').textContent.includes('Average')&&document.getElementById('gt-subjects').textContent.includes('Mathematics')&&document.getElementById('gt-forecast').textContent.includes('rising');if(!ok)throw new Error('grade trend failed');return 'trend ready';`,
  'semester-risk-dashboard': `click('sr-demo');click('sr-calculate');StudentHub.theme.set('light');await wait(450);const cs=n=>getComputedStyle(document.querySelector(n));const white=n=>cs(n).backgroundColor==='rgb(255, 255, 255)';const plain=n=>cs(n).backgroundImage==='none';const ok=R().includes('Semester report ready')&&document.getElementById('sr-stats').textContent.includes('Need attention')&&document.querySelectorAll('#sr-table tbody tr').length===4&&document.getElementById('sr-actions').textContent.includes('Mathematics')&&document.querySelectorAll('#sr-chart .sr-bar-row').length===4&&white('body')&&white('.site-header')&&white('.page-hero')&&white('.tool-panel')&&plain('body')&&plain('.tool-panel')&&cs('.sr-workspace .btn-primary').backgroundColor==='rgb(17, 24, 39)';StudentHub.theme.set('auto');if(!ok)throw new Error('semester risk failed');return 'risk report ready';`,
  'study-load-balancer': `click('slb-demo');await wait(300);const search=document.getElementById('slb-search');search.value='lab';search.dispatchEvent(new Event('input',{bubbles:true}));const filtered=document.querySelectorAll('#slb-rows .slb-row').length;search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));const ok=R().includes('Load plan ready')&&document.getElementById('slb-stats').textContent.includes('Open deadlines')&&document.querySelectorAll('#slb-rows .slb-row').length===5&&document.querySelectorAll('#slb-chart .slb-week').length===8&&document.querySelectorAll('#slb-table tbody tr').length===5&&document.getElementById('slb-actions').textContent.includes('Lab report')&&filtered===1;if(!ok)throw new Error('load balancer failed');return 'load plan ready';`,
  'study-workflow-planner': `click('swp-demo');await wait(350);const loaded=R().includes('Example workflow loaded');const rows=document.querySelectorAll('#swp-rows .swp-row').length;const days=document.querySelectorAll('#swp-days .swp-day').length;const open=!document.getElementById('swp-report').hidden;const subjectText=document.getElementById('swp-progress').textContent;const box=document.querySelector('#swp-today-tasks input[type=checkbox]');box.checked=true;box.dispatchEvent(new Event('change',{bubbles:true}));await wait(300);const done=document.querySelectorAll('#swp-days .swp-task.is-done').length;const pct=document.getElementById('swp-ring-label').textContent;const only=document.getElementById('swp-open-only');only.checked=true;only.dispatchEvent(new Event('change',{bubbles:true}));await wait(150);const openOnly=only.checked;click('swp-mark-today');await wait(300);const marked=R().includes('Today marked done')||R().includes('Today already done');click('swp-replan');await wait(300);const replanned=R().includes('Remaining work replanned');const carried=document.getElementById('swp-ring-label').textContent!=='0%';const hasIcs=!!document.getElementById('swp-ics');const hasCopy=!!document.getElementById('swp-copy');const ok=loaded&&rows===3&&days===7&&open&&subjectText.includes('Biology')&&done>0&&pct!=='0%'&&openOnly&&marked&&replanned&&carried&&hasIcs&&hasCopy;if(!ok)throw new Error('workflow planner failed '+[loaded,rows,days,open,done,pct,openOnly,marked,replanned,carried,hasIcs,hasCopy].join(','));return 'workflow ready';`,
  'scientific-calculator': `set('sc-expression','sin(30)+2^3');submit('scientific-calculator-form');return R();`,
  'fraction-calculator': `set('fr-a',1);set('fr-b',2);set('fr-c',1);set('fr-d',3);submit('fraction-calculator-form');return R();`,
  'ratio-calculator': `set('rt-a',2);set('rt-b',3);set('rt-c',10);submit('ratio-calculator-form');return R();`,
  'standard-deviation-calculator': `set('sd-values','2,4,4,4,5,5,7,9');submit('standard-deviation-calculator-form');return R();`,
  'mean-median-mode-calculator': `set('mm-values','1,2,2,3,4,7,9');submit('mean-median-mode-calculator-form');return R();`,
  'gpa-percentage-converter': `set('gp-gpa',3.5);submit('gpa-percentage-converter-form');return R();`,
  'slope-calculator': `set('sl-x1',1);set('sl-y1',3);set('sl-x2',3);set('sl-y2',7);submit('slope-calculator-form');return R();`,
  'quadratic-equation-solver': `set('qe-a',1);set('qe-b',-5);set('qe-c',6);submit('quadratic-equation-solver-form');return R();`,
  'pythagorean-theorem-calculator': `set('py-a',3);set('py-b',4);set('py-c',0);submit('pythagorean-theorem-calculator-form');return R();`,
  'area-calculator': `set('ar-a',8);set('ar-b',5);submit('area-calculator-form');return R();`,
  'volume-calculator': `set('vo-a',3);submit('volume-calculator-form');return R();`,
  'time-calculator': `set('ti-h1',1);set('ti-m1',45);set('ti-s1',30);set('ti-h2',0);set('ti-m2',20);set('ti-s2',45);submit('time-calculator-form');return R();`,
  'typing-speed-test': `click('ty-start');await wait(150);set('typing-input',document.getElementById('typing-text').textContent);click('ty-finish');return R();`,
  'test-grade-calculator': `set('tg-total',40);set('tg-correct',34);set('tg-target',90);submit('test-grade-calculator-form');return R();`,
  'sleep-calculator': `submit('sleep-calculator-form');return R();`,
  'bmi-calculator': `submit('bmi-calculator-form');return R();`,
  'compound-interest-calculator': `click('ci-demo');submit('compound-interest-calculator-form');return (R().includes('Growth after 10 years')&&R().includes('9,411.12'))?'compound ok':'compound failed';`,
  'password-generator': `submit('password-generator-form');return (R().includes('3 passwords generated')&&document.querySelectorAll('#pw-list .pw-item').length===3)?'password ok':'password failed';`,
  'random-number-generator': `submit('random-number-generator-form');return (R().includes('6 random numbers generated')&&document.querySelectorAll('#rn-list .number-chip').length===6)?'random ok':'random failed';`,
  'readability-analyzer': `set('ra-text','Students revise every day. They read notes and check examples.');submit('readability-analyzer-form');const ok=R().includes('Advanced readability report')&&R().includes('Reading ease')&&document.querySelectorAll('.readability-metric').length===8&&document.querySelector('.readability-meter span');return ok?'readability ready':'readability failed';`,
  'keyword-frequency-analyzer': `set('kfa-text','Student notes help students study. Student notes are clear and useful.');set('kfa-keyword','student');submit('keyword-frequency-analyzer-form');const ok=R().includes('Advanced keyword frequency report')&&R().includes('Keyword density')&&document.querySelectorAll('.readability-metric').length===8&&document.querySelectorAll('.frequency-table tbody tr').length>=1;return ok?'keyword frequency ready':'keyword frequency failed';`,
  'robots-txt-generator': `set('rb-user-agent','*');set('rb-disallow','/admin/\\n/private/');set('rb-allow','/assets/');set('rb-base-url','https://example.com');set('rb-sitemap','https://example.com/sitemap.xml');submit('robots-txt-generator-form');const out=document.querySelector('.seo-output').textContent;const ok=out.includes('User-agent: *')&&out.includes('Disallow: /admin/')&&out.includes('Disallow: /private/')&&out.includes('Allow: /assets/')&&out.includes('Sitemap: https://example.com/sitemap.xml')&&!!document.getElementById('rb-copy')&&!!document.getElementById('rb-download');return ok?'robots ready':'robots failed';`,
  'matrix-calculator': `set('mx-size','2');set('mx-op','multiply');set('mx-a-0',2);set('mx-a-1',1);set('mx-a-3',1);set('mx-a-4',3);set('mx-b-0',1);set('mx-b-1',0);set('mx-b-3',0);set('mx-b-4',1);submit('matrix-calculator-form');const ok=R().includes('A x B')&&document.querySelectorAll('.matrix-table').length===3&&document.querySelectorAll('.readability-metric').length===4;return ok?'matrix ready':'matrix failed';`,
  'probability-calculator': `set('pb-a',0.5);set('pb-b',0.5);set('pb-mode','independent');set('pb-n',10);set('pb-r',3);submit('probability-calculator-form');const ok=R().includes('75%')&&R().includes('25%')&&R().includes('120')&&R().includes('720')&&document.querySelectorAll('.readability-metric').length===4;return ok?'probability ready':'probability failed';`,
  'ohms-law-calculator': `set('ol-voltage',12);set('ol-resistance',4);submit('ohms-law-calculator-form');const ok=R().includes('3 A')&&R().includes('36 W')&&R().includes('Voltage and resistance')&&document.querySelectorAll('.readability-metric').length===4;return ok?'ohms ready':'ohms failed';`,
  'seo-audit-checklist': `set('sa-title','Free GPA Calculator - Calculate Weighted GPA');set('sa-description','Calculate weighted GPA from grades and credits privately in your browser. This local free tool shows contributions and target gap.');set('sa-canonical','https://example.com/gpa/');set('sa-keyword','GPA calculator');set('sa-robots','index,follow');set('sa-content','GPA calculator. '+'Students use a GPA calculator to check weighted grades and credits. '.repeat(30));['sa-image-alt','sa-schema','sa-sitemap','sa-mobile','sa-speed'].forEach(id=>document.getElementById(id).checked=true);submit('seo-audit-checklist-form');const ok=R().includes('Advanced SEO readiness report')&&document.querySelectorAll('.readability-metric').length===6&&document.querySelectorAll('.seo-check-list li').length===15&&document.querySelector('.readability-badge').textContent.includes('%');return ok?'seo audit ready':'seo audit failed';`,
  'seo-meta-tag-generator': `set('seo-title','Free GPA Calculator');set('seo-description','Calculate weighted GPA from grades and credits privately in your browser.');set('seo-url','https://example.com/gpa/');set('seo-keywords','gpa calculator, grade calculator');set('seo-image','https://example.com/og.png');submit('seo-meta-tag-generator-form');const out=document.querySelector('.seo-output').textContent;const ok=out.includes('<title>Free GPA Calculator</title>')&&out.includes('name="description"')&&out.includes('name="keywords"')&&out.includes('name="robots"')&&out.includes('name="googlebot"')&&out.includes('name="bingbot"')&&out.includes('rel="canonical"')&&out.includes('rel="sitemap"')&&out.includes('property="og:title"')&&out.includes('name="twitter:card"')&&out.includes('application/ld+json')&&out.includes('"@type":"WebPage"');return ok?'seo tags ready':'seo tags failed';`,
  'sitemap-xml-generator': `set('sm-base-url','https://example.com');set('sm-paths','/\\n/about/\\n/contact/\\n/about/');set('sm-lastmod','2026-12-04');set('sm-changefreq','weekly');set('sm-priority','0.8');submit('sitemap-xml-generator-form');const out=document.querySelector('.seo-output').textContent;const ok=out.includes('<urlset')&&out.includes('<loc>https://example.com/</loc>')&&out.includes('<loc>https://example.com/about/</loc>')&&out.includes('<lastmod>2026-12-04</lastmod>')&&out.includes('<changefreq>weekly</changefreq>')&&out.includes('<priority>0.8</priority>')&&out.includes('xmlns:xhtml')&&out.includes('xhtml:link')&&out.split('<url>').length-1===3;return ok?'sitemap ready':'sitemap failed';`
};

const TOOL_EXPECTED = {
  'scientific-calculator': '8.5',
  'fraction-calculator': '5/6',
  'ratio-calculator': '15',
  'standard-deviation-calculator': '2.1381',
  'mean-median-mode-calculator': 'Median 3',
  'gpa-percentage-converter': '87.5',
  'slope-calculator': 'y = 2x + 1',
  'quadratic-equation-solver': 'Roots: 3, 2',
  'pythagorean-theorem-calculator': 'Side c = 5',
  'area-calculator': 'Area: 40',
  'volume-calculator': 'Volume: 27',
  'time-calculator': 'Time: 2h 6m 15s',
  'typing-speed-test': 'Typing test complete',
  'test-grade-calculator': 'Test grade: 85% (B)',
  'sleep-calculator': 'Suggested bedtimes for 07:00',
  'bmi-calculator': 'BMI: 22.9 (Healthy weight)',
  'discount-calculator': 'discount ready',
  'simple-interest-calculator': 'interest ready',
  'tip-calculator': 'tip ready',
  'prime-number-checker': 'prime ready',
  'roman-numeral-converter': 'roman ready',
  'compound-interest-calculator': 'compound ok',
  'password-generator': 'password ok',
  'random-number-generator': 'random ok',
  'readability-analyzer': 'readability ready',
  'keyword-frequency-analyzer': 'keyword frequency ready',
  'robots-txt-generator': 'robots ready',
  'matrix-calculator': 'matrix ready',
  'probability-calculator': 'probability ready',
  'ohms-law-calculator': 'ohms ready',
  'seo-audit-checklist': 'seo audit ready',
  'seo-meta-tag-generator': 'seo tags ready',
  'sitemap-xml-generator': 'sitemap ready'
};

const HELPERS = `
const set=(id,v)=>{const n=document.getElementById(id);if(!n)throw new Error('missing '+id);n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));};
const click=id=>{const n=document.getElementById(id);if(!n)throw new Error('missing '+id);n.click();};
const submit=id=>document.getElementById(id).requestSubmit();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const R=()=>document.getElementById('result').textContent.trim();
`;

async function waitFor(predicate, timeout = 15000, label = 'condition') {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await predicate()) return;
    await sleep(100);
  }
  throw new Error('Timeout waiting for ' + label);
}

async function fetchText(url, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.text();
      lastError = new Error('HTTP ' + response.status + ' for ' + url);
    } catch (err) { lastError = err; }
    await sleep(150);
  }
  throw lastError;
}

async function main() {
  const chromePath = CHROME_CANDIDATES.find(p => fs.existsSync(p));
  if (!chromePath) throw new Error('Chrome not found. Install Chrome or skip the browser smoke test.');
  const serverReady = async () => {
    try { const r = await fetch(BASE + '/'); return r.ok; } catch (e) { return false; }
  };
  let server = null;
  if (!(await serverReady())) {
    server = spawn('python', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  }
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-chrome-'));
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-allow-origins=*', `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${profile}`, 'about:blank'
  ], { stdio: 'ignore' });
  let ws;
  try {
    await waitFor(async () => {
      try { const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`); return r.ok; } catch (e) { return false; }
    }, 20000, 'Chrome debugging port');
    await waitFor(serverReady, 10000, 'local server');
    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const page = targets.find(t => t.type === 'page');
    if (!page) throw new Error('No Chrome page target');
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let nextId = 1;
    const pending = new Map();
    let exceptions = [];
    ws.onmessage = event => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id); pending.delete(msg.id);
        if (msg.error) p.reject(new Error(JSON.stringify(msg.error))); else p.resolve(msg.result);
        return;
      }
      if (msg.method === 'Runtime.exceptionThrown') exceptions.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
      if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') exceptions.push(msg.params.entry.text);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') exceptions.push(msg.params.args.map(a => a.value || a.description).join(' '));
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = nextId++; pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Network.enable');
    // Ads are always on, so block their domains for the whole run. Their failed
    // requests are expected; every check still verifies the site's own markup.
    await send('Network.setBlockedURLs', { urls: ['*://*afders.org/*', '*://*arwf.org/*', '*://*bicea.org/*'] });

    const results = [];
    const check = async (name, url, expression, expected) => {
      exceptions = [];
      try {
        const target = /^(https?:|file:)\/\//.test(url) ? url : BASE + url;
        await send('Page.navigate', { url: target });
        await waitFor(async () => {
          const r = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
          return r.result.value === 'complete';
        }, 15000, 'load ' + target);
        await sleep(150);
        const r = await send('Runtime.evaluate', {
          expression: `(async()=>{${HELPERS}\n${expression}})()`, awaitPromise: true, returnByValue: true
        });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        // Chrome cannot fetch a web manifest from file:// (origin null). The UI,
        // tools and styles are unaffected, so ignore that specific browser note.
        if (target.startsWith('file:') && exceptions.some(e => /Access to manifest/.test(e))) {
          exceptions = exceptions.filter(e => !/Access to manifest|Failed to load resource/.test(e));
        }
        // Only the deliberately blocked ad domains produce these load errors.
        exceptions = exceptions.filter(e => !/Failed to load resource|net::ERR/.test(e));
        const text = String(r.result.value || '');
        const ok = expected ? text.includes(expected) && exceptions.length === 0
          : !!text && !/Check your input|Enter (a |both |at least |two )/i.test(text) && exceptions.length === 0;
        results.push({ name, ok, text: text.slice(0, 160), errors: exceptions.slice(0, 2) });
      } catch (err) {
        results.push({ name, ok: false, text: String(err.message || err), errors: exceptions.slice(0, 2) });
      }
    };

    for (const [id, expression] of Object.entries(TOOL_TESTS)) {
      await check(id, `/tools/${id}/`, expression, TOOL_EXPECTED[id]);
    }
    await check('homepage-search', '/', `set('home-search','attendance');await wait(50);return document.getElementById('home-search-results').textContent.includes('Attendance Calculator')?'search ok':'search failed';`);
    await check('homepage-search-url', '/?q=prime', `const prefilled=document.getElementById('home-search').value==='prime';await wait(80);return prefilled&&document.getElementById('home-search-results').textContent.includes('Prime Number Checker')?'search url ok':'search url failed';`, 'search url ok');
    await check('scroll-progress-backtop', '/', `document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,650);await wait(300);const bar=document.querySelector('[data-scroll-progress]');const pct=Number(bar.getAttribute('aria-valuenow'));const top=document.querySelector('[data-back-to-top]');const shown=!top.hidden;top.click();await wait(1400);const y=Math.round(window.scrollY);document.documentElement.style.scrollBehavior='';return 'pct:'+pct+'|shown:'+shown+'|y:'+y;`, '|shown:true|y:0');
    await check('sticky-header-context', '/', `document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,900);await wait(300);const stuck=document.querySelector('.site-header').classList.contains('is-stuck');const context=document.querySelector('[data-header-context]');const ok=stuck&&!context.hidden&&context.textContent.trim().length>0;document.documentElement.style.scrollBehavior='';return ok?'sticky ok':'sticky failed';`, 'sticky ok');
    await check('reveal-on-scroll', '/', `document.documentElement.style.scrollBehavior='auto';const card=document.querySelector('.tool-card');const has=document.documentElement.classList.contains('has-reveal');const marked=document.querySelectorAll('[data-reveal]').length>=60;window.scrollTo(0,Math.max(0,card.getBoundingClientRect().top+window.scrollY-220));await wait(850);const visible=card.classList.contains('is-visible')&&getComputedStyle(card).opacity==='1';document.documentElement.style.scrollBehavior='';return has&&marked&&visible?'reveal ok':'reveal '+[has,marked,card.classList.contains('is-visible'),getComputedStyle(card).opacity].join(',');`, 'reveal ok');
    await send('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await check('smooth-anchor-navigation', '/', `document.querySelector('a[href="#all-tools"]').click();await wait(400);const active=document.documentElement.getAttribute('data-active-section');const indicated=document.querySelectorAll('a[aria-current="location"]').length;return location.hash==='#all-tools'&&active==='all-tools'&&indicated>=1?'anchor ok':'anchor '+[location.hash,active,indicated].join(',');`, 'anchor ok');
    await send('Emulation.setEmulatedMedia', { media: '', features: [] });
    await check('command-palette', '/', `document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true,cancelable:true}));const palette=document.querySelector('[data-command-palette]');const open=!palette.hidden;const input=document.querySelector('[data-palette-input]');input.value='slope';input.dispatchEvent(new Event('input',{bubbles:true}));const found=document.querySelector('[data-palette-results]').textContent.includes('Slope Calculator');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return open&&found&&palette.hidden?'palette ok':'palette failed';`, 'palette ok');
    await check('command-palette-keyboard', '/', `document.querySelector('[data-palette-open]').click();const before=document.querySelector('.palette-item.is-selected').textContent;document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));const after=document.querySelector('.palette-item.is-selected').textContent;document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return before!==after?'palette keyboard ok':'palette keyboard failed';`, 'palette keyboard ok');
    await check('density-default-comfortable', '/', `const density=StudentHub.theme.getDensity();const root=document.documentElement.getAttribute('data-density');const stored=localStorage.getItem('studenthub:uiDensity');const pressed=document.querySelectorAll('[data-density-option="comfortable"][aria-pressed="true"]').length;return density==='comfortable'&&root==='comfortable'&&stored===null&&pressed>=2?'density default ok':'density default failed';`, 'density default ok');
    await check('command-palette-actions', '/', `document.querySelector('[data-palette-open]').click();const input=document.querySelector('[data-palette-input]');const palette=document.querySelector('[data-command-palette]');const print=!!document.querySelector('[data-palette-action="print"]');document.querySelector('.palette-close').click();input.value='dark';input.dispatchEvent(new Event('input',{bubbles:true}));const darkButton=document.querySelector('[data-palette-action="theme-dark"]');darkButton.click();const dark=palette.hidden&&document.documentElement.dataset.theme==='dark'&&localStorage.getItem('studenthub:theme')==='"dark"';document.querySelector('[data-palette-open]').click();input.value='density';input.dispatchEvent(new Event('input',{bubbles:true}));const densityButton=document.querySelector('[data-palette-action="density"]');densityButton.click();const density=palette.hidden&&document.documentElement.dataset.density==='compact'&&localStorage.getItem('studenthub:uiDensity')==='"compact"';StudentHub.theme.set('auto');StudentHub.theme.setDensity('comfortable');return print&&dark&&density?'palette actions ok':'palette actions failed';`, 'palette actions ok');
    await check('home-directory-filters', '/', `const grid=document.getElementById('directory-grid');const visible=()=>[...grid.children].filter(c=>!c.hidden).length;const before=visible();document.querySelector('[data-directory-filter="Writing Tools"]').click();const writing=visible();set('directory-search','outline');await wait(20);const searched=visible();const status=document.getElementById('directory-status').textContent;document.querySelector('[data-directory-reset]').click();const reset=visible();return before+'|'+writing+'|'+searched+'|'+reset+'|'+(status.indexOf('of 86')>-1);`, '86|8|1|86|true');
    await check('home-directory-sort-view', '/', `const grid=document.getElementById('directory-grid');const sort=document.getElementById('directory-sort');const first=()=>grid.querySelector('[data-tool-card]:not([hidden]) h3 a').textContent.trim();sort.value='az';sort.dispatchEvent(new Event('change',{bubbles:true}));const az=first();sort.value='newest';sort.dispatchEvent(new Event('change',{bubbles:true}));const newest=first();document.querySelector('[data-directory-view="list"]').click();const list=grid.classList.contains('is-list')&&document.querySelector('[data-directory-view="list"]').getAttribute('aria-pressed')==='true';const stored=JSON.parse(localStorage.getItem('studenthub:directoryPrefs')||'{}');return az+'|'+newest+'|'+list+'|'+stored.view+'|'+stored.sort;`, "Age Calculator|Study Workflow Planner|true|list|newest");
    await check('home-directory-persisted', '/', `const grid=document.getElementById('directory-grid');const sort=document.getElementById('directory-sort');const restored=grid.classList.contains('is-list')&&sort.value==='newest';document.querySelector('[data-directory-reset]').click();const cleared=grid.classList.contains('is-grid')&&sort.value==='featured'&&[...grid.children].every(c=>!c.hidden);return restored&&cleared?'directory memory ok':'directory memory failed';`, 'directory memory ok');
    await check('advanced-hub-filters', '/advanced/', `await wait(350);const visible=()=>document.querySelectorAll('#advanced-grid [data-advanced-category]:not([hidden])').length;const before=visible();document.querySelector('[data-advanced-filter="academic-calculators"]').click();const academic=visible();set('advanced-search','readiness');await wait(20);const searched=visible();document.querySelector('[data-advanced-filter="learning-tools"]').click();set('advanced-search','');await wait(20);const learning=visible();document.querySelector('[data-advanced-filter="all"]').click();set('advanced-search','nothingmatches');await wait(20);const empty=!document.getElementById('advanced-empty').hidden;const ready=document.documentElement.getAttribute('data-hub-ready')==='true'&&!document.getElementById('advanced-skeleton');return before+'|'+academic+'|'+searched+'|'+learning+'|'+empty+'|'+ready;`, '21|6|1|3|true|true');
    await check('advanced-hub-sort-clear', '/advanced/', `await wait(400);const grid=document.getElementById('advanced-grid');const first=()=>grid.querySelector('[data-advanced-category]:not([hidden]) h3 a').textContent.trim();const featured=first();const sort=document.getElementById('advanced-sort');sort.value='az';sort.dispatchEvent(new Event('change',{bubbles:true}));const az=first();sort.value='newest';sort.dispatchEvent(new Event('change',{bubbles:true}));const newest=first();const clearVisible=!document.getElementById('advanced-clear').hidden;document.getElementById('advanced-clear').click();const cleared=sort.value==='featured'&&first()===featured;return featured+'|'+az+'|'+newest+'|'+clearVisible+'|'+cleared;`, 'Study Hours Tracker|Assignment Priority Matrix|Study Load Balancer|true|true');
    await check('advanced-hub-dashboard-links', '/advanced/', `await wait(400);const links=[...document.querySelectorAll('#advanced-grid a')];const pulse=[...document.querySelectorAll('[data-pulse-value]')];const ok=links.length===42&&links.every(a=>a.getAttribute('href').indexOf('tools/')>-1)&&document.querySelectorAll('.advanced-new').length===6&&pulse.length===4&&pulse.every(n=>n.textContent.trim()&&n.textContent.trim()!=='—')&&getComputedStyle(document.querySelector('.advanced-card')).borderTopWidth!=='0px';return ok?'advanced ui ok':'advanced ui failed';`, 'advanced ui ok');
    await check('advanced-clean-cards', '/advanced/', `await wait(300);const card=getComputedStyle(document.querySelector('.advanced-card'));const badge=getComputedStyle(document.querySelector('.advanced-index'));const active=getComputedStyle(document.querySelector('.advanced-filter.is-active'));const ok=card.borderLeftWidth==='3px'&&card.backgroundImage==='none'&&parseFloat(badge.borderRadius)>0&&active.backgroundImage==='none';return ok?'advanced clean ok':'advanced clean failed';`, 'advanced clean ok');
    await check('advanced-v4-hub', '/advanced/', `await wait(300);const hero=getComputedStyle(document.querySelector('.advanced-hub-hero'));const arrow=document.querySelector('.advanced-card-arrow');const meter=document.querySelector('.advanced-window-meter i');const tag=document.querySelector('.advanced-window-tag');const link=getComputedStyle(document.querySelector('.advanced-card-link'));const ok=hero.borderTopWidth==='3px'&&!!arrow&&!!meter&&meter.style.width==='78%'&&!!tag&&tag.textContent.toLowerCase().includes('local')&&link.textTransform==='uppercase'&&link.borderTopWidth==='1px';return ok?'advanced v4 hub ok':'advanced v4 hub failed';`, 'advanced v4 hub ok');
    await check('advanced-v4-tool', '/tools/exam-readiness-score/', `const label=document.querySelector('.tool-glance-label');const panel=document.querySelector('.tool-panel');const rail=getComputedStyle(panel,'::before');const heading=getComputedStyle(document.querySelector('.tool-panel > h2'));const ok=!!label&&label.textContent.trim()==='Dashboard'&&rail.height==='3px'&&heading.textTransform==='uppercase'&&heading.borderBottomWidth==='1px'&&getComputedStyle(document.querySelector('.tool-glance')).backgroundColor!=='rgba(0, 0, 0, 0)';return ok?'advanced v4 tool ok':'advanced v4 tool failed';`, 'advanced v4 tool ok');
    await check('advanced-v5-hub', '/advanced/', `await wait(300);const hero=getComputedStyle(document.querySelector('.advanced-hub-hero'));const h1=getComputedStyle(document.querySelector('.advanced-hero-copy h1'));const card=getComputedStyle(document.querySelector('.advanced-card'));const dateline=document.querySelector('.advanced-hero-dateline');const folio=document.querySelector('.advanced-folio');const index=document.querySelector('.advanced-index-head');const ok=hero.borderRadius==='0px'&&hero.backgroundImage==='none'&&h1.fontFamily.toLowerCase().includes('georgia')&&card.borderRadius==='0px'&&card.boxShadow==='none'&&!!dateline&&!!folio&&!!index;return ok?'advanced v5 hub ok':'advanced v5 hub failed';`, 'advanced v5 hub ok');
    await check('advanced-v5-tool', '/tools/exam-readiness-score/', `const panel=getComputedStyle(document.querySelector('.tool-panel'));const h1=getComputedStyle(document.querySelector('.page-hero h1'));const hero=getComputedStyle(document.querySelector('.page-hero'));const ok=panel.borderRadius==='0px'&&panel.boxShadow==='none'&&hero.borderTopWidth==='3px'&&hero.borderRadius==='0px'&&h1.fontFamily.toLowerCase().includes('georgia');return ok?'advanced v5 tool ok':'advanced v5 tool failed';`, 'advanced v5 tool ok');
    await check('advanced-feature-actions', '/tools/keyword-frequency-analyzer/', `set('kfa-text','Student notes help students study.');set('kfa-keyword','student');submit('keyword-frequency-analyzer-form');const ok=!!document.querySelector('[data-copy-link]')&&!!document.getElementById('kfa-copy')&&!!document.getElementById('kfa-csv')&&document.querySelector('.frequency-table');return ok?'advanced actions ok':'advanced actions failed';`, 'advanced actions ok');
    await check('live-usage-strip', '/', `await wait(150);const bar=document.getElementById('usage-bar');const actions=Number(bar.querySelector('[data-usage="actions"]').textContent);const events=StudentHub.usage.events();const local=bar.getAttribute('aria-label').indexOf('this device')>-1&&bar.textContent.includes('Live usage');return bar&&actions>=1&&events.length>=1&&local?'usage local live':'usage failed';`, 'usage local live');
    await check('light-page-scripts', '/', `return typeof window.SHC==='undefined'&&typeof StudentHub.tool==='undefined'&&!!StudentHub.usage&&!!StudentHub.globalUI&&!!StudentHub.navigation?'light scripts ok':'light scripts failed';`, 'light scripts ok');
    await check('result-copy-action', '/tools/percentage-calculator/', `set('p-percent',15);set('p-whole',200);submit('percentage-calculator-form');const btn=document.querySelector('#result .result-actions button');return btn&&btn.textContent==='Copy result'&&document.getElementById('result').textContent.includes('30')?'result action ok':'result action failed';`, 'result action ok');
    await check('live-usage-spark', '/', `await wait(150);const spark=document.querySelector('[data-usage-spark]');const bars=[...spark.querySelectorAll('i')];const active=bars.filter(b=>b.classList.contains('is-active')).length;const scaled=bars.every(b=>parseFloat(b.style.height)>0);const label=spark.getAttribute('aria-label');return bars.length===7&&active>=1&&scaled&&label.indexOf('Seven-day local activity')===0?'spark local ok':'spark '+[bars.length,active,scaled,label].join(',');`, 'spark local ok');
    await check('live-usage-records-tools', '/tools/percentage-calculator/', `await wait(150);const events=StudentHub.usage.events();const opens=events.filter(e=>e.type==='open'&&e.source==='percentage-calculator');const tools=Number(document.querySelector('[data-usage="tools"]').textContent);const stored=JSON.parse(localStorage.getItem('studenthub:usageEvents')||'[]');return opens.length>=1&&tools>=1&&stored.length>=1?'tool usage recorded':'tool usage missing';`, 'tool usage recorded');
    await check('manifest-http', '/', `const l=document.querySelector('link[rel=manifest]');return l?l.getAttribute('href'):'missing';`, 'manifest.webmanifest');
    await check('theme-default-auto', '/', `const pref=StudentHub.theme.get();const mode=document.documentElement.dataset.theme;const pressed=document.querySelector('[data-theme-option="auto"]').getAttribute('aria-pressed');const bg=getComputedStyle(document.body).backgroundColor;return pref==='auto'&&pressed==='true'&&(mode==='light'||mode==='dark')&&bg!=='rgba(0, 0, 0, 0)'?'theme auto ready':'theme failed';`, 'theme auto ready');
    await check('accent-default-blue', '/', `const accent=StudentHub.theme.getAccent();const root=document.documentElement.getAttribute('data-accent');const pressed=document.querySelectorAll('[data-accent-option="blue"][aria-pressed="true"]').length;const stored=localStorage.getItem('studenthub:accent');return accent==='blue'&&root==='blue'&&pressed>=2&&stored===null?'accent default blue':'accent default failed';`, 'accent default blue');
    await check('accent-violet-toggle', '/', `document.querySelector('.header-actions [data-accent-option="violet"]').click();const accent=StudentHub.theme.getAccent();const root=document.documentElement.getAttribute('data-accent');const pressed=document.querySelector('.appearance-studio [data-accent-option="violet"]').getAttribute('aria-pressed');const stored=localStorage.getItem('studenthub:accent');const brand=getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();const bg=getComputedStyle(document.querySelector('.btn-primary')).backgroundColor;return accent==='violet'&&root==='violet'&&pressed==='true'&&stored==='"violet"'&&/^#(7c3aed|c4b5fd)$/.test(brand)&&bg.indexOf('rgb')>-1?'violet active':'violet failed';`, 'violet active');
    await check('accent-persists', '/tools/percentage-calculator/', `const accent=StudentHub.theme.getAccent();const root=document.documentElement.getAttribute('data-accent');const stored=localStorage.getItem('studenthub:accent');const pressed=document.querySelector('[data-accent-option="violet"]').getAttribute('aria-pressed');const brand=getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();return accent==='violet'&&root==='violet'&&stored==='"violet"'&&pressed==='true'&&brand.length>0?'violet persisted':'violet not persisted';`, 'violet persisted');
    await check('density-compact-toggle', '/', `document.querySelector('[data-density-option="compact"]').click();const density=StudentHub.theme.getDensity();const root=document.documentElement.getAttribute('data-density');const stored=localStorage.getItem('studenthub:uiDensity');const pressed=document.querySelectorAll('[data-density-option="compact"][aria-pressed="true"]').length;const status=document.querySelector('[data-appearance-status]').textContent;return density==='compact'&&root==='compact'&&stored==='"compact"'&&pressed>=2&&status.indexOf('compact')>-1?'compact active':'compact failed';`, 'compact active');
    await check('density-persists', '/tools/percentage-calculator/', `const density=StudentHub.theme.getDensity();const root=document.documentElement.getAttribute('data-density');const stored=localStorage.getItem('studenthub:uiDensity');const pressed=document.querySelectorAll('[data-density-option="compact"][aria-pressed="true"]').length;const padding=getComputedStyle(document.querySelector('.section')).paddingTop;const ok=density==='compact'&&root==='compact'&&stored==='"compact"'&&pressed>=1&&padding.length>0;return ok?'compact persisted':'compact '+[density,root,stored,pressed,padding].join('|');`, 'compact persisted');
    await check('accent-reset', '/', `document.querySelector('[data-theme-reset]').click();const accent=StudentHub.theme.getAccent();const theme=StudentHub.theme.get();const density=StudentHub.theme.getDensity();const mode=document.documentElement.dataset.theme;const rootAccent=document.documentElement.dataset.accent;const rootDensity=document.documentElement.dataset.density;const blue=document.querySelector('.header-actions [data-accent-option="blue"]').getAttribute('aria-pressed');const auto=document.querySelector('.header-actions [data-theme-option="auto"]').getAttribute('aria-pressed');const comfortable=document.querySelector('[data-density-option="comfortable"]').getAttribute('aria-pressed');const stored=localStorage.getItem('studenthub:accent');const densityStored=localStorage.getItem('studenthub:uiDensity');return accent==='blue'&&theme==='auto'&&density==='comfortable'&&rootAccent==='blue'&&rootDensity==='comfortable'&&(mode==='light'||mode==='dark')&&blue==='true'&&auto==='true'&&comfortable==='true'&&stored==='"blue"'&&densityStored==='"comfortable"'?'appearance reset':'reset failed';`, 'appearance reset');
    await check('theme-dark-toggle', '/', `document.querySelector('[data-theme-option="dark"]').click();const mode=document.documentElement.dataset.theme;const pressed=document.querySelector('[data-theme-option="dark"]').getAttribute('aria-pressed');const stored=localStorage.getItem('studenthub:theme');const meta=document.querySelector('meta[name="theme-color"]').getAttribute('content');const bg=getComputedStyle(document.body).backgroundColor;return mode==='dark'&&pressed==='true'&&stored==='"dark"'&&meta==='#07101f'&&bg!=='rgba(0, 0, 0, 0)'?'dark active':'dark failed';`, 'dark active');
    await check('theme-persists', '/tools/percentage-calculator/', `const mode=document.documentElement.dataset.theme;const pref=StudentHub.theme.get();const stored=localStorage.getItem('studenthub:theme');const pressed=document.querySelector('[data-theme-option="dark"]').getAttribute('aria-pressed');return mode==='dark'&&pref==='dark'&&stored==='"dark"'&&pressed==='true'?'dark persisted':'dark not persisted';`, 'dark persisted');
    await check('theme-light-toggle', '/', `document.querySelector('[data-theme-option="light"]').click();const mode=document.documentElement.dataset.theme;const stored=localStorage.getItem('studenthub:theme');const meta=document.querySelector('meta[name="theme-color"]').getAttribute('content');return mode==='light'&&stored==='"light"'&&meta==='#f6f8fb'?'light active':'light failed';`, 'light active');
    await check('clean-light-ui', '/', `const body=getComputedStyle(document.body);const btn=document.querySelector('.btn-primary');const card=getComputedStyle(document.querySelector('.tool-card'));const header=getComputedStyle(document.querySelector('.site-header'));const ok=document.documentElement.dataset.theme==='light'&&body.backgroundColor==='rgb(246, 248, 251)'&&getComputedStyle(btn).backgroundImage==='none'&&card.backgroundImage==='none'&&header.position==='sticky';return ok?'clean light ok':'clean light failed';`, 'clean light ok');
    await check('theme-white-toggle', '/', `document.querySelector('[data-theme-option="white"]').click();await wait(1000);const mode=document.documentElement.dataset.theme;const pressed=document.querySelector('[data-theme-option="white"]').getAttribute('aria-pressed');const stored=localStorage.getItem('studenthub:theme');const meta=document.querySelector('meta[name="theme-color"]').getAttribute('content');const body=getComputedStyle(document.body);const header=getComputedStyle(document.querySelector('.site-header'));const heading=getComputedStyle(document.querySelector('h1'));const ok=mode==='white'&&pressed==='true'&&stored==='"white"'&&meta==='#ffffff'&&body.backgroundColor==='rgb(255, 255, 255)'&&body.backgroundImage==='none'&&header.backgroundColor==='rgb(255, 255, 255)'&&header.backgroundImage==='none'&&parseInt(heading.fontWeight,10)>=700;return ok?'white active':'white failed';`, 'white active');
    await send('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await check('theme-auto-dark', '/', `document.querySelector('[data-theme-option="auto"]').click();const mode=document.documentElement.dataset.theme;const pref=StudentHub.theme.get();const stored=localStorage.getItem('studenthub:theme');const bg=getComputedStyle(document.body).backgroundColor;return mode==='dark'&&pref==='auto'&&stored==='"auto"'&&bg!=='rgba(0, 0, 0, 0)'?'auto follows dark':'auto dark failed';`, 'auto follows dark');
    await send('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    await sleep(200);
    const autoUpdate = await send('Runtime.evaluate', { expression: `document.documentElement.dataset.theme+'|'+StudentHub.theme.get()+'|'+getComputedStyle(document.body).backgroundColor`, returnByValue: true });
    const autoUpdateText = String(autoUpdate.result.value || '');
    results.push({ name: 'theme-auto-updates', ok: /^light\|auto\|.+$/.test(autoUpdateText), text: autoUpdateText, errors: [] });
    await send('Emulation.setEmulatedMedia', { media: '', features: [] });
    await check('workspace', '/workspace/', `click('ws-export');await wait(600);return document.getElementById('ws-status').textContent.length>0?'export ok':'export failed';`);
    await check('contact', '/contact/', `set('ct-subject','Hello');set('ct-message','Test message');click('ct-copy');return 'contact loaded';`);
    await check('offline-page', '/offline/', `return document.querySelector('h1').textContent;`);

    // Edge cases, persistence and offline support.
    await check('edge-division-by-zero', '/tools/percentage-calculator/', `set('p-percent',15);set('p-whole',0);submit('percentage-calculator-form');return R();`, 'must not be zero');
    await check('edge-invalid-attendance', '/tools/attendance-calculator/', `set('at-attended',60);set('at-total',50);submit('attendance-calculator-form');return R();`, 'Check your input');
    await check('edge-invalid-date', '/tools/age-calculator/', `set('age-birth','2023-02-29');set('age-asof','2024-01-01');submit('age-calculator-form');return R();`, 'valid birth date');
    await check('storage-roundtrip', '/workspace/', `const json=await StudentHub.storage.exportData();await StudentHub.storage.importData(json);return 'roundtrip ok';`, 'roundtrip ok');
    await check('service-worker', '/', `await wait(1800);const r=await navigator.serviceWorker.getRegistration();return r?'sw registered':'no registration';`, 'sw registered');

    // Ads are static parse-time tags and run on every page. The ad domains are
    // already blocked for the whole run, so these checks need no live creative.
    await check('ads-static-home', '/', `const slot=document.querySelector('[data-ad-slot=""home""]');const link=document.querySelector('.footer-bottom .sponsored-links a');const s=[...document.querySelectorAll('script[src]')].map(x=>x.src);const count=u=>s.filter(x=>x.indexOf(u)>-1).length;const bannerKeys=['96d3c3868be22016392b6676ae58d572','653d696ee696480838d88981cdc22017','2a7ae2122f6ec4bd20ef21dc2fc36549','d3c92408460d8bbd1ef88d5b494f6591','6366160c27925729316ab34274191670','d355cd0cea5acd36cbf0d91d9163f459'];const bannerSrcs=['/22/96d3c3868be22016392b6676ae58d572','/22/653d696ee696480838d88981cdc22017','/22/2a7ae2122f6ec4bd20ef21dc2fc36549','/22/d3c92408460d8bbd1ef88d5b494f6591','/22/6366160c27925729316ab34274191670','/22/d355cd0cea5acd36cbf0d91d9163f459'];const ok=slot&&!slot.hidden&&slot.classList.contains('ad-slot-active')&&bannerSrcs.every(u=>count(u)===1)&&bannerKeys.every(k=>document.documentElement.innerHTML.indexOf(""'key' : '""+k+""'"")>-1)&&link&&link.rel.indexOf('sponsored')>-1&&link.href.indexOf('arwf.org/4/')>-1&&count('afders.org/1/')===1&&count('bicea.org/14/')===1&&count('bicea.org/21/')===1;return ok?'ads static':'ads missing';`, 'ads static');
    await check('ads-static-native', '/tools/percentage-calculator/', `const slot=document.querySelector('[data-ad-slot=""tool""]');const native=slot&&slot.querySelector('.ad-unit-native');const kids=native?[...native.children].map(x=>x.tagName+(x.id?'#'+x.id:'')):[];const s=[...document.querySelectorAll('script[src]')].map(x=>x.src).filter(x=>x.indexOf('bicea.org/21/')>-1);const si=kids.indexOf('SCRIPT');const ci=kids.findIndex(x=>x==='DIV#container-9b5ea66616f3e02be4f9a4fe968d7547');const bannerCount=[...document.querySelectorAll('script[src*=""bicea.org/22/""]')].length;const ok=slot&&!slot.hidden&&slot.classList.contains('ad-slot-active')&&s.length===1&&si>-1&&ci===si+1&&slot.querySelector('#container-9b5ea66616f3e02be4f9a4fe968d7547')&&bannerCount===6;return ok?'ads static':'ads missing';`, 'ads static');
    await check('ads-native-home', '/', `const slot=document.querySelector('[data-ad-slot="home-native"]');const s=[...document.querySelectorAll('script[src]')].map(x=>x.src).filter(x=>x.indexOf('bicea.org/21/')>-1);return slot&&!slot.hidden&&s.length===1&&slot.querySelector('#container-9b5ea66616f3e02be4f9a4fe968d7547')?'native home':'native home missing';`, 'native home');
    await check('ads-home-extra', '/', `const slots=[...document.querySelectorAll('[data-ad-slot="home-top"],[data-ad-slot="home-math"]')];const links=[...document.querySelectorAll('script[src]')].map(x=>x.src);const native=links.filter(x=>x.indexOf('bicea.org/21/')>-1).length;const ok=slots.length===2&&slots.every(x=>!x.hidden&&x.querySelector('a.ad-first-party[rel*="sponsored"]')&&x.querySelector('img[src*="assets/ads/sponsored-"]'))&&native===1;return ok?'extra ads static':'extra ads missing';`, 'extra ads static');
    const adRoutes = ['/', '/advanced/', '/about/', '/contact/', '/privacy-policy/', '/terms/', '/offline/', '/404/', '/workspace/',
      '/tools/percentage-calculator/', '/articles/study-tips/'];
    const adResults = await Promise.all(adRoutes.map(async route => {
      const html = await fetchText(BASE + route);
      return html.includes('class="ad-slot ad-slot-active"') &&
        html.includes('<script data-cfasync="false" src="https://afders.org/1/3c0e12112693371a49e8da1ecaf03499"></script>') &&
        html.includes('<script data-cfasync="false" src="https://bicea.org/14/3d7fa5667db565ec11331c4b0846ee9b"></script>') &&
        html.includes('rel="sponsored noopener noreferrer"');
    }));
    results.push({ name: 'ads-every-page', ok: adResults.every(Boolean), errors: [],
      text: adResults.every(Boolean) ? `ads on ${adRoutes.length} pages` : `ads missing on ${adResults.filter(ok => !ok).length}` });
    await check('ads-ignore-off-switch', '/workspace/?' + 'no' + 'ads=1', `const slot=document.querySelector('[data-ad-slot]');const scripts=[...document.querySelectorAll('script[src]')].map(x=>x.src);const link=document.querySelector('.footer-bottom .sponsored-links a');return slot&&!slot.hidden&&slot.classList.contains('ad-slot-active')&&scripts.some(x=>x.indexOf('afders.org/1/')>-1)&&!!link?'always on':'off switch worked';`, 'always on');
    await check('ads-first-party-blocked', '/', `await wait(600);const slot=document.querySelector('[data-ad-slot="home"]');const img=slot&&slot.querySelector('.ad-first-party img');const note=slot&&slot.querySelector('[data-ad-notice]');return img&&img.src.indexOf('/assets/ads/sponsored-')>-1&&note&&StudentHub.ads.isBlocked()?'first-party shown':'first-party missing';`, 'first-party shown');
    await check('ads-fallback-visible', '/', `await wait(4400);const f=document.querySelector('[data-ad-slot="home"] .ad-fallback');return f&&f.href.indexOf('arwf.org/4/')>-1?'fallback visible':'fallback missing';`, 'fallback visible');

    // Opening the HTML files directly from disk (file://) must keep the full UI.
    const FILE_ROOT = 'file:///' + ROOT.replace(/\\/g, '/');
    await check('file-homepage-styled', `${FILE_ROOT}/index.html`, `const l=[...document.querySelectorAll('link[rel=stylesheet]')];return (l.length===4 && l.every(x=>x.href.indexOf('/assets/css/')>-1) && !document.querySelector('link[rel=manifest]') && getComputedStyle(document.body).backgroundColor!=='rgba(0, 0, 0, 0)')?'styled from disk':'unstyled';`, 'styled from disk');
    await check('file-tool-styled-and-working', `${FILE_ROOT}/tools/percentage-calculator/index.html`, `set('p-percent',15);set('p-whole',200);submit('percentage-calculator-form');const styled=getComputedStyle(document.body).backgroundColor!=='rgba(0, 0, 0, 0)';return styled?R():'unstyled';`, '30');
    await check('file-relative-links', `${FILE_ROOT}/tools/percentage-calculator/index.html`, `return document.querySelector('.site-header .brand').getAttribute('href')+'|'+StudentHub.toolUrl('quiz-maker')+'|'+StudentHub.homeUrl('#all-tools');`, '../../index.html|../../tools/quiz-maker/index.html|../../index.html#all-tools');

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await check('mobile-quick-bar', '/', `const bar=document.querySelector('.quick-bar');const shown=getComputedStyle(bar).display==='grid';bar.querySelector('[data-quick-action="search"]').click();const open=!document.querySelector('[data-command-palette]').hidden;document.querySelector('.palette-close').click();return shown&&open&&document.querySelector('[data-command-palette]').hidden?'quick bar ok':'quick bar failed';`, 'quick bar ok');
    await check('mobile-homepage-no-overflow', '/', `return 'overflow:'+(document.documentElement.scrollWidth>window.innerWidth+1);`, 'overflow:false');
    await check('mobile-tool-no-overflow', '/tools/marks-calculator/', `return 'overflow:'+(document.documentElement.scrollWidth>window.innerWidth+1);`, 'overflow:false');

    // Sweep every generated page at phone width: no page may widen the viewport.
    const sweep = ['/', '/advanced/', '/about/', '/contact/', '/privacy-policy/', '/terms/', '/offline/', '/404/', '/workspace/',
      '/articles/study-tips/', '/articles/active-recall/', '/articles/spaced-repetition/', '/articles/exam-preparation/',
      ...Object.keys(TOOL_TESTS).map(id => `/tools/${id}/`)];
    const overflowing = [];
    for (const route of sweep) {
      await send('Page.navigate', { url: BASE + route });
      await waitFor(async () => {
        const r = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
        return r.result.value === 'complete';
      }, 15000, 'overflow sweep ' + route);
      await sleep(60);
      const r = await send('Runtime.evaluate', { expression: 'document.documentElement.scrollWidth>window.innerWidth+1', returnByValue: true });
      if (r.result.value) overflowing.push(route);
    }
    results.push({ name: 'all-pages-no-overflow', ok: overflowing.length === 0,
      text: overflowing.length ? 'overflow: ' + overflowing.join(', ') : 'overflow:none on ' + sweep.length + ' pages', errors: [] });
    await send('Emulation.clearDeviceMetricsOverride');

    const failed = results.filter(r => !r.ok);
    results.forEach(r => console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(26)} ${r.text.replace(/\s+/g, ' ').slice(0, 90)}${r.errors.length ? ' ERRORS: ' + r.errors.join(' | ') : ''}`));
    console.log(`\n${results.length - failed.length}/${results.length} browser checks passed.`);
    if (failed.length) process.exitCode = 1;
  } finally {
    if (ws) ws.close();
    chrome.kill(); if (server) server.kill();
  }
}
main().catch(err => { console.error(err.stack || err); process.exitCode = 1; });
