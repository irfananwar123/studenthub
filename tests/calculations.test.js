'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../assets/js/calculations.js');

const near = (actual, expected, dp = 4) => {
  assert.equal(typeof actual, 'number', `expected a number, got ${actual}`);
  assert.ok(Math.abs(actual - expected) < Math.pow(10, -dp) / 2, `${actual} is not near ${expected}`);
};

test('percentage: amount, part of whole, change and reverse', () => {
  near(C.percentAmount(15, 200), 30);
  near(C.percentAmount(12.5, 80), 10);
  near(C.percentOf(15, 200), 7.5);
  near(C.percentOf(3, 8), 37.5);
  near(C.percentChange(50, 60), 20);
  near(C.percentChange(60, 50), -16.6666667, 6);
  near(C.originalFromPercent(120, 20), 600);
  assert.equal(C.percentOf(10, 0), null);
  assert.equal(C.percentChange(0, 10), null);
  assert.equal(C.originalFromPercent(10, 0), null);
});

test('weighted averages: CGPA and GPA examples', () => {
  const cgpa = C.weightedAverage([
    { value: 3.7, weight: 4 }, { value: 3.0, weight: 3 }, { value: 4.0, weight: 2 }
  ]);
  near(cgpa, 31.8 / 9, 6);
  near(C.weightedAverage([{ value: 4.0, weight: 3 }, { value: 3.0, weight: 4 }]), 24 / 7, 6);
  assert.equal(C.weightedAverage([{ value: 4, weight: 0 }]), null);
  assert.equal(C.weightedAverage([]), null);
});

test('grade boundaries respect custom scale', () => {
  const scale = [{ min: 90, label: 'A+' }, { min: 80, label: 'A' }, { min: 70, label: 'B+' }, { min: 0, label: 'F' }];
  assert.equal(C.gradeFromPercent(89.99, scale), 'A');
  assert.equal(C.gradeFromPercent(90, scale), 'A+');
  assert.equal(C.gradeFromPercent(65, scale), 'F');
  assert.equal(C.gradeFromPercent(Infinity, scale), null);
});

test('marks summary: total, overall and average differ correctly', () => {
  const r = C.marksSummary([
    { subject: 'Math', marks: 85, max: 100 },
    { subject: 'Science', marks: 72, max: 80 }
  ]);
  assert.equal(r.obtained, 157);
  assert.equal(r.maximum, 180);
  near(r.percent, 157 / 180 * 100, 6);
  near(r.averagePercent, 87.5, 6);
  assert.equal(C.marksSummary([{ subject: 'Bad', marks: 5, max: 0 }]), null);
});

test('attendance: below and above target, zero and invalid values', () => {
  const ok = C.attendance(42, 50, 75);
  assert.equal(ok.achieved, true);
  near(ok.percent, 84, 6);
  assert.equal(ok.maxMissed, 8);
  const low = C.attendance(30, 50, 75);
  assert.equal(low.achieved, false);
  assert.equal(low.needed, 30);
  assert.equal(low.maxMissed, 0);
  assert.equal(C.attendance(0, 50, 75).needed, 150);
  assert.equal(C.attendance(0, 0, 75).percent, null);
  assert.equal(C.attendance(60, 50, 75), null);
  assert.equal(C.attendance(50, 50, 100).achieved, true);
  assert.equal(C.attendance(49, 50, 100).possible, false);
});

test('score predictor: possible, achieved and impossible cases', () => {
  const possible = C.scorePredictor(200, 90, 100, 80);
  assert.equal(possible.status, 'possible');
  assert.equal(possible.requiredMarks, 70);
  near(possible.requiredPercent, 70, 6);
  assert.equal(C.scorePredictor(200, 170, 100, 80).status, 'achieved');
  const bad = C.scorePredictor(200, 90, 50, 80);
  assert.equal(bad.status, 'impossible');
  assert.equal(bad.shortfall, 20);
  assert.equal(C.scorePredictor(0, 0, 0, 80), null);
});

test('text statistics and reading time', () => {
  const s = C.textStats('Study smarter. Achieve more.');
  assert.equal(s.words, 4);
  assert.equal(s.characters, 28);
  assert.equal(s.charactersNoSpaces, 25);
  assert.equal(s.sentences, 2);
  assert.equal(s.paragraphs, 1);
  assert.equal(C.textStats('').words, 0);
  near(C.readingTime(1200, 200), 6, 6);
  assert.equal(C.readingTime(100, 0), null);
});

test('date handling: validation, leap years, differences and age', () => {
  assert.equal(C.parseDate('2024-02-29') instanceof Date, true);
  assert.equal(C.parseDate('2023-02-29'), null);
  assert.equal(C.isLeap(2000), true);
  assert.equal(C.isLeap(1900), false);
  assert.equal(C.daysBetween('2024-01-01', '2025-01-01'), 366);
  assert.equal(C.daysBetween('2025-01-01', '2024-01-01'), -366);
  assert.equal(C.daysBetween('2024-02-30', '2024-03-01'), null);
  const a = C.age('2000-02-29', '2024-02-29');
  assert.deepEqual([a.years, a.months, a.days], [24, 0, 0]);
  assert.ok(a.totalDays > 8700);
  assert.equal(C.age('2025-01-01', '2024-01-01'), null);
});

test('unit conversions: length, mass, temperature and volume', () => {
  near(C.convertUnit('length', 'km', 'mi', 10), 6.213711922, 6);
  near(C.convertUnit('length', 'in', 'cm', 1), 2.54, 6);
  near(C.convertUnit('mass', 'kg', 'lb', 1), 2.204622622, 6);
  near(C.convertUnit('temperature', 'C', 'F', 100), 212, 6);
  near(C.convertUnit('temperature', 'C', 'F', -40), -40, 6);
  near(C.convertUnit('temperature', 'C', 'K', 0), 273.15, 6);
  near(C.convertUnit('temperature', 'F', 'C', 32), 0, 6);
  near(C.convertUnit('volume', 'L', 'ml', 2), 2000, 6);
  near(C.convertUnit('volume', 'cup', 'ml', 2), 473.176473, 5);
  assert.equal(C.convertUnit('mass', 'kg', 'parsec', 1), null);
  assert.equal(C.convertUnit('length', 'm', 'ft', -1) < 0, true);
});

