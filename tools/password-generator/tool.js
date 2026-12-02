(function () {
  'use strict';
  var SH = window.StudentHub, T = SH.tool;

  document.addEventListener('DOMContentLoaded', function () {
    T.init('password-generator');
    var current = [];

    function randomInt(max) {
      if (max <= 0) return 0;
      if (window.crypto && window.crypto.getRandomValues) {
        var limit = Math.floor(4294967296 / max) * max;
        var buffer = new Uint32Array(1);
        do { window.crypto.getRandomValues(buffer); } while (buffer[0] >= limit);
        return buffer[0] % max;
      }
      return Math.floor(Math.random() * max);
    }
    function shuffled(text) {
      var chars = text.split('');
      for (var i = chars.length - 1; i > 0; i--) {
        var j = randomInt(i + 1);
        var temp = chars[i];
        chars[i] = chars[j];
        chars[j] = temp;
      }
      return chars;
    }
    function selectedSets() {
      var sets = [];
      if (document.getElementById('pw-upper').checked) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
      if (document.getElementById('pw-lower').checked) sets.push('abcdefghijklmnopqrstuvwxyz');
      if (document.getElementById('pw-numbers').checked) sets.push('0123456789');
      if (document.getElementById('pw-symbols').checked) sets.push('!@#$%^&*()-_=+[]{};:,.?/');
      if (document.getElementById('pw-exclude').checked) {
        sets = sets.map(function (set) { return set.replace(/[0O1lI]/g, ''); }).filter(Boolean);
      }
      return sets;
    }
    function generate(length, sets) {
      var pool = sets.join('');
      var chars = [];
      sets.forEach(function (set) { chars.push(set.charAt(randomInt(set.length))); });
      while (chars.length < length) chars.push(pool.charAt(randomInt(pool.length)));
      return shuffled(chars.join('')).join('');
    }
    function strength(bits) {
      if (bits < 50) return 'Weak';
      if (bits < 80) return 'Moderate';
      if (bits < 110) return 'Strong';
      return 'Very strong';
    }
    function render(passwords) {
      current = passwords;
      var list = document.getElementById('pw-list');
      list.textContent = '';
      passwords.forEach(function (password) {
        var item = SH.el('div', { class: 'pw-item' });
        item.appendChild(SH.el('code', { text: password }));
        var button = SH.el('button', { class: 'btn btn-secondary btn-small', type: 'button', text: 'Copy' });
        button.addEventListener('click', function () { T.copyText(password, button); });
        item.appendChild(button);
        list.appendChild(item);
      });
    }

    document.getElementById('password-generator-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var length = T.number('pw-length');
      var count = Number(document.getElementById('pw-count').value);
      if (!isFinite(length) || length % 1 !== 0 || length < 8 || length > 64) return T.error('result', 'Choose a whole password length between 8 and 64 characters.');
      if (!isFinite(count) || count < 1 || count > 10) return T.error('result', 'Choose between 1 and 10 passwords.');
      var sets = selectedSets();
      if (!sets.length) return T.error('result', 'Select at least one character set to include.');
      if (sets.length > length) return T.error('result', 'The password is too short for the number of character sets selected.');
      var passwords = [];
      for (var i = 0; i < count; i++) passwords.push(generate(length, sets));
      render(passwords);
      var pool = sets.join('');
      var bits = length * Math.log2(pool.length);
      T.result('result', count + ' passwords generated', [
        { label: 'Length', value: String(length) },
        { label: 'Character sets', value: String(sets.length) },
        { label: 'Pool size', value: String(pool.length) },
        { label: 'Estimated entropy', value: T.fmt(bits, 0) + ' bits' },
        { label: 'Strength estimate', value: strength(bits) }
      ], 'These passwords are shown on this page only. Nothing is stored in LocalStorage or sent anywhere.', 'success');
    });

    document.getElementById('pw-copy').addEventListener('click', function () {
      var button = document.getElementById('pw-copy');
      if (!current.length) return T.error('result', 'Generate a password first, then copy it.');
      T.copyText(current[0], button);
    });
  });
})();
