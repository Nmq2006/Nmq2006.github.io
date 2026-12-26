(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); };

  /* Hover: letters scramble, then settle left to right. Monospace keeps the width fixed. */
  var G = 'abcdefghijklmnopqrstuvwxyz0123456789+/=<>#$%&*';
  if (!still) each('[data-x]', function (el) {
    var text = el.textContent, raf = 0;
    if (el.tagName === 'A') el.setAttribute('aria-label', text);
    function run() {
      cancelAnimationFrame(raf);
      var start = performance.now(), last = 0;
      raf = requestAnimationFrame(function step(now) {
        var p = Math.max(0, (now - start) / 380);
        if (p >= 1) { el.textContent = text; return; }
        if (now - last > 40) {
          last = now;
          var k = Math.floor(p * text.length);
          el.textContent = text.slice(0, k) + text.slice(k).replace(/[a-z0-9]/gi, function () { return G[Math.floor(Math.random() * G.length)]; });
        }
        raf = requestAnimationFrame(step);
      });
    }
    el.addEventListener('mouseenter', run);
    el.addEventListener('focus', run);
  });

  /* Home: 8-element half-wavelength array steered by the pointer.
     |sin(N psi/2) / (N sin(psi/2))| with psi = pi (sin t - sin t0), drawn over a 30 dB range. */
  var c = document.getElementById('beam');
  if (c) {
    var N = 8, RAD = Math.PI / 180, LIMIT = 45 * RAD, t0 = 22 * RAD, to = t0, w = 0, h = 0, on = false, x = c.getContext('2d');
    var af = function (t) {
      var half = Math.PI * (Math.sin(t) - Math.sin(t0)) / 2, s = Math.sin(half);
      return Math.abs(s) < 1e-6 ? 1 : Math.abs(Math.sin(N * half) / (N * s));
    };
    var draw = function () {
      var X = w / 2, Y = w * .5, L = w * .49, k, d, i;
      x.clearRect(0, 0, w, h);
      x.lineWidth = 1; x.strokeStyle = '#3a3a3a';
      for (k = 1; k <= 3; k++) { x.beginPath(); x.arc(X, Y, L * k / 3, Math.PI, 0); x.stroke(); }
      x.beginPath(); x.moveTo(X - L, Y); x.lineTo(X + L, Y); x.stroke();
      x.beginPath(); x.moveTo(X, Y);
      for (d = -90; d <= 90; d += .5) {
        var r = Math.max(0, 1 + 20 * Math.log10(Math.max(af(d * RAD), 1e-4)) / 30) * L;
        x.lineTo(X + Math.sin(d * RAD) * r, Y - Math.cos(d * RAD) * r);
      }
      x.closePath();
      x.fillStyle = 'rgba(85,102,255,.16)'; x.fill();
      x.strokeStyle = '#5566ff'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#fff';
      for (i = 0; i < N; i++) x.fillRect(X + (i - (N - 1) / 2) * w * .045 - 2, Y + w * .035, 4, w * .03);
      x.font = "16px 'JetBrains Mono', monospace"; x.textAlign = 'center';
      x.fillText(Math.round(t0 / RAD) + '\u00b0', X, Y + w * .125);
    };
    var fit = function () {
      var dpr = devicePixelRatio || 1;
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
    };
    var loop = function () {
      t0 += (to - t0) * (still ? 1 : .09); draw();
      if (Math.abs(to - t0) > .001) requestAnimationFrame(loop); else on = false;
    };
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = c.getBoundingClientRect(), a = Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.width * .5 - e.clientY);
      to = Math.max(-LIMIT, Math.min(LIMIT, a));
      if (!on) { on = true; requestAnimationFrame(loop); }
    }, { passive: true });
    addEventListener('resize', fit);
    fit();
    if (document.fonts) document.fonts.ready.then(draw);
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
      Array.prototype.forEach.call(code, function (el) {
        var d = document.createElement('div'); d.className = 'mermaid'; d.textContent = el.textContent;
        (el.closest('div.language-mermaid') || el.closest('pre')).replaceWith(d);
      });
      mermaid.initialize({ startOnLoad: false, theme: 'dark', fontFamily: 'JetBrains Mono, monospace' });
      mermaid.run();
    };
    document.head.appendChild(s);
  }
})();
