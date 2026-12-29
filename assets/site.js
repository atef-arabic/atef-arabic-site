/* منصة العاطف — الموقع يقرأ البيانات من data/site.json ويرسم الصفحات */
(function () {
 var BRANCH = {nahw:'نحو',nusus:'نصوص',imlaa:'إملاء',qiraa:'قراءة',tabeer:'تعبير',balagha:'بلاغة',listening:'استماع',speaking:'تحدث'};
 var GRADE = {'primary-1':'الأول الابتدائي','primary-2':'الثاني الابتدائي','primary-3':'الثالث الابتدائي','primary-4':'الرابع الابتدائي','primary-5':'الخامس الابتدائي','primary-6':'السادس الابتدائي','prep-1':'الأول الإعدادي','prep-2':'الثاني الإعدادي','prep-3':'الثالث الإعدادي','sec-1':'الأول الثانوي'};
 var D = null;
 var $ = function (s, r) { return (r || document).querySelector(s); };
 function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&','<':'<','>':'>','"':'"'}[c]; }); }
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
 app.innerHTML = ' بيتحمّل… ';

 fetch('data/site.json', {cache: 'no-store'}).then(function (r) { return r.json(); }).then(function (d) {
 D = d; render();
 }).catch(function () {
 app.innerHTML = ' تعذّر تحميل بيانات المنصة حدّث الصفحة، ولو المشكلة استمرت كلّم أ. عاطف. ';
 });

 function courses() { return (D.courses || []).slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }); }
 function lessonsOf(cid) { return (D.lessons || []).filter(function (l) { return String(l.courseId) === String(cid); }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }); }
 function courseOf(cid) { return (D.courses || []).filter(function (c) { return String(c.id) === String(cid); })[0]; }
 function examById(eid) { return (D.exams || []).filter(function (e) { return String(e.id) === String(eid); })[0]; }

 function head(title, sub, kicker) {
 return ' ' + esc(kicker) + ' ' + esc(title) + ' ' + (sub ? ' ' + esc(sub) + ' ' : '') + ' ';
 }
 function crumb(items) {
 return ' ' + items.map(function (it, i) {
 return it.href ? ' ' + esc(it.t) + ' ' : ' ' + esc(it.t) + ' ';
 }).join(' / ') + ' ';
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
 return ' ' + esc(c.title) + ' ' +
 ' ' + esc(c.description || '') + ' ' + num(lessonsOf(c.id).length) + ' دروس ';
 }).join('');
 var latest = (D.lessons || []).slice().sort(function (a, b) { return (b.id || 0) - (a.id || 0); }).slice(0, 6).map(function (l) {
 var c = courseOf(l.courseId);
 return ' ' + esc(c ? c.title : '') + ' ' +
 ' ' + esc(l.title) + ' ' + (l.video ? 'فيديو + مذكرة' : 'مذكرة PDF') + ' افتح الدرس ';
 }).join('');
 var examTiles = (D.exams || []).map(function (e) {
 return ' امتحان ' + num((e.questions || []).length) + ' سؤال ' +
 ' ' + esc(e.title) + ' تصحيح فوري + نموذج الإجابة ابدأ الامتحان ';
 }).join('');

 app.innerHTML =
 ' ' +
 ' ' +
 ' ' +
 ' منصة العاطف. ' +
 ' كل دروس النحو والقراءة والإملاء في مكان واحد: مذكرات PDF، فيديوهات شرح، بنك أسئلة بنموذج الإجابة. ' +
 ' ابدأ المذاكرة ← جرّب بنك الأسئلة ' +
 ' ' +
 ' ' +
 ' ' + num(cs.length) + ' كورسات ' +
 ' ' + num((D.lessons || []).length) + ' درس ومذكرة ' +
 ' ' + num(bank.length) + ' سؤال في البنك ' +
 ' ' + num((D.exams || []).length) + ' امتحان بنموذج إجابة ' +
 ' ' +
 ' الصفوف اختار صفك وابدأ ' +
 ' الكورسات مرتبة على المنهج، وكل درس فيه مذكرة PDF تفتح من الموبايل أو تتطبع. كل الكورسات ' +
 ' ' + tiles + ' ' +
 ' بنك الأسئلة اتدرّب سؤال سؤال ' +
 ' ' + num(bank.length) + ' سؤال في النحو والنصوص والقراءة والإملاء والبلاغة، بتصحيح فوري وسبب لكل إجابة. ' +
 ' ابدأ التدريب ' +
 ' ' + num(bank.length) + ' سؤال مقسّمين على ' + num(unique(bank, 'branch').length) + ' فروع و' + num(unique(bank, 'grade').length) + ' صفوف، تقدر تختار الصف والفرع وعدد الأسئلة. ' +
 ' ' +
 ' أحدث الدروس آخر ما اتضاف ' +
 ' كل المذكرات ' + latest + ' ' +
 ' الامتحانات امتحانات كاملة بنموذج الإجابة ' +
 ' حلّ على المنصة وشوف درجتك على الأسئلة الموضوعية فورًا، وبعد التسليم يظهر نموذج إجابة التعبير والخط، ومعاك نسخة PDF للطباعة. ' +
 ' كل الامتحانات ' + examTiles + ' ';
 }
 function unique(arr, k) {
 var s = {}; arr.forEach(function (x) { if (x[k]) s[x[k]] = 1; }); return Object.keys(s);
 }

 /* ---------------- courses ---------------- */
 function coursesPage() {
 var cards = courses().map(function (c) {
 return ' ' + (c.cover ? ' ' : '') +
 ' ' + esc(c.title) + ' ' + esc(c.description || '') + ' ' +
 ' ' + num(lessonsOf(c.id).length) + ' دروس ' +
 ' افتح الكورس ';
 }).join('');
 var primary = (D.bank || []).filter(function (q) { return q.stage === 'primary'; }).length;
 app.innerHTML = head('الكورسات', 'كل كورس فيه دروس مرتبة على المنهج، ولكل درس مذكرة PDF تفتح أو تتطبع.', 'الكورسات') +
 ' ' + cards + ' ' +
 ' المرحلة الابتدائية قريبًا ' +
 ' أسئلة الصفوف الابتدائية موجودة بالفعل في بنك الأسئلة (' + num(primary) + ' سؤال)، والدروس بتتضاف أول ما المذكرات تخلص. ' +
 ' اتدرّب على أسئلة الابتدائي ';
 }

 /* ---------------- course ---------------- */
 function coursePage() {
 var c = courseOf(id());
 if (!c) { app.innerHTML = head('الكورس مش موجود', '', 'كورس') + ' كل الكورسات '; return; }
 var ls = lessonsOf(c.id);
 var rows = ls.map(function (l, i) {
 var badges = [];
 if (l.video) badges.push(' فيديو ');
 if (l.pdf) badges.push(' PDF ');
 if (l.term) badges.push(' الترم ' + num(l.term) + ' ');
 return ' ' + num(i + 1) + ' ' +
 ' ' + esc(l.title) + ' ' + badges.join(' · ') + ' ' +
 ' افتح الدرس ' +
 (l.pdf ? ' تحميل المذكرة ' : '') + ' ';
 }).join('');
 var ex = (D.exams || []).filter(function (e) { return String(e.courseId) === String(c.id); });
 var side = ' الكورس ' +
 ' الدروس: ' + num(ls.length) + ' ' +
 ' المذكرات: ' + num(ls.filter(function (l) { return l.pdf; }).length) + ' ' +
 ' الفيديوهات: ' + num(ls.filter(function (l) { return l.video; }).length) + ' ' +
 ' كل الكورسات ' +
 (ex.length ? ' امتحانات الكورس ' + ex.map(function (e) {
 return ' ' + esc(e.title) + ' ';
 }).join('') + ' ' : '');
 app.innerHTML = head(c.title, c.description || '', 'كورس') +
 ' ' +
 ' الدروس ' + num(ls.length) + ' دروس ' + rows + ' ' +
 ' ' + side + ' ';
 }

 /* ---------------- lesson ---------------- */
 function lessonPage() {
 var lid = id();
 var l = (D.lessons || []).filter(function (x) { return String(x.id) === String(lid); })[0];
 if (!l) { app.innerHTML = head('الدرس مش موجود', '', 'درس') + ' كل الكورسات '; return; }
 var c = courseOf(l.courseId);
 var ls = lessonsOf(l.courseId);
 var idx = ls.findIndex(function (x) { return String(x.id) === String(lid); });
 var media = '';
 if (l.video) media += ' ';
 if (l.pdf) {
 media += ' ' +
 ' ' +
 ' PDF ' + esc(l.pdfName || 'مذكرة الدرس') + ' ' +
 ' افتح في تاب جديد ' +
 ' تحميل ' +
 ' ' +
 ' لو المذكرة مش ظاهرة جوه الصفحة (بيحصل في بعض المتصفحات على الموبايل)، اضغط «افتح في تاب جديد». ';
 } else {
 media += ' المذكرة مش مرفوعة لسه الدرس موجود في المنهج لكن الملف بيتضاف قريبًا. ';
 }
 var others = ls.filter(function (x) { return String(x.id) !== String(lid); }).map(function (x) {
 return ' ' + esc(x.title) + ' ';
 }).join('');
 app.innerHTML = head(l.title, c ? c.title : '', 'درس') +
 ' ' +
 crumb([{t: 'الرئيسية', href: 'index.html'}, {t: 'الكورسات', href: 'courses.html'}, {t: c ? c.title : '', href: 'course.html?id=' + l.courseId}, {t: l.title}]) +
 ' ' + media + ' ' +
 ' الدرس ' +
 ' الكورس: ' + esc(c ? c.title : '') + ' ' +
 ' الترتيب: ' + num(idx + 1) + ' من ' + num(ls.length) + ' ' +
 (l.term ? ' الترم: ' + num(l.term) + ' ' : '') + ' ' +
 ' ' +
 ' اتدرّب على أسئلة الدرس ' +
 ' رجوع للكورس ' +
 (others ? ' دروس تانية في ' + esc(c ? c.title : '') + ' ' + others + ' ' : '') +
 ' ';
 }

 /* ---------------- bank ---------------- */
 function bankPage() {
 var bank = (D.bank || []).filter(function (q) { return !q.draft; });
 var grades = {}; bank.forEach(function (q) { if (q.stage && q.grade) grades[q.stage + '-' + q.grade] = 1; });
 var gk = Object.keys(grades).sort(function (a, b) { return (a.indexOf('primary') === 0 ? 0 : 1) - (b.indexOf('primary') === 0 ? 0 : 1) || (parseInt(a.split('-')[1]) - parseInt(b.split('-')[1])); });
 var branches = unique(bank, 'branch').sort();
 var gradeOpts = ' كل الصفوف ' + gk.map(function (k) { return ' ' + (GRADE[k] || k) + ' '; }).join('');
 var branchOpts = ' كل الفروع ' + branches.map(function (b) { return ' ' + (BRANCH[b] || b) + ' '; }).join('');

 app.innerHTML = head('بنك الأسئلة', num(bank.length) + ' سؤال في النحو والنصوص والقراءة والإملاء والبلاغة. اختار الصف والفرع وعدد الأسئلة، وكل إجابة بتتصحح فورًا مع سبب الإجابة الصح.', 'بنك الأسئلة') +
 ' ' +
 ' الصف ' + gradeOpts + ' ' +
 ' الفرع ' + branchOpts + ' ' +
 ' الترم الترمين الترم الأول الترم الثاني ' +
 ' عدد الأسئلة 10 أسئلة 20 سؤال 30 سؤال 50 سؤال ' +
 ' ابدأ التدريب ' +
 ' ' +
 ' ' +
 ' ' +
 ' أسئلة جديدة لأعلى ' +
 ' ';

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
 function updatePool() { pool.innerHTML = ' ' + num(poolQ().length) + ' سؤال مطابق للاختيار الحالي'; }
 ['f-grade', 'f-branch', 'f-term'].forEach(function (x) { $('#' + x).addEventListener('change', updatePool); });

 function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[j]; a[j] = tmp; } return a; }

 function start() {
 var p = poolQ(), c = parseInt($('#f-count').value, 10) || 10;
 session = shuffle(p.slice()).slice(0, c); answered = {}; score = 0;
 if (!session.length) { list.innerHTML = ' مفيش أسئلة بالاختيار ده جرّب تغيّر الصف أو الفرع أو الترم. '; bar.style.display = 'none'; return; }
 list.innerHTML = session.map(function (q, idx) {
 var opts = (q.options || []).map(function (o, oi) {
 return ' ' + esc(o) + ' ';
 }).join('');
 return ' سؤال ' + num(idx + 1) + ' من ' + num(session.length) +
 (q.topic ? ' · ' + esc(q.topic) : '') + (q.type === 'tf' ? ' · صح/خطأ' : '') + ' ' +
 ' ' + esc(q.text) + ' ' + opts + ' ';
 }).join('');
 Array.prototype.forEach.call(list.querySelectorAll('.opt'), function (b) { b.addEventListener('click', function () { pick(b); }); });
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
 fb.innerHTML = (ok ? ' إجابة صح ' : ' إجابة غلط ');
 expOf(q).then(function (x) { if (x) fb.innerHTML += ' — ' + esc(x); });
 updateBar();
 }
 function updateBar() {
 var done = Object.keys(answered).length;
 barTxt.innerHTML = ' ' + num(score) + ' صح من ' + num(done) + ' اتجاوب من ' + num(session.length);
 if (done === session.length && session.length) {
 barTxt.innerHTML = 'خلصت! نتيجتك ' + num(score) + ' من ' + num(session.length) + ' (' + num(Math.round(score * 100 / session.length)) + '٪)';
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
 return ' ' + esc(tagText || 'امتحان') + ' ' + num((e.questions || []).length) + ' سؤال ' +
 (e.pdf ? ' بنموذج إجابة PDF ' : '') + ' ' + esc(e.title) + ' ' +
 ' ' + esc(e.description || '') + ' ' +
 ' ' +
 ' ابدأ الامتحان ' +
 (e.pdf ? ' نموذج الإجابة PDF ' : '') +
 ' ';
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
 return ' ' + esc(GRADE[k] || k) + ' ' +
 ' ' + esc(desc) + ' ' +
 (mine.length ? num(mine.length) + ' امتحان' : 'قريبًا') + ' ';
 }).join('');
 app.innerHTML = head('الامتحانات', 'كل صف في مجلد لوحده. جوّه كل صف الامتحانات الكاملة والنماذج، بتصحيح فوري للأسئلة الموضوعية ونموذج إجابة بعد التسليم.', 'الامتحانات') +
 ' ' + tiles + ' ' +
 ' الأسئلة الموضوعية بتتصحح فورًا، وبعد التسليم يظهر نموذج إجابة التعبير والخط، ومعاك نسخة PDF للطباعة. ' +
 ' ';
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
 ' قريبًا ' + esc(title) + ' ' +
 ' لسه ما وصلتش صفحات الوحدة دي. ';
 return ' ' +
 ' ' +
 ' ' + esc(title) + ' ' + inner + ' ';
 }
 var html = head((GRADE[g] || g) + ' — الامتحانات', 'كل امتحانات الصف في مكان واحد: النماذج الاسترشادية، واسئلة كتاب التقييمات مرتبة على الوحدات.', 'الامتحانات') +
 ' ' +
 crumb([{t: 'الرئيسية', href: 'index.html'}, {t: 'الامتحانات', href: 'exams.html'}, {t: GRADE[g] || g}]) + ' ';

 if (!mine.length) {
 html += ' امتحانات ' + esc(GRADE[g] || g) + ' بتتضاف قريبًا ' +
 ' المجلد جاهز، وأول ما تنزل امتحانات الصف هتلاقيها هنا. ' +
 ' كل الصفوف ';
 app.innerHTML = html;
 return;
 }
 if (models.length) {
 html += ' ' +
 ' النماذج الاسترشادية ' +
 ' ' + num(models.length) + ' نماذج امتحانات استرشادية كاملة للصف ' + esc(GRADE[g] || g) + ' — كل نموذج بأسئلته، بتصحيح فوري، ونموذج إجابة PDF للطباعة. ' +
 ' ' + models.map(function (e) { return card(e, 'نموذج استرشادي'); }).join('') + ' ';
 }
 if (review.length) {
 html += ' ' +
 ' مراجعة نصف العام ' +
 ' المراجعة النهائية نصف العام ' +
 ' مراجعة كاملة للترم الأول: بنك الأسئلة (نحو وإملاء)، والقطع النحوية، والتعبير، والتقييمان الأول والثاني بنصوص الاستماع. بتصحيح فوري ونموذج إجابة. ' +
 ' ' + review.map(function (e) { return card(e, 'مراجعة نصف العام'); }).join('') + ' ';
 }
 if (others.length) {
 html += ' ' +
 ' امتحانات أخرى ' +
 ' ' + others.map(function (e) { return card(e); }).join('') + ' ';
 }
 if (booklet.length) {
 html += ' ' +
 ' كتاب التقييمات ' +
 ' اسئلة كتاب التقييمات ' +
 ' امتحانات مرتبة على وحدات كتاب التقييمات، وكل امتحان بنموذج إجابة. ' +
 unitBlock('1', 'الوحدة الأولى') + unitBlock('2', 'الوحدة الثانية') + unitBlock('3', 'الوحدة الثالثة') +
 ' ';
 }
 html += ' كل امتحان معاه نسخة PDF للطباعة، وبعد ما تسلّم بتشوف إجاباتك وسبب كل إجابة صح. ';
 app.innerHTML = html;
 if (h) { var el = document.getElementById(h); if (el) window.scrollTo({top: el.offsetTop - 90}); }
 }

 function examPage() {
 var e = examById(id());
 if (!e) { app.innerHTML = head('الامتحان مش موجود', '', 'امتحان') + ' كل الامتحانات '; return; }
 var qs = e.questions || [];
 var auto = qs.filter(function (q) { return q.type === 'mcq' || q.type === 'tf'; }).length;
 app.innerHTML = head(e.title, e.description || '', 'امتحان') +
 ' ' +
 crumb([{t: 'الرئيسية', href: 'index.html'}, {t: 'الامتحانات', href: 'exams.html'}, {t: GRADE[examGradeOf(e)] || '', href: 'exams.html?grade=' + examGradeOf(e)}, {t: e.title}]) +
 ' ' + num(qs.length) + ' سؤال · ' +
 (e.noScore ? ' امتحان مقالي — إجاباتك بتتسلم للمدرس.' : ' الأسئلة الموضوعية بتتصحح تلقائيًا، والتعبير والخط بيتقارنوا بنموذج الإجابة بعد التسليم.') +
 (e.pdf ? ' نسخة PDF للطباعة ' : '') + ' ' +
 ' ' +
 ' سلّم الامتحان ' +
 ' ';

 var wrap = $('#exam'), bar = $('#bar'), barTxt = $('#bar-txt'), result = $('#result');
 var answers = {}, submitted = false;

 function parts(t) { return String(t || '').split('\n---\n').map(function (s) { return s.trim(); }); }
 function body(t) {
 var p = parts(t);
 if (p.length === 1) return ' ' + esc(p[0]) + ' ';
 var h = ' ' + esc(p[0]) + ' ';
 for (var i = 1; i < p.length - 1; i++) h += ' ' + esc(p[i]) + ' ';
 return h + ' ' + esc(p[p.length - 1]) + ' ';
 }

 wrap.innerHTML = qs.map(function (q, idx) {
 var inner;
 if (q.type === 'mcq' || q.type === 'tf') {
 inner = ' ' + (q.options || []).map(function (o, oi) {
 return ' ' + esc(o) + ' ';
 }).join('') + ' ';
 } else if (q.type === 'handwriting') {
 inner = ' اكتب الإجابة على الورق، وبعد التسليم شوف النموذج للمراجعة. ';
 } else {
 inner = ' ';
 }
 return ' سؤال ' + num(idx + 1) + ' من ' + num(qs.length) +
 ((q.type === 'mcq' || q.type === 'tf') ? ' · موضوعي' : (q.type === 'handwriting' ? ' · خط' : ' · مقالي')) + ' ' +
 body(q.text) + inner + ' ';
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
 barTxt.innerHTML = 'جاوبت ' + num(n) + ' من ' + num(qs.length) + ' ';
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
 card.querySelector('.fb').innerHTML = (ok ? ' صح ' : ' غلط ') + (exp ? ' — ' + esc(exp) : '');
 } else {
 if (exp) card.insertAdjacentHTML('beforeend', ' نموذج الإجابة: \n' + esc(exp) + ' ');
 var ta = card.querySelector('textarea'); if (ta) ta.disabled = true;
 }
 });
 var pct = auto ? Math.round(right * 100 / auto) : 0;
 result.innerHTML = (e.noScore ? '' : ' ' + num(right) + ' من ' + num(auto) + ' في الأسئلة الموضوعية (' + num(pct) + '٪) ') +
 ' ' + num(qs.length - auto) + ' سؤال مقالي/خط ظهرلهم نموذج الإجابة فوق، راجعهم بنفسك مع تصحيح المدرس. ';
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
 return ' PDF ' + esc(l.title) + ' ' +
 ' ' + esc(l.pdfName || 'مذكرة') + ' · ' + esc(c.title) + ' ' +
 ' فتح ' +
 ' تحميل ';
 }).join('');
 return ' ' + num(ls.length) + ' مذكرة ' + esc(c.title) + ' ' +
 ' الكورس ' + rows;
 }).join('');
 var booklets = (D.exams || []).filter(function (e) { return e.pdf; }).map(function (e) {
 return ' PDF ' + esc(e.title) + ' نموذج امتحان للطباعة ' +
 ' فتح ' +
 ' تحميل ';
 }).join('');
 app.innerHTML = head('المذكرات', 'كل مذكرات المنصة في مكان واحد: مذكرات الدروس لكل كورس، ونماذج الامتحانات للطباعة.', 'المذكرات') +
 ' ' + blocks +
 ' الامتحانات نماذج للطباعة ' +
 ' الامتحانات ' + booklets + ' ';
 }
})();