test('citation formatting never invents missing details', () => {
  const full = C.formatCitation('APA', { author: 'Rivera, A.', year: '2022', title: 'Learning that lasts', publisher: 'Example Press' });
  assert.equal(full.text, 'Rivera, A. (2022). Learning that lasts. Example Press.');
  assert.equal(full.warnings.length, 0);
  const mla = C.formatCitation('MLA', { author: 'Rivera, A.', year: '2022', title: 'Learning that lasts', publisher: 'Example Press' });
  assert.equal(mla.text, 'Rivera, A. Learning that lasts. Example Press, 2022.');
  const partial = C.formatCitation('Chicago', { author: 'Rivera, A.', title: 'Learning that lasts' });
  assert.ok(partial.warnings.length >= 2);
  assert.ok(!partial.text.includes('undefined'));
  assert.equal(C.formatCitation('Unknown', { author: 'A' }), null);
});

test('study hours analytics: daily, weekly, subject totals and goal progress', () => {
  const sessions = [
    { date: '2026-11-25', subject: 'Maths', minutes: 60 },
    { date: '2026-11-25', subject: 'Physics', minutes: 30 },
    { date: '2026-11-24', subject: 'Maths', minutes: 45 },
    { date: '2026-11-24', subject: 'Maths', minutes: -5 }
  ];
  const s = C.hoursSummary(sessions, 120, '2026-11-25');
  assert.equal(s.todayMinutes, 90);
  assert.equal(s.weekMinutes, 135);
  assert.equal(s.totalMinutes, 135);
  assert.equal(s.bySubject.Maths, 105);
  assert.equal(s.bySubject.Physics, 30);
  assert.equal(s.goalPercent, 112.5);
  assert.equal(s.averageMinutes, 19.3);
  assert.equal(s.weekKeys.length, 7);
  assert.equal(C.hoursSummary([], 0, '2026-11-25').goalPercent, null);
});

test('spaced revision plan respects strength intervals and the exam date', () => {
  const medium = C.revisionPlan('2026-11-25', '2026-12-20', 'medium');
  assert.deepEqual(medium.map(x => x.date), ['2026-11-26', '2026-11-27', '2026-11-30', '2026-12-05', '2026-12-16']);
  assert.equal(medium[2].interval, 5);
  assert.equal(C.revisionPlan('2026-11-25', '2026-12-05', 'medium').length, 4);
  assert.equal(C.revisionPlan('2026-11-25', '', 'hard').length, 5);
  assert.equal(C.revisionPlan('2026-02-30', '', 'easy'), null);
  assert.equal(C.revisionPlan('2026-11-25', '2026-11-20', 'easy').length, 0);
});

test('grade goal planner: required marks, achieved and impossible cases', () => {
  const plan = C.gradeGoalPlan(80, 60, 80, [20]);
  assert.equal(plan.status, 'possible');
  assert.equal(plan.grandTotal, 100);
  assert.equal(plan.requiredTotal, 80);
  assert.equal(plan.needed, 20);
  assert.equal(plan.requiredPercent, 100);
  assert.deepEqual(plan.perAssessment, [20]);
  assert.equal(C.gradeGoalPlan(80, 90, 80, [20]).status, 'achieved');
  assert.equal(C.gradeGoalPlan(80, 60, 80, [5]).status, 'impossible');
  assert.equal(C.gradeGoalPlan(101, 60, 80, [20]), null);
  assert.equal(C.gradeGoalPlan(80, 60, 80, []).status, 'impossible');
});

test('streak statistics: current run, longest run and 35-day heatmap', () => {
  const s = C.streakStats(['2026-11-25', '2026-11-24', '2026-11-23', '2026-11-20', '2026-11-23'], '2026-11-25');
  assert.equal(s.current, 3);
  assert.equal(s.longest, 3);
  assert.equal(s.totalDays, 4);
  assert.equal(s.last35.length, 35);
  assert.equal(s.last35[34].count, 1);
  assert.equal(C.streakStats(['2026-11-20'], '2026-11-25').current, 0);
});

test('syllabus coverage: subject progress, confidence and weakest topics', () => {
  const s = C.syllabusCoverage([
    { subject: 'Maths', status: 'done', confidence: 'high' },
    { subject: 'Maths', status: 'in-progress', confidence: 'medium' },
    { subject: 'Physics', status: 'done', confidence: 'low' },
    { subject: 'Chemistry', status: 'not-started', confidence: 'low' }
  ]);
  assert.equal(s.total, 4);
  assert.equal(s.done, 2);
  assert.equal(s.inProgress, 1);
  assert.equal(s.percent, 50);
  near(s.confidencePercent, 62.5);
  assert.deepEqual(s.bySubject.map(g => g.subject), ['Chemistry', 'Maths', 'Physics']);
  assert.equal(s.focus[0].subject, 'Chemistry');
  assert.equal(C.syllabusCoverage([]), null);
});

test('readiness score: weighted signals, weakest area and validation', () => {
  const r = C.readinessScore({ marks: 90, coverage: 60, revision: 80, consistency: 50 });
  near(r.score, 74);
  assert.equal(r.band, 'On track');
  assert.equal(r.weakest.key, 'consistency');
  assert.equal(r.signals.length, 4);
  assert.ok(r.actions.join(' ').includes('study day'));
  assert.equal(C.readinessScore({ marks: 100, coverage: 100, revision: 100, consistency: 100 }).band, 'Exam ready');
  assert.equal(C.readinessScore({ marks: 101, coverage: 60, revision: 80, consistency: 50 }), null);
});

