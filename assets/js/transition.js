/* Wave stack: choosing an arc on the home page drops the outer arc onto the others,
 * and the symbol flies up to become the header logo. The name in the header plays it backwards.
 * Both pages are drawn as copies in one layer, then the browser opens the real page.
 * Without JS, with reduced motion, or if the page is slow to arrive, links work as usual. */
(function () {
  'use strict';
  var OPEN = 1000, CLOSE = 750, WAIT = 600, R = function (i) { return 94 + 71 * i; };
  var home = document.querySelector('.home'), name = document.querySelector('.head .name');
  if (!window.fetch || !window.DOMParser || !(home || name)) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), pages = {}, stage = null;

  var clamp = function (x) { return Math.min(1, Math.max(0, x)); }, seg = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var mix = function (a, b, t) { return a + (b - a) * t; }, out = function (t) { return 1 - Math.pow(1 - t, 3); };
  var blow = function (x, w) { return x <= 0 ? 0 : x / w * Math.exp(1 - x / w); };  // rises almost at once, then dies away
  var all = function (el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };

  function get(url) {
    return pages[url] || (pages[url] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); }).catch(function () { delete pages[url]; return null; }));
  }
  function layer(cls, nodes, scroll) {
    var el = document.createElement('div');
    el.className = cls; el.style.top = -scroll + 'px';
    nodes.forEach(function (n) { if (n) el.appendChild(document.importNode(n, true)); });
    return stage.appendChild(el);
  }
  function setR(arc, r) {
    var x = r * .7437, y = 562 - r * .6685;
    arc.line.setAttribute('d', 'M' + (400 - x) + ' ' + y + 'A' + r + ' ' + r + ' 0 0 1 ' + (400 + x) + ' ' + y);
  }
  function ring(x, y, r, w, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" stroke-width="' + w + '" opacity="' + o + '"/>'; }

  /* homeDoc and pageDoc: one is this document, the other was fetched. index: the arc of that section. */
  function build(homeDoc, pageDoc, index) {
    stage = document.createElement('div'); stage.className = 'stage'; stage.setAttribute('aria-hidden', 'true');
    document.body.appendChild(stage);
    var q = function (s) { return pageDoc.querySelector('body > ' + s); };
    var page = layer('stage-page', [q('.head'), q('main'), q('.foot')], pageDoc === document ? scrollY : 0);
    var front = layer('stage-home', [homeDoc.querySelector('.home')], homeDoc === document ? scrollY : 0);
    var fx = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); fx.setAttribute('class', 'stage-fx'); stage.appendChild(fx);
    var wifi = front.querySelector('.wifi'), dot = wifi.querySelector('circle'), logo = page.querySelector('.logo');
    var arcs = all(wifi, '.arc').map(function (a) { return { line: a.querySelector('.line'), text: all(a, 'text') }; });
    var d = dot.getBoundingClientRect(), l = logo.getBoundingClientRect(), k = wifi.getBoundingClientRect().width / 800, u = l.width / 28;
    var x = d.left + d.width / 2, y = d.top + d.height / 2, lx = l.left + 14 * u, ly = l.top + 20.6 * u;  // dot, and its place in the logo
    var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), end = 17.2 * u / (165 * k);
    var rest = all(front, 'h1, .picks, .home > p'), soft = [page.querySelector('.nav'), page.querySelector('main'), page.querySelector('.foot')], who = page.querySelector('.name'), main = soft[1], ink = getComputedStyle(who).color;
    wifi.style.transformOrigin = '50% ' + 562 / 5.88 + '%';

    return function (p) {
      /* 0 to .3 the outer arc falls and sweeps up the others; .3 the blow; .4 to .76 the flight; then the landing */
      var fall = 520 - 355 * Math.pow(seg(p, .02, .3), 2.6), k1 = blow(p - .3, .022), wind = Math.sin(Math.PI * seg(p, .34, .45));
      var t = seg(p, .4, .76), a = Math.pow(t, 2.2), f = a / (a + Math.pow(1 - t, 2.2)), s = mix(1, end, f), thin = 3.6 * u / (s * k);
      var squeeze = 1 - .2 * k1 - .1 * wind, swept = 0, landed = p >= .3;
      wifi.style.transform = 'translate(' + mix(0, lx - x, f) + 'px,' + (mix(0, ly - y, f) + (k1 * 11 + wind * 12) * k * (1 - f)) + 'px) scale(' + s + ')';
      arcs.forEach(function (arc, i) {
        arc.text.forEach(function (n) { n.style.opacity = 1 - seg(p, 0, .08); });
        if (i < 2) return;
        if (fall < R(i)) swept++;
        setR(arc, Math.min(R(i), fall));
        arc.line.style.strokeWidth = i <= index ? 9 : mix(4, 9, seg(p, 0, .1));
        arc.line.style.opacity = landed ? 0 : i <= index ? 1 : mix(.5, 1, seg(p, 0, .1));
      });
      if (swept > 1 && !landed) arcs[arcs.length - 1].line.style.strokeWidth = 9 + swept * 2.6;
      [0, 1].forEach(function (i) {
        setR(arcs[i], R(i) * (i ? squeeze : 1 - (1 - squeeze) * .7)); arcs[i].line.style.opacity = 1;
        arcs[i].line.style.strokeWidth = mix(i ? 9 + (landed ? 13 : 0) + k1 * 5 : 9 + (landed ? 4 : 0), thin, f);
      });
      dot.setAttribute('r', mix(21 + 5 * k1, 50, f));
      var w = seg(p, .3, .6), z = seg(p, .76, 1);
      fx.innerHTML = (w > 0 && w < 1 ? ring(x, y, mix(165 * k, far * .9, out(w)), 5 * (1 - w) + .5, .8 * (1 - w)) : '') +
        (z > 0 && z < 1 ? ring(lx, ly - 6, mix(16, 70, out(z)), 3 * (1 - z) + .3, .8 * (1 - z)) : '');
      rest.forEach(function (n) { n.style.opacity = 1 - seg(p, .02, .2); });
      var e = seg(p, .76, .81), c = out(seg(p, .7, 1));
      wifi.style.opacity = 1 - e; logo.style.opacity = e; logo.style.transform = 'scale(' + (1 + .35 * blow(p - .76, .05) * (1 - seg(p, .9, 1))) + ')';
      who.style.color = ink.replace('rgb(', 'rgba(').replace(')', ', ' + c + ')');
      soft.forEach(function (n) { if (n) n.style.opacity = c; });
      main.style.transform = p < 1 ? 'translateY(' + (1 - c) * 28 + 'px)' : 'none';
    };
  }
  function clear() { if (stage) { stage.remove(); stage = null; } }

  function go(url, open, index) {
    var late = new Promise(function (r) { setTimeout(r, WAIT, null); });
    Promise.race([get(url), late]).then(function (doc) {
      var draw;
      try { draw = doc && build(open ? document : doc, open ? doc : document, index); } catch (e) { draw = null; }
      if (!draw) { clear(); location.assign(url); return; }
      var t0 = performance.now(), span = open ? OPEN : CLOSE;
      draw(open ? 0 : 1);
      requestAnimationFrame(function step(t) {
        if (!stage) return;
        var q = clamp((t - t0) / span); draw(open ? q : 1 - q);
        if (q < 1) requestAnimationFrame(step); else location.assign(url);
      });
    });
  }

  function bind(link, open, index) {
    var url = new URL(link.getAttribute('href'), location.href).href, busy = false;
    ['pointerenter', 'focus', 'touchstart'].forEach(function (ev) { link.addEventListener(ev, function () { if (!calm.matches) get(url); }, { passive: true }); });
    link.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || calm.matches) return;
      e.preventDefault();
      if (busy || stage) return;
      busy = true; setTimeout(function () { busy = false; }, WAIT + OPEN);
      go(url, open, index());
    });
  }
  if (home) all(home, '.arc').forEach(function (a, i) { bind(a, true, function () { return i; }); });
  else bind(name, false, function () {
    var now = document.querySelector('.head .nav [aria-current]'), order = ['about', 'blogs', 'courses', 'reports', 'projects', 'writeups', 'cheatsheet'];
    return now ? order.indexOf(now.textContent.trim()) : 6;
  });
  /* Back button: the browser may bring this page back exactly as it was left */
  addEventListener('pageshow', function (e) { if (e.persisted) clear(); });
})();
