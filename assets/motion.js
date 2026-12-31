/* ============================================================
   منصة العاطف — motion.js
   طبقة حركة خفيفة، بدون أي مكتبة خارجية وبدون build step:
   - أرقام الإحصائيات بتعدّ لحد قيمتها
   - الأقسام بتظهر وإنت بتنزل
   - شريط تقدّم القراءة + هيدر زجاجي عند النزول
   - بتوقف تمامًا لو الجهاز طالب تقليل الحركة (prefers-reduced-motion)
   مابيغيّرش أي نص أو محتوى أو ترتيب؛ بيلفّ على العناصر الموجودة.
   ============================================================ */
(function () {
  var doc = document, root = doc.documentElement;
  if (!root || !doc.body) return;
  if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) return;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.matches) return;

  root.classList.add('mo');

  /* ---------- أدوات ---------- */
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var easeOut = function (t) { return 1 - Math.pow(2, -10 * t); };
  var TARGETS = '.sec-head,.stat,.tile,.card,.stage,.stage-folder,.panel,.strip,.bundle,.pdf-row,.v-view,.row,.hero-cover-art,.hero-cover-side,.page-head>.wrap>*';
  var seen = new WeakSet();

  /* ---------- 1) عدّ الأرقام ---------- */
  function countUp(el) {
    var raw = (el.textContent || '').trim();
    if (!/^\d{1,7}$/.test(raw)) return;
    var target = parseInt(raw, 10);
    if (target < 3) return;
    var start = 0, dur = 900, t0 = 0;
    el.textContent = '0';
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      if (p >= 1) { el.textContent = raw; return; }
      el.textContent = String(Math.round(target * easeOut(p)));
      raf(step);
    }
    raf(step);
  }

  /* ---------- 2) ظهور عند النزول ---------- */
  var pending = [];
  function show(el) {
    el.classList.add('mo-in');
    io.unobserve(el);
    var k = pending.indexOf(el);
    if (k > -1) pending.splice(k, 1);
  }
  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) show(entries[i].target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

  /* شبكة أمان: أي حاجة في الشاشة ومخبية تتفتح، حتى مع نزول سريع */
  function sweep() {
    if (!pending.length) return;
    var vh = window.innerHeight || 800;
    for (var i = pending.length - 1; i >= 0; i--) {
      var r = pending[i].getBoundingClientRect();
      if (r.bottom > -40 && r.top < vh + 40) show(pending[i]);
    }
  }

  function scan(scope) {
    var list;
    try { list = (scope || doc).querySelectorAll(TARGETS); } catch (err) { return; }
    var vh = window.innerHeight || 800;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (seen.has(el)) continue;
      seen.add(el);
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;          // مخفي دلوقتي؛ هيتشاف لما يظهر
      if (r.top < vh * 0.94) continue;                         // فوق الشاشة: يظهر عادي من غير حركة
      var sibs = el.parentNode ? el.parentNode.children : null, idx = 0;
      if (sibs) { for (var j = 0; j < sibs.length && j < 8; j++) { if (sibs[j] !== el && seen.has(sibs[j])) idx++; } }
      el.style.setProperty('--mo-d', Math.min(idx, 5) * 70 + 'ms');
      el.classList.add('mo-r');
      io.observe(el);
      pending.push(el);
    }
  }

  /* ---------- 3) دخول محتوى الصفحة ---------- */
  var main = doc.querySelector('main');
  function pageIn() {
    if (!main || main.classList.contains('mo-page')) return;
    main.classList.add('mo-page');
  }
  if (main && main.children.length) pageIn();
  /* ---------- 4) شريط التقدّم + الهيدر ---------- */
  var bar = doc.createElement('div');
  bar.className = 'mo-progress';
  bar.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(bar);
  var header = doc.querySelector('.site-header');
  var queued = false;

  function onScroll() {
    if (queued) return;
    queued = true;
    raf(function () {
      queued = false;
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, Math.max(0, y / h)) : 0) + ')';
      if (header) header.classList.toggle('mo-stuck', y > 8);
      sweep();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- 5) تشغيل ---------- */
  try {
    scan(doc);
    var nums = doc.querySelectorAll('.stat b,.stats b');
    for (var k = 0; k < nums.length; k++) countUp(nums[k]);
  } catch (err) { root.classList.remove('mo'); }

  /* محتوى بيتحط بعدين (الصفحات بترسم من data/site.json) */
  var scanQueued = false;
  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    raf(function () {
      scanQueued = false;
      scan(doc);
      var n2 = doc.querySelectorAll('.stat b,.stats b');
      for (var q = 0; q < n2.length; q++) {
        if (!seen.has(n2[q])) { seen.add(n2[q]); countUp(n2[q]); }
      }
    });
  }
  var mo = new MutationObserver(function (muts) {
    var added = false, firstApp = false;
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].addedNodes && muts[i].addedNodes.length) {
        added = true;
        if (main && muts[i].target === main) firstApp = true;
      }
    }
    if (firstApp) pageIn();
    if (added) queueScan();
  });
  try { mo.observe(doc.body, { childList: true, subtree: true }); } catch (err) {}

  /* لو المستخدم غيّر إعداد الحركة وهو فاتح الصفحة */
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      if (!e.matches) return;
      root.classList.remove('mo');
      var all = doc.querySelectorAll('.mo-r');
      for (var i = 0; i < all.length; i++) all[i].classList.add('mo-in');
    });
  }
})();