test('study pace forecast: projected finish, required hours and curve', () => {
  const behind = C.studyForecast({ totalUnits: 100, completedUnits: 40, unitsPerHour: 2, dailyHours: 2, daysLeft: 10 });
  assert.equal(behind.status, 'behind');
  assert.equal(behind.projectedUnits, 80);
  assert.equal(behind.projectedPercent, 80);
  assert.equal(behind.requiredPerDay, 6);
  assert.equal(behind.requiredHoursPerDay, 3);
  assert.equal(behind.finishDays, 15);
  assert.equal(behind.bufferDays, null);
  assert.equal(behind.curve.length, 11);
  const ahead = C.studyForecast({ totalUnits: 100, completedUnits: 40, unitsPerHour: 2, dailyHours: 2, daysLeft: 20 });
  assert.equal(ahead.status, 'on-track');
  assert.equal(ahead.bufferDays, 5);
  assert.equal(C.studyForecast({ totalUnits: 100, completedUnits: 100, unitsPerHour: 2, dailyHours: 2, daysLeft: 5 }).status, 'complete');
  assert.equal(C.studyForecast({ totalUnits: 0, completedUnits: 0, unitsPerHour: 2, dailyHours: 2, daysLeft: 5 }), null);
});

test('assignment priority matrix: urgency ranking and overloaded days', () => {
  const tasks = [
    { title: 'Essay', due: '2026-11-26', priority: 'high', hours: 3 },
    { title: 'Quiz', due: '2026-11-28', priority: 'medium', hours: 1 },
    { title: 'Reading', due: '2026-12-10', priority: 'low', hours: 2 },
    { title: 'Broken', due: '2026-02-30', priority: 'high', hours: 1 }
  ];
  const m = C.priorityMatrix(tasks, 5, '2026-11-26');
  assert.deepEqual(m.rows.map(r => r.title), ['Essay', 'Quiz', 'Reading']);
  assert.equal(m.rows[0].score, 13);
  assert.deepEqual(m.counts, { now: 1, week: 1, later: 1 });
  assert.equal(m.byDay[0].hours, 3);
  assert.equal(m.overloadedDays, 0);
  assert.equal(m.totalHours, 6);
  assert.equal(C.priorityMatrix(tasks, 2, '2026-11-26').overloadedDays, 1);
  assert.equal(C.priorityMatrix([{ title: 'No date' }], 5, '2026-11-26'), null);
});

test('deliberate practice: weighted level steps and schedule coverage', () => {
  const plan = C.deliberatePractice({ currentLevel: 6, targetLevel: 7, sessionsPerWeek: 3, minutesPerSession: 30, weeks: 6, feedback: 'coach' });
  assert.equal(plan.requiredHours, 12);
  assert.equal(plan.weeklyHours, 1.5);
  assert.equal(plan.availableHours, 9);
  assert.equal(plan.capacityPercent, 75);
  assert.equal(plan.gapHours, 3);
  assert.equal(plan.status, 'short');
  assert.equal(plan.steps.length, 1);
  assert.equal(plan.steps[0].hours, 12);
  assert.equal(plan.nextSessions[0].theme, 'Weakest subskill');
  const weakFeedback = C.deliberatePractice({ currentLevel: 6, targetLevel: 7, sessionsPerWeek: 3, minutesPerSession: 30, weeks: 6, feedback: 'self-quiz' });
  assert.equal(weakFeedback.requiredHours, 15);
  assert.equal(C.deliberatePractice({ currentLevel: 7, targetLevel: 6, sessionsPerWeek: 3, minutesPerSession: 30, weeks: 6 }), null);
});

test('feynman clarity: plain language scores above jargon-heavy text', () => {
  const plain = C.feynmanClarity('Photosynthesis is how a plant makes food. It uses light, water and carbon dioxide. Imagine a tiny kitchen inside a leaf: light is the power, water and carbon dioxide are the ingredients, and sugar is the food. For example, a leaf in bright sun makes more sugar than a leaf in shade.', 'Photosynthesis');
  assert.ok(plain.score > 70);
  assert.equal(plain.conceptMentioned, true);
  assert.ok(plain.examples >= 1);
  assert.equal(plain.jargonHits.length, 0);
  assert.ok(plain.gaps.length >= 1);
  const jargon = C.feynmanClarity('The methodology is fundamentally complex and consequently one must utilise a paradigm before proceeding.', 'Method');
  assert.ok(jargon.jargonHits.length >= 3);
  assert.ok(jargon.score < plain.score);
  assert.equal(C.feynmanClarity('Too short.', 'Method'), null);
});

test('interleaving schedule: weighted mix avoids immediate repeats', () => {
  const topics = [{ name: 'Biology', confidence: 'low' }, { name: 'Chemistry', confidence: 'medium' }, { name: 'Physics', confidence: 'high' }];
  const plan = C.interleavingPlan(topics, { days: 7, minutesPerDay: 60, sessionMinutes: 30, mode: 'weighted', startDate: '2026-11-26' });
  assert.equal(plan.days, 7);
  assert.equal(plan.schedule[0].date, '2026-11-26');
  assert.equal(plan.schedule[0].topics.length, 2);
  assert.equal(plan.mixScore, 100);
  assert.equal(plan.totalMinutes, 420);
  assert.equal(plan.totals[0].name, 'Biology');
  assert.ok(plan.totals[0].minutes > plan.totals[2].minutes);
  assert.equal(C.interleavingPlan([{ name: 'Only one' }], { days: 7, minutesPerDay: 60, sessionMinutes: 30 }), null);
});

test('confidence calibration: bias, accuracy, trend and validation', () => {
  const result = C.confidenceCalibration([
    { name: 'Quiz 1', predicted: 85, actual: 70 },
    { name: 'Quiz 2', predicted: 80, actual: 65 },
    { name: 'Quiz 3', predicted: 75, actual: 68 }
  ]);
  assert.equal(result.rows.length, 3);
  assert.equal(result.bias, 12.3);
  assert.equal(result.meanAbsError, 12.3);
  assert.equal(result.accuracy, 87.7);
  assert.equal(result.direction, 'Overconfident');
  assert.equal(result.trend, 'Improving');
  assert.ok(result.advice.join(' ').includes('wrong'));
  assert.equal(C.confidenceCalibration([{ predicted: 101, actual: 50 }]), null);
});

