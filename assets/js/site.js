(function () {
  'use strict';
  var each = function (s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); };

  /* Section pages: filter as you type */
  var find = document.getElementById('find');
  if (find) find.addEventListener('input', function () {
    var words = find.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    each('.rows li', function (li) {
      var ok = words.every(function (q) { return li.dataset.q.indexOf(q) >= 0; });
      li.hidden = !ok; if (ok) shown++;
    });
    each('.group', function (g) { g.hidden = !g.querySelector('li:not([hidden])'); });
    document.getElementById('none').hidden = shown > 0;
  });

  /* Articles: table of contents */
  var toc = document.getElementById('toc'), heads = document.querySelectorAll('#prose h2[id], #prose h3[id]');
  if (toc && heads.length > 1) {
    var links = Array.prototype.map.call(heads, function (hd) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + encodeURIComponent(hd.id); a.textContent = hd.textContent; li.className = hd.tagName.toLowerCase();
      li.appendChild(a); toc.firstElementChild.appendChild(li); return a;
    });
    toc.hidden = false;
    var mark = function () {
      var cur = 0;
      Array.prototype.forEach.call(heads, function (hd, i) { if (hd.getBoundingClientRect().top < 120) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    };
    addEventListener('scroll', mark, { passive: true }); mark();
  }

  /* Mermaid is only loaded on pages that use it */
  var code = document.querySelectorAll('code.language-mermaid, .language-mermaid code');
  if (code.length) {
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js';
    s.onload = function () {
      Array.prototype.forEach.call(code, function (el) {
        var d = document.createElement('div'); d.className = 'mermaid'; d.textContent = el.textContent;
        (el.closest('div.language-mermaid') || el.closest('pre')).replaceWith(d);
      });
      mermaid.initialize({ startOnLoad: false, theme: 'dark', fontFamily: 'Onest, sans-serif' });
      mermaid.run();
    };
    document.head.appendChild(s);
  }
})();
