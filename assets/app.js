/* منصة عاطف — سكربت الموقع */
document.addEventListener('DOMContentLoaded', function () {
  var t = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (t && links) t.addEventListener('click', function () { links.classList.toggle('open'); });

  document.querySelectorAll('.quiz').forEach(function (q) {
    var ans = parseInt(q.dataset.answer, 10);
    var fb = q.querySelector('.fb');
    q.querySelectorAll('.opt').forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (q.dataset.done === '1') return;
        q.dataset.done = '1';
        q.querySelectorAll('.opt').forEach(function (x, j) {
          if (j === ans) x.classList.add('correct');
        });
        if (i !== ans) b.classList.add('wrong');
        fb.textContent = (i === ans ? 'إجابة صحيحة ✓ ' : 'الإجابة الصح: ' + q.querySelectorAll('.opt')[ans].textContent + ' — ') + (q.dataset.why || '');
      });
    });
  });

  if (document.body.dataset.page === 'bank') initBank();
  if (document.body.dataset.page === 'exam') initExam();
});

function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

function qCard(q, idx, onAnswer) {
  var box = document.createElement('div');
  box.className = 'qcard';
  var meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = 'سؤال ' + ar(idx + 1) + ' • ' + q.branch + ' • ' + q.gradeLabel;
  box.appendChild(meta);
  var p = document.createElement('p');
  p.className = 'q';
  p.style.margin = '0 0 10px';
  p.textContent = q.q;
  box.appendChild(p);
  var opts = document.createElement('div');
  opts.className = 'opts';
  var fb = document.createElement('div');
  fb.className = 'fb';
  box.appendChild(opts);
  box.appendChild(fb);
  // ترتيب عشوائي للاختيارات مع تتبع الإجابة الصح
  var order = q.opts.map(function (_, i) { return i; });
  for (var k = order.length - 1; k > 0; k--) {
    var r = Math.floor(Math.random() * (k + 1));
    var tmp = order[k]; order[k] = order[r]; order[r] = tmp;
  }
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
  var right = 0, total = 0;

  startBtn.addEventListener('click', function () {
    var g = gradeSel.value;
    var pool = QUESTIONS.filter(function (q) { return g === 'all' || String(q.grade) === g; });
    pool = shuffle(pool).slice(0, parseInt(countSel.value, 10));
    right = 0; total = 0;
    list.innerHTML = '';
    summary.textContent = '';
    if (!pool.length) { list.innerHTML = '<p class="muted">مفيش أسئلة في القسم ده لسه.</p>'; return; }
    pool.forEach(function (q, i) {
      list.appendChild(qCard(q, i, function (ok) {
        total++; if (ok) right++;
        summary.innerHTML = 'نتيجتك: <span class="score">' + ar(right) + '</span> من ' + ar(total);
      }));
    });
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ---------- الامتحان ---------- */
function initExam() {
  var gradeSel = document.getElementById('egrade');
  var startBtn = document.getElementById('estart');
  var list = document.getElementById('elist');
  var bar = document.getElementById('ebar');
  var timerEl = document.getElementById('etimer');
  var resEl = document.getElementById('eresult');
  var MIN = 10, tick = null, left = MIN * 60, answered = 0, right = 0, total = 0, running = false;

  function paint() {
    var m = Math.floor(left / 60), s = left % 60;
    timerEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    bar.style.width = (100 - (left / (MIN * 60)) * 100) + '%';
  }
  function finish() {
    running = false;
    clearInterval(tick);
    list.querySelectorAll('.qcard').forEach(function (c) { c.style.opacity = .55; });
    resEl.innerHTML = 'خلصت الامتحان. درجتك <span class="score">' + ar(right) + '</span> من ' + ar(total) +
      (total ? ' — نسبة ' + ar(Math.round(right / total * 100)) + '٪' : '') + '.';
    resEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  startBtn.addEventListener('click', function () {
    clearInterval(tick);
    var g = gradeSel.value;
    var pool = shuffle(QUESTIONS.filter(function (q) { return g === 'all' || String(q.grade) === g; })).slice(0, 10);
    list.innerHTML = ''; resEl.textContent = '';
    right = 0; total = pool.length; answered = 0; left = MIN * 60; running = true;
    paint();
    pool.forEach(function (q, i) {
      list.appendChild(qCard(q, i, function (ok) {
        answered++; if (ok) right++;
        if (answered === total && running) finish();
      }));
    });
    tick = setInterval(function () {
      left--; paint();
      if (left <= 0) finish();
    }, 1000);
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
