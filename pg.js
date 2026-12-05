/* STW: everything is a slide. Content that does not fit the phone moves to the next page.
   Nothing is removed, nothing is restyled; the page simply never scrolls. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app) return;
  var bar = null, pages = [], items = [], page = 0, avail = 0;

  function kids(el) {
    return Array.prototype.filter.call(el.children, function (c) {
      return !c.hasAttribute('data-pgbar');
    });
  }
  function h(el) {
    var cs = window.getComputedStyle(el);
    return el.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
  }

  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'pgbar';
    bar.setAttribute('data-pgbar', '1');
    bar.innerHTML = '<button type="button" data-pg="prev" aria-label="السابق">\u2039</button>' +
                    '<span id="pgInfo"></span>' +
                    '<button type="button" data-pg="next" aria-label="التالي">\u203A</button>';
    var tb = document.querySelector('.tabbar');
    if (tb && tb.parentNode) tb.parentNode.insertBefore(bar, tb); else document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-pg]') : null;
      if (!b || b.disabled) return;
      show(b.getAttribute('data-pg') === 'prev' ? page - 1 : page + 1);
    });
    return bar;
  }

  function collect() {
    var out = [];
    kids(app).forEach(function (c) {
      var ch = kids(c);
      if (ch.length > 1 && c.classList.contains('grid') && h(c) > avail) {
        ch.forEach(function (g) { out.push(g); });
      } else {
        out.push(c);
      }
    });
    return out;
  }

  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  /* split the items, in order, into n consecutive groups so the tallest group is as short as possible */
  function partition(hs, n) {
    var N = hs.length, INF = 1e9, i, j, k;
    if (n < 1 || n > N) return null;
    var pre = [0];
    for (i = 0; i < N; i++) pre.push(pre[i] + hs[i]);
    var dp = [], cut = [];
    for (k = 0; k <= n; k++) {
      dp.push(new Array(N + 1).fill(INF));
      cut.push(new Array(N + 1).fill(-1));
    }
    dp[0][0] = 0;
    for (k = 1; k <= n; k++) {
      for (i = 1; i <= N; i++) {
        for (j = 0; j < i; j++) {
          if (dp[k - 1][j] >= INF) continue;
          var m = Math.max(dp[k - 1][j], pre[i] - pre[j]);
          if (m < dp[k][i]) { dp[k][i] = m; cut[k][i] = j; }
        }
      }
    }
    if (dp[n][N] >= INF) return null;
    var groups = [], at = N;
    for (k = n; k >= 1; k--) { var j2 = cut[k][at]; groups.unshift([j2, at]); at = j2; }
    return { max: dp[n][N], groups: groups };
  }

  function clearZoom() {
    items.forEach(function (el) { if (el.style.zoom) el.style.zoom = ''; });
  }
  function fitPage(p) {
    clearZoom();
    if (!pages.length) return;
    var els = pages[p].map(function (i) { return items[i]; });
    var s = sum(els.map(h));
    if (!s) return;
    var z = avail / s;
    if (z > 1) z = 1;
    if (z < 0.5) z = 0.5;
    els.forEach(function (el) { el.style.zoom = z.toFixed(3); });
    /* never leave the page taller than the box: shrink until it truly fits */
    for (var k = 0; k < 4; k++) {
      if (app.scrollHeight <= app.clientHeight + 1) break;
      var cur = parseFloat(els[0].style.zoom) || 1;
      var nz = Math.max(0.4, cur * (app.clientHeight / app.scrollHeight) * 0.99);
      els.forEach(function (el) { el.style.zoom = nz.toFixed(3); });
    }
  }

  function show(p) {
    if (!pages.length) return;
    p = Math.max(0, Math.min(pages.length - 1, p));
    page = p;
    var on = {};
    pages[p].forEach(function (i) { on[i] = 1; });
    clearZoom();
    items.forEach(function (el, i) { el.style.display = on[i] ? '' : 'none'; });
    fitPage(p);
    var info = document.getElementById('pgInfo');
    if (info) info.textContent = (p + 1) + ' / ' + pages.length;
    bar.querySelector('[data-pg=prev]').disabled = (p === 0);
    bar.querySelector('[data-pg=next]').disabled = (p === pages.length - 1);
  }

  function reset() {
    items.forEach(function (el) {
      el.style.display = '';
      if (el.style.zoom) el.style.zoom = '';
    });
  }

  function run(toFirst) {
    ensureBar();
    reset();
    avail = app.clientHeight - 4;
    items = collect();
    if (!items.length) { bar.classList.remove('on'); return; }
    var hs = items.map(h), FLOOR = 0.6, chosen = null, n;
    for (n = 1; n <= Math.min(items.length, 8); n++) {
      var p = partition(hs, n);
      if (p && p.max <= avail / FLOOR) { chosen = p; break; }
    }
    if (!chosen) chosen = partition(hs, items.length);
    pages = chosen.groups.map(function (g) {
      var arr = [];
      for (var i = g[0]; i < g[1]; i++) arr.push(i);
      return arr;
    });
    if (pages.length <= 1) {
      bar.classList.remove('on');
      page = 0;
      fitPage(0);
      return;
    }
    bar.classList.add('on');
    show(toFirst ? 0 : Math.min(page, pages.length - 1));
  }

  window.__pg = { run: run };

  var t = null;
  function later() { clearTimeout(t); t = setTimeout(function () { run(true); }, 90); }
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { run(false); }, 150); });
  window.addEventListener('orientationchange', function () { clearTimeout(t); t = setTimeout(function () { run(false); }, 250); });
  window.addEventListener('load', later);
  try {
    var obs = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].type === 'childList' && muts[i].addedNodes.length) { later(); return; }
      }
    });
    obs.observe(app, { childList: true, subtree: true });
  } catch (e) {}
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { run(false); }); }
})();
