(function () {
  'use strict';

  var T = window.StudentHub.tool;
  var SH = window.StudentHub;
  var lastReport = '';

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    if (Math.abs(n) < 1e-10) n = 0;
    return T.fmt(n, 6);
  }

  function size() {
    return Number(document.getElementById('mx-size').value) === 2 ? 2 : 3;
  }

  function readMatrix(prefix, n) {
    var matrix = [];
    for (var r = 0; r < n; r++) {
      var row = [];
      for (var c = 0; c < n; c++) {
        var raw = T.value(prefix + '-' + (r * 3 + c));
        var value = raw === '' ? 0 : Number(raw);
        if (!isFinite(value)) return null;
        row.push(value);
      }
      matrix.push(row);
    }
    return matrix;
  }

  function minor(matrix, row, col) {
    return matrix
      .filter(function (_, r) { return r !== row; })
      .map(function (line) {
        return line.filter(function (_, c) { return c !== col; });
      });
  }

  function determinant(matrix) {
    var n = matrix.length;
    if (n === 1) return matrix[0][0];
    if (n === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    var total = 0;
    for (var c = 0; c < n; c++) {
      total += (c % 2 === 0 ? 1 : -1) * matrix[0][c] * determinant(minor(matrix, 0, c));
    }
    return total;
  }

  function inverse(matrix) {
    var d = determinant(matrix);
    if (Math.abs(d) < 1e-12) return null;
    var n = matrix.length;
    var adjugate = [];
    for (var r = 0; r < n; r++) adjugate.push(new Array(n).fill(0));
    for (var i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        adjugate[j][i] = (i + j) % 2 === 0 ? determinant(minor(matrix, i, j)) : -determinant(minor(matrix, i, j));
      }
    }
    return adjugate.map(function (row) { return row.map(function (value) { return value / d; }); });
  }

  function add(a, b, sign) {
    return a.map(function (row, r) {
      return row.map(function (value, c) { return value + sign * b[r][c]; });
    });
  }

  function multiply(a, b) {
    var n = a.length;
    var out = [];
    for (var r = 0; r < n; r++) {
      var row = [];
      for (var c = 0; c < n; c++) {
        var sum = 0;
        for (var k = 0; k < n; k++) sum += a[r][k] * b[k][c];
        row.push(sum);
      }
      out.push(row);
    }
    return out;
  }

  function transpose(matrix) {
    return matrix[0].map(function (_, c) {
      return matrix.map(function (row) { return row[c]; });
    });
  }

  function scalarMultiply(matrix, scalar) {
    return matrix.map(function (row) {
      return row.map(function (value) { return value * scalar; });
    });
  }

  function trace(matrix) {
    return matrix.reduce(function (sum, row, i) { return sum + row[i]; }, 0);
  }

  function matrixText(matrix) {
    if (!matrix) return 'n/a';
    return matrix.map(function (row) {
      return '[ ' + row.map(fmt).join(', ') + ' ]';
    }).join('\n');
  }

  function metric(label, value, note) {
    return SH.el('div', { class: 'readability-metric' }, [
      SH.el('strong', { text: value }),
      SH.el('span', { text: label }),
      SH.el('small', { text: note })
    ]);
  }

  function matrixTable(matrix) {
    var table = SH.el('table', { class: 'matrix-table' });
    matrix.forEach(function (row) {
      var tr = SH.el('tr');
      row.forEach(function (value) { tr.appendChild(SH.el('td', { text: fmt(value) })); });
      table.appendChild(tr);
    });
    return table;
  }

  function operationLabel(operation) {
    return {
      add: 'A + B',
      subtract: 'A - B',
      multiply: 'A x B',
      determinant: 'Determinant of A',
      inverse: 'Inverse of A',
      transpose: 'Transpose of A',
      scalar: 'Scalar x A'
    }[operation] || operation;
  }

  function render(result) {
    var box = document.getElementById('result');
    box.textContent = '';
    box.hidden = false;
    box.setAttribute('data-tone', 'normal');

    var card = SH.el('div', { class: 'result-card readability-card seo-card matrix-card' });
    card.appendChild(SH.el('div', { class: 'readability-head' }, [
      SH.el('h3', { class: 'result-title', text: result.title }),
      SH.el('span', { class: 'readability-badge', text: result.size + ' x ' + result.size })
    ]));

    var resultDet = result.matrix ? determinant(result.matrix) : result.scalar;
    var resultTrace = result.matrix ? trace(result.matrix) : null;
    card.appendChild(SH.el('div', { class: 'readability-grid' }, [
      metric('Operation', operationLabel(result.operation), 'Calculated locally'),
      metric('Matrix size', result.size + ' x ' + result.size, 'Rows x columns'),
      metric('Determinant', fmt(resultDet), result.matrix ? 'Of the result' : 'Scalar answer'),
      metric('Trace', resultTrace === null ? 'n/a' : fmt(resultTrace), 'Sum of the main diagonal')
    ]));

    if (result.matrix) {
      card.appendChild(SH.el('div', { class: 'matrix-output' }, [
        SH.el('h4', { text: 'Result matrix' }),
        matrixTable(result.matrix)
      ]));
    }

    card.appendChild(SH.el('div', { class: 'matrix-output' }, [
      SH.el('h4', { text: 'Matrix A' }),
      matrixTable(result.a)
    ]));

    if (result.b) {
      card.appendChild(SH.el('div', { class: 'matrix-output' }, [
        SH.el('h4', { text: 'Matrix B' }),
        matrixTable(result.b)
      ]));
    }

    card.appendChild(SH.el('p', { class: 'result-note', text: 'Blank cells are treated as zero. The inverse only exists when the determinant is not zero.' }));
    box.appendChild(card);

    lastReport = [
      'Matrix operation: ' + operationLabel(result.operation),
      'Matrix size: ' + result.size + ' x ' + result.size,
      '',
      'Matrix A:',
      matrixText(result.a),
      result.b ? '\nMatrix B:\n' + matrixText(result.b) : '',
      '',
      result.matrix ? 'Result:\n' + matrixText(result.matrix) : 'Answer: ' + fmt(result.scalar),
      'Determinant: ' + fmt(resultDet),
      'Trace: ' + (resultTrace === null ? 'n/a' : fmt(resultTrace))
    ].filter(Boolean).join('\n');

    if (SH.usage && SH.usage.record) SH.usage.record('result', { tool: 'matrix-calculator' });
  }

  function run() {
    var n = size();
    var operation = document.getElementById('mx-op').value;
    var a = readMatrix('mx-a', n);
    var b = operation === 'add' || operation === 'subtract' || operation === 'multiply' ? readMatrix('mx-b', n) : null;
    if (!a || (b && !b)) return T.error('result', 'Enter a valid number in every visible matrix cell.');

    var matrix = null;
    var scalar = null;
    var title = 'Matrix result';
    if (operation === 'add') {
      matrix = add(a, b, 1);
      title = 'A + B';
    } else if (operation === 'subtract') {
      matrix = add(a, b, -1);
      title = 'A - B';
    } else if (operation === 'multiply') {
      matrix = multiply(a, b);
      title = 'A x B';
    } else if (operation === 'determinant') {
      scalar = determinant(a);
      title = 'Determinant = ' + fmt(scalar);
    } else if (operation === 'inverse') {
      matrix = inverse(a);
      if (!matrix) return T.error('result', 'This matrix is singular: its determinant is zero, so it has no inverse.');
      title = 'Inverse of A';
    } else if (operation === 'transpose') {
      matrix = transpose(a);
      title = 'Transpose of A';
    } else {
      var input = Number(T.value('mx-scalar'));
      if (!isFinite(input)) return T.error('result', 'Enter a valid scalar value.');
      matrix = scalarMultiply(a, input);
      title = fmt(input) + ' x A';
    }

    render({ title: title, operation: operation, size: n, a: a, b: b, matrix: matrix, scalar: scalar });
  }

  function syncControls() {
    var n = size();
    var operation = document.getElementById('mx-op').value;
    document.getElementById('mx-a-grid').setAttribute('data-size', String(n));
    document.getElementById('mx-b-grid').setAttribute('data-size', String(n));
    for (var i = 0; i < 9; i++) {
      var hidden = Math.floor(i / 3) >= n || i % 3 >= n;
      document.getElementById('mx-a-' + i).hidden = hidden;
      document.getElementById('mx-b-' + i).hidden = hidden;
    }
    var needsB = operation === 'add' || operation === 'subtract' || operation === 'multiply';
    document.getElementById('mx-b-fieldset').hidden = !needsB;
    document.getElementById('mx-scalar-field').hidden = operation !== 'scalar';
  }

  document.addEventListener('DOMContentLoaded', function () {
    T.init('matrix-calculator');
    var form = document.getElementById('matrix-calculator-form');
    var copyButton = document.getElementById('mx-copy');
    syncControls();
    document.getElementById('mx-size').addEventListener('change', syncControls);
    document.getElementById('mx-op').addEventListener('change', syncControls);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      run();
    });

    copyButton.addEventListener('click', function () {
      if (!lastReport) run();
      if (lastReport) T.copyText(lastReport, copyButton);
    });

    form.addEventListener('reset', function () {
      window.setTimeout(function () {
        syncControls();
        var box = document.getElementById('result');
        box.textContent = '';
        box.hidden = false;
        box.removeAttribute('data-tone');
      }, 0);
    });
  });
})();