test('scientific calculator: precedence, functions, angle modes and safe parsing', () => {
  near(C.scientificEvaluate('2+3*4').value, 14);
  near(C.scientificEvaluate('(2+3)^2').value, 25);
  near(C.scientificEvaluate('sin(30)', 'deg').value, 0.5);
  near(C.scientificEvaluate('sin(pi/6)', 'rad').value, 0.5, 6);
  near(C.scientificEvaluate('asin(0.5)', 'deg').value, 30, 6);
  near(C.scientificEvaluate('sqrt(16)+2^3').value, 12);
  near(C.scientificEvaluate('log(100)').value, 2);
  near(C.scientificEvaluate('log(8,2)').value, 3);
  near(C.scientificEvaluate('5!').value, 120);
  near(C.scientificEvaluate('2pi').value, Math.PI * 2, 6);
  assert.equal(C.scientificEvaluate('1/0'), null);
  assert.equal(C.scientificEvaluate('sqrt(-1)'), null);
  assert.equal(C.scientificEvaluate('alert(1)'), null);
});

test('fraction calculator: exact results, mixed numbers and invalid inputs', () => {
  const add = C.fractionCalculate(1, 2, 1, 3, 'add');
  assert.equal(add.numerator, 5);
  assert.equal(add.denominator, 6);
  near(add.decimal, 0.833333, 6);
  const sub = C.fractionCalculate(3, 4, 1, 2, 'subtract');
  assert.equal(sub.numerator, 1);
  assert.equal(sub.denominator, 4);
  const mul = C.fractionCalculate(2, 3, 3, 4, 'multiply');
  assert.equal(mul.numerator, 1);
  assert.equal(mul.denominator, 2);
  const div = C.fractionCalculate(3, 4, 1, 2, 'divide');
  assert.equal(div.numerator, 3);
  assert.equal(div.denominator, 2);
  assert.equal(div.mixed, '1 1/2');
  assert.equal(C.fractionCalculate(7, 4, 0, 1, 'add').mixed, '1 3/4');
  assert.equal(C.fractionCalculate(1, 0, 1, 2, 'add'), null);
  assert.equal(C.fractionCalculate(1, 2, 0, 1, 'divide'), null);
});

test('ratio calculator: proportion solving and simplified shares', () => {
  const solved = C.ratioSolve(2, 3, 10);
  near(solved.x, 15);
  near(solved.factor, 5);
  const simplified = C.ratioSimplify(4, 6, 50);
  assert.equal(simplified.a, 2);
  assert.equal(simplified.b, 3);
  assert.equal(simplified.totalParts, 5);
  near(simplified.shareA, 20);
  near(simplified.shareB, 30);
  assert.equal(C.ratioSolve(0, 3, 10), null);
  assert.equal(C.ratioSimplify(4, 0, 50), null);
  assert.equal(C.ratioSimplify(4, 6, -1), null);
});

test('standard deviation: population, sample, range and list parsing', () => {
  const s = C.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]);
  assert.equal(s.count, 8);
  near(s.mean, 5);
  near(s.populationVariance, 4);
  near(s.populationDeviation, 2);
  near(s.sampleDeviation, 2.1381, 4);
  assert.equal(s.range, 7);
  assert.equal(C.standardDeviation('1, 2 3\n4').count, 4);
  assert.equal(C.standardDeviation([5]).sampleDeviation, null);
  assert.equal(C.standardDeviation('1, two, 3'), null);
});

test('mean, median and mode: average, spread and repeated values', () => {
  const r = C.centralTendency([1, 2, 2, 3, 4, 7, 9]);
  near(r.mean, 4);
  assert.equal(r.median, 3);
  assert.deepEqual(r.modes, [2]);
  assert.equal(r.range, 8);
  assert.deepEqual(C.centralTendency([1, 2, 3]).modes, []);
  assert.deepEqual(C.centralTendency([1, 1, 2, 2, 3]).modes, [1, 2]);
  near(C.centralTendency([1, 2, 3, 4]).median, 2.5);
  assert.equal(C.centralTendency([]), null);
});

test('GPA and percentage conversion: 4.0 and 10-point conventions with validation', () => {
  near(C.convertGpaPercent(3.5, 'gpa-percent').value, 87.5);
  near(C.convertGpaPercent(89, 'percent-gpa').value, 3.56);
  near(C.convertGpaPercent(9.2, 'cgpa-percent').value, 87.4);
  near(C.convertGpaPercent(95, 'percent-cgpa').value, 10, 6);
  assert.equal(C.convertGpaPercent(5, 'gpa-percent'), null);
  assert.equal(C.convertGpaPercent(101, 'percent-gpa'), null);
  assert.equal(C.convertGpaPercent(11, 'cgpa-percent'), null);
  assert.equal(C.convertGpaPercent(50, 'unknown'), null);
});

test('slope calculator: gradient, intercept, vertical lines and distance', () => {
  const s = C.slopeFromPoints(1, 3, 3, 7);
  near(s.slope, 2);
  near(s.intercept, 1);
  assert.equal(s.equation, 'y = 2x + 1');
  near(s.angle, 63.4349, 4);
  near(s.distance, Math.sqrt(20), 6);
  const negative = C.slopeFromPoints(0, 5, 2, 1);
  near(negative.slope, -2);
  assert.equal(negative.equation, 'y = -2x + 5');
  const vertical = C.slopeFromPoints(4, 1, 4, 9);
  assert.equal(vertical.vertical, true);
  assert.equal(vertical.slope, null);
  assert.equal(vertical.equation, 'x = 4');
  assert.equal(C.slopeFromPoints(0, 0, 0, 0).vertical, true);
  assert.equal(C.slopeFromPoints('x', 0, 1, 2), null);
});

test('quadratic solver: two roots, repeated root and complex conjugates', () => {
  const two = C.quadraticRoots(1, -5, 6);
  assert.equal(two.type, 'two-real');
  assert.deepEqual(two.roots, [3, 2]);
  assert.equal(two.discriminant, 1);
  near(two.vertex.x, 2.5);
  near(two.vertex.y, -0.25);
  const one = C.quadraticRoots(1, 4, 4);
  assert.equal(one.type, 'one-real');
  assert.deepEqual(one.roots, [-2]);
  const complex = C.quadraticRoots(1, 2, 5);
  assert.equal(complex.type, 'complex');
  near(complex.roots[0].real, -1);
  near(complex.roots[0].imaginary, 2);
  near(complex.roots[1].imaginary, -2);
  assert.equal(C.quadraticRoots(0, 1, 2), null);
});

