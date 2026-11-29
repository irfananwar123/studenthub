(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('memory-retention-forecaster');
    var KEY = 'memoryReviews';

    function dayKey(date) {
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    }
    function stat(label, value) {
      return SH.el('div', { class: 'stat' }, [SH.el('strong', { text: value }), SH.el('span', { text: label })]);
    }
    function readForm() {
      return {
        topic: T.value('mr-topic'),
        strength: T.value('mr-strength') || 'learning',
        last: T.value('mr-last'),
        count: T.number('mr-count'),
        exam: T.value('mr-exam')
      };
    }
    function render(forecast) {
      var stats = document.getElementById('mr-stats');
      stats.textContent = '';
      [
        ['Stability', T.fmt(forecast.stabilityDays, 1) + ' days'],
        ['Since review', forecast.daysSinceReview + ' days'],
        ['First review in', T.fmt(forecast.nextReviewDays, 1) + ' days'],
        ['Exam recall', forecast.examRetentionPercent === null ? 'Not set' : T.fmt(forecast.examRetentionPercent, 1) + '%']
      ].forEach(function (pair) { stats.appendChild(stat(pair[0], pair[1])); });

      var ring = document.getElementById('mr-ring');
      ring.textContent = '';
      ring.appendChild(SH.el('span', { id: 'mr-ring-label', text: T.fmt(forecast.retentionPercent, 0) + '%' }));
      ring.style.setProperty('--progress', Math.max(0, Math.min(100, forecast.retentionPercent)) + '%');
      document.getElementById('mr-status').textContent = forecast.status + ' · ' + forecast.topic;

      var reviews = document.getElementById('mr-reviews');
      reviews.textContent = '';
      forecast.nextReviews.forEach(function (review) {
        reviews.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: 'Review ' + review.stage }),
          SH.el('strong', { text: review.date + ' · +' + review.gapDays + 'd' })
        ]));
      });
    }
    function renderSaved() {
      var list = SH.storage.prefs.get(KEY, []);
      var rows = Array.isArray(list) ? list : [];
      var saved = document.getElementById('mr-saved');
      saved.textContent = '';
      if (!rows.length) {
        saved.appendChild(SH.el('p', { class: 'field-hint', text: 'No saved topics yet.' }));
        return;
      }
      rows.slice(-8).reverse().forEach(function (row) {
        var button = SH.el('button', { class: 'btn btn-secondary btn-small', type: 'button', text: 'Load' });
        button.addEventListener('click', function () {
          document.getElementById('mr-topic').value = String(row.topic || '');
          document.getElementById('mr-strength').value = String(row.strength || 'learning');
          document.getElementById('mr-last').value = String(row.last || '');
          document.getElementById('mr-count').value = String(row.count == null ? 0 : row.count);
          document.getElementById('mr-exam').value = String(row.exam || '');
          build(true);
        });
        saved.appendChild(SH.el('div', { class: 'breakdown-row' }, [
          SH.el('span', { text: String(row.topic || 'Topic') + ' · next ' + String(row.next || '—') }),
          button
        ]));
      });
    }
    function build(showResult) {
      var form = readForm();
      var forecast = C.retentionForecast(form.topic, form.strength, form.last, form.count, form.exam);
      render(forecast);
      if (showResult) {
        T.result('result', 'Forecast ready', [
          { label: 'Recall today', value: T.fmt(forecast.retentionPercent, 1) + '%' },
          { label: 'Status', value: forecast.status },
          { label: 'First review', value: forecast.nextReviews[0].date }
        ], 'Planning estimate only — not an exam result.', 'success');
      }
      return forecast;
    }

    document.getElementById('mr-demo').addEventListener('click', function () {
      document.getElementById('mr-topic').value = 'Mitosis stages';
      document.getElementById('mr-strength').value = 'learning';
      document.getElementById('mr-last').value = dayKey(new Date(Date.now() - 4 * 86400000));
      document.getElementById('mr-count').value = '2';
      document.getElementById('mr-exam').value = dayKey(new Date(Date.now() + 21 * 86400000));
      build(false);
    });
    document.getElementById('mr-save').addEventListener('click', function () {
      var forecast = build(false);
      var list = SH.storage.prefs.get(KEY, []);
      if (!Array.isArray(list)) list = [];
      list.push({
        topic: forecast.topic, strength: forecast.strength, last: T.value('mr-last'),
        count: forecast.reviews, exam: T.value('mr-exam'), next: forecast.nextReviews[0].date
      });
      SH.storage.prefs.set(KEY, list.slice(-24));
      renderSaved();
      T.result('result', 'Review saved locally', [{ label: 'Topic', value: forecast.topic }], 'Saved in LocalStorage on this device only.', 'success');
    });
    document.getElementById('memory-retention-forecaster-form').addEventListener('submit', function (event) {
      event.preventDefault();
      build(true);
    });

    build(false);
    renderSaved();
  });
})();
