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

  function build() {
    items = collect();
    var hs = items.map(h), res = [], cur = [], acc = 0, lastParent = null;
    for (var i = 0; i < items.length; i++) {
      if (cur.length && acc + hs[i] > avail) {
        res.push(cur); cur = []; acc = 0;
      }
      cur.push(i); acc += hs[i];
    }
    if (cur.length) res.push(cur);
    /* a page holding only a small heading looks empty: pull the next item up onto it */
    for (var k = 0; k < res.length - 1; k++) {
      var tot = res[k].reduce(function (a, idx) { return a + hs[idx]; }, 0);
      if (tot < avail * 0.35 && res[k + 1].length === 1) {
        res[k] = res[k].concat(res[k + 1]);
        res.splice(k + 1, 1);
        k--;
      }
    }
    return res;
  }

  function clearScale() {
    items.forEach(function (el) {
      if (el.getAttribute('data-pgscaled') === '1') {
        el.style.transform = ''; el.removeAttribute('data-pgscaled');
      }
    });
  }
  function scaleIt(el, s) {
    el.style.transformOrigin = 'top center';
    el.style.transform = 'scale(' + s.toFixed(3) + ')';
    el.setAttribute('data-pgscaled', '1');
  }
  function fitSingle(p) {
    clearScale();
    var els = pages[p].map(function (i) { return items[i]; });
    var hs = els.map(h), sum = hs.reduce(function (a, b) { return a + b; }, 0);
    if (sum <= avail) return;
    var last = els[els.length - 1], lh = hs[hs.length - 1];
    if (els.length === 1) {
      if (lh > avail) scaleIt(last, Math.max(0.55, avail / lh));
      return;
    }
    var others = sum - lh;
    var f = (avail - others) / lh;
    if (f >= 0.7 && f < 1) scaleIt(last, f);
  }

  function show(p) {
    if (!pages.length) return;
    p = Math.max(0, Math.min(pages.length - 1, p));
    page = p;
    var on = {};
    pages[p].forEach(function (i) { on[i] = 1; });
    items.forEach(function (el, i) { el.style.display = on[i] ? '' : 'none'; });
    fitSingle(p);
    var info = document.getElementById('pgInfo');
    if (info) info.textContent = (p + 1) + ' / ' + pages.length;
    bar.querySelector('[data-pg=prev]').disabled = (p === 0);
    bar.querySelector('[data-pg=next]').disabled = (p === pages.length - 1);
  }

  function reset() {
    items.forEach(function (el) {
      el.style.display = '';
      if (el.getAttribute('data-pgscaled') === '1') { el.style.transform = ''; el.removeAttribute('data-pgscaled'); }
    });
  }

  function run(toFirst) {
    ensureBar();
    reset();
    bar.classList.add('on');
    avail = app.clientHeight - 4;
    pages = build();
    if (pages.length <= 1) {
      bar.classList.remove('on');
      avail = app.clientHeight - 4;
      pages = build();
    }
    if (pages.length <= 1) {
      bar.classList.remove('on');
      reset();
      items = []; pages = []; page = 0;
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
