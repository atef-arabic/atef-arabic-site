/* ============================================================
   استوديو العاطف — motion.js
   طبقة حركة خفيفة بدون أي مكتبة خارجية وبدون build step.
   - صفحة الرئيسية والأمثلة: دخول متتابع للهيرو، ظهور الأقسام وإنت
     بتنزل، أرقام بتعدّ، خط نافبار متحرك، شريط تقدّم، وهيدر زجاجي.
   - الأداة: دخول ناعم للوحات + كروت كل تاب وهي بتتفتح + حركة الأزرار
     والمودال (كل ده عرض بس؛ مابيلمسش الكانفس ولا التصدير).
   - بتوقف تمامًا لو الجهاز طالب تقليل الحركة.
   ============================================================ */
(function () {
  var doc = document, root = doc.documentElement;
  if (!root || !doc.body) return;
  if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) return;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.matches) return;

  root.classList.add('smo');

  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var isTool = !!doc.getElementById('cv');
  var HERO_STEP = 110, STAGGER = 80, COUNT_MS = 1400;
  var AR = '٠١٢٣٤٥٦٧٨٩';

  function toLatin(s) { return s.replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }); }
  function toArabic(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }

  /* ---------- عدّ الأرقام (يدعم ١٢٣ و 123) ---------- */
  function countMixed(el, withSuffix) {
    if (el.__smoCounted) return;
    var raw = el.textContent || '';
    var m = raw.match(/^([٠-٩0-9]{1,5})/);
    if (!m) return;
    el.__smoCounted = true;
    var digits = m[1], target = parseInt(toLatin(digits), 10);
    if (isNaN(target) || target < 2) return;
    var arabic = /[٠-٩]/.test(digits);
    var rest = withSuffix ? raw.slice(digits.length) : '';
    var t0 = 0;
    el.textContent = (arabic ? toArabic(0) : '0') + rest;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / COUNT_MS);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3.4)));
      el.textContent = (arabic ? toArabic(v) : String(v)) + rest;
      if (p < 1) raf(step); else el.textContent = raw;
    }
    raf(step);
  }

  /* ---------- ظهور عند النزول ---------- */
  var pending = [];
  function show(el) {
    el.classList.add('smo-in');
    io.unobserve(el);
    var k = pending.indexOf(el);
    if (k > -1) pending.splice(k, 1);
  }
  var io = new IntersectionObserver(function (en) {
    for (var i = 0; i < en.length; i++) if (en[i].isIntersecting) show(en[i].target);
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

  function sweep() {
    if (!pending.length) return;
    var vh = window.innerHeight || 800;
    for (var i = pending.length - 1; i >= 0; i--) {
      var r = pending[i].getBoundingClientRect();
      if (r.bottom > -60 && r.top < vh + 60) show(pending[i]);
    }
  }

  /* ---------- الأداة: دخول اللوحات ---------- */
  function toolIn() {
    var panels = doc.querySelectorAll('.board-wrap,.timeline,.side');
    for (var i = 0; i < panels.length; i++) {
      panels[i].style.setProperty('--smo-d', (i * 70) + 'ms');
      panels[i].classList.add('smo-panel');
    }
    raf(function () {
      raf(function () {
        for (var i = 0; i < panels.length; i++) panels[i].classList.add('smo-in');
        cardsIn(doc.querySelector('.pane.active'));
      });
    });
  }
  function cardsIn(pane) {
    if (!pane) return;
    var cards = pane.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.classList.contains('smo-c')) continue;
      var r = c.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      c.style.setProperty('--smo-d', Math.min(i, 6) * 60 + 'ms');
      c.classList.add('smo-c');
      (function (el) { raf(function () { raf(function () { el.classList.add('smo-cin'); }); }); })(c);
    }
  }

  /* ---------- الصفحات: هيرو + أقسام ---------- */
  var HERO = '.hero-grid > div > *,.board-card';
  function heroIn() {
    var list;
    try { list = doc.querySelectorAll(HERO); } catch (err) { return; }
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.classList.contains('smo-h')) continue;
      el.style.setProperty('--smo-d', Math.min(n++, 6) * HERO_STEP + 'ms');
      el.classList.add('smo-h');
    }
    raf(function () { raf(function () {
      for (var i = 0; i < list.length; i++) list[i].classList.add('smo-hin');
    }); });
  }

  var TARGETS = '.step,.strip,.ex-card,.sec-head,.page-head>*';
  var seen = new WeakSet();
  function scan() {
    var list;
    try { list = doc.querySelectorAll(TARGETS); } catch (err) { return; }
    var vh = window.innerHeight || 800;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (seen.has(el)) continue;
      seen.add(el);
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.top < vh * 0.94) continue;
      var sibs = el.parentNode ? el.parentNode.children : null, idx = 0;
      if (sibs) { for (var j = 0; j < sibs.length && j < 10; j++) { if (sibs[j] !== el && seen.has(sibs[j])) idx++; } }
      el.style.setProperty('--smo-d', Math.min(idx, 6) * STAGGER + 'ms');
      el.classList.add('smo-r');
      io.observe(el);
      pending.push(el);
    }
  }

  /* ---------- شريط التقدّم والهيدر (الصفحات بس) ---------- */
  var bar = null, header = doc.querySelector('.topbar');
  if (!isTool) {
    bar = doc.createElement('div');
    bar.className = 'smo-progress';
    bar.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(bar);
  }
  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    raf(function () {
      queued = false;
      var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
      if (bar) {
        var h = doc.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, Math.max(0, y / h)) : 0) + ')';
      }
      if (header && !isTool) header.classList.toggle('smo-stuck', y > 8);
      sweep();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ---------- تشغيل ---------- */
  try {
    if (isTool) {
      toolIn();
      /* كروت كل تاب أول ما يتفتح */
      var panes = doc.querySelectorAll('.pane');
      var paneObs = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var t = muts[i].target;
          if (t.classList && t.classList.contains('active')) cardsIn(t);
        }
      });
      for (var pi = 0; pi < panes.length; pi++) paneObs.observe(panes[pi], { attributes: true, attributeFilter: ['class'] });
    } else {
      heroIn();
      scan();
      var strips = doc.querySelectorAll('.strip');
      var stripIO = new IntersectionObserver(function (en) {
        for (var i = 0; i < en.length; i++) {
          if (!en[i].isIntersecting) continue;
          var sp = en[i].target.querySelectorAll('span');
          for (var k = 0; k < sp.length; k++) countMixed(sp[k], true);
          stripIO.unobserve(en[i].target);
        }
      }, { threshold: 0.3 });
      for (var si = 0; si < strips.length; si++) stripIO.observe(strips[si]);
    }
  } catch (err) { root.classList.remove('smo'); }

  var guard = 0;
  var guardTimer = setInterval(function () { sweep(); if (++guard > 20) clearInterval(guardTimer); }, 700);

  onScroll();
})();
