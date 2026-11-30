/* منصة عاطف — سكربت الموقع */
var AR_D = '٠١٢٣٤٥٦٧٨٩';
function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[d]; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

/* ---------- الاشتراك ---------- */
var ACCESS_KEY = 'atef_access';
function todayISO() { var d = new Date(); return d.toISOString().slice(0, 10); }
function getAccess() {
  try {
    var a = JSON.parse(localStorage.getItem(ACCESS_KEY) || 'null');
    if (!a || !a.exp) return null;
    if (a.exp < todayISO()) return null;
    return a;
  } catch (e) { return null; }
}
function sha256(s) {
  if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('no-crypto'));
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  });
}

document.addEventListener('DOMContentLoaded', function () {
  var t = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (t && links) t.addEventListener('click', function () {
    links.classList.toggle('open');
    t.setAttribute('aria-expanded', links.classList.contains('open') ? 'true' : 'false');
  });

  document.querySelectorAll('.quiz').forEach(function (q) {
    var ans = parseInt(q.dataset.answer, 10);
    var fb = q.querySelector('.fb');
    q.querySelectorAll('.opt').forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (q.dataset.done === '1') return;
        q.dataset.done = '1';
        q.querySelectorAll('.opt').forEach(function (x, j) { if (j === ans) x.classList.add('correct'); });
        if (i !== ans) b.classList.add('wrong');
        fb.textContent = (i === ans ? 'إجابة صحيحة ✓ ' : 'الإجابة الصح: ' + q.querySelectorAll('.opt')[ans].textContent + ' — ') + (q.dataset.why || '');
      });
    });
  });

  var p = document.body.dataset.page;
  if (p === 'bank') initBank();
  if (p === 'exam') initExam();
  if (p === 'library') initLibrary();
  if (p === 'access') initAccess();
});

/* ---------- كارت سؤال بتصحيح فوري ---------- */
function qCard(q, idx, onAnswer) {
  var box = document.createElement('div');
  box.className = 'qcard';
  var meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = 'سؤال ' + ar(idx + 1) + ' • ' + (q.branch || '') + (q.gradeLabel ? ' • ' + q.gradeLabel : '');
  box.appendChild(meta);
  var p = document.createElement('p');
  p.className = 'q';
  p.textContent = q.q;
  box.appendChild(p);
  var opts = document.createElement('div');
  opts.className = 'opts';
  var fb = document.createElement('div');
  fb.className = 'fb';
  box.appendChild(opts);
  box.appendChild(fb);
  var order = q.opts.map(function (_, i) { return i; });
  for (var k = order.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var tmp = order[k]; order[k] = order[r]; order[r] = tmp; }
  var correctPos = order.indexOf(q.a);
  order.forEach(function (oi, pos) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.textContent = q.opts[oi];
    b.addEventListener('click', function () {
      if (box.dataset.done === '1') return;
      box.dataset.done = '1';
      opts.querySelectorAll('.opt').forEach(function (x, j) { if (j === correctPos) x.classList.add('correct'); });
      if (pos !== correctPos) b.classList.add('wrong');
      fb.textContent = (pos === correctPos ? 'صح ✓ ' : 'الغلط. الصح: ' + q.opts[q.a] + ' — ') + (q.why || '');
      if (onAnswer) onAnswer(pos === correctPos);
    });
    opts.appendChild(b);
  });
  return box;
}