test('Pythagorean theorem: hypotenuse and either leg with validation', () => {
  const hyp = C.pythagorean(3, 4, 0, 'hypotenuse');
  assert.equal(hyp.missing, 'c');
  assert.equal(hyp.value, 5);
  const legA = C.pythagorean(0, 4, 5, 'leg-a');
  assert.equal(legA.value, 3);
  const legB = C.pythagorean(3, 0, 5, 'leg-b');
  assert.equal(legB.value, 4);
  assert.equal(C.pythagorean(5, 4, 3, 'leg-a'), null);
  assert.equal(C.pythagorean(5, 0, 4, 'leg-b'), null);
  assert.equal(C.pythagorean(0, 4, 5, 'hypotenuse'), null);
});

test('area calculator: five shapes and rejected dimensions', () => {
  near(C.areaOfShape('rectangle', { a: 8, b: 5 }).area, 40);
  near(C.areaOfShape('triangle', { a: 6, h: 4 }).area, 12);
  near(C.areaOfShape('circle', { r: 2 }).area, Math.PI * 4, 6);
  near(C.areaOfShape('trapezoid', { a: 3, b: 5, h: 4 }).area, 16);
  near(C.areaOfShape('parallelogram', { a: 7, b: 3 }).area, 21);
  assert.equal(C.areaOfShape('circle', { r: -2 }), null);
  assert.equal(C.areaOfShape('triangle', { a: 6 }), null);
  assert.equal(C.areaOfShape('unknown', { a: 1, b: 2 }), null);
});

test('volume calculator: five solids and rejected dimensions', () => {
  near(C.volumeOfShape('cube', { a: 3 }).volume, 27);
  near(C.volumeOfShape('prism', { a: 4, b: 5, h: 6 }).volume, 120);
  near(C.volumeOfShape('cylinder', { r: 2, h: 5 }).volume, Math.PI * 20, 6);
  near(C.volumeOfShape('sphere', { r: 3 }).volume, 4 / 3 * Math.PI * 27, 6);
  near(C.volumeOfShape('cone', { r: 3, h: 4 }).volume, Math.PI * 12, 6);
  assert.equal(C.volumeOfShape('cube', { a: 0 }), null);
  assert.equal(C.volumeOfShape('prism', { a: 1, b: 2 }), null);
  assert.equal(C.volumeOfShape('pyramid', { a: 1 }), null);
});

test('time calculator: addition, subtraction, borrowing and invalid minutes', () => {
  const add = C.timeCalculate({ h: 1, m: 45, s: 30 }, { h: 0, m: 20, s: 45 }, 'add');
  assert.equal(add.display, '2h 6m 15s');
  near(add.decimalHours, 2.1042, 4);
  const sub = C.timeCalculate({ h: 2, m: 5, s: 10 }, { h: 0, m: 50, s: 30 }, 'subtract');
  assert.equal(sub.display, '1h 14m 40s');
  const negative = C.timeCalculate({ h: 0, m: 10, s: 0 }, { h: 1, m: 0, s: 0 }, 'subtract');
  assert.equal(negative.sign, '-');
  assert.equal(negative.display, '-0h 50m 0s');
  assert.equal(C.timeCalculate({ h: 0, m: 60, s: 0 }, { h: 0, m: 0, s: 0 }, 'add'), null);
  assert.equal(C.timeCalculate({ h: 0, m: 0, s: 0 }, { h: 0, m: 0, s: 0 }, 'multiply'), null);
});

test('active time summary: local site time, saved sessions and goal progress', () => {
  const today = '2026-11-28';
  const events = [
    { day: today, seconds: 120, source: 'website-time-tracker', page: 'tool' },
    { day: today, seconds: 60, source: 'article', page: 'article' },
    { day: '2026-11-27', seconds: 300, source: 'study-hours-tracker', page: 'tool' },
    { day: today, seconds: -50, source: 'bad', page: 'tool' },
    { day: 'not-a-day', seconds: 999, source: 'bad', page: 'tool' }
  ];
  const sessions = [
    { date: today, subject: 'Maths', seconds: 1800, minutes: 30 },
    { date: '2026-11-27', subject: 'Biology', seconds: 3600, minutes: 60 }
  ];
  const s = C.activeTimeSummary(events, sessions, 120, today);
  assert.equal(s.todaySeconds, 180);
  assert.equal(s.weekSeconds, 480);
  assert.equal(s.totalSeconds, 480);
  assert.equal(s.todayFocusSeconds, 1800);
  assert.equal(s.weekFocusSeconds, 5400);
  assert.equal(s.weekCombinedSeconds, 5880);
  assert.equal(s.combinedSeconds, 5880);
  near(s.goalPercent, 81.7, 1);
  near(s.siteGoalPercent, 6.7, 1);
  assert.deepEqual(s.topSources.map(x => x.name), ['study-hours-tracker', 'website-time-tracker', 'article']);
  assert.deepEqual(s.topPages.map(x => x.name), ['tool', 'article']);
  assert.equal(s.study.bySubject.Biology, 60);
  assert.equal(C.activeTimeSummary([], [], 0, today).goalPercent, null);
});

test('weekly study scheduler: priority order, daily capacity and overflow warning', () => {
  const start = '2026-11-29';
  const plan = C.weeklyStudySchedule(
    'Biology | 4 | high | 2026-12-04\nMaths | 2 | medium |\nEnglish | 1 | low |',
    2, 45, start
  );
  assert.ok(plan);
  assert.equal(plan.days.length, 7);
  assert.equal(plan.subjects[0].name, 'Biology');
  assert.equal(plan.totalDemandMinutes, 420);
  assert.equal(plan.capacityMinutes, 840);
  assert.equal(plan.placedMinutes, 420);
  assert.equal(plan.unplacedMinutes, 0);
  assert.equal(plan.days[0].date, start);
  assert.equal(plan.days[0].usedMinutes, 120);
  assert.equal(plan.days[1].usedMinutes, 120);
  assert.deepEqual(plan.warnings, []);
  const overflow = C.weeklyStudySchedule('Huge | 40 | high |', 1, 60, start);
  assert.ok(overflow.unplacedMinutes > 0);
  assert.ok(overflow.warnings[0].includes('exceeds'));
  assert.equal(C.weeklyStudySchedule('No hours | 0 | high |', 2, 45, start), null);
  assert.equal(C.weeklyStudySchedule('', 2, 45, start), null);
});

