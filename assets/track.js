/* منصة العاطف — تتبّع النشاط (اختياري، خفيف، بدون أي إجبار على الدخول) */
(function () {
  var API_KEY = 'AIzaSyBzmQRMMzolZ_SoBOT-F3_g6ARwWIp7GTs';
  var PROJECT = 'atef-track';
  var BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
  var LS_VID = 'atf_vid', LS_NAME = 'atf_name', LS_GRADE = 'atf_grade';

  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function vid() {
    var v = ls(LS_VID);
    if (!v) {
      v = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      ls(LS_VID, v);
    }
    return v;
  }
  function str(v) { return { stringValue: String(v == null ? '' : v) }; }
  function num(v) { return { integerValue: String(Math.round(v)) }; }

  /* اسم الصفحة من مسارها */
  var PAGE_NAMES = {
    'index.html': 'الرئيسية', 'courses.html': 'الكورسات', 'course.html': 'كورس',
    'lesson.html': 'درس', 'bank.html': 'بنك الأسئلة', 'exams.html': 'الامتحانات',
    'exam.html': 'امتحان', 'library.html': 'المذكرات', 'videos.html': 'فيديوهات نحو',
    'ask.html': 'اسأل عاطف', 'download.html': 'التطبيق', 'qr.html': 'مولّد QR',
    'certificate.html': 'شهادة'
  };
  var GENERIC = { 'الدرس':1, 'الامتحان':1, 'الكورس':1, 'الرئيسية':1, 'منصة العاطف':1, 'المنصة':1 };
  function domTitle() {
    var els = document.querySelectorAll('#app h1, main h1, h1, .lesson-title');
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].innerText || '').replace(/\s+/g, ' ').trim();
      if (t && t.length >= 3 && t.length <= 90 && !GENERIC[t]) return t;
    }
    return '';
  }
  function pageInfo() {
    var path = location.pathname.split('/').pop() || 'index.html';
    var params = new URLSearchParams(location.search);
    var id = params.get('id') || '';
    var name = PAGE_NAMES[path] || path;
    return { page: name, path: path, item: id, title: domTitle() };
  }

  function write(path, fields) {
    if (!API_KEY || API_KEY.indexOf('__') === 0) return;
    try {
      var body = { fields: fields };
      fetch(BASE + path + '?key=' + encodeURIComponent(API_KEY), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        mode: 'cors',
        keepalive: true,
        credentials: 'omit'
      }).catch(function () { });
    } catch (e) { }
  }

  function sendHit(extra) {
    var p = pageInfo();
    var name = ls(LS_NAME) || '';
    var grade = ls(LS_GRADE) || '';
    var fields = {
      vid: str(vid()),
      ts: num(Date.now()),
      page: str(p.page),
      path: str(p.path),
      item: str(p.item),
      title: str(p.title),
      name: str(name),
      grade: str(grade)
    };
    if (extra) for (var k in extra) fields[k] = extra[k];
    write('/hits', fields);
    if (name) {
      var doc = { vid: str(vid()), name: str(name), grade: str(grade), lastSeen: num(Date.now()) };
      try {
        fetch(BASE + '/students/' + encodeURIComponent(vid()) + '?key=' + encodeURIComponent(API_KEY), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: doc }),
          mode: 'cors',
          keepalive: true,
          credentials: 'omit'
        }).catch(function () { });
      } catch (e) { }
    }
  }

  /* منع التكرار: مرة كل ٥ دقايق لنفس الصفحة في نفس الجلسة */
  function shouldSend() {
    try {
      var k = 'atf_hit_' + location.pathname + location.search;
      var last = +(sessionStorage.getItem(k) || 0);
      if (Date.now() - last < 5 * 60 * 1000) return false;
      sessionStorage.setItem(k, String(Date.now()));
      return true;
    } catch (e) { return true; }
  }

  /* --- شريط التعريف الاختياري --- */
  var GRADES = ['الثالث الابتدائي', 'الرابع الابتدائي', 'الخامس الابتدائي', 'السادس الابتدائي', 'الأول الإعدادي', 'الثاني الإعدادي', 'الثالث الإعدادي', 'الأول الثانوي'];

  function css() {
    if (document.getElementById('atf-id-style')) return;
    var s = document.createElement('style');
    s.id = 'atf-id-style';
    s.textContent = [
      '#atf-id-btn{position:fixed;inset-inline-start:12px;bottom:14px;z-index:9998;background:#b3121f;color:#fff;border:0;border-radius:999px;padding:8px 14px;font:600 13px/1.2 "Noto Kufi Arabic",system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;opacity:.92}',
      '#atf-id-btn:hover{opacity:1}',
      '#atf-id-box{position:fixed;inset-inline-start:12px;bottom:60px;z-index:9999;width:min(300px,calc(100vw - 24px));background:#141414;color:#fff;border:1px solid #2a2a2a;border-radius:14px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:400 14px/1.6 "Noto Kufi Arabic",system-ui,sans-serif;display:none}',
      '#atf-id-box.open{display:block}',
      '#atf-id-box h4{margin:0 0 4px;font-size:15px}',
      '#atf-id-box p{margin:0 0 10px;font-size:12px;color:#b9b9b9}',
      '#atf-id-box input,#atf-id-box select{width:100%;box-sizing:border-box;margin:0 0 8px;padding:9px 10px;border-radius:9px;border:1px solid #333;background:#0d0d0d;color:#fff;font:inherit}',
      '#atf-id-box .row{display:flex;gap:8px}',
      '#atf-id-box .save{flex:1;background:#b3121f;color:#fff;border:0;border-radius:9px;padding:9px;font:600 14px/1 "Noto Kufi Arabic",system-ui;cursor:pointer}',
      '#atf-id-box .skip{background:#222;color:#cfcfcf;border:0;border-radius:9px;padding:9px 12px;font:600 14px/1 "Noto Kufi Arabic",system-ui;cursor:pointer}',
      '@media(max-width:520px){#atf-id-btn{padding:7px 11px;font-size:11.5px;max-width:52vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;bottom:12px;inset-inline-start:10px}#atf-id-box{bottom:52px;inset-inline-start:10px;padding:12px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function buildBox() {
    if (document.getElementById('atf-id-btn')) return;
    css();
    var btn = document.createElement('button');
    btn.id = 'atf-id-btn';
    btn.type = 'button';
    btn.textContent = ls(LS_NAME) ? ('أهلاً ' + ls(LS_NAME)) : 'عرّف نفسك';
    var box = document.createElement('div');
    box.id = 'atf-id-box';
    box.innerHTML = '<h4>مين معانا؟</h4><p>اكتب اسمك وصفك علشان أ. محمد يعرف مين بيتابع. اختياري تمامًا ومش بيقفل أي حاجة.</p>' +
      '<input id="atf-n" type="text" placeholder="اسمك" maxlength="40">' +
      '<select id="atf-g"><option value="">اختار صفك (اختياري)</option>' +
      GRADES.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select>' +
      '<div class="row"><button class="save" type="button">حفظ</button><button class="skip" type="button">بعدين</button></div>';
    document.body.appendChild(btn);
    document.body.appendChild(box);
    var n = box.querySelector('#atf-n'), g = box.querySelector('#atf-g');
    n.value = ls(LS_NAME) || '';
    g.value = ls(LS_GRADE) || '';
    btn.addEventListener('click', function () {
      box.classList.toggle('open');
      if (box.classList.contains('open')) n.focus();
    });
    box.querySelector('.skip').addEventListener('click', function () { box.classList.remove('open'); });
    box.querySelector('.save').addEventListener('click', function () {
      var name = (n.value || '').trim().slice(0, 40);
      ls(LS_NAME, name);
      ls(LS_GRADE, g.value || '');
      box.classList.remove('open');
      btn.textContent = name ? ('أهلاً ' + name) : 'عرّف نفسك';
      if (name) sendHit();
    });
  }

  function start() {
    buildBox();
    var tries = 0;
    (function waitTitle() {
      if (domTitle() || tries >= 10) { if (shouldSend()) sendHit(); }
      else { tries++; setTimeout(waitTitle, 400); }
    })();
    setInterval(function () {
      if (document.visibilityState === 'visible') sendHit();
    }, 5 * 60 * 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
