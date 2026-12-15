/* StudentHub pure calculation functions.
   No DOM access. Safe to use in the browser and in Node.js tests. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SHC = Object.assign(root.SHC || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function isNum(v) {
    return typeof v === 'number' && isFinite(v);
  }
  function round(v, dp) {
    if (!isNum(v)) return null;
    var f = Math.pow(10, dp == null ? 2 : dp);
    return Math.round((v + Number.EPSILON) * f) / f;
  }
  function sum(arr) {
    return arr.reduce(function (a, b) { return a + b; }, 0);
  }

  /* What percentage is `part` of `whole`. */
  function percentOf(part, whole) {
    if (!isNum(part) || !isNum(whole) || whole === 0) return null;
    return (part / whole) * 100;
  }
  /* The amount that is `percent` of `whole` (e.g. 15% of 200 = 30). */
  function percentAmount(percent, whole) {
    if (!isNum(percent) || !isNum(whole)) return null;
    return whole * percent / 100;
  }
  function percentChange(original, next) {
    if (!isNum(original) || !isNum(next) || original === 0) return null;
    return ((next - original) / original) * 100;
  }
  function originalFromPercent(part, percent) {
    if (!isNum(part) || !isNum(percent) || percent === 0) return null;
    return (part / percent) * 100;
  }
  function weightedAverage(entries) {
    if (!Array.isArray(entries) || !entries.length) return null;
    var valid = entries.filter(function (e) { return isNum(e.value) && isNum(e.weight) && e.weight >= 0; });
    if (!valid.length) return null;
    var w = sum(valid.map(function (e) { return e.weight; }));
    if (w === 0) return null;
    return sum(valid.map(function (e) { return e.value * e.weight; })) / w;
  }

  function gradeFromPercent(percent, scale) {
    if (!isNum(percent) || !Array.isArray(scale) || !scale.length) return null;
    var sorted = scale.slice().sort(function (a, b) { return b.min - a.min; });
    for (var i = 0; i < sorted.length; i++) {
      if (percent >= sorted[i].min) return sorted[i].label;
    }
    return sorted[sorted.length - 1].label;
  }

  function marksSummary(rows) {
    if (!Array.isArray(rows)) return null;
    var valid = rows.filter(function (r) { return isNum(r.marks) && isNum(r.max) && r.marks >= 0 && r.max > 0; });
    if (!valid.length) return null;
    var obtained = sum(valid.map(function (r) { return r.marks; }));
    var maximum = sum(valid.map(function (r) { return r.max; }));
    var percents = valid.map(function (r) { return (r.marks / r.max) * 100; });
    return {
      count: valid.length,
      obtained: obtained,
      maximum: maximum,
      percent: maximum > 0 ? (obtained / maximum) * 100 : null,
      averagePercent: sum(percents) / percents.length,
      rows: valid.map(function (r, i) {
        return { subject: r.subject || 'Subject ' + (i + 1), marks: r.marks, max: r.max, percent: (r.marks / r.max) * 100 };
      })
    };
  }

  function attendance(attended, total, target) {
    if (!isNum(attended) || !isNum(total) || !isNum(target)) return null;
    if (total < 0 || attended < 0 || attended > total || target < 0 || target > 100) return null;
    var percent = total === 0 ? null : (attended / total) * 100;
    var needed = 0;
    var maxMissed = 0;
    var possible = true;
    if (total > 0 && target === 100) {
      needed = attended === total ? 0 : null;
      possible = attended === total;
      maxMissed = 0;
    } else if (total > 0) {
      if (percent < target) {
        needed = Math.ceil((target * total - attended * 100) / (100 - target));
        possible = needed <= Infinity;
        maxMissed = 0;
      } else {
        needed = 0;
        var allowance = Math.floor(total * (100 - target) / 100);
        maxMissed = Math.max(0, Math.min(allowance, total - attended));
      }
    }
    return { percent: percent, needed: needed, maxMissed: maxMissed, achieved: total > 0 && percent !== null && percent >= target, possible: possible };
  }

  function scorePredictor(totalMarks, marksObtained, remainingMarks, targetPercent) {
    if (![totalMarks, marksObtained, remainingMarks, targetPercent].every(isNum)) return null;
    if (totalMarks <= 0 || marksObtained < 0 || remainingMarks < 0 || targetPercent < 0 || targetPercent > 100) return null;
    var targetMarks = totalMarks * targetPercent / 100;
    var required = targetMarks - marksObtained;
    var requiredPercent = remainingMarks > 0 ? (required / remainingMarks) * 100 : null;
    var status;
    if (required <= 0) status = 'achieved';
    else if (required > remainingMarks) status = 'impossible';
    else status = 'possible';
    return {
      targetMarks: targetMarks,
      requiredMarks: Math.max(0, required),
      requiredPercent: requiredPercent,
      status: status,
      shortfall: status === 'impossible' ? required - remainingMarks : 0
    };
  }

  function textStats(text) {
    var t = String(text == null ? '' : text);
    var words = t.trim() ? t.trim().split(/\s+/).length : 0;
    var sentences = (t.match(/[^.!?]+[.!?]+(?:\s|$)/g) || []).length || (t.trim() ? 1 : 0);
    var paragraphs = t.trim() ? t.trim().split(/\n\s*\n+/).filter(function (p) { return p.trim(); }).length : 0;
    return {
      words: words,
      characters: t.length,
      charactersNoSpaces: t.replace(/\s/g, '').length,
      sentences: sentences,
      paragraphs: paragraphs,
      readingMinutes: words / 200
    };
  }
  function readingTime(words, wpm) {
    if (!isNum(words) || !isNum(wpm) || words < 0 || wpm <= 0) return null;
    return words / wpm;
  }

  function parseDate(value) {
    if (!value || typeof value !== 'string') return null;
    var parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(function (p) { return !isFinite(p); })) return null;
    var d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (d.getUTCFullYear() !== parts[0] || d.getUTCMonth() !== parts[1] - 1 || d.getUTCDate() !== parts[2]) return null;
    return d;
  }
  function daysBetween(from, to) {
    var a = parseDate(from), b = parseDate(to);
    if (!a || !b) return null;
    return Math.round((b - a) / 86400000);
  }
  function age(birth, asOf) {
    var b = parseDate(birth), a = parseDate(asOf);
    if (!b || !a || b > a) return null;
    var years = a.getUTCFullYear() - b.getUTCFullYear();
    var months = a.getUTCMonth() - b.getUTCMonth();
    var days = a.getUTCDate() - b.getUTCDate();
    if (days < 0) {
      months--;
      var prev = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), 0));
      days += prev.getUTCDate();
    }
    if (months < 0) { years--; months += 12; }
    return { years: years, months: months, days: days, totalDays: Math.round((a - b) / 86400000) };
  }
  function isLeap(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  var UNIT_GROUPS = {
    length: { base: 'm', units: {
      mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344
    } },
    mass: { base: 'g', units: {
      mg: 0.001, g: 1, kg: 1000, t: 1000000, oz: 28.349523125, lb: 453.59237
    } },
    volume: { base: 'L', units: {
      ml: 0.001, L: 1, tsp: 0.00492892159375, tbsp: 0.01478676478125,
      cup: 0.2365882365, 'fl oz': 0.0295735295625, pt: 0.473176473, qt: 0.946352946, gal: 3.785411784
    } }
  };
  function convertUnit(group, from, to, value) {
    if (!isNum(value) || (group !== 'temperature' && !UNIT_GROUPS[group])) return null;
    if (group === 'temperature') {
      var c;
      if (from === 'C') c = value;
      else if (from === 'F') c = (value - 32) * 5 / 9;
      else if (from === 'K') c = value - 273.15;
      else return null;
      if (to === 'C') return c;
      if (to === 'F') return c * 9 / 5 + 32;
      if (to === 'K') return c + 273.15;
      return null;
    }
    var g = UNIT_GROUPS[group];
    if (!g.units[from] || !g.units[to]) return null;
    return value * g.units[from] / g.units[to];
  }

  function formatCitation(style, data) {
    var author = (data.author || '').trim().replace(/\.+$/, '');
    var year = (data.year || '').trim();
    var title = (data.title || '').trim().replace(/\.+$/, '');
    var publisher = (data.publisher || '').trim().replace(/\.+$/, '');
    var edition = (data.edition || '').trim();
    var warnings = [];
    if (!author) warnings.push('Author is missing.');
    if (!title) warnings.push('Title is missing.');
    if (!year) warnings.push('Year is missing.');
    if (!publisher) warnings.push('Publisher is missing.');
    var ed = edition ? ' (' + edition + ' ed.)' : '';
    var text;
    if (style === 'APA') {
      text = (author ? author + '. ' : '') + (year ? '(' + year + '). ' : '') + (title ? title + ed + '. ' : '') + (publisher ? publisher + '.' : '');
    } else if (style === 'MLA') {
      text = (author ? author + '. ' : '') + (title ? title + ed + '. ' : '') + (publisher ? publisher + ', ' : '') + (year ? year + '.' : '');
    } else if (style === 'Chicago') {
      text = (author ? author + '. ' : '') + (year ? year + '. ' : '') + (title ? title + ed + '. ' : '') + (publisher ? publisher + '.' : '');
    } else return null;
    return { text: text.replace(/\s+/g, ' ').trim(), warnings: warnings };
  }

  /* Advanced study analytics helpers. Pure functions: no DOM, no storage. */
  function isoDay(date) { return date.toISOString().slice(0, 10); }

  function hoursSummary(sessions, goalMinutes, todayKey) {
    var rows = Array.isArray(sessions) ? sessions : [];
    var byDay = {}, bySubject = {}, totalMinutes = 0;
    rows.forEach(function (row) {
      var minutes = Number(row && row.minutes);
      var key = row && typeof row.date === 'string' ? row.date.slice(0, 10) : '';
      if (!isNum(minutes) || minutes <= 0 || !parseDate(key)) return;
      byDay[key] = (byDay[key] || 0) + minutes;
      var subject = String((row && row.subject) || 'Unsorted').trim() || 'Unsorted';
      bySubject[subject] = (bySubject[subject] || 0) + minutes;
      totalMinutes += minutes;
    });
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var weekKeys = [], cursor = parseDate(today);
    for (var i = 6; i >= 0; i--) {
      var d = new Date(cursor.getTime() - i * 86400000);
      weekKeys.push(isoDay(d));
    }
    var weekMinutes = weekKeys.reduce(function (a, k) { return a + (byDay[k] || 0); }, 0);
    var goal = isNum(goalMinutes) && goalMinutes > 0 ? goalMinutes : null;
    return {
      byDay: byDay, bySubject: bySubject, weekKeys: weekKeys,
      todayMinutes: byDay[today] || 0, weekMinutes: weekMinutes,
      totalMinutes: totalMinutes, sessionCount: rows.length,
      goalMinutes: goal, goalPercent: goal ? round(weekMinutes / goal * 100, 1) : null,
      averageMinutes: round(weekMinutes / 7, 1)
    };
  }

  function revisionPlan(startDate, examDate, strength) {
    var start = parseDate(startDate);
    if (!start) return null;
    var exam = null;
    if (examDate) { exam = parseDate(examDate); if (!exam) return null; }
    var sets = { easy: [1, 3, 7, 14, 30], medium: [1, 2, 5, 10, 21], hard: [1, 2, 4, 8, 15] };
    var intervals = sets[strength] || sets.medium;
    var plan = [];
    intervals.forEach(function (gap, index) {
      var d = new Date(start.getTime() + gap * 86400000);
      if (exam && d > exam) return;
      plan.push({ stage: index + 1, interval: gap, date: isoDay(d) });
    });
    return plan;
  }

  function gradeGoalPlan(targetPercent, earned, possibleSoFar, remainingMax) {
    if (!isNum(targetPercent) || !isNum(earned) || !isNum(possibleSoFar)) return null;
    if (targetPercent < 0 || targetPercent > 100 || earned < 0 || possibleSoFar < 0) return null;
    var list = (Array.isArray(remainingMax) ? remainingMax : []).map(Number)
      .filter(function (n) { return isNum(n) && n > 0; });
    var remainingPossible = sum(list);
    var grandTotal = possibleSoFar + remainingPossible;
    if (grandTotal <= 0) return null;
    var requiredTotal = round(grandTotal * targetPercent / 100, 2);
    var needed = round(requiredTotal - earned, 2);
    var status = needed <= 0 ? 'achieved' : (needed > remainingPossible ? 'impossible' : 'possible');
    var requiredPercent = remainingPossible > 0 && status === 'possible' ? round(needed / remainingPossible * 100, 1) : null;
    return {
      status: status, grandTotal: grandTotal, requiredTotal: requiredTotal,
      earned: earned, needed: needed, remainingPossible: remainingPossible,
      requiredPercent: requiredPercent,
      perAssessment: list.map(function (max) { return round(needed / remainingPossible * max, 1); }),
      remaining: list.slice()
    };
  }

  function streakStats(dateKeys, todayKey) {
    var counts = {};
    (Array.isArray(dateKeys) ? dateKeys : []).forEach(function (key) {
      if (typeof key !== 'string' || !parseDate(key.slice(0, 10))) return;
      var day = key.slice(0, 10);
      counts[day] = (counts[day] || 0) + 1;
    });
    var keys = Object.keys(counts).sort();
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var cursor = parseDate(today);
    if (!counts[isoDay(cursor)]) cursor = new Date(cursor.getTime() - 86400000);
    var current = 0;
    while (counts[isoDay(cursor)]) {
      current++;
      cursor = new Date(cursor.getTime() - 86400000);
    }
    var longest = 0, run = 0, previous = null;
    keys.forEach(function (key) {
      run = previous && daysBetween(previous, key) === 1 ? run + 1 : 1;
      if (run > longest) longest = run;
      previous = key;
    });
    var last35 = [], anchor = parseDate(today);
    for (var i = 34; i >= 0; i--) {
      var day = isoDay(new Date(anchor.getTime() - i * 86400000));
      last35.push({ date: day, count: counts[day] || 0 });
    }
    return { current: current, longest: longest, totalDays: keys.length, last35: last35, today: today };
  }

  /* Additional advanced dashboards. Still pure: no DOM, storage or network. */
  function syllabusCoverage(topics) {
    if (!Array.isArray(topics)) return null;
    var valid = topics.filter(function (t) { return t && typeof t.subject === 'string' && t.subject.trim(); });
    if (!valid.length) return null;
    var weights = { low: 0.4, medium: 0.7, high: 1 };
    var statuses = { 'not-started': 1, 'in-progress': 1, done: 1 };
    var groups = {}, done = 0, inProgress = 0, notStarted = 0, confidenceTotal = 0;
    valid.forEach(function (t) {
      var subject = t.subject.trim();
      var status = statuses[t.status] ? t.status : 'not-started';
      var confidence = weights[t.confidence] ? t.confidence : 'medium';
      confidenceTotal += weights[confidence];
      if (status === 'done') done++;
      else if (status === 'in-progress') inProgress++;
      else notStarted++;
      var group = groups[subject] || (groups[subject] = { subject: subject, total: 0, done: 0, inProgress: 0 });
      group.total++;
      if (status === 'done') group.done++;
      if (status === 'in-progress') group.inProgress++;
    });
    var bySubject = Object.keys(groups).map(function (key) {
      var g = groups[key];
      g.percent = round(g.done / g.total * 100, 1);
      return g;
    }).sort(function (a, b) {
      return a.percent - b.percent || b.total - a.total || a.subject.localeCompare(b.subject);
    });
    return {
      total: valid.length, done: done, inProgress: inProgress, notStarted: notStarted,
      percent: round(done / valid.length * 100, 1),
      confidencePercent: round(confidenceTotal / valid.length * 100, 1),
      bySubject: bySubject, focus: bySubject.slice(0, 3)
    };
  }

  function readinessScore(values) {
    if (!values || typeof values !== 'object') return null;
    var definitions = [
      { key: 'marks', label: 'Marks average', weight: 0.35 },
      { key: 'coverage', label: 'Syllabus coverage', weight: 0.25 },
      { key: 'revision', label: 'Revision completed', weight: 0.25 },
      { key: 'consistency', label: 'Study consistency', weight: 0.15 }
    ];
    var signals = definitions.map(function (d) {
      var v = Number(values[d.key]);
      if (!isNum(v) || v < 0 || v > 100) return null;
      return { key: d.key, label: d.label, weight: d.weight, value: round(v, 1), contribution: round(v * d.weight, 1) };
    });
    if (signals.some(function (s) { return !s; })) return null;
    var score = round(sum(signals.map(function (s) { return s.value * s.weight; })), 1);
    var band = score >= 80 ? 'Exam ready' : score >= 65 ? 'On track' : score >= 45 ? 'Needs focus' : 'High risk';
    var weakest = signals.slice().sort(function (a, b) { return a.value - b.value || a.weight - b.weight; })[0];
    var advice = {
      marks: 'Work through the required-marks tool for your weakest subject first.',
      coverage: 'Finish one more syllabus topic and mark it complete.',
      revision: 'Open the Spaced Revision Scheduler and clear the next due review.',
      consistency: 'Log one more focused study day to rebuild your streak.'
    };
    return {
      score: score, band: band, weakest: weakest, signals: signals,
      actions: score >= 80
        ? ['Keep the routine going with short, spaced reviews.', 'Use the final week for timed practice and mistake review.']
        : [advice[weakest.key], 'Recheck this score after your next study session.']
    };
  }

  function studyForecast(values) {
    if (!values || typeof values !== 'object') return null;
    var total = Number(values.totalUnits), completed = Number(values.completedUnits);
    var rate = Number(values.unitsPerHour), daily = Number(values.dailyHours), days = Number(values.daysLeft);
    if (!isNum(total) || total <= 0 || !isNum(completed) || completed < 0 || !isNum(rate) || rate <= 0 ||
        !isNum(daily) || daily <= 0 || !isNum(days) || days <= 0) return null;
    completed = Math.min(completed, total);
    var remaining = Math.max(0, total - completed);
    var capacity = rate * daily;
    var projectedUnits = Math.min(total, completed + capacity * days);
    var finishDays = remaining === 0 ? 0 : Math.ceil(remaining / capacity);
    var status = completed >= total ? 'complete' : projectedUnits >= total ? 'on-track' : 'behind';
    var curve = [];
    var steps = Math.min(Math.ceil(days), 10);
    for (var i = 0; i <= steps; i++) {
      var fraction = i / steps;
      var day = round(days * fraction, 1);
      curve.push({
        day: day,
        ideal: round(Math.min(100, (completed + remaining * fraction) / total * 100), 1),
        projected: round(Math.min(100, (completed + capacity * day) / total * 100), 1)
      });
    }
    return {
      total: total, completed: round(completed, 2), remaining: round(remaining, 2),
      projectedUnits: round(projectedUnits, 2),
      projectedPercent: round(projectedUnits / total * 100, 1),
      requiredPerDay: remaining === 0 ? 0 : round(remaining / days, 2),
      requiredHoursPerDay: remaining === 0 ? 0 : round(remaining / days / rate, 1),
      capacityPerDay: round(capacity, 2),
      finishDays: finishDays,
      bufferDays: status === 'on-track' ? Math.max(0, Math.ceil(days) - finishDays) : null,
      status: status, curve: curve
    };
  }

  function priorityMatrix(tasks, dailyHours, todayKey) {
    if (!Array.isArray(tasks)) return null;
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var capacity = isNum(Number(dailyHours)) && Number(dailyHours) > 0 ? Number(dailyHours) : null;
    var importance = { high: 3, medium: 2, low: 1 };
    var rows = [];
    tasks.forEach(function (t) {
      if (!t || !String(t.title || '').trim()) return;
      var due = String(t.due || '').slice(0, 10);
      var left = daysBetween(today, due);
      if (left === null) return;
      var level = importance[t.priority] || 2;
      var hours = isNum(Number(t.hours)) && Number(t.hours) > 0 ? Number(t.hours) : 1;
      var urgency = left <= 0 ? 4 : left <= 2 ? 3 : left <= 7 ? 2 : 1;
      var effort = hours <= 1 ? 2 : hours <= 3 ? 1 : 0;
      rows.push({
        title: String(t.title).trim(), subject: String(t.subject || '').trim(), due: due,
        priority: importance[t.priority] ? t.priority : 'medium', hours: hours,
        daysLeft: left, bucket: left <= 0 ? 'now' : left <= 7 ? 'week' : 'later',
        urgency: urgency, importance: level, score: urgency * level + effort
      });
    });
    if (!rows.length) return null;
    rows.sort(function (a, b) {
      return b.score - a.score || a.daysLeft - b.daysLeft || a.title.localeCompare(b.title);
    });
    var byDay = [], anchor = parseDate(today);
    for (var i = 0; i < 7; i++) {
      var key = isoDay(new Date(anchor.getTime() + i * 86400000));
      var hours = rows.filter(function (r) { return r.due === key; })
        .reduce(function (a, r) { return a + r.hours; }, 0);
      byDay.push({ date: key, hours: round(hours, 1), overload: capacity !== null && hours > capacity });
    }
    var counts = { now: 0, week: 0, later: 0 };
    rows.forEach(function (r) { counts[r.bucket]++; });
    return {
      rows: rows, byDay: byDay, counts: counts, capacity: capacity,
      overloadedDays: byDay.filter(function (d) { return d.overload; }).length,
      totalHours: round(sum(rows.map(function (r) { return r.hours; })), 1)
    };
  }

  /* Learning-theory dashboards. Still pure: these model planning signals,
     not guarantees, and never read storage or the network. */
  function deliberatePractice(values) {
    if (!values || typeof values !== 'object') return null;
    var current = Number(values.currentLevel), target = Number(values.targetLevel);
    var sessions = Number(values.sessionsPerWeek), minutes = Number(values.minutesPerSession), weeks = Number(values.weeks);
    if (!isNum(current) || !isNum(target) || current < 1 || current > 10 || target < 1 || target > 10 || target < current) return null;
    if (!isNum(sessions) || sessions <= 0 || !isNum(minutes) || minutes <= 0 || !isNum(weeks) || weeks <= 0) return null;
    var multipliers = { coach: 1, peer: 1.1, 'past-paper': 1.15, 'self-quiz': 1.25 };
    var multiplier = multipliers[values.feedback] || 1.25;
    var steps = [], hours = 0, level = current;
    while (level < target) {
      var adjusted = round((3 + level * 1.5) * multiplier, 2);
      steps.push({ from: level, to: level + 1, hours: adjusted });
      hours += adjusted;
      level++;
    }
    if (!steps.length) steps.push({ from: current, to: current, hours: 0 });
    var requiredHours = round(hours, 2);
    var weeklyHours = round(sessions * minutes / 60, 2);
    var availableHours = round(weeklyHours * weeks, 2);
    var requiredWeeks = weeklyHours > 0 ? round(requiredHours / weeklyHours, 1) : null;
    var capacityPercent = requiredHours > 0 ? round(availableHours / requiredHours * 100, 1) : 100;
    var themes = ['Weakest subskill', 'Timed repetition', 'Feedback review', 'Mixed recall'];
    var nextSessions = themes.map(function (theme, i) {
      return { number: i + 1, theme: theme, minutes: Math.round(minutes) };
    });
    return {
      currentLevel: current, targetLevel: target, steps: steps, multiplier: multiplier,
      requiredHours: requiredHours, weeklyHours: weeklyHours, availableHours: availableHours,
      requiredWeeks: requiredWeeks, weeklyTarget: round(requiredHours / weeks, 2),
      capacityPercent: capacityPercent, gapHours: round(Math.max(0, requiredHours - availableHours), 2),
      status: availableHours >= requiredHours ? 'enough' : 'short', nextSessions: nextSessions
    };
  }

  function feynmanClarity(text, concept) {
    var content = String(text == null ? '' : text).trim();
    if (content.length < 30) return null;
    var stats = textStats(content);
    var words = content.toLowerCase().match(/[a-z']+/g) || [];
    var simplePercent = words.length ? round(words.filter(function (w) { return w.length <= 6; }).length / words.length * 100, 1) : 0;
    var sentences = Math.max(1, stats.sentences);
    var sentenceLength = round(stats.words / sentences, 1);
    var jargonList = ['utilize', 'utilise', 'methodology', 'paradigm', 'substantiate', 'approximately',
      'fundamental', 'consequently', 'notwithstanding', 'plethora', 'aforementioned', 'inherently'];
    var lower = content.toLowerCase();
    var jargonHits = jargonList.filter(function (word) { return lower.indexOf(word) !== -1; });
    var longWords = words.filter(function (w) { return w.length > 12; }).length;
    var questions = (content.match(/\?/g) || []).length;
    var examples = (content.match(/\b(for example|such as|imagine|e\.g\.)\b/gi) || []).length;
    var mentioned = concept ? lower.indexOf(String(concept).toLowerCase().trim()) !== -1 : false;
    var components = {
      sentences: round(Math.max(0, Math.min(100, 100 - Math.max(0, sentenceLength - 14) * 5)), 1),
      simple: simplePercent,
      teaching: round(Math.min(100, examples * 30 + questions * 15 + (stats.paragraphs > 1 ? 10 : 0)), 1),
      jargon: round(Math.max(0, 100 - jargonHits.length * 15 - longWords * 3), 1),
      coverage: mentioned ? 100 : 70
    };
    var score = round(components.sentences * 0.25 + components.simple * 0.3 + components.teaching * 0.2 +
      components.jargon * 0.15 + components.coverage * 0.1, 1);
    var gaps = [];
    if (sentenceLength > 18) gaps.push('Split long sentences. Aim for about 14 words per sentence.');
    if (simplePercent < 65) gaps.push('Replace long words with everyday words.');
    if (!examples) gaps.push('Add one example or analogy in plain language.');
    if (!questions) gaps.push('Write a question a beginner would ask, then answer it.');
    if (jargonHits.length) gaps.push('Translate jargon: ' + jargonHits.slice(0, 3).join(', ') + '.');
    if (concept && !mentioned) gaps.push('Name the concept explicitly so the explanation stays anchored.');
    if (!gaps.length) gaps.push('The explanation is clear. Test it by teaching it aloud from memory.');
    return {
      score: score, band: score >= 85 ? 'Clear enough to teach' : score >= 70 ? 'Almost there' :
        score >= 50 ? 'Needs simpler words' : 'Find the gaps',
      stats: stats, sentenceLength: sentenceLength, simplePercent: simplePercent,
      jargonHits: jargonHits, longWords: longWords, questions: questions, examples: examples,
      conceptMentioned: mentioned, components: components, gaps: gaps
    };
  }

  function interleavingPlan(rows, options) {
    var list = (Array.isArray(rows) ? rows : []).map(function (row) {
      if (!row || !String(row.name || '').trim()) return null;
      var confidence = { low: 'low', medium: 'medium', high: 'high' }[row.confidence] || 'medium';
      return { name: String(row.name).trim(), confidence: confidence };
    }).filter(Boolean);
    if (list.length < 2) return null;
    var opts = options || {};
    var days = Number(opts.days), minutes = Number(opts.minutesPerDay), session = Number(opts.sessionMinutes);
    if (!isNum(days) || days < 1 || days > 90 || !isNum(minutes) || minutes <= 0 || !isNum(session) || session <= 0) return null;
    var mode = opts.mode === 'weak-first' || opts.mode === 'strict' ? opts.mode : 'weighted';
    var weights = { low: 3, medium: 2, high: 1 };
    var totals = list.map(function () { return { minutes: 0, sessions: 0 }; });
    var counts = list.map(function () { return 0; });
    var anchor = opts.startDate && parseDate(opts.startDate) ? parseDate(opts.startDate) : new Date();
    var schedule = [], last = -1;
    for (var d = 0; d < Math.ceil(days); d++) {
      var date = isoDay(new Date(anchor.getTime() + d * 86400000));
      var slots = Math.max(1, Math.min(4, Math.floor(minutes / session)));
      var chosen = [], used = {};
      for (var s = 0; s < slots; s++) {
        var pick = -1;
        if (mode === 'strict') {
          for (var k = 0; k < list.length; k++) {
            var idx = (d * slots + s + k) % list.length;
            if (idx !== last && !used[idx]) { pick = idx; break; }
          }
        } else {
          /* Pick the topic furthest below its confidence-based share, so weak
             areas really do get more blocks instead of merely more pool entries. */
          var targets = mode === 'weak-first' ? { low: 5, medium: 2, high: 1 } : weights;
          var totalWeight = list.reduce(function (a, topic) { return a + targets[topic.confidence]; }, 0);
          var assigned = schedule.reduce(function (a, day) { return a + day.topics.length; }, 0) + chosen.length;
          var best = -Infinity;
          for (var c = 0; c < list.length; c++) {
            if (used[c] || c === last) continue;
            var deficit = targets[list[c].confidence] / totalWeight * (assigned + 1) - counts[c];
            if (deficit > best + 1e-9) { pick = c; best = deficit; }
          }
        }
        if (pick < 0) {
          for (var q = 0; q < list.length; q++) { if (!used[q]) { pick = q; break; } }
        }
        if (pick < 0) break;
        var spent = chosen.reduce(function (a, x) { return a + x.minutes; }, 0);
        var mins = Math.min(session, minutes - spent);
        if (mins <= 0) break;
        chosen.push({
          name: list[pick].name, confidence: list[pick].confidence, minutes: mins,
          focus: list[pick].confidence === 'low' ? 'Rebuild' : list[pick].confidence === 'medium' ? 'Strengthen' : 'Maintain'
        });
        used[pick] = true;
        totals[pick].minutes += mins;
        totals[pick].sessions++;
        counts[pick]++;
        last = pick;
      }
      schedule.push({ day: d + 1, date: date, topics: chosen, minutes: chosen.reduce(function (a, x) { return a + x.minutes; }, 0) });
    }
    var flat = schedule.reduce(function (a, day) { return a.concat(day.topics); }, []);
    var transitions = 0;
    for (var i = 1; i < flat.length; i++) { if (flat[i].name !== flat[i - 1].name) transitions++; }
    var byTopic = list.map(function (topic, i) {
      return { name: topic.name, confidence: topic.confidence, minutes: round(totals[i].minutes, 1), sessions: totals[i].sessions };
    }).sort(function (a, b) { return b.minutes - a.minutes || a.name.localeCompare(b.name); });
    return {
      schedule: schedule, totals: byTopic,
      mixScore: flat.length > 1 ? round(transitions / (flat.length - 1) * 100, 1) : 0,
      sessionMinutes: session, days: schedule.length,
      totalMinutes: round(schedule.reduce(function (a, day) { return a + day.minutes; }, 0), 1)
    };
  }

  function confidenceCalibration(rows) {
    var list = (Array.isArray(rows) ? rows : []).map(function (row) {
      if (!row) return null;
      var predicted = Number(row.predicted), actual = Number(row.actual);
      if (!isNum(predicted) || !isNum(actual) || predicted < 0 || predicted > 100 || actual < 0 || actual > 100) return null;
      return {
        name: String(row.name || '').trim() || 'Quiz', predicted: round(predicted, 1), actual: round(actual, 1),
        error: round(predicted - actual, 1), absError: round(Math.abs(predicted - actual), 1)
      };
    }).filter(Boolean);
    if (!list.length) return null;
    var meanAbs = round(sum(list.map(function (r) { return r.absError; })) / list.length, 1);
    var bias = round(sum(list.map(function (r) { return r.error; })) / list.length, 1);
    var brier = round(sum(list.map(function (r) { return Math.pow(r.error / 100, 2); })) / list.length, 4);
    var half = Math.max(1, Math.floor(list.length / 2));
    var early = sum(list.slice(0, half).map(function (r) { return r.absError; })) / half;
    var later = list.slice(half);
    var late = later.length ? sum(later.map(function (r) { return r.absError; })) / later.length : early;
    var direction = bias > 5 ? 'Overconfident' : bias < -5 ? 'Underconfident' : 'Well calibrated';
    var trend = late < early - 2 ? 'Improving' : late > early + 2 ? 'Slipping' : 'Steady';
    var advice = direction === 'Overconfident'
      ? ['Before each quiz, write one reason your answer could be wrong.']
      : direction === 'Underconfident'
        ? ['List what you already know before predicting; low estimates can hide real progress.']
        : ['Your estimates are close to your results. Keep making a quick prediction before practice.'];
    if (trend === 'Slipping') advice.push('Your gaps grew later in the list. Review feedback after each quiz.');
    else if (trend === 'Improving') advice.push('Your estimates improved over time. Keep the same routine.');
    else advice.push('Check whether the same topics cause the same errors each time.');
    return {
      rows: list, meanAbsError: meanAbs, bias: bias, brier: brier,
      accuracy: round(100 - meanAbs, 1), direction: direction, trend: trend, advice: advice
    };
  }

  /* ---- Everyday student calculators (no DOM, no eval, no network) ---- */

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math  .round(b));
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  function factorial(n) {
    var result = 1;
    for (var i = 2; i <= n; i++) result *= i;
    return result;
  }

  function rationalPair(a, b) {
    var scale = 1;
    [a, b].forEach(function (x) {
      var parts = String(x).split('.');
      if (parts[1]) scale = Math.max(scale, Math.pow(10, Math.min(6, parts[1].length)));
    });
    var n = Math.round(a * scale), d = Math.round(b * scale);
    if (!isNum(n) || !isNum(d) || d === 0) return null;
    var g = gcd(n, d);
    if (!g) return null;
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { n: n, d: d };
  }

  function fractionCalculate(a, b, c, d, op) {
    if (!isNum(a) || !isNum(b) || !isNum(c) || !isNum(d) || b === 0 || d === 0) return null;
    var map = { '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide',
      add: 'add', subtract: 'subtract', multiply: 'multiply', divide: 'divide' };
    var mode = map[op];
    if (!mode) return null;
    var first = rationalPair(a, b), second = rationalPair(c, d);
    if (!first || !second) return null;
    if (mode === 'divide' && second.n === 0) return null;
    var n, den;
    if (mode === 'add') { n = first.n * second.d + second.n * first.d; den = first.d * second.d; }
    else if (mode === 'subtract') { n = first.n * second.d - second.n * first.d; den = first.d * second.d; }
    else if (mode === 'multiply') { n = first.n * second.n; den = first.d * second.d; }
    else { n = first.n * second.d; den = first.d * second.n; }
    if (den === 0) return null;
    var g = gcd(n, den) || 1;
    n /= g; den /= g;
    if (den < 0) { n = -n; den = -den; }
    var whole = n >= 0 ? Math.floor(n / den) : Math.ceil(n / den);
    var remainder = Math.abs(n % den);
    var mixed = remainder === 0 ? String(whole) : (whole === 0 ? '' : whole + ' ') + remainder + '/' + den;
    return {
      numerator: n, denominator: den, decimal: round(n / den, 6), mixed: mixed,
      operation: mode, expression: a + '/' + b + ' ' + ({ add: '+', subtract: '−', multiply: '×', divide: '÷' }[mode]) + ' ' + c + '/' + d
    };
  }

  function ratioSolve(a, b, c) {
    if (!isNum(a) || !isNum(b) || !isNum(c) || a <= 0 || b < 0 || c < 0) return null;
    var x = c * b / a;
    return { x: round(x, 6), factor: round(c / a, 6), statement: a + ':' + b + ' = ' + c + ':' + round(x, 6) };
  }

  function ratioSimplify(a, b, total) {
    if (!isNum(a) || !isNum(b) || a <= 0 || b <= 0) return null;
    if (total !== undefined && total !== null && total !== '' && (!isNum(total) || total < 0)) return null;
    var pair = rationalPair(a, b);
    if (!pair) return null;
    var parts = pair.n + pair.d;
    var result = { a: pair.n, b: pair.d, totalParts: parts, shareA: null, shareB: null };
    if (isNum(total)) {
      result.shareA = round(total * pair.n / parts, 4);
      result.shareB = round(total * pair.d / parts, 4);
    }
    return result;
  }

  function parseNumberList(input) {
    var parts;
    if (Array.isArray(input)) parts = input.map(function (x) { return String(x).trim(); });
    else parts = String(input).split(/[\s,;]+/);
    parts = parts.filter(function (x) { return x !== ''; });
    if (!parts.length) return null;
    var list = [];
    for (var i = 0; i < parts.length; i++) {
      var n = Number(parts[i]);
      if (!isNum(n)) return null;
      list.push(n);
    }
    return list;
  }

  function standardDeviation(values) {
    var list = Array.isArray(values) || typeof values === 'string' ? parseNumberList(values) : values;
    if (!list || !list.length || !list.every(isNum)) return null;
    var n = list.length;
    var mean = sum(list) / n;
    var squares = list.map(function (x) { return Math.pow(x - mean, 2); });
    var popVar = sum(squares) / n;
    var sampleVar = n > 1 ? sum(squares) / (n - 1) : null;
    var min = Math.min.apply(null, list), max = Math.max.apply(null, list);
    return {
      count: n, mean: round(mean, 4), min: min, max: max, range: round(max - min, 4),
      populationVariance: round(popVar, 4), populationDeviation: round(Math.sqrt(popVar), 4),
      sampleVariance: sampleVar === null ? null : round(sampleVar, 4),
      sampleDeviation: sampleVar === null ? null : round(Math.sqrt(sampleVar), 4)
    };
  } 

  function centralTendency(values) {
    var list = Array.isArray(values) || typeof values === 'string' ? parseNumberList(values) : values;
    if (!list || !list.length || !list.every(isNum)) return null;
    var sorted = list.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(sorted.length / 2);
    var median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    var counts = {}, maxCount = 0;
    sorted.forEach(function (x) {
      var key = String(x);
      counts[key] = (counts[key] || 0) + 1;
      if (counts[key] > maxCount) maxCount = counts[key];
    });
    var modes = maxCount > 1 ? Object.keys(counts).filter(function (k) { return counts[k] === maxCount; }).map(Number).sort(function (a, b) { return a - b; }) : [];
    return {
      count: sorted.length, mean: round(sum(sorted) / sorted.length, 4), median: round(median, 4),
      modes: modes, modeLabel: modes.length ? modes.join(', ') : 'No mode',
      min: sorted[0], max: sorted[sorted.length - 1], range: round(sorted[sorted.length - 1] - sorted[0], 4)
    };
  }

  function convertGpaPercent(value, mode) {
    if (!isNum(value)) return null;
    var result, unit, note;
    if (mode === 'gpa-percent') {
      if (value < 0 || value > 4) return null;
      result = value / 4 * 100; unit = '%';
      note = 'Linear conversion on a 4.0 scale. Institutions may use different grade bands.';
    } else if (mode === 'percent-gpa') {
      if (value < 0 || value > 100) return null;
      result = value / 25; unit = 'GPA points';
      note = 'Linear conversion on a 4.0 scale. Official grade bands can differ from this estimate.';
    } else if (mode === 'cgpa-percent') {
      if (value < 0 || value > 10) return null;
      result = value * 9.5; unit = '%';
      note = 'Common 10-point CGPA × 9.5 convention. Check your institution before official use.';
    } else if (mode === 'percent-cgpa') {
      if (value < 0 || value > 100) return null;
      result = value / 9.5; unit = 'CGPA points';
      note = 'Reverse of the common 10-point × 9.5 convention. Check your institution before official use.';
    } else return null;
    return { value: round(result, 2), unit: unit, mode: mode, note: note };
  }

  /* A small, safe expression parser for the Scientific Calculator. It supports
     + - * / % ^ !, parentheses, constants and common functions. It never uses
     eval or Function, so user input is never executed as JavaScript. */
  var SCI_FUNCTIONS = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
    log: 2, ln: 1, sqrt: 1, abs: 1, exp: 1, floor: 1, ceil: 1, round: 1, sign: 1,
    pow: 2, min: 2, max: 2 };

  function sciTokenize(input) {
    var s = String(input).replace(/π/g, 'pi').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√/g, 'sqrt');
    var tokens = [], i = 0;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (/\s/.test(ch)) { i++; continue; }
      var m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i));
      if (m) { tokens.push({ type: 'num', value: Number(m[0]) }); i += m[0].length; continue; }
      m = /^[a-zA-Z]+/.exec(s.slice(i));
      if (m) { tokens.push({ type: 'id', value: m[0].toLowerCase() }); i += m[0].length; continue; }
      if ('+-*/^!(),'.indexOf(ch) !== -1) { tokens.push({ type: 'op', value: ch }); i++; continue; }
      throw new Error('Unexpected character');
    }
    return tokens;
  }

  function scientificEvaluate(expression, angleMode) {
    var tokens;
    try { tokens = sciTokenize(expression); } catch (e) { return null; }
    if (!tokens.length) return null;
    var i = 0, deg = angleMode !== 'rad';

    function peek() { return tokens[i]; }
    function take() { return tokens[i++]; }
    function expect(value) { var t = take(); if (!t || t.value !== value) throw new Error('Expected ' + value); }
    function startsPrimary(t) { return !!t && (t.type === 'num' || t.type === 'id' || (t.type === 'op' && t.value === '(')); }
    function toRad(x) { return deg ? x * Math.PI / 180 : x; }
    function fromRad(x) { return deg ? x * 180 / Math.PI : x; }

    function callFunction(name, args) {
      var x = args[0], y = args[1];
      switch (name) {
        case 'sin': return Math.sin(toRad(x));
        case 'cos': return Math.cos(toRad(x));
        case 'tan': return Math.tan(toRad(x));
        case 'asin': if (x < -1 || x > 1) throw new Error('Domain'); return fromRad(Math.asin(x));
        case 'acos': if (x < -1 || x > 1) throw new Error('Domain'); return fromRad(Math.acos(x));
        case 'atan': return fromRad(Math.atan(x));
        case 'log':
          if (x <= 0) throw new Error('Domain');
          if (args.length === 1) return Math.log10(x);
          if (y <= 0 || y === 1) throw new Error('Domain');
          return Math.log(x) / Math.log(y);
        case 'ln': if (x <= 0) throw new Error('Domain'); return Math.log(x);
        case 'sqrt': if (x < 0) throw new Error('Domain'); return Math.sqrt(x);
        case 'abs': return Math.abs(x);
        case 'exp': return Math.exp(x);
        case 'floor': return Math.floor(x);
        case 'ceil': return Math.ceil(x);
        case 'round': return Math.round(x);
         case 'sign': return x > 0 ? 1 : x < 0 ? -1 : 0;
        case 'pow': return Math.pow(x, y);
        case 'min': return Math.min(x, y);
        case 'max': return Math.max(x, y);
        default: throw new Error('Unknown function');
      }
    }

    function parseExpression() {
      var value = parseTerm();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        var op = take().value, right = parseTerm();
        value = op === '+' ? value + right : value - right;
      }
      return value;
    }
    function parseTerm() {
      var value = parseUnary();
      while (peek()) {
        var t = peek(), op = null;
        if (t.type === 'op' && (t.value === '*' || t.value === '/' || t.value === '%')) op = take().value;
        else if (startsPrimary(t)) op = '*';
        else break;
        var right = parseUnary();
        if ((op === '/' || op === '%') && right === 0) throw new Error('Divide by zero');
        value = op === '*' ? value * right : op === '/' ? value / right : value % right;
      }
      return value;
    }
    function parseUnary() {
      var t = peek();
      if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
        var op = take().value, value = parseUnary();
        return op === '-' ? -value : value;
      }
      return parsePower();
    } 
    function parsePower() {
      var value = parsePostfix();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        take();
        value = Math.pow(value, parseUnary());
      }
      return value;
    }
    function parsePostfix() {
      var value = parsePrimary();
      while (peek() && peek().type === 'op' && peek().value === '!') {
        take();
        if (value < 0 || Math.floor(value) !== value || value > 170) throw new Error('Invalid factorial');
        value = factorial(value);
      }
      return value;
    }
    function parsePrimary() {
      var t = take();
      if (!t) throw new Error('Unexpected end');
      if (t.type === 'num') return t.value;
      if (t.type === 'op' && t.value === '(') { var v = parseExpression(); expect(')'); return v; }
      if (t.type === 'id') {
        if (t.value === 'pi') return Math.PI;
        if (t.value === 'e') return Math.E;
        if (t.value === 'tau') return 2 * Math.PI;
        if (!SCI_FUNCTIONS[t.value]) throw new Error('Unknown name');
        expect('(');
        var args = [parseExpression()];
        while (peek() && peek().type === 'op' && peek().value === ',') {
          take();
          if (args.length >= 2) throw new Error('Too many arguments');
          args.push(parseExpression());
        }
        expect(')');
        return callFunction(t.value, args);
      }
      throw new Error('Unexpected token');
    }

    try {
      var value = parseExpression();
      if (i < tokens.length || !isNum(value)) return null;
      return { value: round(value, 10), mode: deg ? 'deg' : 'rad' };
    } catch (e) { return null; }
  }

  /* ---- Geometry, algebra and time helpers for the next six tools ---- */

  function linearEquation(slope, intercept) {
    var s = T_fmt(slope), b = T_fmt(intercept);
    if (b === '0') return 'y = ' + s + 'x';
    return 'y = ' + s + 'x ' + (intercept < 0 ? '− ' + Math.abs(intercept) : '+ ' + b);
  }
  function T_fmt(n) {
    var v = round(n, 6);
    return String(v === 0 ? 0 : v);
  }

  function slopeFromPoints(x1, y1, x2, y2) {
    if (!isNum(x1) || !isNum(y1) || !isNum(x2) || !isNum(y2)) return null;
    var dx = x2 - x1, dy = y2 - y1;
    if (dx === 0) {
      return { vertical: true, slope: null, intercept: null, equation: 'x = ' + T_fmt(x1),
        rise: round(dy, 6), run: 0, angle: null, distance: round(Math.abs(dy), 6) };
    }
    var slope = dy / dx, intercept = y1 - slope * x1;
    return {
      vertical: false, slope: round(slope, 6), intercept: round(intercept, 6),
      equation: linearEquation(slope, intercept), rise: round(dy, 6), run: round(dx, 6),
      angle: round(Math.atan(slope) * 180 / Math.PI, 4),
      distance: round(Math.sqrt(dx * dx + dy * dy), 6)
    };
  }

  function quadraticRoots(a, b, c) {
    if (!isNum(a) || !isNum(b) || !isNum(c) || a === 0) return null;
    var d = b * b - 4 * a * c;
    var vertexX = -b / (2 * a), vertexY = a * vertexX * vertexX + b * vertexX + c;
    var base = { discriminant: round(d, 6), vertex: { x: round(vertexX, 6), y: round(vertexY, 6) } };
    if (d > 0) {
      var rootD = Math.sqrt(d);
      return Object.assign(base, { type: 'two-real', roots: [round((-b + rootD) / (2 * a), 6), round((-b - rootD) / (2 * a), 6)] });
    }
    if (d === 0) return Object.assign(base, { type: 'one-real', roots: [round(-b / (2 * a), 6)] });
    return Object.assign(base, { type: 'complex',
      roots: [
        { real: round(-b / (2 * a), 6), imaginary: round(Math.sqrt(-d) / (2 * Math.abs(a)), 6) },
        { real: round(-b / (2 * a), 6), imaginary: round(-Math.sqrt(-d) / (2 * Math.abs(a)), 6) }
      ] });
  }

  function pythagorean(a, b, c, mode) {
    if (!isNum(a) || !isNum(b) || !isNum(c) || a < 0 || b < 0 || c < 0) return null;
    var missing, value, legs;
    if (mode === 'hypotenuse') {
      if (a <= 0 || b <= 0) return null;
      value = Math.sqrt(a * a + b * b); missing = 'c'; legs = [a, b];
    } else if (mode === 'leg-a') {
      if (b <= 0 || c <= 0 || c <= b) return null;
      value = Math.sqrt(c * c - b * b); missing = 'a'; legs = [value, b];
    } else if (mode === 'leg-b') {
      if (a <= 0 || c <= 0 || c <= a) return null;
      value = Math.sqrt(c * c - a * a); missing = 'b'; legs = [a, value];
    } else return null;
    var answer = round(value, 6);
    return {
      missing: missing, value: answer,
      legs: [round(legs[0], 6), round(legs[1], 6)],
      hypotenuse: round(mode === 'hypotenuse' ? value : c, 6),
      statement: mode === 'hypotenuse'
        ? 'c = √(' + T_fmt(a) + '² + ' + T_fmt(b) + '²) = ' + answer
        : missing + ' = √(' + T_fmt(c) + '² − ' + T_fmt(mode === 'leg-a' ? b : a) + '²) = ' + answer
    };
  }

  function areaOfShape(shape, d) {
    d = d || {};
    var a = d.a, b = d.b, h = d.h, r = d.r, area;
    if (shape === 'rectangle' || shape === 'parallelogram') {
      if (!isNum(a) || !isNum(b) || a <= 0 || b <= 0) return null;
      area = a * b;
      return { area: round(area, 6), formula: 'A = base × height', shape: shape, inputs: { base: a, height: b } };
    }
    if (shape === 'triangle') {
      if (!isNum(a) || !isNum(h) || a <= 0 || h <= 0) return null;
      area = a * h / 2;
      return { area: round(area, 6), formula: 'A = ½ × base × height', shape: shape, inputs: { base: a, height: h } };
    }
    if (shape === 'circle') {
      if (!isNum(r) || r <= 0) return null;
      area = Math.PI * r * r;
      return { area: round(area, 6), formula: 'A = πr²', shape: shape, inputs: { radius: r } };
    }
    if (shape === 'trapezoid') {
      if (!isNum(a) || !isNum(b) || !isNum(h) || a <= 0 || b <= 0 || h <= 0) return null;
      area = (a + b) * h / 2;
      return { area: round(area, 6), formula: 'A = ½(a + b) × height', shape: shape, inputs: { a: a, b: b, height: h } };
    }
    return null;
  }

  function volumeOfShape(shape, d) {
    d = d || {};
    var a = d.a, b = d.b, h = d.h, r = d.r, v;
    if (shape === 'cube') {
      if (!isNum(a) || a <= 0) return null;
      v = a * a * a;
      return { volume: round(v, 6), formula: 'V = side³', shape: shape, inputs: { side: a } };
    }
    if (shape === 'prism') {
      if (!isNum(a) || !isNum(b) || !isNum(h) || a <= 0 || b <= 0 || h <= 0) return null;
      v = a * b * h;
      return { volume: round(v, 6), formula: 'V = length × width × height', shape: shape, inputs: { length: a, width: b, height: h } };
    }
    if (shape === 'cylinder') {
      if (!isNum(r) || !isNum(h) || r <= 0 || h <= 0) return null;
      v = Math.PI * r * r * h;
      return { volume: round(v, 6), formula: 'V = πr²h', shape: shape, inputs: { radius: r, height: h } };
    }
    if (shape === 'sphere') {
      if (!isNum(r) || r <= 0) return null;
      v = 4 / 3 * Math.PI * r * r * r;
      return { volume: round(v, 6), formula: 'V = 4/3 × πr³', shape: shape, inputs: { radius: r } };
    }
    if (shape === 'cone') {
      if (!isNum(r) || !isNum(h) || r <= 0 || h <= 0) return null;
      v = Math.PI * r * r * h / 3;
      return { volume: round(v, 6), formula: 'V = ⅓ × πr²h', shape: shape, inputs: { radius: r, height: h } };
    }
    return null;
  }

  function timeCalculate(first, second, op) {
    if (!first || !second || !isNum(first.h) || !isNum(first.m) || !isNum(first.s) ||
        !isNum(second.h) || !isNum(second.m) || !isNum(second.s)) return null;
    var parts = [first, second];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].h < 0 || parts[i].m < 0 || parts[i].m > 59 || parts[i].s < 0 || parts[i].s > 59) return null;
    }
    var a = first.h * 3600 + first.m * 60 + first.s;
    var b = second.h * 3600 + second.m * 60 + second.s;
    if (op !== 'add' && op !== 'subtract') return null;
    var total = op === 'add' ? a + b : a - b;
    var sign = total < 0 ? '-' : '';
    var abs = Math.abs(total);
    var h = Math.floor(abs / 3600), m = Math.floor((abs % 3600) / 60), s = abs % 60;
    return {
      totalSeconds: total, hours: h, minutes: m, seconds: s, sign: sign,
      display: sign + h + 'h ' + m + 'm ' + s + 's',
      decimalHours: round(total / 3600, 4),
      firstSeconds: a, secondSeconds: b,
      note: op === 'subtract' && total < 0 ? 'The second time is longer than the first, so the difference is negative.' : null
    };
  }

  /* Summarises device-local active-time events alongside saved study sessions.
     Events are flushed by active-time.js and never leave this browser. The
     combined figure is a local activity signal: a saved study session can also
     overlap with time spent on this site, so it is not a unique-person total. */
  function activeTimeSummary(events, sessions, goalMinutes, todayKey) {
    var rows = Array.isArray(events) ? events : [];
    var byDay = {}, bySource = {}, byPage = {}, totalSeconds = 0;
    rows.forEach(function (row) {
      var seconds = Number(row && row.seconds);
      var day = row && typeof row.day === 'string' ? row.day.slice(0, 10) : '';
      if (!isNum(seconds) || seconds <= 0 || !parseDate(day)) return;
      seconds = Math.min(Math.floor(seconds), 86400);
      var source = String((row && row.source) || (row && row.page) || 'page').trim() || 'page';
      var page = String((row && row.page) || 'page').trim() || 'page';
      byDay[day] = (byDay[day] || 0) + seconds;
      bySource[source] = (bySource[source] || 0) + seconds;
      byPage[page] = (byPage[page] || 0) + seconds;
      totalSeconds += seconds;
    });
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var weekKeys = [], cursor = parseDate(today);
    for (var i = 6; i >= 0; i--) {
      weekKeys.push(isoDay(new Date(cursor.getTime() - i * 86400000)));
    }
    var weekSeconds = weekKeys.reduce(function (a, k) { return a + (byDay[k] || 0); }, 0);
    function top(map) {
      return Object.keys(map).sort(function (a, b) {
        return map[b] - map[a] || a.localeCompare(b);
      }).slice(0, 5).map(function (name) { return { name: name, seconds: map[name] }; });
    }
    var study = hoursSummary(sessions, goalMinutes, today);
    var studyRows = Array.isArray(sessions) ? sessions : [];
    var focusByDay = {}, focusSeconds = 0;
    studyRows.forEach(function (row) {
      var seconds = Number(row && row.seconds);
      if (!isNum(seconds) || seconds <= 0) {
        var minutes = Number(row && row.minutes);
        seconds = isNum(minutes) && minutes > 0 ? minutes * 60 : 0;
      }
      var day = row && typeof row.date === 'string' ? row.date.slice(0, 10) : '';
      if (!seconds || !parseDate(day)) return;
      seconds = Math.min(Math.floor(seconds), 86400);
      focusByDay[day] = (focusByDay[day] || 0) + seconds;
      focusSeconds += seconds;
    });
    var combinedByDay = {};
    Object.keys(byDay).forEach(function (key) { combinedByDay[key] = byDay[key]; });
    Object.keys(focusByDay).forEach(function (key) { combinedByDay[key] = (combinedByDay[key] || 0) + focusByDay[key]; });
    var weekFocusSeconds = weekKeys.reduce(function (a, k) { return a + (focusByDay[k] || 0); }, 0);
    var weekCombinedSeconds = weekKeys.reduce(function (a, k) { return a + (combinedByDay[k] || 0); }, 0);
    var goalSeconds = study.goalMinutes ? study.goalMinutes * 60 : null;
    return {
      byDay: byDay, bySource: bySource, byPage: byPage, weekKeys: weekKeys,
      topSources: top(bySource), topPages: top(byPage),
      todaySeconds: byDay[today] || 0, weekSeconds: weekSeconds, totalSeconds: totalSeconds,
      study: study, focusByDay: focusByDay, focusSeconds: focusSeconds,
      todayFocusSeconds: focusByDay[today] || 0, weekFocusSeconds: weekFocusSeconds,
      combinedByDay: combinedByDay,
      todayCombinedSeconds: combinedByDay[today] || 0,
      weekCombinedSeconds: weekCombinedSeconds,
      combinedSeconds: totalSeconds + focusSeconds,
      
      goalSeconds: goalSeconds,
      goalPercent: goalSeconds ? round(weekCombinedSeconds / goalSeconds * 100, 1) : null,
      siteGoalPercent: goalSeconds ? round(weekSeconds / goalSeconds * 100, 1) : null
    };
  }

  /* Turns a small subject list into a capacity-aware seven-day study schedule.
     Priority and deadline decide the order; block length and daily hours decide
     what actually fits. Anything that cannot fit is reported, not hidden. */
  function weeklyStudySchedule(text, dailyHours, blockMinutes, startKey) {
    var lines = String(text || '').split(/\r?\n/);
    var priorities = { high: 3, medium: 2, low: 1, '3': 3, '2': 2, '1': 1 };
    var rows = [];
    lines.forEach(function (line) {
      var clean = String(line).trim();
      if (!clean || clean.charAt(0) === '#') return;
      var parts = clean.split(/[|,]/).map(function (part) { return String(part).trim(); });
      var name = parts[0];
      var hours = Number(parts[1]);
      var priority = String(parts[2] || 'medium').toLowerCase();
      var deadline = parts[3] || '';
      if (!name || !isNum(hours) || hours <= 0 || hours > 40) return;
      if (deadline && !parseDate(deadline.slice(0, 10))) deadline = '';
      rows.push({
        name: name.slice(0, 60), hours: round(hours, 2),
        priority: priorities[priority] ? priority : 'medium',
        weight: priorities[priority] || 2, deadline: deadline.slice(0, 10)
      });
    });
    rows = rows.slice(0, 12);
    if (!rows.length) return null;
    var capacity = isNum(Number(dailyHours)) && Number(dailyHours) > 0 ? Math.min(Number(dailyHours), 16) * 60 : 180;
    var block = isNum(Number(blockMinutes)) && Number(blockMinutes) >= 10 ? Math.min(Number(blockMinutes), 180) : 45;
    var start = startKey && parseDate(startKey) ? startKey : isoDay(new Date());
    var anchor = parseDate(start);
    rows.forEach(function (row) {
      var left = row.deadline ? daysBetween(start, row.deadline) : null;
      row.urgency = left === null ? 1 : left <= 0 ? 5 : left <= 2 ? 4 : left <= 7 ? 3 : 1;
      row.score = row.weight * 3 + row.urgency * 2 + (row.hours <= 2 ? 1 : 0);
    });
    rows.sort(function (a, b) { return b.score - a.score || a.hours - b.hours || a.name.localeCompare(b.name); });
    var days = [];
    for (var i = 0; i < 7; i++) {
      var key = isoDay(new Date(anchor.getTime() + i * 86400000));
      days.push({ date: key, label: new Date(key + 'T12:00:00Z').toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' }),
        capacityMinutes: capacity, usedMinutes: 0, blocks: [] });
    }
    var placed = 0, unplaced = 0, blockCount = 0;
    rows.forEach(function (row) {
      var remaining = Math.round(row.hours * 60);
      while (remaining > 0 && blockCount < 300) {
        var slotLength = Math.min(block, remaining);
        var placedBlock = false;
        for (var d = 0; d < days.length; d++) {
          if (days[d].usedMinutes + slotLength <= days[d].capacityMinutes) {
            days[d].usedMinutes += slotLength;
            days[d].blocks.push({ subject: row.name, minutes: slotLength, priority: row.priority, deadline: row.deadline });
            placed += slotLength;
            remaining -= slotLength;
            placedBlock = true;
            blockCount++;
            break;
          }
        }
        if (!placedBlock) { unplaced += remaining; break; }
      }
      if (remaining > 0) unplaced += remaining;
    });
    var totalDemand = round(sum(rows.map(function (r) { return r.hours * 60; })), 0);
    return {
      days: days, subjects: rows, totalDemandMinutes: totalDemand,
      capacityMinutes: capacity * 7, placedMinutes: placed, unplacedMinutes: unplaced,
      blockMinutes: block, warnings: unplaced > 0
        ? ['Demand exceeds the seven-day capacity by ' + round(unplaced / 60, 1) + ' hours. Increase daily hours or reduce a subject.']
        : []
    };
  }

  /* Study Workflow Planner: turns exam dates, topic confidence and real
     available minutes into a checkable seven-day workflow. Completed minutes
     are passed back in through options.progress, so replanning only schedules
     what is still left. The function is pure and never touches storage or the
     network. */
  function studyWorkflowPlan(subjects, options, todayKey) {
    var opts = options || {};
    var today = todayKey && parseDate(String(todayKey).slice(0, 10)) ? String(todayKey).slice(0, 10) : isoDay(new Date());
    var start = opts.startDate && parseDate(String(opts.startDate).slice(0, 10)) ? String(opts.startDate).slice(0, 10) : today;
    var dayCount = isNum(Number(opts.days)) ? Math.max(1, Math.min(14, Math.floor(Number(opts.days)))) : 7;
    var daily = isNum(Number(opts.dailyMinutes)) ? Math.max(15, Math.min(600, Math.floor(Number(opts.dailyMinutes)))) : 120;
    var session = isNum(Number(opts.sessionMinutes)) ? Math.max(15, Math.min(180, Math.floor(Number(opts.sessionMinutes)))) : 40;
    var progress = opts.progress && typeof opts.progress === 'object' ? opts.progress : {};
    var checked = opts.checked && typeof opts.checked === 'object' ? opts.checked : {};
    var mode = opts.mode === 'exam-first' || opts.mode === 'weak-first' ? opts.mode : 'balanced';
    var skipWeekends = !!opts.skipWeekends;

    var seen = {};
    var list = [];
    (Array.isArray(subjects) ? subjects : []).forEach(function (row) {
      if (!row || !String(row.name || '').trim()) return;
      var name = String(row.name).trim().slice(0, 60);
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var rawMinutes = Number(row.minutes);
      if (!isNum(rawMinutes)) {
        var rawHours = Number(row.hours);
        rawMinutes = isNum(rawHours) ? rawHours * 60 : 180;
      }
      var target = Math.max(0, Math.min(3000, Math.round(rawMinutes)));
      var confidence = Number(row.confidence);
      if (!isNum(confidence)) confidence = 50;
      confidence = Math.max(0, Math.min(100, Math.round(confidence)));
      var exam = String(row.exam || '').slice(0, 10);
      exam = parseDate(exam) ? exam : null;
      var examDays = exam ? daysBetween(today, exam) : null;
      var done = Number(progress[name] != null ? progress[name] : progress[key]);
      if (!isNum(done)) done = 0;
      done = Math.max(0, Math.min(target, Math.round(done)));
      var urgency = examDays === null ? 28 : examDays < 0 ? 100 : examDays === 0 ? 100 :
        examDays <= 2 ? 92 : examDays <= 5 ? 76 : examDays <= 10 ? 58 : examDays <= 21 ? 40 : 24;
      if (mode === 'exam-first' && examDays !== null && examDays >= 0) urgency = Math.min(100, urgency + 12);
      if (mode === 'weak-first') urgency = Math.max(urgency, 100 - confidence);
      var priority = round(urgency * 0.62 + (100 - confidence) * 0.38, 1);
      list.push({
        name: name, key: key, topic: String(row.topic || '').trim().slice(0, 60),
        targetMinutes: target, carriedMinutes: done, remainingMinutes: Math.max(0, target - done),
        confidence: confidence, exam: exam, examDays: examDays, priority: priority, urgency: urgency
      });
    });
    if (!list.length) return null;

    var ranked = list.slice().sort(function (a, b) {
      return b.priority - a.priority || a.remainingMinutes - b.remainingMinutes || a.name.localeCompare(b.name);
    });

    function splitMinutes(total) {
      var out = [], left = Math.max(0, Math.round(total));
      while (left > 0) {
        var size = left <= Math.round(session * 1.35) ? left : session;
        out.push(size);
        left -= size;
      }
      return out;
    }
    function focusKind(subject, index) {
      var examSoon = subject.examDays !== null && subject.examDays >= 0 && subject.examDays <= 3;
      var cycle = subject.confidence < 40 ? ['Rebuild', 'Diagnose', 'Recall', 'Practice'] :
        subject.confidence < 70 ? ['Strengthen', 'Practice', 'Recall', 'Exam drill'] :
          ['Practice', 'Recall', 'Exam drill', 'Recall'];
      if (examSoon) cycle = ['Exam drill', 'Recall', 'Practice', 'Exam drill'];
      return cycle[index % cycle.length];
    }
    function focusLabel(subject, kind) {
      var topic = subject.topic || 'weak areas';
      if (kind === 'Rebuild') return 'Rebuild ' + topic;
      if (kind === 'Diagnose') return 'Diagnose gaps: ' + topic;
      if (kind === 'Strengthen') return 'Strengthen ' + topic;
      if (kind === 'Recall') return subject.topic ? 'Active recall: ' + subject.topic : 'Active recall';
      if (kind === 'Exam drill') return subject.topic ? 'Exam-style drill: ' + subject.topic : 'Exam-style drill';
      return subject.topic ? 'Practice: ' + subject.topic : 'Practice problems';
    }

    var pools = ranked.map(function (subject) {
      var slug = subject.key.replace(/[^a-z0-9]+/g, '-');
      var examIndex = subject.exam ? daysBetween(start, subject.exam) : null;
      return splitMinutes(subject.remainingMinutes).map(function (mins, index) {
        var kind = focusKind(subject, index);
        var id = [start, slug, index].join('|');
        return {
          id: id, subject: subject.name, subjectKey: subject.key, minutes: mins, kind: kind,
          label: focusLabel(subject, kind), confidence: subject.confidence,
          examDays: subject.examDays, examIndex: examIndex, done: !!checked[id], date: null, day: null
        };
      });
    });

    /* One task from each subject per round keeps the plan interleaved instead
       of filling the first days with a single subject. */
    var ordered = [];
    var positions = pools.map(function () { return 0; });
    var guard = 0;
    while (guard < 2000) {
      var added = false;
      for (var p = 0; p < pools.length; p++) {
        if (positions[p] < pools[p].length) {
          ordered.push(pools[p][positions[p]]);
          positions[p]++;
          added = true;
        }
      }
      if (!added) break;
      guard++;
    }

    var anchor = parseDate(start);
    var days = [];
    var offset = 0;
    var guardDays = 0;
    while (days.length < dayCount && guardDays < 120) {
      var date = isoDay(new Date(anchor.getTime() + offset * 86400000));
      var dayDate = new Date(date + 'T12:00:00Z');
      var dow = dayDate.getUTCDay();
      var isWeekend = dow === 0 || dow === 6;
      if (!(skipWeekends && isWeekend)) {
        days.push({
          day: days.length + 1, date: date,
          label: dayDate.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' }),
          isToday: date === today, capacityMinutes: daily, plannedMinutes: 0, completedMinutes: 0, tasks: []
        });
      }
      offset++;
      guardDays++;
    }

    var unplaced = 0, afterExam = 0;
    ordered.forEach(function (task) {
      var fits = function (day) { return day.plannedMinutes + task.minutes <= day.capacityMinutes; };
      /* Keep pre-exam work before the exam where the window allows it. */
      var candidates = days.filter(function (day) {
        return fits(day) && !(task.examIndex !== null && task.examIndex >= 0 && day.day - 1 > task.examIndex);
      });
      var fallback = false;
      if (!candidates.length) {
        candidates = days.filter(fits);
        fallback = true;
      }
      if (!candidates.length) { unplaced += task.minutes; return; }
      /* Where possible, avoid placing the same subject twice in a row on one
         day; then prefer the day with the most free room to keep loads even. */
      var noRepeat = candidates.filter(function (day) {
        return !day.tasks.length || day.tasks[day.tasks.length - 1].subjectKey !== task.subjectKey;
      });
      var pool = noRepeat.length ? noRepeat : candidates;
      pool.sort(function (a, b) {
        var room = (b.capacityMinutes - b.plannedMinutes) - (a.capacityMinutes - a.plannedMinutes);
        return room || a.day - b.day;
      });
      var day = pool[0];
      if (fallback && task.examIndex !== null && task.examIndex >= 0 && day.day - 1 > task.examIndex) {
        afterExam += task.minutes;
      }
      task.day = day.day;
      task.date = day.date;
      day.tasks.push(task);
      day.plannedMinutes += task.minutes;
      if (task.done) day.completedMinutes += task.minutes;
    });

    var checkedBySubject = {};
    var checkedMinutes = 0;
    ordered.forEach(function (task) {
      if (!task.done) return;
      checkedBySubject[task.subjectKey] = (checkedBySubject[task.subjectKey] || 0) + task.minutes;
      checkedMinutes += task.minutes;
    });

    var summaries = list.map(function (subject) {
      var extra = Math.min(subject.remainingMinutes, checkedBySubject[subject.key] || 0);
      var done = Math.min(subject.targetMinutes, subject.carriedMinutes + extra);
      var planned = 0, placed = 0;
      ordered.forEach(function (task) {
        if (task.subjectKey !== subject.key) return;
        planned += task.minutes;
        if (task.day) placed += task.minutes;
      });
      return {
        name: subject.name, topic: subject.topic, exam: subject.exam, examDays: subject.examDays,
        confidence: subject.confidence, priority: subject.priority, urgency: subject.urgency,
        targetMinutes: subject.targetMinutes, carriedMinutes: subject.carriedMinutes,
        checkedMinutes: extra, doneMinutes: done, remainingMinutes: subject.targetMinutes - done,
        plannedMinutes: planned, placedMinutes: placed,
        progressPercent: subject.targetMinutes ? round(done / subject.targetMinutes * 100, 1) : 100,
        status: subject.examDays === null ? (subject.confidence < 50 ? 'Rebuild' : subject.confidence < 75 ? 'Practice' : 'Maintain') :
          subject.examDays < 0 ? 'Exam passed' : subject.examDays <= 2 ? 'Exam imminent' :
            subject.examDays <= 7 ? 'Exam week' : 'Building'
      };
    }).sort(function (a, b) {
      return b.priority - a.priority || b.remainingMinutes - a.remainingMinutes || a.name.localeCompare(b.name);
    });

    var placedMinutes = ordered.reduce(function (a, task) { return a + (task.day ? task.minutes : 0); }, 0);
    var targetMinutes = sum(list.map(function (s) { return s.targetMinutes; }));
    var carriedMinutesTotal = sum(list.map(function (s) { return s.carriedMinutes; }));
    var remainingMinutes = sum(summaries.map(function (s) { return s.remainingMinutes; }));
    var capacityMinutes = daily * dayCount;
    var doneMinutes = sum(summaries.map(function (s) { return s.doneMinutes; }));
    var progressPercent = targetMinutes ? round(doneMinutes / targetMinutes * 100, 1) : 100;

    var nextTask = null;
    days.some(function (day) {
      return day.tasks.some(function (task) {
        if (task.done) return false;
        nextTask = task;
        return true;
      });
    });

    var nextExam = null;
    summaries.forEach(function (s) {
      if (!s.exam) return;
      if (!nextExam || (s.examDays >= 0 && (nextExam.examDays < 0 || s.examDays < nextExam.examDays))) nextExam = s;
    });

    var warnings = [];
    if (unplaced > 0) {
      warnings.push('The remaining work needs ' + round(unplaced / 60, 1) +
        ' hours more than this plan can hold. Increase daily minutes, shorten sessions or reduce a target.');
    }
    if (afterExam > 0) {
      warnings.push(round(afterExam / 60, 1) + ' hours are scheduled after an exam date because the work does not fit before it. Reduce the target or add minutes before the exam.');
    }
    summaries.forEach(function (s) {
      if (s.examDays !== null && s.examDays < 0) warnings.push(s.name + ': the exam date has passed. Update it or remove the subject.');
      else if (s.examDays !== null && s.examDays <= 3 && s.confidence < 60) {
        warnings.push(s.name + ': exam in ' + (s.examDays === 0 ? 'today' : s.examDays + ' day' + (s.examDays === 1 ? '' : 's')) +
          ' with low confidence. Protect the first session for an exam drill.');
      }
    });
    if (!unplaced && remainingMinutes === 0 && targetMinutes > 0) warnings.push('Every target in this cycle is complete. Start a new cycle or raise a target to keep going.');
    if (!warnings.length && !nextTask && targetMinutes === 0) warnings.push('Set a target of at least 15 minutes for a subject to build a plan.');

    return {
      startDate: days.length ? days[0].date : start,
      endDate: days.length ? days[days.length - 1].date : start,
      today: today, daysCount: days.length, dailyMinutes: daily, sessionMinutes: session, mode: mode, skipWeekends: skipWeekends,
      subjects: summaries, days: days, tasks: ordered, taskCount: ordered.length,
      completedTaskCount: ordered.filter(function (t) { return t.done; }).length,
      targetMinutes: targetMinutes, carriedMinutes: carriedMinutesTotal, checkedMinutes: checkedMinutes,
      doneMinutes: doneMinutes, remainingMinutes: remainingMinutes,
      plannedMinutes: placedMinutes, unplacedMinutes: unplaced, afterExamMinutes: afterExam, capacityMinutes: capacityMinutes,
      progressPercent: progressPercent, nextTask: nextTask, nextExam: nextExam, warnings: warnings
    };
  }

  /* A transparent forgetting model: recall decays exponentially and each past
     review lengthens the estimated stability. It is a planning signal, not a
     memory test result or a promise about exam performance. */
  function retentionForecast(topic, strength, lastReviewed, reviewCount, examDate, todayKey) {
    var name = String(topic || 'Topic').trim().slice(0, 80) || 'Topic';
    var level = { new: 1, learning: 3, strong: 7 }[String(strength || 'learning').toLowerCase()];
    if (!level) level = 3;
    var reviews = isNum(Number(reviewCount)) ? Math.max(0, Math.min(20, Math.floor(Number(reviewCount)))) : 0;
    var stability = round(level * (1 + reviews * 0.55), 1);
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var since = lastReviewed ? daysBetween(String(lastReviewed).slice(0, 10), today) : 0;
    if (since === null || since < 0) since = 0;
    var retention = round(100 * Math.exp(-Math.LN2 * since / stability), 1);
    var nextDays = round(stability * Math.log(1 / 0.8) / Math.LN2, 1);
    var anchor = parseDate(today);
    var nextReviews = [];
    var multiplier = 1;
    for (var i = 0; i < 3; i++) {
      nextReviews.push({ stage: i + 1, date: isoDay(new Date(anchor.getTime() + Math.ceil(nextDays * multiplier) * 86400000)),
        gapDays: Math.ceil(nextDays * multiplier) });
      multiplier *= 1.6;
    }
    var exam = examDate ? daysBetween(today, String(examDate).slice(0, 10)) : null;
    var examRetention = exam !== null && exam >= 0 ? round(100 * Math.exp(-Math.LN2 * exam / stability), 1) : null;
    var status = retention >= 85 ? 'Stable' : retention >= 70 ? 'Review soon' : 'Relearn now';
    return {
      topic: name, strength: level === 1 ? 'new' : level === 7 ? 'strong' : 'learning',
      reviews: reviews, stabilityDays: stability, daysSinceReview: since,
      retentionPercent: retention, nextReviewDays: nextDays, nextReviews: nextReviews,
      examDays: exam, examRetentionPercent: examRetention, status: status
    };
  }

  /* Scores the shape of saved study sessions, not the content learned. Each
     component is capped and shown separately so a low score has a clear cause. */
  function focusQualityScore(sessions, opts, todayKey) {
    var options = opts || {};
    var windowDays = [7, 14, 30].indexOf(Number(options.windowDays)) !== -1 ? Number(options.windowDays) : 7;
    var target = isNum(Number(options.targetMinutes)) && Number(options.targetMinutes) >= 15 && Number(options.targetMinutes) <= 180
      ? Number(options.targetMinutes) : 45;
    var interruptions = isNum(Number(options.interruptions)) ? Math.max(0, Math.min(20, Math.floor(Number(options.interruptions)))) : 0;
    var breakMinutes = isNum(Number(options.breakMinutes)) ? Math.max(0, Math.min(60, Number(options.breakMinutes))) : 5;
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var minutesByDay = {}, rows = [];
    (Array.isArray(sessions) ? sessions : []).forEach(function (row) {
      var day = String((row && row.date) || '').slice(0, 10);
      var gap = daysBetween(day, today);
      if (gap === null || gap < 0 || gap >= windowDays) return;
      var seconds = Number(row && row.seconds);
      var minutes = isNum(seconds) && seconds > 0 ? seconds / 60 : Number(row && row.minutes);
      if (!isNum(minutes) || minutes <= 0) return;
      minutes = Math.min(minutes, 1440);
      minutesByDay[day] = (minutesByDay[day] || 0) + minutes;
      rows.push({ date: day, minutes: minutes });
    });
    var activeDays = Object.keys(minutesByDay).length;
    var totalMinutes = round(sum(rows.map(function (r) { return r.minutes; })), 1);
    var average = activeDays ? totalMinutes / activeDays : 0;
    var variance = activeDays ? sum(rows.map(function (r) { return Math.pow(r.minutes - average, 2); })) / rows.length : 0;
    var deviation = average > 0 ? Math.sqrt(variance) / average : 1;
    var consistency = activeDays ? round(25 * Math.max(0, 1 - Math.min(1, deviation / 0.8)), 1) : 0;
    var regularity = round(25 * activeDays / windowDays, 1);
    var volume = round(20 * Math.min(1, totalMinutes / (target * Math.max(1, activeDays))), 1);
    var attention = round(20 * Math.max(0, 1 - interruptions / 10), 1);
    var rest = breakMinutes === 0 ? 2 : breakMinutes < 5 ? 5 : breakMinutes <= 15 ? 10 : breakMinutes <= 30 ? 6 : 3;
    var parts = [
      { label: 'Session consistency', value: consistency, max: 25 },
      { label: 'Study regularity', value: regularity, max: 25 },
      { label: 'Daily volume', value: volume, max: 20 },
      { label: 'Low interruptions', value: attention, max: 20 },
      { label: 'Break balance', value: rest, max: 10 }
    ];
    var score = round(sum(parts.map(function (p) { return p.value; })), 1);
    var weakest = parts.slice().sort(function (a, b) { return a.value / a.max - b.value / b.max || a.label.localeCompare(b.label); })[0];
    var actions = {
      'Session consistency': 'Keep sessions close to your target length instead of mixing very short and very long blocks.',
      'Study regularity': 'Add at least one short session on more days this week.',
      'Daily volume': 'Increase the minutes you study on active days toward your target.',
      'Low interruptions': 'Silence notifications and keep a single tab open during the next session.',
      'Break balance': 'Take a short 5–15 minute break between longer sessions.'
    };
    var byDay = [];
    var anchor = parseDate(today);
    for (var i = windowDays - 1; i >= 0; i--) {
      var key = isoDay(new Date(anchor.getTime() - i * 86400000));
      byDay.push({ date: key, minutes: round(minutesByDay[key] || 0, 1) });
    }
    return {
      score: score,
      band: score >= 80 ? 'Strong' : score >= 60 ? 'Steady' : score >= 40 ? 'Building' : 'Fragile',
      components: parts, byDay: byDay, totalMinutes: totalMinutes, activeDays: activeDays,
      sessionCount: rows.length, targetMinutes: target, windowDays: windowDays,
      weakest: weakest.label, nextAction: actions[weakest.label]
    };
  }

  /* A printable evidence sheet built only from local data. It deliberately
     reports the target gap and the signals separately instead of inventing a
     guaranteed outcome. */
  function examDayBrief(sessions, tasks, events, opts, todayKey) {
    var options = opts || {};
    var examName = String(options.exam || 'Exam').trim().slice(0, 80) || 'Exam';
    var date = String(options.date || '').slice(0, 10);
    if (!parseDate(date)) return null;
    var marks = isNum(Number(options.marks)) ? Math.max(0, Math.min(100, Number(options.marks))) : null;
    var target = isNum(Number(options.target)) ? Math.max(0, Math.min(100, Number(options.target))) : null;
    var today = todayKey && parseDate(todayKey) ? todayKey : isoDay(new Date());
    var daysLeft = daysBetween(today, date);
    var recent = [], allDates = [], totalMinutes = 0;
    (Array.isArray(sessions) ? sessions : []).forEach(function (row) {
      var day = String((row && row.date) || '').slice(0, 10);
      var gap = daysBetween(day, today);
      if (gap === null || gap < 0 || gap >= 14) return;
      var seconds = Number(row && row.seconds);
      var minutes = isNum(seconds) && seconds > 0 ? seconds / 60 : Number(row && row.minutes);
      if (!isNum(minutes) || minutes <= 0) return;
      recent.push({ date: day, minutes: minutes, subject: String((row && row.subject) || 'Unsorted') });
      allDates.push(day);
      totalMinutes += minutes;
    });
    var streak = streakStats(allDates, today);
    var due = (Array.isArray(tasks) ? tasks : []).filter(function (task) {
      var day = String((task && task.due) || '').slice(0, 10);
      return parseDate(day) && daysBetween(day, date) >= 0;
    });
    var overdue = due.filter(function (task) { return daysBetween(String(task.due).slice(0, 10), today) < 0; }).length;
    var active = activeTimeSummary(events || [], [], 0, today);
    var subjectMap = recent.reduce(function (acc, row) { acc[row.subject] = (acc[row.subject] || 0) + row.minutes; return acc; }, {});
    var subjects = Object.keys(subjectMap).sort(function (a, b) { return subjectMap[b] - subjectMap[a] || a.localeCompare(b); }).slice(0, 5);
    var gapPercent = marks !== null && target !== null ? round(target - marks, 1) : null;
    var status = gapPercent !== null && gapPercent <= 0 && totalMinutes >= 120 ? 'Evidence looks steady'
      : gapPercent !== null && gapPercent > 10 ? 'Target gap needs attention'
        : daysLeft !== null && daysLeft < 0 ? 'Exam date has passed' : 'Keep executing the plan';
    return {
      exam: examName, date: date, daysLeft: daysLeft, marks: marks, target: target,
      gapPercent: gapPercent, status: status,
      studyMinutes14: round(totalMinutes, 1), studyDays14: streak.totalDays, currentStreak: streak.current,
      activeMinutes7: round(active.weekSeconds / 60, 1),
      tasksDue: due.length, overdueTasks: overdue,
      subjects: subjects,
      actions: [
        gapPercent !== null && gapPercent > 0 ? 'Close the ' + round(gapPercent, 1) + ' percentage-point gap with targeted past papers.' : 'Protect the marks you have with spaced review.',
        totalMinutes < 120 ? 'Log at least two more focused sessions before the exam.' : 'Keep the current session rhythm and review weak subjects first.',
        overdue > 0 ? 'Clear ' + overdue + ' overdue task' + (overdue === 1 ? '' : 's') + ' before adding new work.' : 'No local tasks are overdue for this exam.'
      ]
    };
  }

  /* Final-grade planning: the raw score needed on a weighted final exam. */
  function finalGradePlan(currentPercent, finalWeightPercent, targetPercent) {
    if (!isNum(currentPercent) || !isNum(finalWeightPercent) || !isNum(targetPercent)) return null;
    if (currentPercent < 0 || currentPercent > 100 || finalWeightPercent < 0 || finalWeightPercent > 100 || targetPercent < 0 || targetPercent > 100) return null;
    var finalFraction = finalWeightPercent / 100;
    var currentContribution = currentPercent * (1 - finalFraction);
    if (finalFraction === 0) {
      var secured = currentPercent + 1e-9 >= targetPercent;
      return {
        currentPercent: round(currentPercent, 2), finalWeightPercent: 0, targetPercent: round(targetPercent, 2),
        completedWeightPercent: 100, currentContribution: round(currentPercent, 2),
        requiredFinal: secured ? 0 : null, possible: secured, alreadyAchieved: secured, impossible: !secured,
        status: secured ? 'Already secured' : 'Impossible',
        maximumFinalContribution: 0
      };
    }
    var raw = (targetPercent - currentContribution) / finalFraction;
    var impossible = raw > 100 + 1e-9;
    var achieved = raw <= 0 + 1e-9;
    return {
      currentPercent: round(currentPercent, 2), finalWeightPercent: round(finalWeightPercent, 2),
      targetPercent: round(targetPercent, 2), completedWeightPercent: round((1 - finalFraction) * 100, 2),
      currentContribution: round(currentContribution, 2),
      requiredFinal: round(Math.max(0, raw), 2), possible: !impossible,
      alreadyAchieved: achieved, impossible: impossible,
      status: achieved ? 'Already secured' : impossible ? 'Impossible' : 'Achievable',
      maximumFinalContribution: round(finalWeightPercent, 2)
    };
  }

  /* Weighted category grades. Each contribution is score × weight ÷ 100. */
  function weightedGradePlan(rows, targetPercent) {
    if (!Array.isArray(rows)) return null;
    var valid = [], invalid = 0;
    rows.forEach(function (row) {
      if (!row || !isNum(Number(row.weight)) || !isNum(Number(row.score))) { invalid++; return; }
      var weight = Number(row.weight), score = Number(row.score);
      if (weight < 0 || score < 0 || score > 100) { invalid++; return; }
      valid.push({ name: String(row.name || 'Category').trim() || 'Category', weight: weight, score: score });
    });
    if (!valid.length) return null;
    var totalWeight = sum(valid.map(function (r) { return r.weight; }));
    if (totalWeight <= 0) return null;
    var breakdown = valid.map(function (r) { 
      return { name: r.name, weight: round(r.weight, 2), score: round(r.score, 2), contribution: round(r.score * r.weight / 100, 2) };
    }).sort(function (a, b) { return b.weight - a.weight; });
    var totalContribution = sum(breakdown.map(function (r) { return r.score * r.weight / 100; }));
    var overall = totalContribution / totalWeight * 100;
    var hasTarget = isNum(targetPercent) && targetPercent >= 0 && targetPercent <= 100;
    var gap = hasTarget ? targetPercent - overall : null;
    return {
      breakdown: breakdown, categoryCount: breakdown.length, invalidRows: invalid,
      totalWeight: round(totalWeight, 2), totalContribution: round(totalContribution, 2),
      overall: round(overall, 2), weightComplete: Math.abs(totalWeight - 100) < 0.01,
      target: hasTarget ? round(targetPercent, 2) : null, gap: gap === null ? null : round(gap, 2),
      status: !hasTarget ? 'No target set' : gap <= 0 ? 'Target reached' : 'Below target'
    };
  }

  /* Monthly student budget from declared income and named expenses. */
  function studentBudgetPlan(income, expenses, weeksPerMonth) {
    if (!isNum(income) || income < 0 || !isNum(weeksPerMonth) || weeksPerMonth <= 0 || weeksPerMonth > 6) return null;
    if (!Array.isArray(expenses)) return null;
    var valid = expenses.filter(function (e) {
      return e && isNum(Number(e.amount)) && Number(e.amount) >= 0;
    }).map(function (e) {
      return { name: String(e.name || 'Expense').trim() || 'Expense', amount: Number(e.amount) };
    }).sort(function (a, b) { return b.amount - a.amount; });
    var total = sum(valid.map(function (e) { return e.amount; }));
    var remaining = income - total;
    return {
      expenses: valid, expenseCount: valid.length, totalExpenses: round(total, 2),
      income: round(income, 2), remaining: round(remaining, 2),
      savingsRate: income > 0 ? round(remaining / income * 100, 2) : null,
      weeklyAllowance: round(remaining / weeksPerMonth, 2), weeksPerMonth: round(weeksPerMonth, 2),
      topExpense: valid.length ? valid[0].name : 'None',
      status: remaining < -0.005 ? 'Over budget' : remaining <= 0.005 ? 'Break even' : 'Within budget'
    };
  }

  /* Sale price after one or two stacked percentage discounts, plus optional tax. */
  function discountBreakdown(price, firstPercent, secondPercent, taxPercent) {
    if (!isNum(price) || price < 0) return null;
    var first = firstPercent == null ? 0 : Number(firstPercent);
    var second = secondPercent == null ? 0 : Number(secondPercent);
    var tax = taxPercent == null ? 0 : Number(taxPercent);
    if (!isNum(first) || first < 0 || first > 100) return null;
    if (!isNum(second) || second < 0 || second > 100) return null;
    if (!isNum(tax) || tax < 0 || tax > 100) return null;
    var afterFirst = price * (1 - first / 100);
    var discounted = afterFirst * (1 - second / 100);
    var savings = price - discounted;
    var taxAmount = discounted * tax / 100;
    var finalPrice = discounted + taxAmount;
    return {
      original: round(price, 2), firstPercent: round(first, 2), secondPercent: round(second, 2), taxPercent: round(tax, 2),
      afterFirst: round(afterFirst, 2), discounted: round(discounted, 2),
      savings: round(savings, 2), taxAmount: round(taxAmount, 2), finalPrice: round(finalPrice, 2),
      effectiveDiscountPercent: price > 0 ? round(savings / price * 100, 2) : 0,
      stacked: second > 0, taxed: tax > 0
    };
  }

  function simpleInterest(principal, annualRatePercent, years) {
    if (!isNum(principal) || principal < 0 || !isNum(annualRatePercent) || annualRatePercent < 0 || !isNum(years) || years < 0) return null;
    var interest = principal * annualRatePercent * years / 100;
    var total = principal + interest;
    return {
      principal: round(principal, 2), rate: round(annualRatePercent, 4), years: round(years, 4),
      interest: round(interest, 2), total: round(total, 2),
      monthlyInterest: years > 0 ? round(interest / (years * 12), 2) : 0
    };
  }

  function tipSplit(bill, tipPercent, people) {
    if (!isNum(bill) || bill < 0 || !isNum(tipPercent) || tipPercent < 0 || !isNum(people) || people < 1) return null;
    var count = Math.max(1, Math.round(people));
    var tip = bill * tipPercent / 100;
    var total = bill + tip;
    return {
      bill: round(bill, 2), tipPercent: round(tipPercent, 4), people: count,
      tip: round(tip, 2), total: round(total, 2),
      perPerson: round(total / count, 2), tipPerPerson: round(tip / count, 2)
    };
  }

  function isPrimeNumber(n) {
    if (!isNum(n) || !Number.isInteger(n) || n < 0) return null;
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    for (var i = 3; i <= Math.sqrt(n); i += 2) if (n % i === 0) return false;
    return true;
  }
  function primeFactors(n) {
    if (!isNum(n) || !Number.isInteger(n) || n < 2) return [];
    var factors = [];
    var limit = Math.min(n, 1000000);
    for (var i = 1; i <= Math.sqrt(limit); i++) {
      if (n % i === 0) { factors.push(i); if (i !== n / i) factors.push(n / i); }
    }
    factors.sort(function (a, b) { return a - b; });
    return factors;
  }
  function nextPrime(n) {
    if (!isNum(n) || !Number.isInteger(n) || n < 0) return null;
    var candidate = Math.max(2, n + 1);
    while (!isPrimeNumber(candidate)) {
      candidate++;
      if (candidate > n + 1000000) return null;
    }
    return candidate;
  }

  function toRoman(num) {
    if (!isNum(num) || !Number.isInteger(num) || num < 1 || num > 3999) return null;
    var map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    var out = '';
    map.forEach(function (pair) { while (num >= pair[0]) { out += pair[1]; num -= pair[0]; } });
    return out;
  }
  function fromRoman(input) {
    var s = String(input || '').trim().toUpperCase();
    if (!s || !/^[IVXLCDM]+$/.test(s)) return null;
    var values = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
    var total = 0;
    for (var i = 0; i < s.length; i++) {
      var cur = values[s[i]], next = values[s[i + 1]];
      if (!cur) return null;
      if (next && cur < next) total -= cur; else total += cur;
    }
    if (total < 1 || total > 3999) return null;
    return toRoman(total) === s ? total : null;
  }

  /* Amortising student-loan plan with an optional extra monthly payment. */
  function studentLoanPlan(principal, annualRatePercent, years, extraMonthly) {
    if (!isNum(principal) || principal <= 0 || !isNum(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 40) return null;
    if (!isNum(years) || years <= 0 || years > 40 || !isNum(extraMonthly) || extraMonthly < 0) return null;
    var months = Math.max(1, Math.round(years * 12));
    var rate = annualRatePercent / 100 / 12;
    var basePayment = rate === 0 ? principal / months : principal * rate / (1 - Math.pow(1 + rate, -months));
    var payment = basePayment + extraMonthly;
    var balance = principal, interest = 0, count = 0;
    var schedule = [{ month: 0, balance: round(principal, 2) }];
    while (balance > 0.005 && count < 600) {
      var monthInterest = balance * rate;
      var principalPaid = Math.min(payment - monthInterest, balance);
      if (principalPaid <= 0) return null;
      balance -= principalPaid;
      interest += monthInterest;
      count++;
      if (count % 12 === 0 || balance <= 0.005) schedule.push({ month: count, balance: round(Math.max(0, balance), 2) });
    }
    if (balance > 0.005) return null;
    var baseInterest = Math.max(0, basePayment * months - principal);
    return {
      principal: round(principal, 2), annualRatePercent: round(annualRatePercent, 2),
      plannedMonths: months, basePayment: round(basePayment, 2), extraMonthly: round(extraMonthly, 2),
      effectiveMonthly: round(payment, 2), payoffMonths: count, payoffYears: round(count / 12, 2),
      totalPaid: round(principal + interest, 2), totalInterest: round(interest, 2),
      baseInterest: round(baseInterest, 2), interestSaved: round(baseInterest - interest, 2),
      paidEarly: count < months, schedule: schedule
    };
  }

  /* Deterministic, balanced groups so class activities can be reproduced. */
  function randomGroups(namesInput, groupCount, seed) {
    var seen = {}, names = [];
    String(namesInput || '').split(/\r?\n/).forEach(function (line) {
      var name = line.trim();
      if (!name) return;
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      names.push(name);
    });
    if (names.length < 2) return null;
    var count = Math.floor(Number(groupCount));
    if (!isNum(count)) return null;
    count = Math.max(1, Math.min(count, names.length));
    var numericSeed = Number(seed);
    var initialSeed = isNum(numericSeed) ? numericSeed >>> 0 : 1;
    var s = initialSeed;
    var next = function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (var i = names.length - 1; i > 0; i--) {
      var j = Math.floor(next() * (i + 1));
      var tmp = names[i]; names[i] = names[j]; names[j] = tmp;
    }
    var groups = [];
    for (var g = 0; g < count; g++) groups.push([]);
    names.forEach(function (name, index) { groups[index % count].push(name); });
    var sizes = groups.map(function (group) { return group.length; });
    return {
      groups: groups.map(function (members, index) { return { index: index + 1, members: members }; }),
      groupCount: count, nameCount: names.length, seed: initialSeed,
      minSize: Math.min.apply(null, sizes), maxSize: Math.max.apply(null, sizes),
      balanced: Math.max.apply(null, sizes) - Math.min.apply(null, sizes) <= 1
    };
  }

  /* Essay scaffolding: word budgets and prompts, never ghost-written prose. */
  function essayOutlinePlan(type, totalWords, pointsInput) {
    var shapes = {
      argumentative: { intro: 10, body: 55, counter: 15, conclusion: 20, verb: 'argue' },
      analytical: { intro: 10, body: 70, counter: 0, conclusion: 20, verb: 'analyse' },
      reflective: { intro: 10, body: 65, counter: 0, conclusion: 25, verb: 'reflect on' }
    };
    if (!shapes[type] || !isNum(totalWords) || totalWords < 100 || totalWords > 10000) return null;
    var shape = shapes[type];
    var points = String(pointsInput || '').split(/\r?\n/).map(function (p) { return p.trim(); }).filter(Boolean).slice(0, 8);
    if (!points.length) points = ['Opening point', 'Supporting point', 'Final point'];
    var introWords = Math.round(totalWords * shape.intro / 100);
    var counterWords = Math.round(totalWords * shape.counter / 100);
    var conclusionWords = Math.round(totalWords * shape.conclusion / 100);
    var bodyWords = totalWords - introWords - counterWords - conclusionWords;
    var base = Math.floor(bodyWords / points.length);
    var remainder = bodyWords - base * points.length;
    var sections = [{
      name: 'Introduction', words: introWords,
      prompt: 'Set the question in context and state the position you will ' + shape.verb + '.'
    }];
    points.forEach(function (point, index) {
      sections.push({
        name: 'Body point ' + (index + 1) + ': ' + point,
        words: base + (index < remainder ? 1 : 0),
        prompt: 'Make one clear claim about ' + point + ', support i wtith evidence, then explain the link.'
      });
    });
    if (counterWords > 0) {
      sections.push({
        name: 'Counter-argument', words: counterWords,
        prompt: 'State the strongest objection fairly, then explain why your position still holds.'
      });
    }
    sections.push({
      name: 'Conclusion', words: conclusionWords,
      prompt: 'Answer the original question directly and explain what follows from your argument.'
    });
    return {
      type: type, totalWords: Math.round(totalWords), points: points, sections: sections,
      allocatedWords: sum(sections.map(function (s) { return s.words; })),
      sectionCount: sections.length
    };
  }

  var api = {
    isNum: isNum, round: round, sum: sum,
    percentOf: percentOf, percentAmount: percentAmount, percentChange: percentChange, originalFromPercent: originalFromPercent,
    weightedAverage: weightedAverage, gradeFromPercent: gradeFromPercent, marksSummary: marksSummary,
    attendance: attendance, scorePredictor: scorePredictor,
    textStats: textStats, readingTime: readingTime,
    parseDate: parseDate, daysBetween: daysBetween, age: age, isLeap: isLeap,
    convertUnit: convertUnit, UNIT_GROUPS: UNIT_GROUPS, formatCitation: formatCitation,
    isoDay: isoDay, hoursSummary: hoursSummary, activeTimeSummary: activeTimeSummary,
    weeklyStudySchedule: weeklyStudySchedule, studyWorkflowPlan: studyWorkflowPlan, retentionForecast: retentionForecast,
    focusQualityScore: focusQualityScore, examDayBrief: examDayBrief,
    revisionPlan: revisionPlan,
    gradeGoalPlan: gradeGoalPlan, streakStats: streakStats,
    syllabusCoverage: syllabusCoverage, readinessScore: readinessScore,
    studyForecast: studyForecast, priorityMatrix: priorityMatrix,
    deliberatePractice: deliberatePractice, feynmanClarity: feynmanClarity,
    interleavingPlan: interleavingPlan, confidenceCalibration: confidenceCalibration,
    gcd: gcd, factorial: factorial, parseNumberList: parseNumberList,
    fractionCalculate: fractionCalculate, ratioSolve: ratioSolve, ratioSimplify: ratioSimplify,
    standardDeviation: standardDeviation, centralTendency: centralTendency,
    convertGpaPercent: convertGpaPercent, scientificEvaluate: scientificEvaluate,
    slopeFromPoints: slopeFromPoints, quadraticRoots: quadraticRoots,
    pythagorean: pythagorean, areaOfShape: areaOfShape, volumeOfShape: volumeOfShape,
    timeCalculate: timeCalculate,
    finalGradePlan: finalGradePlan, weightedGradePlan: weightedGradePlan,
    studentBudgetPlan: studentBudgetPlan, studentLoanPlan: studentLoanPlan,
    discountBreakdown: discountBreakdown,
    simpleInterest: simpleInterest,
    tipSplit: tipSplit,
    isPrimeNumber: isPrimeNumber,
    primeFactors: primeFactors,
    nextPrime: nextPrime,
    toRoman: toRoman,
    fromRoman: fromRoman,
    randomGroups: randomGroups, essayOutlinePlan: essayOutlinePlan
  };
  return api;
});