test('memory retention forecaster: stability, decay and review dates', () => {
  const f = C.retentionForecast('Mitosis stages', 'learning', '2026-11-25', 2, '2026-12-20', '2026-11-29');
  assert.equal(f.topic, 'Mitosis stages');
  assert.equal(f.stabilityDays, 6.3);
  assert.equal(f.daysSinceReview, 4);
  near(f.retentionPercent, 64.4, 1);
  near(f.nextReviewDays, 2, 1);
  assert.deepEqual(f.nextReviews.map(r => r.gapDays), [2, 4, 6]);
  assert.equal(f.examDays, 21);
  near(f.examRetentionPercent, 9.9, 1);
  assert.equal(f.status, 'Relearn now');
  assert.ok(C.retentionForecast('Stable topic', 'strong', '2026-11-28', 1, '', '2026-11-29').retentionPercent > 90);
  assert.equal(C.retentionForecast('', 'unknown', 'not-a-day', -9, '', '2026-11-29').reviews, 0);
});

test('focus quality score: transparent components and honest empty state', () => {
  const today = '2026-11-29';
  const sessions = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.parse(today + 'T12:00:00Z') - i * 86400000).toISOString().slice(0, 10);
    sessions.push({ date: d, seconds: 45 * 60, subject: 'Maths' });
  }
  const s = C.focusQualityScore(sessions, { windowDays: 7, targetMinutes: 45, interruptions: 1, breakMinutes: 10 }, today);
  assert.equal(s.score, 98);
  assert.equal(s.band, 'Strong');
  assert.equal(s.activeDays, 7);
  assert.equal(s.sessionCount, 7);
  assert.equal(s.totalMinutes, 315);
  assert.equal(s.byDay.length, 7);
  assert.equal(s.weakest, 'Low interruptions');
  assert.ok(s.nextAction.includes('notifications'));
  const empty = C.focusQualityScore([], { windowDays: 7, targetMinutes: 45, interruptions: 0, breakMinutes: 10 }, today);
  assert.equal(empty.activeDays, 0);
  assert.equal(empty.components[3].value, 20);
  assert.equal(empty.score, 30);
});

test('exam day brief: local evidence, target gap, tasks and ordered subjects', () => {
  const today = '2026-11-29';
  const sessions = [
    { date: '2026-11-28', minutes: 60, subject: 'Biology' },
    { date: '2026-11-27', minutes: 45, subject: 'Maths' },
    { date: '2026-11-26', minutes: 30, subject: 'English' },
    { date: '2026-11-01', minutes: 100, subject: 'Old topic' }
  ];
  const tasks = [
    { title: 'Past paper', due: '2026-12-10' },
    { title: 'Late homework', due: '2026-11-25' }
  ];
  const events = [{ day: today, seconds: 300, source: 'tool', page: 'tool' }];
  const b = C.examDayBrief(sessions, tasks, events, {
    exam: 'Biology final', date: '2026-12-20', marks: 72, target: 80
  }, today);
  assert.ok(b);
  assert.equal(b.exam, 'Biology final');
  assert.equal(b.daysLeft, 21);
  assert.equal(b.gapPercent, 8);
  assert.equal(b.studyMinutes14, 135);
  assert.equal(b.studyDays14, 3);
  assert.equal(b.currentStreak, 3);
  assert.equal(b.activeMinutes7, 5);
  assert.equal(b.tasksDue, 2);
  assert.equal(b.overdueTasks, 1);
  assert.deepEqual(b.subjects, ['Biology', 'Maths', 'English']);
  assert.ok(b.actions[0].includes('8 percentage-point gap'));
  assert.equal(C.examDayBrief([], [], [], { exam: 'Bad', date: 'not-a-day' }, today), null);
  const noMarks = C.examDayBrief([], [], [], { exam: 'No marks', date: '2026-12-20' }, today);
  assert.equal(noMarks.gapPercent, null);
});

test('final grade calculator: required final mark, secured targets and impossible goals', () => {
  const plan = C.finalGradePlan(78, 20, 80);
  assert.ok(plan);
  assert.equal(plan.currentContribution, 62.4);
  assert.equal(plan.requiredFinal, 88);
  assert.equal(plan.status, 'Achievable');
  const secured = C.finalGradePlan(95, 10, 80);
  assert.equal(secured.requiredFinal, 0);
  assert.equal(secured.status, 'Already secured');
  const impossible = C.finalGradePlan(70, 20, 95);
  assert.equal(impossible.requiredFinal, 195);
  assert.equal(impossible.impossible, true);
  assert.equal(impossible.status, 'Impossible');
  assert.equal(C.finalGradePlan(82, 0, 80).alreadyAchieved, true);
  assert.equal(C.finalGradePlan(82, 0, 90).requiredFinal, null);
  assert.equal(C.finalGradePlan(101, 20, 80), null);
});

test('weighted grade calculator: category contributions, declared weight and target gap', () => {
  const plan = C.weightedGradePlan([
    { name: 'Homework', weight: 20, score: 90 },
    { name: 'Midterm', weight: 30, score: 80 },
    { name: 'Final project', weight: 50, score: 88 }
  ], 85);
  assert.ok(plan);
  assert.equal(plan.overall, 86);
  assert.equal(plan.totalContribution, 86);
  assert.equal(plan.gap, -1);
  assert.equal(plan.status, 'Target reached');
  assert.equal(plan.breakdown[0].name, 'Final project');
  assert.equal(plan.weightComplete, true);
  const partial = C.weightedGradePlan([
    { name: 'A', weight: 40, score: 80 },
    { name: 'B', weight: 30, score: 90 },
    { name: 'Bad', weight: 30, score: 101 }
  ], null);
  assert.equal(partial.totalWeight, 70);
  assert.equal(partial.overall, 84.29);
  assert.equal(partial.weightComplete, false);
  assert.equal(partial.invalidRows, 1);
  assert.equal(partial.status, 'No target set');
  assert.equal(C.weightedGradePlan([], 80), null);
});

