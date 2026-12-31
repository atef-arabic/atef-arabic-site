/* ============================================================
   منصة العاطف — motion.js
   طبقة حركة خفيفة، بدون أي مكتبة خارجية وبدون build step:
   - دخول الهيرو: عنوان ← وصف ← أزرار ← صورة (كل واحد ورا التاني)
   - أرقام الإحصائيات بتعدّ أول ما القسم يبان
   - الأقسام والكروت بتظهر وإنت بتنزل (رفعة 32px + تتابع)
   - شريط تقدّم القراءة + هيدر زجاجي عند النزول
   - بتوقف تمامًا لو الجهاز طالب تقليل الحركة (prefers-reduced-motion)
   مابيغيّرش أي نص أو محتوى أو ترتيب؛ بيلفّ على العناصر الموجودة.
   ============================================================ */
(function () {
  var doc = document, root = doc.documentElement;
  if (!root || !doc.body) return;
  if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) return;
  root.classList.add('gl');   /* الزجاج السائل بيشتغل مع أو من غير الحركة */

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.matches) return;

  root.classList.add('mo');

  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var COUNT_MS = 1400;          /* مدة عدّ الأرقام */
  var STAGGER = 80;             /* تتابع ظهور الكروت */
  var HERO_STEP = 110;          /* تتابع دخول الهيرو */
  var TARGETS = '.sec-head,.stat,.tile,.card,.stage,.stage-folder,.panel,.strip,.bundle,.pdf-row,.v-view,.row,.hero-cover-art,.hero-cover-side,.page-head>.wrap>*';
  var seen = new WeakSet();
  var pending = [];
  var counted = new WeakSet();

  /* ---------- 1) عدّ الأرقام ---------- */
  function countUp(el) {
    if (counted.has(el)) return;
    counted.add(el);
    var raw = (el.textContent || '').trim();
    if (!/^\d{1,7}$/.test(raw)) return;
    var target = parseInt(raw, 10);
    if (target < 2) return;
    var t0 = 0;
    el.textContent = '0';
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / COUNT_MS);
      if (p >= 1) { el.textContent = raw; return; }
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3.4))));
      raf(step);
    }
    raf(step);
  }
  function countIn(scope) {
    var b = (scope || doc).querySelectorAll('.stat b,.stats b');
    for (var i = 0; i < b.length; i++) countUp(b[i]);
  }
  var watched = new WeakSet();
  function watchStats(scope) {
    var g = (scope || doc).querySelectorAll('.stats');
    var found = 0;
    for (var i = 0; i < g.length; i++) {
      if (watched.has(g[i])) { found++; continue; }
      watched.add(g[i]); statsIO.observe(g[i]); found++;
    }
    return found;
  }
  var statsIO = new IntersectionObserver(function (en) {
    for (var i = 0; i < en.length; i++) {
      if (en[i].isIntersecting) { countIn(en[i].target); statsIO.unobserve(en[i].target); }
    }
  }, { threshold: 0.25 });

  /* ---------- 2) ظهور عند النزول ---------- */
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
      if (r.bottom > -60 && r.top < vh + 60) show(pending[i]);
    }
  }

  function scan(scope) {
    var list;
    try { list = (scope || doc).querySelectorAll(TARGETS); } catch (err) { return; }
    var vh = window.innerHeight || 800;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (seen.has(el) || el.classList.contains('mo-h')) continue;
      seen.add(el);
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;      // مخفي دلوقتي؛ هيتشاف لما يظهر
      if (r.top < vh * 0.94) continue;                     // فوق الشاشة: يظهر عادي (الهيرو ليه حركته)
      var sibs = el.parentNode ? el.parentNode.children : null, idx = 0;
      if (sibs) { for (var j = 0; j < sibs.length && j < 10; j++) { if (sibs[j] !== el && seen.has(sibs[j])) idx++; } }
      el.style.setProperty('--mo-d', Math.min(idx, 7) * STAGGER + 'ms');
      el.classList.add('mo-r');
      io.observe(el);
      pending.push(el);
    }
  }

  /* ---------- 3) دخول الهيرو ---------- */
  var HERO = '.hero-cover-side>*,.hero-cover-art,.page-head>.wrap>*,.hero-store .wrap>*,.ask-hero .wrap>*';
  function heroIn(scope) {
    var list;
    try { list = (scope || doc).querySelectorAll(HERO); } catch (err) { return; }
    if (!list.length) return;
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.classList.contains('mo-h')) continue;
      el.style.setProperty('--mo-d', Math.min(n++, 6) * HERO_STEP + 'ms');
      el.classList.add('mo-h');
    }
    raf(function () {
      raf(function () {
        for (var i = 0; i < list.length; i++) list[i].classList.add('mo-hin');
      });
    });
  }

  /* ---------- 4) دخول محتوى الصفحة ---------- */
  var main = doc.querySelector('main');
  function pageIn() {
    if (!main || main.classList.contains('mo-page')) return;
    main.classList.add('mo-page');
  }
  if (main && main.children.length) pageIn();

  /* ---------- 5) شريط التقدّم + الهيدر ---------- */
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

  /* ---------- 6) تشغيل ---------- */
  try {
    heroIn(doc);
    scan(doc);
    if (!watchStats(doc)) countIn(doc);
  } catch (err) { root.classList.remove('mo'); }

  /* شبكة أمان دورية: مفيش عنصر بيفضل مخفي في الشاشة */
  var guard = 0;
  var guardTimer = setInterval(function () {
    sweep();
    if (++guard > 20) clearInterval(guardTimer);
  }, 700);

  /* محتوى بيتحط بعدين (الصفحات بترسم من data/site.json) */
  var scanQueued = false;
  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    raf(function () {
      scanQueued = false;
      scan(doc);
      if (!watchStats(doc)) countIn(doc);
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
    if (firstApp) { pageIn(); heroIn(main); }
    if (added) queueScan();
  });
  try { mo.observe(doc.body, { childList: true, subtree: true }); } catch (err) {}

  /* لو المستخدم غيّر إعداد الحركة وهو فاتح الصفحة */
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      if (!e.matches) return;
      root.classList.remove('mo');
      var all = doc.querySelectorAll('.mo-r,.mo-h');
      for (var i = 0; i < all.length; i++) all[i].classList.add('mo-in', 'mo-hin');
    });
  }
})();
