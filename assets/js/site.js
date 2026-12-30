(function () {
  'use strict';
  var each = function (s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); };

  /* Dark/light and danger/safe: setTheme is in the layout's head. Other tabs, the Back button and the device setting stay in step. */
  var root = document.documentElement, redraw = null, other = { dark: 'light', light: 'dark', danger: 'safe', safe: 'danger' };
  var sync = function (pick) { var was = root.dataset.theme; setTheme(pick); if (redraw && was !== root.dataset.theme) redraw(); };
  if (window.setTheme) {
    each('.modes button', function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.mode, now = { theme: root.dataset.theme, tone: root.dataset.tone };
        now[k] = other[now[k]];
        try { (k === 'tone' ? sessionStorage : localStorage).setItem(k, now[k]); } catch (e) {}
        sync(now);
      });
    });
    addEventListener('storage', function (e) { if (e.key === 'theme') sync(); });
    addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () { sync(); });
  }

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
      var charts = Array.prototype.map.call(code, function (el) {
        var d = document.createElement('div'), text = el.textContent; d.className = 'mermaid';
        (el.closest('div.language-mermaid') || el.closest('pre')).replaceWith(d); return { el: d, text: text };
      });
      redraw = function () {
        charts.forEach(function (c) { c.el.removeAttribute('data-processed'); c.el.textContent = c.text; });
        mermaid.initialize({ startOnLoad: false, theme: root.dataset.theme === 'light' ? 'default' : 'dark', fontFamily: 'IBM Plex Sans, sans-serif' });
        mermaid.run();
      };
      redraw();
    };
    document.head.appendChild(s);
  }
})();