test('student budget planner: leftover, savings rate and weekly allowance', () => {
  const expenses = [
    { name: 'Rent', amount: 500 }, { name: 'Food', amount: 250 },
    { name: 'Transport', amount: 80 }, { name: 'Books', amount: 70 }
  ];
  const plan = C.studentBudgetPlan(1200, expenses, 4.33);
  assert.ok(plan);
  assert.equal(plan.totalExpenses, 900);
  assert.equal(plan.remaining, 300);
  assert.equal(plan.savingsRate, 25);
  assert.equal(plan.weeklyAllowance, 69.28);
  assert.equal(plan.topExpense, 'Rent');
  assert.equal(plan.status, 'Within budget');
  assert.equal(C.studentBudgetPlan(600, expenses, 4.33).status, 'Over budget');
  assert.equal(C.studentBudgetPlan(900, expenses, 4.33).status, 'Break even');
  assert.equal(C.studentBudgetPlan(1200, expenses, 0), null);
});

test('discount calculator: stacked percentages, tax and final price', () => {
  const plan = C.discountBreakdown(120, 20, 10, 8);
  assert.ok(plan);
  assert.equal(plan.afterFirst, 96);
  assert.equal(plan.discounted, 86.4);
  assert.equal(plan.savings, 33.6);
  assert.equal(plan.taxAmount, 6.91);
  assert.equal(plan.finalPrice, 93.31);
  assert.equal(plan.effectiveDiscountPercent, 28);
  assert.equal(plan.stacked, true);
  const single = C.discountBreakdown(80, 25);
  assert.equal(single.discounted, 60);
  assert.equal(single.savings, 20);
  assert.equal(single.effectiveDiscountPercent, 25);
  assert.equal(single.finalPrice, 60);
  assert.equal(single.stacked, false);
  assert.equal(C.discountBreakdown(100, 0, 0, 20).finalPrice, 120);
  assert.equal(C.discountBreakdown(100).finalPrice, 100);
  assert.equal(C.discountBreakdown(-1, 10), null);
  assert.equal(C.discountBreakdown(100, 101), null);
  assert.equal(C.discountBreakdown(100, 10, -1), null);
  assert.equal(C.discountBreakdown(100, 10, 0, 101), null);
  assert.equal(C.discountBreakdown(NaN, 10), null);
});

test('simple interest calculator: interest, total and monthly interest', () => {
  const plan = C.simpleInterest(5000, 5, 3);
  assert.ok(plan);
  assert.equal(plan.interest, 750);
  assert.equal(plan.total, 5750);
  assert.equal(plan.monthlyInterest, 20.83);
  assert.equal(C.simpleInterest(100, 0, 1).interest, 0);
  assert.equal(C.simpleInterest(100, 5, 0).monthlyInterest, 0);
  assert.equal(C.simpleInterest(-1, 5, 1), null);
  assert.equal(C.simpleInterest(100, -1, 1), null);
  assert.equal(C.simpleInterest(100, 5, -1), null);
  assert.equal(C.simpleInterest(NaN, 5, 1), null);
});

test('tip calculator: tip, total and even split', () => {
  const plan = C.tipSplit(48.5, 15, 2);
  assert.ok(plan);
  assert.equal(plan.tip, 7.28);
  assert.equal(plan.total, 55.78);
  assert.equal(plan.perPerson, 27.89);
  assert.equal(plan.tipPerPerson, 3.64);
  assert.equal(C.tipSplit(10, 15, 1).perPerson, 11.5);
  assert.equal(C.tipSplit(10, 0, 2).tip, 0);
  assert.equal(C.tipSplit(-1, 15, 2), null);
  assert.equal(C.tipSplit(10, -1, 2), null);
  assert.equal(C.tipSplit(10, 15, 0), null);
  assert.equal(C.tipSplit(NaN, 15, 2), null);
});

test('prime number checker: primality, factors and next prime', () => {
  assert.equal(C.isPrimeNumber(2), true);
  assert.equal(C.isPrimeNumber(97), true);
  assert.equal(C.isPrimeNumber(1), false);
  assert.equal(C.isPrimeNumber(98), false);
  assert.equal(C.isPrimeNumber(-2), null);
  assert.equal(C.isPrimeNumber(2.5), null);
  assert.equal(C.isPrimeNumber(NaN), null);
  assert.deepEqual(C.primeFactors(12), [1, 2, 3, 4, 6, 12]);
  assert.deepEqual(C.primeFactors(1), []);
  assert.equal(C.nextPrime(97), 101);
  assert.equal(C.nextPrime(100), 101);
  assert.equal(C.nextPrime(0), 2);
  assert.equal(C.nextPrime(-1), null);
  assert.equal(C.nextPrime(1.5), null);
});

test('roman numeral converter: both directions and validation', () => {
  assert.equal(C.toRoman(1), 'I');
  assert.equal(C.toRoman(4), 'IV');
  assert.equal(C.toRoman(2026), 'MMXXVI');
  assert.equal(C.toRoman(3999), 'MMMCMXCIX');
  assert.equal(C.toRoman(0), null);
  assert.equal(C.toRoman(4000), null);
  assert.equal(C.toRoman(1.5), null);
  assert.equal(C.fromRoman('MMXXVI'), 2026);
  assert.equal(C.fromRoman('mmxxvi'), 2026);
  assert.equal(C.fromRoman('IIII'), null);
  assert.equal(C.fromRoman('ABC'), null);
  assert.equal(C.fromRoman(''), null);
});

