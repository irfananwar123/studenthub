(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('typing-speed-test');
    var BEST_KEY = 'typingBest';
    var samples = {
      everyday: 'A calm morning starts with a clear plan. Write down the three things that matter most, then begin with the smallest one. When you finish a task, mark it off and take a short stretch. Small, steady steps are easier to repeat than one long burst of effort.',
      academic: 'Active recall is a study method in which you close your notes and try to remember the material without looking. The effort of retrieving information strengthens memory more than rereading does. Spacing those attempts over several days produces better long-term retention than a single long session.',
      science: 'Photosynthesis converts light energy into chemical energy stored in glucose. Carbon dioxide and water are used as inputs, while oxygen is released as a by-product. The reaction takes place in chloroplasts and depends on pigments such as chlorophyll, which absorb visible light.'
    };
    var state = { running: false, startedAt: 0, timer: null, target: '', duration: 30, finished: false };
    var input = document.getElementById('typing-input');
    var textBox = document.getElementById('typing-text');
    var clock = document.getElementById('typing-clock');
    var progress = document.getElementById('typing-progress');
    var startBtn = document.getElementById('ty-start');
    var finishBtn = document.getElementById('ty-finish');
    var durationSelect = document.getElementById('ty-duration');
    var sampleSelect = document.getElementById('ty-sample');

    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function best() {
      var value = SH.storage.prefs.get(BEST_KEY, null);
      return value && typeof value.wpm === 'number' && isFinite(value.wpm) ? value : null;
    }
    function showBest() {
      var record = best();
      document.getElementById('ty-best').textContent = record
        ? 'Personal best on this device: ' + T.fmt(record.wpm, 1) + ' WPM at ' + T.fmt(record.accuracy, 1) + '% accuracy.'
        : 'Your personal best will appear here after your first completed test.';
    }
    function renderText() {
      state.target = samples[sampleSelect.value] || samples.everyday;
      textBox.textContent = '';
      Array.prototype.forEach.call(state.target, function (char) {
        textBox.appendChild(SH.el('span', { text: char }));
      });
    }
    function paint() {
      var typed = input.value;
      var nodes = textBox.children;
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].className = i < typed.length ? (typed.charAt(i) === state.target.charAt(i) ? 'typed-correct' : 'typed-wrong') : (i === typed.length ? 'typed-current' : '');
      }
    }
    function setClock(seconds) {
      var left = Math.max(0, Math.ceil(state.duration - seconds));
      clock.textContent = left + 's';
      progress.style.width = Math.min(100, (seconds / state.duration) * 100) + '%';
    }
    function tick() {
      if (!state.running) return;
      var elapsed = (Date.now() - state.startedAt) / 1000;
      if (elapsed >= state.duration) {
        finish();
        return;
      }
      setClock(elapsed);
    }
    function clearTimer() {
      if (state.timer) window.clearInterval(state.timer);
      state.timer = null;
    }
    function start() {
      if (state.running) return;
      clearTimer();
      state.running = true;
      state.finished = false;
      state.duration = Number(durationSelect.value) || 30;
      state.startedAt = Date.now();
      input.value = '';
      input.disabled = false;
      durationSelect.disabled = true;
      sampleSelect.disabled = true;
      startBtn.hidden = true;
      finishBtn.hidden = false;
      document.getElementById('ty-stats').textContent = '';
      document.getElementById('result').textContent = '';
      document.getElementById('result').appendChild(SH.el('div', { class: 'empty-state', text: 'Typing... finish the test to see your score.' }));
      paint();
      setClock(0);
      input.focus();
      state.timer = window.setInterval(tick, 120);
    }
    function finish() {
      if (!state.running) return T.error('result', 'Start the test before finishing it.');
      state.running = false;
      state.finished = true;
      clearTimer();
      var elapsed = Math.max(1, Math.min(state.duration, (Date.now() - state.startedAt) / 1000));
      var typed = input.value;
      var correct = 0;
      for (var i = 0; i < state.target.length; i++) {
        if (typed.charAt(i) === state.target.charAt(i)) correct++;
      }
      var typedLength = typed.length;
      var errors = Math.max(0, typedLength - correct);
      var accuracy = typedLength ? (correct / typedLength) * 100 : 0;
      var netWpm = (correct / 5) / (elapsed / 60);
      var rawWpm = (typedLength / 5) / (elapsed / 60);
      var record = best();
      var isBest = !record || netWpm > record.wpm;
      if (isBest) {
        record = { wpm: netWpm, accuracy: accuracy, at: new Date().toISOString() };
        SH.storage.prefs.set(BEST_KEY, record);
      }
      setClock(elapsed);
      startBtn.hidden = false;
      finishBtn.hidden = true;
      durationSelect.disabled = false;
      sampleSelect.disabled = false;
      input.disabled = true;
      var stats = document.getElementById('ty-stats');
      stats.textContent = '';
      stats.appendChild(stat('Net speed', T.fmt(netWpm, 1) + ' WPM'));
      stats.appendChild(stat('Accuracy', T.fmt(accuracy, 1) + '%'));
      stats.appendChild(stat('Errors', String(errors)));
      T.result('result', 'Typing test complete', [
        { label: 'Net speed', value: T.fmt(netWpm, 1) + ' WPM' },
        { label: 'Raw speed', value: T.fmt(rawWpm, 1) + ' WPM' },
        { label: 'Accuracy', value: T.fmt(accuracy, 1) + '%' },
        { label: 'Correct characters', value: correct + ' of ' + state.target.length },
        { label: 'Errors', value: String(errors) },
        { label: 'Elapsed', value: T.fmt(elapsed, 1) + ' s' },
        { label: 'Personal best', value: T.fmt(record.wpm, 1) + ' WPM' }
      ], isBest ? 'New personal best saved on this device.' : 'Personal bests compare net WPM at any test length.', 'success');
      showBest();
    }
    function reset() {
      clearTimer();
      state.running = false;
      state.finished = false;
      input.value = '';
      input.disabled = false;
      durationSelect.disabled = false;
      sampleSelect.disabled = false;
      startBtn.hidden = false;
      finishBtn.hidden = true;
      state.duration = Number(durationSelect.value) || 30;
      setClock(0);
      document.getElementById('ty-stats').textContent = '';
      document.getElementById('result').textContent = '';
      document.getElementById('result').appendChild(SH.el('div', { class: 'empty-state', text: 'Choose Start test, type the passage, then finish.' }));
      renderText();
      showBest();
    }

    document.getElementById('typing-speed-test-form').addEventListener('submit', function (event) {
      event.preventDefault();
      if (state.running) finish();
      else start();
    });
    finishBtn.addEventListener('click', finish);
    document.getElementById('ty-reset').addEventListener('click', reset);
    input.addEventListener('input', paint);
    durationSelect.addEventListener('change', reset);
    sampleSelect.addEventListener('change', reset);

    renderText();
    setClock(0);
    showBest();
  });
})();