/* ---------- بنك الأسئلة ---------- */
function initBank() {
  var gradeSel = document.getElementById('grade');
  var countSel = document.getElementById('count');
  var startBtn = document.getElementById('start');
  var list = document.getElementById('list');
  var summary = document.getElementById('summary');
  if (!startBtn) return;
  var right = 0, total = 0;

  startBtn.addEventListener('click', function () {
    var g = gradeSel.value;
    var pool = QUESTIONS.filter(function (q) { return g === 'all' || String(q.grade) === g; });
    var n = Math.min(parseInt(countSel.value, 10), pool.length);
    var pick = shuffle(pool).slice(0, n);
    list.innerHTML = '';
    right = 0; total = pick.length;
    summary.style.display = 'block';
    summary.innerHTML = 'البنك فيه <b>' + ar(pool.length) + '</b> سؤال في الاختيار ده — جاوب وهتشوف النتيجة أول ما تخلص.';
    pick.forEach(function (q, i) {
      list.appendChild(qCard(q, i, function (ok) {
        if (ok) right++;
        summary.innerHTML = 'جاوبت <b>' + ar(right) + '</b> صح من <b>' + ar(total) + '</b> في الاختيار ده.';
      }));
    });
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ---------- الامتحان ---------- */
function initExam() {
  var gradeSel = document.getElementById('grade');
  var startBtn = document.getElementById('start');
  var list = document.getElementById('list');
  var bar = document.getElementById('bar');
  var timerEl = document.getElementById('timer');
  var progress = document.getElementById('progress');
  var submitWrap = document.getElementById('submit-wrap');
  var submitBtn = document.getElementById('submit');
  var result = document.getElementById('result');
  if (!startBtn) return;

  var pick = [], answers = [], tick = null, left = 0, running = false;

  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return ar(m) + ':' + ar(('0' + r).slice(-2)); }

  function startTimer() {
    left = 10 * 60;
    timerEl.textContent = fmt(left);
    clearInterval(tick);
    tick = setInterval(function () {
      left--;
      timerEl.textContent = fmt(Math.max(left, 0));
      if (left <= 0) { clearInterval(tick); finish(); }
    }, 1000);
  }

  function updateProgress() {
    var done = answers.filter(function (a) { return a !== null; }).length;
    progress.textContent = 'جاوبت ' + ar(done) + ' من ' + ar(pick.length);
  }

  function start() {
    var g = gradeSel.value;
    var pool = QUESTIONS.filter(function (q) { return g === 'all' || String(q.grade) === g; });
    pick = shuffle(pool).slice(0, Math.min(10, pool.length));
    answers = pick.map(function () { return null; });
    list.innerHTML = ''; result.innerHTML = '';
    bar.style.display = 'flex';
    submitWrap.style.display = 'block';
    submitBtn.disabled = false;
    running = true;

    pick.forEach(function (q, qi) {
      var box = document.createElement('div');
      box.className = 'qcard';
      box.dataset.qi = qi;
      var meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = 'سؤال ' + ar(qi + 1) + ' • ' + (q.branch || '') + (q.gradeLabel ? ' • ' + q.gradeLabel : '');
      box.appendChild(meta);
      var p = document.createElement('p');
      p.className = 'q';
      p.textContent = q.q;
      box.appendChild(p);
      var order = shuffle(q.opts.map(function (_, i) { return i; }));
      order.forEach(function (oi) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = q.opts[oi];
        b.dataset.oi = oi;
        b.addEventListener('click', function () {
          if (!running) return;
          answers[qi] = oi;
          box.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel');
          updateProgress();
        });
        box.appendChild(b);
      });
      list.appendChild(box);
    });
    updateProgress();
    startTimer();
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function finish() {
    running = false;
    clearInterval(tick);
    submitBtn.disabled = true;
    var right = 0;
    pick.forEach(function (q, i) { if (answers[i] === q.a) right++; });
    var pct = Math.round((right / pick.length) * 100);

    // مراجعة كل سؤال
    Array.prototype.forEach.call(list.children, function (box, qi) {
      var q = pick[qi];
      box.querySelectorAll('.opt').forEach(function (b) {
        var oi = parseInt(b.dataset.oi, 10);
        b.classList.remove('sel');
        if (oi === q.a) b.classList.add('correct');
        else if (oi === answers[qi]) b.classList.add('wrong');
        b.style.pointerEvents = 'none';
      });
      var fb = document.createElement('div');
      fb.className = 'fb';
      fb.textContent = answers[qi] === null
        ? 'ماجاوبتش. الإجابة الصح: ' + q.opts[q.a] + (q.why ? ' — ' + q.why : '')
        : (answers[qi] === q.a ? 'صح ✓ ' : 'الغلط. الصح: ' + q.opts[q.a] + ' — ') + (q.why || '');
      box.appendChild(fb);
    });

    var msg = 'نتيجة امتحان منصة عاطف: ' + right + ' من ' + pick.length + ' (' + pct + '%)';
    result.innerHTML =
      '<div class="panel bone">' +
      '<div class="label"><i></i>النتيجة</div>' +
      '<div class="score" style="margin:8px 0 6px"><b>' + ar(right) + '</b><span class="mute">من ' + ar(pick.length) + ' — ' + ar(pct) + '٪</span></div>' +
      '<p class="mute" style="font-size:14px">راجع الإجابات تحت، وابعت نتيجتك للأستاذ لو عايز تعرف مستواك.</p>' +
      '<div class="hero-actions" style="margin-top:12px">' +
      '<a class="btn btn-ink btn-sm" target="_blank" rel="noopener" href="https://wa.me/201008807384?text=' + encodeURIComponent(msg) + '">ابعت نتيجتك للأستاذ</a>' +
      '<button type="button" class="btn btn-line btn-sm" onclick="document.getElementById(\'start\').click()">امتحان تاني</button>' +
      '</div></div>';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  startBtn.addEventListener('click', start);
  submitBtn.addEventListener('click', function () {
    if (!running) return;
    var unanswered = answers.filter(function (a) { return a === null; }).length;
    if (unanswered > 0 && !confirm('فيه ' + ar(unanswered) + ' سؤال من غير إجابة. تسلّم كده؟')) return;
    finish();
  });
}

/* ---------- المذكرات ---------- */
function initLibrary() {
  var box = document.getElementById('pdfs');
  if (!box) return;
  var acc = getAccess();
  var list = (typeof PDFS !== 'undefined' && PDFS) ? PDFS : [];

  if (!list.length) {
    box.innerHTML = '<div class="empty"><b>لسه مفيش ملازم مرفوعة</b>' +
      '<p>أول ما تبعت الملزمة على واتساب بتظهر هنا ومعاها لينك التحميل.</p>' +
      '<a class="btn btn-ink btn-sm" href="https://wa.me/201008807384">ابعت الملزمة</a></div>';
    return;
  }

  var html = '';
  list.forEach(function (p) {
    var locked = p.paid && !acc;
    html += '<div class="pdf-row' + (locked ? ' locked' : '') + '">' +
      '<span class="ico">PDF</span>' +
      '<div class="txt"><b>' + p.title + '</b><span>' + p.stage +
      (p.pages ? ' · ' + ar(p.pages) + ' صفحات' : '') +
      (p.date ? ' · ' + p.date : '') + '</span></div>' +
      (locked
        ? '<div class="act"><a class="btn btn-line btn-sm" href="access.html">للمشتركين — فعّل كودك</a></div>'
        : '<div class="act"><a class="btn btn-ink btn-sm" href="' + p.file + '" target="_blank" rel="noopener">تحميل</a></div>') +
      '</div>';
  });
  if (acc) {
    html = '<div class="strip" style="margin-bottom:16px"><span class="tag tag-ok">مشترك</span> الكود شغال لحد <b>' + acc.exp + '</b></div>' + html;
  }
  box.innerHTML = html;
}

/* ---------- تفعيل الكود ---------- */
function initAccess() {
  var input = document.getElementById('code');
  var btn = document.getElementById('activate');
  var status = document.getElementById('status');
  if (!btn) return;

  function show() {
    var a = getAccess();
    if (a) {
      status.innerHTML = '<span class="tag tag-ok">مشترك</span> الكود شغال لحد <b>' + a.exp + '</b>. ' +
        '<a href="library.html" style="border-bottom:1px solid var(--ink)">روح للمذكرات</a>';
    }
  }
  show();

  btn.addEventListener('click', function () {
    var raw = (input.value || '').trim().toUpperCase();
    if (!raw) { status.textContent = 'اكتب الكود الأول.'; return; }
    status.textContent = 'بنتحقق...';
    sha256(raw).then(function (h) {
      var hit = null;
      (typeof CODES !== 'undefined' ? CODES : []).forEach(function (c) { if (c.h === h) hit = c; });
      if (!hit) { status.innerHTML = '<span style="color:var(--crimson)">الكود غلط أو مش موجود. راجع الكود مع الأستاذ.</span>'; return; }
      if (hit.exp < todayISO()) { status.innerHTML = '<span style="color:var(--crimson)">الكود ده انتهت مدته (' + hit.exp + '). جدد الاشتراك مع الأستاذ.</span>'; return; }
      localStorage.setItem(ACCESS_KEY, JSON.stringify({ plan: hit.plan, exp: hit.exp, at: todayISO() }));
      show();
      input.value = '';
    }).catch(function () {
      status.innerHTML = '<span style="color:var(--crimson)">المتصفح مش بيدعم التحقق هنا. افتح الصفحة على https.</span>';
    });
  });
}