test('student loan calculator: amortisation, total interest and extra payments', () => {
  const standard = C.studentLoanPlan(10000, 6, 10, 0);
  assert.ok(standard);
  assert.equal(standard.basePayment, 111.02);
  assert.equal(standard.totalInterest, 3322.46);
  assert.equal(standard.payoffMonths, 120);
  assert.equal(standard.interestSaved, 0);
  const extra = C.studentLoanPlan(10000, 6, 10, 50);
  assert.ok(extra.payoffMonths < 120);
  assert.ok(extra.totalInterest < standard.totalInterest);
  assert.ok(extra.interestSaved > 0);
  assert.equal(extra.paidEarly, true);
  const zero = C.studentLoanPlan(1200, 0, 1, 0);
  assert.equal(zero.basePayment, 100);
  assert.equal(zero.totalInterest, 0);
  assert.equal(C.studentLoanPlan(0, 5, 10, 0), null);
});

test('random group generator: balanced reproducible teams from a class list', () => {
  const names = 'A\nB\nC\nD\nE\nF';
  const groups = C.randomGroups(names, 2, 7);
  assert.ok(groups);
  assert.equal(groups.groupCount, 2);
  assert.equal(groups.nameCount, 6);
  assert.equal(groups.seed, 7);
  assert.equal(groups.balanced, true);
  assert.equal(groups.minSize, 3);
  assert.equal(groups.maxSize, 3);
  assert.deepEqual(groups.groups[0].members.slice().sort(), ['E', 'C', 'F'].sort());
  assert.deepEqual(C.randomGroups(names, 2, 7), groups);
  const clamped = C.randomGroups(names, 99, 2);
  assert.equal(clamped.groupCount, 6);
  assert.equal(clamped.minSize, 1);
  assert.equal(C.randomGroups('', 2, 1), null);
});

test('essay outline builder: word budgets that add up without writing prose', () => {
  const argumentative = C.essayOutlinePlan('argumentative', 1000, 'One\nTwo\nThree');
  assert.ok(argumentative);
  assert.equal(argumentative.sectionCount, 6);
  assert.equal(argumentative.allocatedWords, 1000);
  assert.equal(argumentative.sections[0].words, 100);
  assert.equal(argumentative.sections[4].name, 'Counter-argument');
  assert.equal(argumentative.sections[4].words, 150);
  assert.equal(argumentative.sections[5].words, 200);
  assert.equal(argumentative.sections.slice(1, 4).reduce((n, s) => n + s.words, 0), 550);
  const analytical = C.essayOutlinePlan('analytical', 800, 'Point A\nPoint B');
  assert.equal(analytical.sectionCount, 4);
  assert.equal(analytical.allocatedWords, 800);
  assert.ok(!analytical.sections.some(s => s.name === 'Counter-argument'));
  assert.equal(C.essayOutlinePlan('unknown', 1000, 'One'), null);
  assert.equal(C.essayOutlinePlan('argumentative', 50, 'One'), null);
});

test('study workflow planner: interleaved seven-day plan from exams and confidence', () => {
  const plan = C.studyWorkflowPlan([
    { name: 'Biology', topic: 'Cell division', exam: '2026-12-18', confidence: 40, minutes: 180 },
    { name: 'Maths', topic: 'Algebra', confidence: 65, minutes: 120 },
    { name: 'English', topic: '', exam: '2026-12-21', confidence: 80, minutes: 90 }
  ], { dailyMinutes: 120, sessionMinutes: 40, startDate: '2026-12-14' }, '2026-12-14');
  assert.ok(plan);
  assert.equal(plan.daysCount, 7);
  assert.equal(plan.targetMinutes, 390);
  assert.equal(plan.plannedMinutes, 390);
  assert.equal(plan.unplacedMinutes, 0);
  assert.equal(plan.afterExamMinutes, 0);
  assert.equal(plan.taskCount, 10);
  assert.equal(plan.subjects[0].name, 'Biology');
  assert.equal(plan.subjects[0].priority.toFixed(1), '69.9');
  assert.equal(plan.days[0].date, '2026-12-14');
  assert.equal(plan.days[6].date, '2026-12-20');
  assert.equal(plan.days[0].isToday, true);
  assert.ok(plan.tasks.every(task => task.id.indexOf('2026-12-14|') === 0));
  assert.ok(plan.nextTask && plan.nextTask.day === 1 && plan.nextTask.label.includes('Cell division'));
  assert.equal(plan.nextExam.name, 'Biology');
  assert.equal(plan.warnings.length, 0);

  const carried = C.studyWorkflowPlan([
    { name: 'Biology', topic: 'Cell division', exam: '2026-12-18', confidence: 40, minutes: 180 }
  ], {
    dailyMinutes: 120, sessionMinutes: 40, startDate: '2026-12-14',
    progress: { Biology: 30 }, checked: { '2026-12-14|biology|0': true }
  }, '2026-12-14');
  assert.equal(carried.remainingMinutes, 110);
  assert.equal(carried.doneMinutes, 70);
  assert.equal(carried.checkedMinutes, 40);
  assert.equal(carried.completedTaskCount, 1);
  assert.equal(carried.subjects[0].progressPercent, 38.9);
  assert.equal(carried.taskCount, 4);
  assert.equal(carried.plannedMinutes, 150);

  const tight = C.studyWorkflowPlan([
    { name: 'History', exam: '2026-12-15', confidence: 50, minutes: 300 }
  ], { dailyMinutes: 40, sessionMinutes: 40, startDate: '2026-12-14' }, '2026-12-14');
  assert.ok(tight.unplacedMinutes > 0 || tight.afterExamMinutes > 0);
  assert.ok(tight.warnings.some(text => /after an exam date|more than this plan can hold/.test(text)));
  assert.equal(C.studyWorkflowPlan([], { dailyMinutes: 120 }, '2026-12-14'), null);
});

test('study workflow planner: can skip weekends when building a cycle', () => {
  const plan = C.studyWorkflowPlan([
    { name: 'Bio', exam: '2026-12-21', confidence: 40, minutes: 240 }
  ], { dailyMinutes: 120, sessionMinutes: 40, startDate: '2026-12-19', skipWeekends: true }, '2026-12-19');
  assert.ok(plan);
  assert.equal(plan.skipWeekends, true);
  assert.deepEqual(plan.days.map(day => day.date), [
    '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-28', '2026-12-29'
  ]);
  assert.equal(plan.startDate, '2026-12-21');
  assert.equal(plan.endDate, '2026-12-29');
  assert.equal(plan.unplacedMinutes, 0);
});
