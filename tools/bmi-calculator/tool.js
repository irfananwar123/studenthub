(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool, C = window.SHC;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('bmi-calculator');
    var units = document.getElementById('bmi-units');

    function selectUnits(next) {
      document.querySelectorAll('[data-bmi-panel]').forEach(function (panel) {
        panel.hidden = panel.dataset.bmiPanel !== next;
      });
    }
    units.addEventListener('change', function () { selectUnits(units.value); });

    document.getElementById('bmi-calculator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var kg, metres, heightText, weightText;
      if (units.value === 'imperial') {
        var pounds = T.number('bmi-lb'), feet = T.number('bmi-ft'), inches = T.number('bmi-in');
        if (!C.isNum(pounds) || !C.isNum(feet)) return T.error('result', 'Enter your weight in pounds and your height in feet and inches.');
        if (C.isNum(inches) && inches < 0) return T.error('result', 'Inches cannot be negative.');
        if (pounds <= 0) return T.error('result', 'Weight must be greater than zero.');
        if (feet < 1 || feet > 8) return T.error('result', 'Enter a height between 1 and 8 feet.');
        if (C.isNum(inches) && inches >= 12) return T.error('result', 'Inches should be less than 12. Add the extra foot to the feet field.');
        kg = pounds * 0.45359237;
        metres = (feet * 12 + (C.isNum(inches) ? inches : 0)) * 0.0254;
        heightText = T.fmt(feet, 0) + ' ft ' + T.fmt(C.isNum(inches) ? inches : 0, 1) + ' in';
        weightText = T.fmt(pounds, 1) + ' lb';
      } else {
        kg = T.number('bmi-kg');
        var cm = T.number('bmi-cm');
        if (!C.isNum(kg) || !C.isNum(cm)) return T.error('result', 'Enter your weight in kilograms and your height in centimetres.');
        if (kg <= 0) return T.error('result', 'Weight must be greater than zero.');
        if (cm <= 0) return T.error('result', 'Height must be greater than zero.');
        metres = cm / 100;
        heightText = T.fmt(cm, 1) + ' cm';
        weightText = T.fmt(kg, 1) + ' kg';
      }
      if (metres <= 0) return T.error('result', 'Height must be greater than zero.');
      var bmi = kg / (metres * metres);
      var category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy weight' : bmi < 30 ? 'Overweight' : 'Obesity';
      var minKg = 18.5 * metres * metres;
      var maxKg = 24.9 * metres * metres;
      var range = T.fmt(minKg, 1) + ' - ' + T.fmt(maxKg, 1) + ' kg / ' + T.fmt(minKg / 0.45359237, 1) + ' - ' + T.fmt(maxKg / 0.45359237, 1) + ' lb';
      T.result('result', 'BMI: ' + T.fmt(bmi, 1) + ' (' + category + ')', [
        { label: 'Body mass index', value: T.fmt(bmi, 1) },
        { label: 'Category', value: category },
        { label: 'Height used', value: heightText },
        { label: 'Weight used', value: weightText },
        { label: 'Healthy weight range', value: range }
      ], 'Adult BMI categories only. BMI is a broad screening measure and does not directly measure body fat.', bmi >= 18.5 && bmi < 25 ? 'success' : 'warning');
    });
  });
})();
