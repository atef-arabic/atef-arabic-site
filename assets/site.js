/* منصة العاطف — الموقع يقرأ البيانات من data/site.json ويرسم الصفحات */
(function () {
  var BRANCH = {nahw:'نحو',nusus:'نصوص',imlaa:'إملاء',qiraa:'قراءة',tabeer:'تعبير',balagha:'بلاغة',listening:'استماع',speaking:'تحدث'};
  var GRADE = {'primary-1':'الأول الابتدائي','primary-2':'الثاني الابتدائي','primary-3':'الثالث الابتدائي','primary-4':'الرابع الابتدائي','primary-5':'الخامس الابتدائي','primary-6':'السادس الابتدائي','prep-1':'الأول الإعدادي','prep-2':'الثاني الإعدادي','prep-3':'الثالث الإعدادي','sec-1':'الأول الثانوي'};
  var D = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function num(n) { return String(n); }
  function id() { return new URLSearchParams(location.search).get('id') || ''; }

  /* --- حماية الإجابات: البصمة (hash) للتصحيح، والشرح مشفّر --- */
  var SK = '0e5c070adeb3bcfc2f3922d251f54d53';
  function sh(str) {
    function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var b = new TextEncoder().encode(str), l = b.length * 8;
    var buf = new Uint8Array((((b.length + 9) + 63) >> 6) << 6);
    buf.set(b); buf[b.length] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(buf.length - 8, Math.floor(l / 4294967296));
    dv.setUint32(buf.length - 4, l >>> 0);
    var w = new Array(64);
    for (var i = 0; i < buf.length; i += 64) {
      for (var t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
      for (t = 16; t < 64; t++) {
        var s0 = rr(7, w[t - 15]) ^ rr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
        var s1 = rr(17, w[t - 2]) ^ rr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rr(6, e) ^ rr(11, e) ^ rr(25, e);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rr(2, a) ^ rr(13, a) ^ rr(22, a);
        var mj = (a & bb) ^ (a & c) ^ (bb & c);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  function uidOf(q) { return sh((q.text || '') + '\u0001' + (q.options || []).join('\u0001')).slice(0, 16); }
  function correctOf(q) {
    if (q._ci != null) return q._ci;
    var found = -1;
    if (typeof q.correct === 'number') found = q.correct;
    else if (q.h != null) {
      var n = (q.options || []).length, u = uidOf(q);
      for (var i = 0; i < n; i++) { if (sh(u + '|' + SK + '|' + i).slice(0, 16) === q.h) { found = i; break; } }
    }
    q._ci = found;
    return found;
  }
  var _kx = null;
  function keyX() {
    if (!_kx) _kx = crypto.subtle.digest('SHA-256', new TextEncoder().encode(SK + '|x|1')).then(function (kb) {
      return crypto.subtle.importKey('raw', kb, {name: 'AES-GCM'}, false, ['decrypt']);
    });
    return _kx;
  }
  function expOf(q) {
    if (q._ex != null) return Promise.resolve(q._ex);
    if (!q.x) return Promise.resolve(q.explanation || '');
    var bin;
    try { bin = atob(q.x); } catch (e) { return Promise.resolve(''); }
    var u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return keyX().then(function (k) {
      return crypto.subtle.decrypt({name: 'AES-GCM', iv: u.subarray(0, 12)}, k, u.subarray(12));
    }).then(function (pt) {
      q._ex = new TextDecoder().decode(pt);
      return q._ex;
    }).catch(function () { return ''; });
  }


  var t = document.querySelector('.nav-toggle'), n = document.querySelector('.nav-links');
  if (t && n) t.addEventListener('click', function () {
    n.classList.toggle('open');
    t.setAttribute('aria-expanded', n.classList.contains('open') ? 'true' : 'false');
  });

  var app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = '<section class="sec"><div class="wrap"><p class="mute">بيتحمّل…</p></div></section>';

  fetch('data/site.json', {cache: 'no-store'}).then(function (r) { return r.json(); }).then(function (d) {
    D = d; render();
  }).catch(function () {
    app.innerHTML = '<section class="sec"><div class="wrap"><div class="empty"><b>تعذّر تحميل بيانات المنصة</b><p>حدّث الصفحة، ولو المشكلة استمرت كلّم أ. عاطف.</p></div></div></section>';
  });

  function courses() { return (D.courses || []).slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }); }
  function lessonsOf(cid) { return (D.lessons || []).filter(function (l) { return String(l.courseId) === String(cid); }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }); }
  function courseOf(cid) { return (D.courses || []).filter(function (c) { return String(c.id) === String(cid); })[0]; }
  function examById(eid) { return (D.exams || []).filter(function (e) { return String(e.id) === String(eid); })[0]; }

  function head(title, sub, kicker) {
    return '<section class="page-head"><div class="wrap"><p class="kicker"><i></i>' + esc(kicker) + '</p><h1>' + esc(title) + '</h1>' + (sub ? '<p class="lead-sm">' + esc(sub) + '</p>' : '') + '</div></section>';
  }
  function crumb(items) {
    return '<div class="crumb">' + items.map(function (it, i) {
      return it.href ? '<a href="' + it.href + '">' + esc(it.t) + '</a>' : '<span>' + esc(it.t) + '</span>';
    }).join(' / ') + '</div>';
  }

  function render() {
    var page = document.body.dataset.page;
    if (page === 'home') return home();
    if (page === 'courses') return coursesPage();
    if (page === 'course') return coursePage();
    if (page === 'lesson') return lessonPage();
    if (page === 'bank') return bankPage();
    if (page === 'exams') return examsPage();
    if (page === 'exam') return examPage();
    if (page === 'library') return libraryPage();
  }

  /* ---------------- home ---------------- */
  function home() {
    var cs = courses();
    var bank = D.bank || [];
    var tiles = cs.map(function (c) {
      return '<a class="stage" href="course.html?id=' + c.id + '"><i></i><b>' + esc(c.title) + '</b>' +
        '<span>' + esc(c.description || '') + '</span><span style="margin-top:10px;color:var(--ink);font-weight:600">' + num(lessonsOf(c.id).length) + ' دروس</span></a>';
    }).join('');
    var latest = (D.lessons || []).slice().sort(function (a, b) { return (b.id || 0) - (a.id || 0); }).slice(0, 6).map(function (l) {
      var c = courseOf(l.courseId);
      return '<a class="tile" href="lesson.html?id=' + l.id + '"><div class="top"><span class="tag tag-bone">' + esc(c ? c.title : '') + '</span></div>' +
        '<h3>' + esc(l.title) + '</h3><div class="meta">' + (l.video ? 'فيديو + مذكرة' : 'مذكرة PDF') + '</div><span class="go">افتح الدرس</span></a>';
    }).join('');
    var examTiles = (D.exams || []).map(function (e) {
      return '<a class="tile" href="exam.html?id=' + e.id + '"><div class="top"><span class="tag tag-red">امتحان</span><span class="tag tag-bone">' + num((e.questions || []).length) + ' سؤال</span></div>' +
        '<h3>' + esc(e.title) + '</h3><div class="meta">تصحيح فوري + نموذج الإجابة</div><span class="go">ابدأ الامتحان</span></a>';
    }).join('');

    app.innerHTML =
      '<section class="hero-cover"><div class="wrap"><div class="hero-cover-grid">' +
      '<div class="hero-cover-art"><img src="img/atef-cover-2027b.jpg" alt="العاطف العربي — اللغة العربية، إعدادي وثانوي ٢٠٢٧ — إعداد أ. محمد عاطف"></div>' +
      '<div class="hero-cover-side">' +
      '<h1>منصة العاطف<span class="pt">.</span></h1>' +
      '<p class="lead">كل دروس النحو والقراءة والإملاء في مكان واحد: مذكرات PDF، فيديوهات شرح، بنك أسئلة بنموذج الإجابة.</p>' +
      '<div class="hero-actions"><a class="btn btn-crimson" href="courses.html">ابدأ المذاكرة ←</a><a class="btn btn-light" href="bank.html">جرّب بنك الأسئلة</a></div>' +
      '</div></div></div></section>' +
      '<section class="stats-band"><div class="wrap"><div class="stats">' +
      '<div class="stat"><b>' + num(cs.length) + '</b><span>كورسات</span></div>' +
      '<div class="stat"><b>' + num((D.lessons || []).length) + '</b><span>درس ومذكرة</span></div>' +
      '<div class="stat"><b>' + num(bank.length) + '</b><span>سؤال في البنك</span></div>' +
      '<div class="stat"><b>' + num((D.exams || []).length) + '</b><span>امتحان بنموذج إجابة</span></div>' +
      '</div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="sec-head"><div><p class="label"><i></i>الصفوف</p><h2>اختار صفك وابدأ</h2>' +
      '<p>الكورسات مرتبة على المنهج، وكل درس فيه مذكرة PDF تفتح من الموبايل أو تتطبع.</p></div><a class="btn btn-line btn-sm" href="courses.html">كل الكورسات</a></div>' +
      '<div class="stages">' + tiles + '</div></div></section>' +
      '<section class="sec bone"><div class="wrap"><div class="sec-head"><div><p class="label"><i></i>بنك الأسئلة</p><h2>اتدرّب سؤال سؤال</h2>' +
      '<p>' + num(bank.length) + ' سؤال في النحو والنصوص والقراءة والإملاء والبلاغة، بتصحيح فوري وسبب لكل إجابة.</p></div>' +
      '<a class="btn btn-ink btn-sm" href="bank.html">ابدأ التدريب</a></div>' +
      '<div class="strip"><b>' + num(bank.length) + ' سؤال</b> مقسّمين على ' + num(unique(bank, 'branch').length) + ' فروع و' + num(unique(bank, 'grade').length) + ' صفوف، تقدر تختار الصف والفرع وعدد الأسئلة.</div>' +
      '</div></section>' +
      '<section class="sec"><div class="wrap"><div class="sec-head"><div><p class="label"><i></i>أحدث الدروس</p><h2>آخر ما اتضاف</h2></div>' +
      '<a class="btn btn-line btn-sm" href="library.html">كل المذكرات</a></div><div class="tiles">' + latest + '</div></div></section>' +
      '<section class="sec bone"><div class="wrap"><div class="sec-head"><div><p class="label"><i></i>الامتحانات</p><h2>امتحانات كاملة بنموذج الإجابة</h2>' +
      '<p>حلّ على المنصة وشوف درجتك على الأسئلة الموضوعية فورًا، وبعد التسليم يظهر نموذج إجابة التعبير والخط، ومعاك نسخة PDF للطباعة.</p></div>' +
      '<a class="btn btn-line btn-sm" href="exams.html">كل الامتحانات</a></div><div class="tiles">' + examTiles + '</div></div></section>';
  }
  function unique(arr, k) {
    var s = {}; arr.forEach(function (x) { if (x[k]) s[x[k]] = 1; }); return Object.keys(s);
  }

  /* ---------------- courses ---------------- */
  function coursesPage() {
    var cards = courses().map(function (c) {
      return '<div class="card">' + (c.cover ? '<img src="' + esc(c.cover) + '" alt="' + esc(c.title) + '" style="aspect-ratio:16/9;object-fit:cover;border:1px solid var(--line);margin-bottom:16px">' : '') +
        '<h3>' + esc(c.title) + '</h3><p>' + esc(c.description || '') + '</p>' +
        '<div class="foot"><span class="tag tag-bone">' + num(lessonsOf(c.id).length) + ' دروس</span>' +
        '<a class="btn btn-ink btn-sm" href="course.html?id=' + c.id + '">افتح الكورس</a></div></div>';
    }).join('');
    var primary = (D.bank || []).filter(function (q) { return q.stage === 'primary'; }).length;
    app.innerHTML = head('الكورسات', 'كل كورس فيه دروس مرتبة على المنهج، ولكل درس مذكرة PDF تفتح أو تتطبع.', 'الكورسات') +
      '<section class="sec"><div class="wrap"><div class="grid g3">' + cards + '</div>' +
      '<div class="panel bone" style="margin-top:26px"><h3>المرحلة الابتدائية قريبًا</h3>' +
      '<p class="mute" style="margin:0">أسئلة الصفوف الابتدائية موجودة بالفعل في بنك الأسئلة (' + num(primary) + ' سؤال)، والدروس بتتضاف أول ما المذكرات تخلص.</p>' +
      '<div style="margin-top:14px"><a class="btn btn-line btn-sm" href="bank.html">اتدرّب على أسئلة الابتدائي</a></div></div></div></section>';
  }

  /* ---------------- course ---------------- */
  function coursePage() {
    var c = courseOf(id());
    if (!c) { app.innerHTML = head('الكورس مش موجود', '', 'كورس') + '<section class="sec"><div class="wrap"><a class="btn btn-ink" href="courses.html">كل الكورسات</a></div></section>'; return; }
    var ls = lessonsOf(c.id);
    var rows = ls.map(function (l, i) {
      var badges = [];
      if (l.video) badges.push('<span class="tag tag-red">فيديو</span>');
      if (l.pdf) badges.push('<span class="tag tag-bone">PDF</span>');
      if (l.term) badges.push('<span class="pill">الترم ' + num(l.term) + '</span>');
      return '<div class="lesson-card"><span class="n">' + num(i + 1) + '</span>' +
        '<div class="txt"><b>' + esc(l.title) + '</b><span>' + badges.join(' · ') + '</span></div>' +
        '<div class="act"><a class="btn btn-ink btn-sm" href="lesson.html?id=' + l.id + '">افتح الدرس</a>' +
        (l.pdf ? '<a class="btn btn-line btn-sm" href="' + esc(l.pdf) + '" download="' + esc(l.pdfName || 'مذكرة.pdf') + '">تحميل المذكرة</a>' : '') + '</div></div>';
    }).join('');
    var ex = (D.exams || []).filter(function (e) { return String(e.courseId) === String(c.id); });
    var side = '<div class="side"><h4>الكورس</h4><div style="font-size:14px;line-height:2">' +
      '<div>الدروس: <b>' + num(ls.length) + '</b></div>' +
      '<div>المذكرات: <b>' + num(ls.filter(function (l) { return l.pdf; }).length) + '</b></div>' +
      '<div>الفيديوهات: <b>' + num(ls.filter(function (l) { return l.video; }).length) + '</b></div></div>' +
      '<div style="margin-top:14px"><a class="btn btn-ink btn-sm" href="courses.html">كل الكورسات</a></div></div>' +
      (ex.length ? '<div class="side" style="margin-top:14px"><h4>امتحانات الكورس</h4>' + ex.map(function (e) {
        return '<a href="exam.html?id=' + e.id + '">' + esc(e.title) + '</a>';
      }).join('') + '</div>' : '');
    app.innerHTML = head(c.title, c.description || '', 'كورس') +
      '<section class="sec"><div class="wrap"><div class="two-col"><div>' +
      '<div class="sec-head"><div><p class="label"><i></i>الدروس</p><h2>' + num(ls.length) + ' دروس</h2></div></div>' + rows + '</div>' +
      '<aside>' + side + '</aside></div></div></section>';
  }

  /* ---------------- lesson ---------------- */
  function lessonPage() {
    var lid = id();
    var l = (D.lessons || []).filter(function (x) { return String(x.id) === String(lid); })[0];
    if (!l) { app.innerHTML = head('الدرس مش موجود', '', 'درس') + '<section class="sec"><div class="wrap"><a class="btn btn-ink" href="courses.html">كل الكورسات</a></div></section>'; return; }
    var c = courseOf(l.courseId);
    var ls = lessonsOf(l.courseId);
    var idx = ls.findIndex(function (x) { return String(x.id) === String(lid); });
    var media = '';
    if (l.video) media += '<div class="video-wrap" style="margin-bottom:22px"><video controls preload="metadata" src="' + esc(l.video) + '"></video></div>';
    if (l.pdf) {
      media += '<div class="panel" style="padding:0;border:1px solid var(--line)">' +
        '<div style="display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line);flex-wrap:wrap">' +
        '<span class="tag tag-red">PDF</span><b style="font-size:14px;flex:1 1 auto;min-width:0">' + esc(l.pdfName || 'مذكرة الدرس') + '</b>' +
        '<a class="btn btn-ink btn-sm" href="' + esc(l.pdf) + '" target="_blank" rel="noopener">افتح في تاب جديد</a>' +
        '<a class="btn btn-line btn-sm" href="' + esc(l.pdf) + '" download="' + esc(l.pdfName || 'مذكرة.pdf') + '">تحميل</a></div>' +
        '<iframe class="pdf-frame" src="' + esc(l.pdf) + '#view=FitH" title="مذكرة الدرس"></iframe></div>' +
        '<p class="mute" style="font-size:12.5px;margin-top:10px">لو المذكرة مش ظاهرة جوه الصفحة (بيحصل في بعض المتصفحات على الموبايل)، اضغط «افتح في تاب جديد».</p>';
    } else {
      media += '<div class="empty"><b>المذكرة مش مرفوعة لسه</b><p>الدرس موجود في المنهج لكن الملف بيتضاف قريبًا.</p></div>';
    }
    var others = ls.filter(function (x) { return String(x.id) !== String(lid); }).map(function (x) {
      return '<a href="lesson.html?id=' + x.id + '">' + esc(x.title) + '</a>';
    }).join('');
    app.innerHTML = head(l.title, c ? c.title : '', 'درس') +
      '<section class="sec"><div class="wrap">' +
      crumb([{t: 'الرئيسية', href: 'index.html'}, {t: 'الكورسات', href: 'courses.html'}, {t: c ? c.title : '', href: 'course.html?id=' + l.courseId}, {t: l.title}]) +
      '<div class="two-col"><div>' + media + '</div><aside>' +
      '<div class="side"><h4>الدرس</h4><div style="font-size:14px;line-height:2">' +
      '<div>الكورس: <b>' + esc(c ? c.title : '') + '</b></div>' +
      '<div>الترتيب: <b>' + num(idx + 1) + '</b> من ' + num(ls.length) + '</div>' +
      (l.term ? '<div>الترم: <b>' + num(l.term) + '</b></div>' : '') + '</div>' +
      '<div style="margin-top:14px;display:flex;flex-direction:column;gap:8px">' +
      '<a class="btn btn-bone btn-sm" href="bank.html">اتدرّب على أسئلة الدرس</a>' +
      '<a class="btn btn-line btn-sm" href="course.html?id=' + l.courseId + '">رجوع للكورس</a></div></div>' +
      (others ? '<div class="side" style="margin-top:14px"><h4>دروس تانية في ' + esc(c ? c.title : '') + '</h4>' + others + '</div>' : '') +
      '</aside></div></div></section>';
  }

  /* ---------------- bank ---------------- */
  function bankPage() {
    var bank = (D.bank || []).filter(function (q) { return !q.draft; });
    var grades = {}; bank.forEach(function (q) { if (q.stage && q.grade) grades[q.stage + '-' + q.grade] = 1; });
    var gk = Object.keys(grades).sort(function (a, b) { return (a.indexOf('primary') === 0 ? 0 : 1) - (b.indexOf('primary') === 0 ? 0 : 1) || (parseInt(a.split('-')[1]) - parseInt(b.split('-')[1])); });
    var branches = unique(bank, 'branch').sort();
    var gradeOpts = '<option value="all">كل الصفوف</option>' + gk.map(function (k) { return '<option value="' + k + '">' + (GRADE[k] || k) + '</option>'; }).join('');
    var branchOpts = '<option value="all">كل الفروع</option>' + branches.map(function (b) { return '<option value="' + b + '">' + (BRANCH[b] || b) + '</option>'; }).join('');

    app.innerHTML = head('بنك الأسئلة', num(bank.length) + ' سؤال في النحو والنصوص والقراءة والإملاء والبلاغة. اختار الصف والفرع وعدد الأسئلة، وكل إجابة بتتصحح فورًا مع سبب الإجابة الصح.', 'بنك الأسئلة') +
      '<section class="sec tight"><div class="wrap"><div class="filters">' +
      '<div><label for="f-grade">الصف</label><select id="f-grade" class="field">' + gradeOpts + '</select></div>' +
      '<div><label for="f-branch">الفرع</label><select id="f-branch" class="field">' + branchOpts + '</select></div>' +
      '<div><label for="f-term">الترم</label><select id="f-term" class="field"><option value="all">الترمين</option><option value="1">الترم الأول</option><option value="2">الترم الثاني</option></select></div>' +
      '<div><label for="f-count">عدد الأسئلة</label><select id="f-count" class="field"><option value="10" selected>10 أسئلة</option><option value="20">20 سؤال</option><option value="30">30 سؤال</option><option value="50">50 سؤال</option></select></div>' +
      '<div><button id="start" class="btn btn-ink" style="width:100%">ابدأ التدريب</button></div></div>' +
      '<div class="strip" style="margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><b>نموذج إجابة اختبارات نحوية نهائية للصف الأول الإعدادي — أ. محمد عاطف</b><div class="mute" style="margin-top:4px">نموذج الإجابة الكامل لاختبارات الصف الأول الإعدادي — ١٥ اختبارًا في ملف PDF واحد.</div></div><a class="btn btn-ink btn-sm" href="media/pdfs/prep-1-final-nahw-answers-1-15.pdf" target="_blank" rel="noopener">تحميل نموذج الإجابة PDF</a></div>' +
      '<div id="pool" class="strip" style="margin-top:14px"></div>' +
      '<div id="list" style="margin-top:22px"></div>' +
      '<div id="bar" class="bar" style="display:none"><div class="grow" id="bar-txt"></div>' +
      '<button id="again" class="btn btn-bone btn-sm">أسئلة جديدة</button><button id="top" class="btn btn-line btn-sm">لأعلى</button></div>' +
      '</div></section>';

    var list = $('#list'), bar = $('#bar'), barTxt = $('#bar-txt'), pool = $('#pool');
    var session = [], answered = {}, score = 0;

    function filters() { return {g: $('#f-grade').value, b: $('#f-branch').value, t: $('#f-term').value}; }
    function match(q, f) {
      if (f.g !== 'all' && (q.stage + '-' + q.grade) !== f.g) return false;
      if (f.b !== 'all' && q.branch !== f.b) return false;
      if (f.t !== 'all' && String(q.term || '') !== f.t) return false;
      return true;
    }
    function poolQ() { var f = filters(); return bank.filter(function (q) { return match(q, f); }); }
    function updatePool() { pool.innerHTML = '<b>' + num(poolQ().length) + ' سؤال</b> مطابق للاختيار الحالي'; }
    ['f-grade', 'f-branch', 'f-term'].forEach(function (x) { $('#' + x).addEventListener('change', updatePool); });

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[j]; a[j] = tmp; } return a; }

    function start() {
      var p = poolQ(), c = parseInt($('#f-count').value, 10) || 10;
      session = shuffle(p.slice()).slice(0, c); answered = {}; score = 0;
      if (!session.length) { list.innerHTML = '<div class="empty"><b>مفيش أسئلة بالاختيار ده</b><p>جرّب تغيّر الصف أو الفرع أو الترم.</p></div>'; bar.style.display = 'none'; return; }
      list.innerHTML = session.map(function (q, idx) {
        var meta = '<div class="meta">سؤال ' + num(idx + 1) + ' من ' + num(session.length) +
          (q.topic ? ' · ' + esc(q.topic) : '') + (q.type === 'tf' ? ' · صح/خطأ' : (q.type === 'written' ? ' · مقالي' : '')) + '</div>';
        if (q.type === 'written') {
          return '<div class="qcard" id="q-' + q.id + '">' + meta +
            '<div class="qbody">' + esc(q.text) + '</div>' +
            '<textarea class="field" data-wq="' + q.id + '" placeholder="اكتب إجابتك هنا (للتدريب فقط، مش هتتصحح تلقائيًا)"></textarea>' +
            '<div style="margin-top:10px"><button class="btn btn-line btn-sm" data-show="' + q.id + '">أظهر نموذج الإجابة</button></div>' +
            '<div class="fb"></div></div>';
        }
        var opts = (q.options || []).map(function (o, oi) {
          return '<button class="opt" data-q="' + q.id + '" data-o="' + oi + '">' + esc(o) + '</button>';
        }).join('');
        return '<div class="qcard" id="q-' + q.id + '">' + meta +
          '<div class="qbody">' + esc(q.text) + '</div><div style="margin-top:12px">' + opts + '</div><div class="fb"></div></div>';
      }).join('');
      Array.prototype.forEach.call(list.querySelectorAll('.opt'), function (b) { b.addEventListener('click', function () { pick(b); }); });
      Array.prototype.forEach.call(list.querySelectorAll('textarea[data-wq]'), function (t) {
        t.addEventListener('input', function () { if (t.value) answered[t.dataset.wq] = 1; else delete answered[t.dataset.wq]; updateBar(); });
      });
      Array.prototype.forEach.call(list.querySelectorAll('[data-show]'), function (b) {
        b.addEventListener('click', function () {
          var qid = b.dataset.show, card = document.getElementById('q-' + qid);
          var q = session.filter(function (x) { return String(x.id) === String(qid); })[0];
          if (!q) return;
          b.disabled = true; b.style.opacity = '0.6';
          answered[qid] = 1; updateBar();
          expOf(q).then(function (x) {
            var fb = card.querySelector('.fb');
            fb.innerHTML = '<div class="model"><b>نموذج الإجابة:</b>\n' + esc(x || 'مش متاح دلوقتي.') + '</div>';
          });
        });
      });
      bar.style.display = 'flex'; updateBar();
      window.scrollTo({top: list.offsetTop - 90, behavior: 'smooth'});
    }
    function pick(btn) {
      var qid = btn.dataset.q, oi = parseInt(btn.dataset.o, 10);
      if (answered[qid]) return;
      var q = session.filter(function (x) { return String(x.id) === String(qid); })[0];
      if (!q) return;
      answered[qid] = oi;
      var card = document.getElementById('q-' + qid), ci = correctOf(q);
      Array.prototype.forEach.call(card.querySelectorAll('.opt'), function (b) {
        var k = parseInt(b.dataset.o, 10);
        if (k === ci) b.classList.add('correct');
        if (k === oi && k !== ci) b.classList.add('wrong');
        b.disabled = true;
      });
      var ok = oi === ci; if (ok) score++;
      var fb = card.querySelector('.fb');
      fb.innerHTML = (ok ? '<b style="color:#1f7a3f">إجابة صح</b>' : '<b style="color:#b3121f">إجابة غلط</b>');
      expOf(q).then(function (x) { if (x) fb.innerHTML += ' — ' + esc(x); });
      updateBar();
    }
    function updateBar() {
      var done = Object.keys(answered).length;
      var obj = session.filter(function (q) { return q.type === 'mcq' || q.type === 'tf'; }).length;
      if (!obj) {
        barTxt.innerHTML = 'جاوبت <b>' + num(done) + '</b> من <b>' + num(session.length) + '</b>';
        if (done === session.length && session.length) barTxt.innerHTML = 'خلصت! راجع إجاباتك مع نموذج الإجابة.';
        return;
      }
      if (obj < session.length) {
        barTxt.innerHTML = 'جاوبت <b>' + num(done) + '</b> من <b>' + num(session.length) + '</b> · <b>' + num(score) + '</b> صح من <b>' + num(obj) + '</b> موضوعي';
        if (done === session.length && session.length) {
          barTxt.innerHTML = 'خلصت! <b>' + num(score) + '</b> صح من <b>' + num(obj) + '</b> موضوعي — وراجع إجاباتك المقالية مع نموذج الإجابة.';
        }
        return;
      }
      barTxt.innerHTML = '<b>' + num(score) + '</b> صح من <b>' + num(done) + '</b> اتجاوب من ' + num(session.length);
      if (done === session.length && session.length) {
        barTxt.innerHTML = 'خلصت! نتيجتك <b>' + num(score) + '</b> من <b>' + num(session.length) + '</b> (' + num(Math.round(score * 100 / session.length)) + '٪)';
      }
    }
    $('#start').addEventListener('click', start);
    $('#again').addEventListener('click', start);
    $('#top').addEventListener('click', function () { window.scrollTo({top: 0, behavior: 'smooth'}); });
    updatePool(); start();
  }

  /* ---------------- exams ---------------- */
  var EXAM_GRADES = ['primary-5', 'primary-6', 'prep-1', 'prep-2', 'prep-3', 'sec-1'];
  function examGradeOf(e) { return e.grade || 'prep-3'; }
  function isModelExam(e) { return /استرشادي|إسترشادي/.test(e.title || ''); }
  function examsPage() {
    function card(e, tagText) {
      return '<div class="exam-item"><div class="meta"><span class="tag tag-red">' + esc(tagText || 'امتحان') + '</span><span>' + num((e.questions || []).length) + ' سؤال</span>' +
        (e.pdf ? '<span>بنموذج إجابة PDF</span>' : '') + '</div><h3>' + esc(e.title) + '</h3>' +
        '<p class="mute" style="font-size:13.5px;margin:0">' + esc(e.description || '') + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">' +
        '<a class="btn btn-ink btn-sm" href="exam.html?id=' + e.id + '">ابدأ الامتحان</a>' +
        (e.pdf ? '<a class="btn btn-line btn-sm" href="' + esc(e.pdf) + '" target="_blank" rel="noopener">نموذج الإجابة PDF</a>' : '') +
        '</div></div>';
    }
    var all = D.exams || [];
    var qs = new URLSearchParams(location.search);
    var g = qs.get('grade') || '';
    var h = String(location.hash || '').replace('#', '');
    if (!g && (h === 'models' || h === 'exams' || h === 'booklet')) g = 'prep-3';
    if (EXAM_GRADES.indexOf(g) < 0) g = '';

    /* صفحة الصفوف: مجلد لكل صف */
    if (!g) {
      var tiles = EXAM_GRADES.map(function (k) {
        var mine = all.filter(function (e) { return examGradeOf(e) === k; });
        var models = mine.filter(isModelExam).length;
        var book = mine.filter(function (e) { return e.section === 'booklet'; }).length;
        var other = mine.length - models - book;
        var bits = [];
        if (models) bits.push(num(models) + ' نماذج استرشادية');
        if (book) bits.push(num(book) + ' امتحانات كتاب التقييمات');
        if (other) bits.push(num(other) + ' امتحان');
        var desc = bits.length ? bits.join(' · ') : 'المجلد جاهز، والامتحانات بتتضاف أول ما توصل';
        return '<a class="stage" href="exams.html?grade=' + k + '"><i></i><b>' + esc(GRADE[k] || k) + '</b>' +
          '<span>' + esc(desc) + '</span><span style="margin-top:10px;color:var(--ink);font-weight:600">' +
          (mine.length ? num(mine.length) + ' امتحان' : 'قريبًا') + '</span></a>';
      }).join('');
      app.innerHTML = head('الامتحانات', 'كل صف في مجلد لوحده. جوّه كل صف الامتحانات الكاملة والنماذج، بتصحيح فوري للأسئلة الموضوعية ونموذج إجابة بعد التسليم.', 'الامتحانات') +
        '<section class="sec"><div class="wrap"><div class="stages">' + tiles + '</div>' +
        '<div class="strip" style="margin-top:24px">الأسئلة الموضوعية بتتصحح فورًا، وبعد التسليم يظهر نموذج إجابة التعبير والخط، ومعاك نسخة PDF للطباعة.</div>' +
        '</div></section>';
      return;
    }

    /* صفحة الصف */
    var mine = all.filter(function (e) { return examGradeOf(e) === g; });
    var models = mine.filter(isModelExam).sort(function (a, b) { return ordOf(a.title) - ordOf(b.title); });
    var booklet = mine.filter(function (e) { return e.section === 'booklet'; });
    var review = mine.filter(function (e) { return e.section === 'review'; });
    var others = mine.filter(function (e) { return !isModelExam(e) && e.section !== 'booklet' && e.section !== 'review'; });
    function ordOf(t) { var ORD = {'الأول': 1, 'الاول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4, 'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8}; var s = String(t || '').split('للصف')[0]; for (var k in ORD) { if (s.indexOf(k) >= 0) return ORD[k]; } return 99; }
    function unitBlock(u, title) {
      var ex = booklet.filter(function (e) { return String(e.unit) === String(u); });
      var inner = ex.length ? ex.map(function (e) { return card(e); }).join('') :
        '<div class="exam-item" style="opacity:.72"><div class="meta"><span class="tag">قريبًا</span></div><h3>' + esc(title) + '</h3>' +
        '<p class="mute" style="font-size:13.5px;margin:0">لسه ما وصلتش صفحات الوحدة دي.</p></div>';
      return '<div style="margin-top:18px"><div style="display:flex;align-items:center;gap:10px;margin:0 0 12px">' +
        '<span style="display:inline-block;width:6px;height:22px;border-radius:3px;background:#b3123a"></span>' +
        '<b style="font-size:18px">' + esc(title) + '</b></div><div class="grid g2">' + inner + '</div></div>';
    }
    var html = head((GRADE[g] || g) + ' — الامتحانات', 'كل امتحانات الصف في مكان واحد: النماذج الاسترشادية، واسئلة كتاب التقييمات مرتبة على الوحدات.', 'الامتحانات') +
      '<section class="sec tight"><div class="wrap">' +
      crumb([{t: 'الرئيسية', href: 'index.html'}, {t: 'الامتحانات', href: 'exams.html'}, {t: GRADE[g] || g}]) + '</div></section>';

    if (!mine.length) {
      html += '<section class="sec"><div class="wrap"><div class="empty"><b>امتحانات ' + esc(GRADE[g] || g) + ' بتتضاف قريبًا</b>' +
        '<p>المجلد جاهز، وأول ما تنزل امتحانات الصف هتلاقيها هنا.</p>' +
        '<div style="margin-top:14px"><a class="btn btn-line btn-sm" href="exams.html">كل الصفوف</a></div></div></div></section>';
      app.innerHTML = html;
      return;
    }
    if (models.length) {
      html += '<section class="sec bone" id="models"><div class="wrap">' +
        '<div class="sec-head"><div><h2>النماذج الاسترشادية</h2>' +
        '<p>' + num(models.length) + ' نماذج امتحانات استرشادية كاملة للصف ' + esc(GRADE[g] || g) + ' — كل نموذج بأسئلته، بتصحيح فوري، ونموذج إجابة PDF للطباعة.</p></div></div>' +
        '<div class="grid g2">' + models.map(function (e) { return card(e, 'نموذج استرشادي'); }).join('') + '</div></div></section>';
    }
    if (review.length) {
      html += '<section class="sec" id="review"><div class="wrap">' +
        '<div class="sec-head"><div><span class="tag tag-red">مراجعة نصف العام</span>' +
        '<h2 style="font-size:26px;margin:10px 0 4px">المراجعة النهائية نصف العام</h2>' +
        '<p class="mute" style="margin:0">مراجعة كاملة للترم الأول: بنك الأسئلة (نحو وإملاء)، والقطع النحوية، والتعبير، والتقييمان الأول والثاني بنصوص الاستماع. بتصحيح فوري ونموذج إجابة.</p></div></div>' +
        '<div class="grid g2">' + review.map(function (e) { return card(e, 'مراجعة نصف العام'); }).join('') + '</div></div></section>';
    }
    if (others.length) {
      html += '<section class="sec" id="exams"><div class="wrap">' +
        '<div class="sec-head"><div><h2>امتحانات أخرى</h2></div></div>' +
        '<div class="grid g2">' + others.map(function (e) { return card(e); }).join('') + '</div></div></section>';
    }
    if (booklet.length) {
      html += '<section class="sec" id="booklet" style="padding-top:8px"><div class="wrap">' +
        '<div style="margin:6px 0 6px"><span class="tag tag-red">كتاب التقييمات</span>' +
        '<h2 style="font-size:26px;margin:10px 0 4px">اسئلة كتاب التقييمات</h2>' +
        '<p class="mute" style="margin:0">امتحانات مرتبة على وحدات كتاب التقييمات، وكل امتحان بنموذج إجابة.</p></div>' +
        unitBlock('1', 'الوحدة الأولى') + unitBlock('2', 'الوحدة الثانية') + unitBlock('3', 'الوحدة الثالثة') +
        '</div></section>';
    }
    html += '<section class="sec tight"><div class="wrap"><div class="strip">كل امتحان معاه نسخة PDF للطباعة، وبعد ما تسلّم بتشوف إجاباتك وسبب كل إجابة صح.</div></div></section>';
    app.innerHTML = html;
    if (h) { var el = document.getElementById(h); if (el) window.scrollTo({top: el.offsetTop - 90}); }
  }

  function examPage() {
    var e = examById(id());
    if (!e) { app.innerHTML = head('الامتحان مش موجود', '', 'امتحان') + '<section class="sec"><div class="wrap"><a class="btn btn-ink" href="exams.html">كل الامتحانات</a></div></section>'; return; }
    var qs = e.questions || [];
    var auto = qs.filter(function (q) { return q.type === 'mcq' || q.type === 'tf'; }).length;
    app.innerHTML = head(e.title, e.description || '', 'امتحان') +
      '<section class="sec tight"><div class="wrap">' +
      crumb([{t: 'الرئيسية', href: 'index.html'}, {t: 'الامتحانات', href: 'exams.html'}, {t: GRADE[examGradeOf(e)] || '', href: 'exams.html?grade=' + examGradeOf(e)}, {t: e.title}]) +
      '<div class="strip" style="margin-bottom:18px"><b>' + num(qs.length) + ' سؤال</b><span>·</span>' +
      (e.noScore ? ' امتحان مقالي — إجاباتك بتتسلم للمدرس.' : ' الأسئلة الموضوعية بتتصحح تلقائيًا، والتعبير والخط بيتقارنوا بنموذج الإجابة بعد التسليم.') +
      (e.pdf ? '<a class="btn btn-line btn-sm" style="margin-inline-start:auto" href="' + esc(e.pdf) + '" target="_blank" rel="noopener">نسخة PDF للطباعة</a>' : '') + '</div>' +
      '<div id="exam"></div>' +
      '<div id="bar" class="bar" style="display:none"><div class="grow" id="bar-txt"></div><button id="submit" class="btn btn-crimson">سلّم الامتحان</button></div>' +
      '<div id="result" style="margin-top:22px"></div></div></section>';

    var wrap = $('#exam'), bar = $('#bar'), barTxt = $('#bar-txt'), result = $('#result');
    var answers = {}, submitted = false;

    function parts(t) { return String(t || '').split('\n---\n').map(function (s) { return s.trim(); }); }
    function body(t) {
      var p = parts(t);
      if (p.length === 1) return '<div class="qbody">' + esc(p[0]) + '</div>';
      var h = '<p class="qlabel">' + esc(p[0]) + '</p>';
      for (var i = 1; i < p.length - 1; i++) h += '<div class="passage">' + esc(p[i]) + '</div>';
      return h + '<div class="qbody">' + esc(p[p.length - 1]) + '</div>';
    }

    wrap.innerHTML = qs.map(function (q, idx) {
      var inner;
      if (q.type === 'mcq' || q.type === 'tf') {
        inner = '<div style="margin-top:12px">' + (q.options || []).map(function (o, oi) {
          return '<button class="opt" data-q="' + idx + '" data-o="' + oi + '">' + esc(o) + '</button>';
        }).join('') + '</div>';
      } else if (q.type === 'handwriting') {
        inner = '<div class="strip" style="margin-top:12px">اكتب الإجابة على الورق، وبعد التسليم شوف النموذج للمراجعة.</div>';
      } else {
        inner = '<textarea class="field" data-q="' + idx + '" placeholder="اكتب إجابتك هنا (للتدريب فقط، مش هتتصحح تلقائيًا)"></textarea>';
      }
      return '<div class="qcard" id="eq-' + idx + '"><div class="meta">سؤال ' + num(idx + 1) + ' من ' + num(qs.length) +
        ((q.type === 'mcq' || q.type === 'tf') ? ' · موضوعي' : (q.type === 'handwriting' ? ' · خط' : ' · مقالي')) + '</div>' +
        body(q.text) + inner + '<div class="fb"></div></div>';
    }).join('');

    Array.prototype.forEach.call(wrap.querySelectorAll('.opt'), function (b) {
      b.addEventListener('click', function () {
        if (submitted) return;
        var card = b.closest('.qcard');
        Array.prototype.forEach.call(card.querySelectorAll('.opt'), function (x) { x.classList.remove('sel'); });
        b.classList.add('sel'); answers[b.dataset.q] = parseInt(b.dataset.o, 10); progress();
      });
    });
    Array.prototype.forEach.call(wrap.querySelectorAll('textarea'), function (t) {
      t.addEventListener('input', function () { answers[t.dataset.q] = t.value; progress(); });
    });
    function progress() {
      var n = Object.keys(answers).filter(function (k) { return answers[k] !== '' && answers[k] != null; }).length;
      bar.style.display = 'flex';
      barTxt.innerHTML = 'جاوبت <b>' + num(n) + '</b> من <b>' + num(qs.length) + '</b>';
    }
    progress();

    $('#submit').addEventListener('click', function () {
      if (submitted) return;
      submitted = true;
      var right = 0;
      Promise.all(qs.map(function (q) { return expOf(q); })).then(function (exps) {
      qs.forEach(function (q, idx) {
        var card = document.getElementById('eq-' + idx), mine = answers[idx], exp = exps[idx] || '';
        if (q.type === 'mcq' || q.type === 'tf') {
          var ci = correctOf(q);
          Array.prototype.forEach.call(card.querySelectorAll('.opt'), function (b) {
            var k = parseInt(b.dataset.o, 10); b.disabled = true; b.classList.remove('sel');
            if (k === ci) b.classList.add('correct');
            if (k === mine && k !== ci) b.classList.add('wrong');
          });
          var ok = mine === ci; if (ok) right++;
          card.querySelector('.fb').innerHTML = (ok ? '<b style="color:#1f7a3f">صح</b>' : '<b style="color:#b3121f">غلط</b>') + (exp ? ' — ' + esc(exp) : '');
        } else {
          if (exp) card.insertAdjacentHTML('beforeend', '<div class="model"><b>نموذج الإجابة:</b>\n' + esc(exp) + '</div>');
          var ta = card.querySelector('textarea'); if (ta) ta.disabled = true;
        }
      });
      var pct = auto ? Math.round(right * 100 / auto) : 0;
      result.innerHTML = '<div class="panel bone">' + (e.noScore ? '' : '<div class="score"><b>' + num(right) + '</b><span>من ' + num(auto) + ' في الأسئلة الموضوعية (' + num(pct) + '٪)</span></div>') +
        '<p class="mute" style="margin:10px 0 0">' + num(qs.length - auto) + ' سؤال مقالي/خط ظهرلهم نموذج الإجابة فوق، راجعهم بنفسك مع تصحيح المدرس.</p></div>';
      bar.style.display = 'none';
      window.scrollTo({top: result.offsetTop - 120, behavior: 'smooth'});
      });
    });
  }

  /* ---------------- library ---------------- */
  function libraryPage() {
    var blocks = courses().map(function (c) {
      var ls = lessonsOf(c.id).filter(function (l) { return l.pdf; });
      var rows = ls.map(function (l) {
        return '<div class="pdf-row"><span class="ico">PDF</span><div class="txt"><b>' + esc(l.title) + '</b>' +
          '<span>' + esc(l.pdfName || 'مذكرة') + ' · ' + esc(c.title) + '</span></div>' +
          '<div class="act" style="display:flex;gap:8px"><a class="btn btn-line btn-sm" href="' + esc(l.pdf) + '" target="_blank" rel="noopener">فتح</a>' +
          '<a class="btn btn-ink btn-sm" href="' + esc(l.pdf) + '" download="' + esc(l.pdfName || 'مذكرة.pdf') + '">تحميل</a></div></div>';
      }).join('');
      return '<div class="sec-head" style="margin-top:34px"><div><p class="label"><i></i>' + num(ls.length) + ' مذكرة</p><h2>' + esc(c.title) + '</h2></div>' +
        '<a class="btn btn-line btn-sm" href="course.html?id=' + c.id + '">الكورس</a></div>' + rows;
    }).join('');
    var booklets = (D.exams || []).filter(function (e) { return e.pdf; }).map(function (e) {
      return '<div class="pdf-row"><span class="ico">PDF</span><div class="txt"><b>' + esc(e.title) + '</b><span>نموذج امتحان للطباعة</span></div>' +
        '<div class="act" style="display:flex;gap:8px"><a class="btn btn-line btn-sm" href="' + esc(e.pdf) + '" target="_blank" rel="noopener">فتح</a>' +
        '<a class="btn btn-ink btn-sm" href="' + esc(e.pdf) + '" download>تحميل</a></div></div>';
    }).join('');
    app.innerHTML = head('المذكرات', 'كل مذكرات المنصة في مكان واحد: مذكرات الدروس لكل كورس، ونماذج الامتحانات للطباعة.', 'المذكرات') +
      '<section class="sec"><div class="wrap">' + blocks +
      '<div class="sec-head" style="margin-top:44px"><div><p class="label"><i></i>الامتحانات</p><h2>نماذج للطباعة</h2></div>' +
      '<a class="btn btn-line btn-sm" href="exams.html">الامتحانات</a></div>' + booklets + '</div></section>';
  }
})();
