/* معاينة «كشكول» — بيمشي مع نسخة الموقع الأصلية من غير ما يعدّل فيها.
   1) بيقرا بيانات المنصة من مكانها الحقيقي في أصل الموقع.
   2) بيعدّل مسارات الملفات (media/ و img/) عشان تفتح من جوه /preview/ صح. */
(function () {
  var origFetch = window.fetch;

  window.fetch = function (input, init) {
    var url = String(input);
    if (url.indexOf('data/site.json') === 0) {
      return origFetch('../data/site.json', init).then(function (r) {
        return r.json();
      }).then(function (data) {
        function fix(v) {
          if (typeof v === 'string') return v.indexOf('media/') === 0 ? '../' + v : v;
          if (Array.isArray(v)) return v.map(fix);
          if (v && typeof v === 'object') {
            var out = {};
            for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) out[k] = fix(v[k]);
            return out;
          }
          return v;
        }
        var fixed = fix(data);
        return {
          ok: true,
          status: 200,
          json: function () { return Promise.resolve(fixed); },
          text: function () { return JSON.stringify(fixed); }
        };
      });
    }
    return origFetch(input, init);
  };

  /* صورة الهيرو في المعاينة: صورة أ. محمد عاطف بدل الغلاف */
  function swapHero(root) {
    var imgs = root.querySelectorAll('img[src*="atef-cover-2027b"]');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      im.setAttribute('src', 'assets/hero-portrait.webp');
      im.setAttribute('alt', 'أ. محمد عاطف — منصة العاطف');
      im.className += ' hero-portrait';
    }
  }


  /* اتجاهات كفرات الكورسات: ?covers=a (كفر كتاب) أو ?covers=b (دايرة ورقم) */
  /* كفرات الكورسات: اتجاه «كفر كتاب» معتمد (كان اتجاه B واتشال) */
  function gradeLook(title) {
    if (title.indexOf('الثالث') >= 0) return { bg: 'linear-gradient(155deg,#1d4ed8,#12308f)', n: '٣' };
    if (title.indexOf('الثاني') >= 0) return { bg: 'linear-gradient(155deg,#0f766e,#0a4f49)', n: '٢' };
    return { bg: 'linear-gradient(155deg,#b45309,#7c3a06)', n: '١' };
  }

  function coverFor(title) {
    var g = gradeLook(title);
    var el = document.createElement('div');
    el.className = 'book-cover';
    el.style.background = g.bg;
    el.innerHTML = '<b>' + title + '</b><i>إعداد أ. محمد عاطف</i>' +
                   '<span class="bc-rule"></span>' +
                   '<small>مذكرات · فيديوهات شرح · بنك أسئلة</small>';
    return el;
  }

  function buildCovers() {
    var cards = document.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-cover') === 'a') continue;
      var img = card.querySelector('img');
      if (!img) continue;
      var h3 = card.querySelector('h3');
      var title = h3 ? h3.textContent.trim() : '';
      img.parentNode.replaceChild(coverFor(title), img);
      card.setAttribute('data-cover', 'a');
    }
    /* أي صورة غلاف قديمة مقطوعة فاضلة في أي صفحة */
    var stray = document.querySelectorAll('#app img[src*="media/images/"], #app img[src*="/media/images/"]');
    for (var k = 0; k < stray.length; k++) {
      var im = stray[k];
      var holder = im.closest('.card, .tile, .panel, section') || im.parentNode;
      var h = holder.querySelector('h3, h2, b');
      var t = h ? h.textContent.trim() : 'اللغة العربية';
      im.parentNode.replaceChild(coverFor(t), im);
    }
  }

  /* ---------- ترتيب تصاعدي من اليمين للشمال ---------- */
  function ordinalOf(text) {
    var t = String(text || '');
    var ORD = [['الأول', 1], ['الاول', 1], ['الثاني', 2], ['الثانى', 2], ['الثالث', 3], ['الرابع', 4], ['الخامس', 5], ['السادس', 6]];
    for (var i = 0; i < ORD.length; i++) if (t.indexOf(ORD[i][0]) >= 0) return ORD[i][1];
    return 99;
  }
  function sortByOrdinal(container, textFn) {
    if (!container) return;
    var kids = Array.prototype.slice.call(container.children);
    if (kids.length < 2) return;
    kids.sort(function (a, b) { return ordinalOf(textFn(a)) - ordinalOf(textFn(b)); });
    for (var i = 0; i < kids.length; i++) container.appendChild(kids[i]);
  }
  function sortHome() {
    if (document.body.getAttribute('data-page') !== 'home') return;
    var app = document.getElementById('app');
    if (!app || app.getAttribute('data-sorted') === '1') return;
    var st = app.querySelector('.stages');
    if (!st) return;
    app.setAttribute('data-sorted', '1');
    sortByOrdinal(st, function (el) { var b = el.querySelector('b'); return b ? b.textContent : el.textContent; });
  }

  /* ---------- فولدرات المراحل: كورسات + امتحانات ---------- */
  var STAGES = [
    { k: 'primary', name: 'المرحلة الابتدائية', grades: 'الخامس والسادس الابتدائي',
      note: 'أسئلة الابتدائي موجودة بالفعل في بنك الأسئلة، والدروس والامتحانات بتتضاف أول ما المذكرات تخلص.' },
    { k: 'prep', name: 'المرحلة الإعدادية', grades: 'الأول والثاني والثالث الإعدادي', note: '' },
    { k: 'secondary', name: 'المرحلة الثانوية', grades: 'الأول الثانوي',
      note: 'كورسات وامتحانات الأول الثانوي بتتضاف أول ما تخلص.' }
  ];

  function digitsOf(txt) {
    var map = { '\u0660': 0, '\u0661': 1, '\u0662': 2, '\u0663': 3, '\u0664': 4, '\u0665': 5, '\u0666': 6, '\u0667': 7, '\u0668': 8, '\u0669': 9 };
    var groups = String(txt || '').match(/[0-9\u0660-\u0669]+/g);
    if (!groups) return 0;
    var last = groups[groups.length - 1], out = '';
    for (var i = 0; i < last.length; i++) {
      var c = last.charAt(i);
      out += (map[c] !== undefined) ? map[c] : c;
    }
    return parseInt(out, 10) || 0;
  }

  function tileCount(el) {
    var spans = el.querySelectorAll('span');
    if (!spans.length) return 0;
    return digitsOf(spans[spans.length - 1].textContent || '');
  }

  function stageOf(el) {
    var t = el.textContent || '';
    if (/ابتدائ|الخامس|السادس/.test(t)) return 'primary';
    if (/إعداد|اعداد/.test(t)) return 'prep';
    if (/ثانو/.test(t)) return 'secondary';
    return 'prep';
  }

  function softenSoon(el) {
    var spans = el.querySelectorAll('span');
    for (var i = 0; i < spans.length; i++) {
      if ((spans[i].textContent || '').trim() === 'قريبًا') {
        spans[i].textContent = 'لسه مفيش امتحانات';
        spans[i].style.color = '#7b879b';
        spans[i].style.fontWeight = '400';
        spans[i].style.fontSize = '13px';
        break;
      }
    }
  }

  /* كفر كتاب لفولدر الصف في الامتحانات */
  function examGradeCard(tile) {
    var href = tile.getAttribute('href') || 'exams.html';
    var b = tile.querySelector('b');
    var grade = b ? b.textContent.trim() : 'صف';
    var spans = tile.querySelectorAll('span');
    var desc = spans.length ? (spans[0].textContent || '').trim() : '';
    var countTxt = spans.length ? (spans[spans.length - 1].textContent || '').trim() : '';
    var has = countTxt && countTxt.indexOf('قريب') < 0 && countTxt.indexOf('لسه مفيش') < 0;
    var g = gradeLook(grade);
    var el = document.createElement(has ? 'a' : 'div');
    if (has) el.setAttribute('href', href);
    el.className = 'card grade-book' + (has ? '' : ' is-empty');
    var cover = '<div class="book-cover' + (has ? '' : ' is-ghost') + '"' + (has ? ' style="background:' + g.bg + '"' : '') + '>' +
      '<b>' + grade + '</b><i>إعداد أ. محمد عاطف</i><span class="bc-rule"></span>' +
      '<small>' + (has ? 'امتحانات · نماذج استرشادية · إجابات' : 'لسه مفيش امتحانات') + '</small></div>';
    var body = has
      ? '<h3>' + grade + '</h3><p class="mute" style="font-size:13.5px;margin:0 0 4px">' + desc + '</p>' +
        '<div class="foot"><span class="tag tag-bone">' + countTxt + '</span>' +
        '<span class="btn btn-ink btn-sm">افتح الامتحانات</span></div>'
      : '<h3>' + grade + '</h3><p class="mute" style="font-size:13.5px;margin:0">' + desc + '</p>';
    el.innerHTML = cover + body;
    return el;
  }

  function buildStages() {
    var app = document.getElementById('app');
    if (!app || app.getAttribute('data-stages') === '1') return;
    var page = document.body.getAttribute('data-page');
    if (page !== 'courses' && page !== 'exams') return;
    var list = app.querySelector(page === 'courses' ? '.grid.g3' : '.stages');
    if (!list || !list.children.length) return;
    app.setAttribute('data-stages', '1');

    var items = Array.prototype.slice.call(list.children);
    var buckets = { primary: [], prep: [], secondary: [] };
    for (var i = 0; i < items.length; i++) buckets[stageOf(items[i])].push(items[i]);
    for (var bk in buckets) {
      if (!Object.prototype.hasOwnProperty.call(buckets, bk)) continue;
      if (page === 'exams') {
        for (var q = 0; q < buckets[bk].length; q++) softenSoon(buckets[bk][q]);
      }
      buckets[bk].sort(function (a, b) { return ordinalOf(a.textContent) - ordinalOf(b.textContent); });
    }

    var stageGrid = document.createElement('div');
    stageGrid.className = 'stage-grid';
    var panels = document.createElement('div');
    panels.className = 'stage-panels';
    var oldNote = app.querySelector('.panel.bone');

    for (var s = 0; s < STAGES.length; s++) {
      var st = STAGES[s], bucket = buckets[st.k], count = 0;
      for (var b = 0; b < bucket.length; b++) {
        if (page === 'courses') { count += 1; continue; }
        count += tileCount(bucket[b]);
      }
      var unit = (page === 'courses') ? (count === 1 ? 'كورس' : 'كورسات') : (count === 1 ? 'امتحان' : 'امتحانات');
      var foot = count
        ? '<span class="sf-count">' + count + ' ' + unit + '</span>'
        : '<span class="sf-soon">' + (page === 'courses' ? 'لسه مفيش كورسات' : 'لسه مفيش امتحانات') + '</span>';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-folder';
      btn.setAttribute('data-stage', st.k);
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', 'stage-panel-' + st.k);
      btn.innerHTML = '<b>' + st.name + '</b><span class="sf-grades">' + st.grades + '</span>' +
                      '<span class="sf-foot">' + foot + '</span>';
      stageGrid.appendChild(btn);

      var panel = document.createElement('div');
      panel.className = 'stage-panel';
      panel.id = 'stage-panel-' + st.k;
      panel.setAttribute('data-stage', st.k);
      panel.hidden = true;
      panel.innerHTML = '<div class="stage-head"><b>' + st.name + '</b><span>' + st.grades + '</span></div>';

      if (bucket.length) {
        var wrap = document.createElement('div');
        wrap.className = 'grid g3';
        for (var j = 0; j < bucket.length; j++) {
          wrap.appendChild(page === 'courses' ? bucket[j] : examGradeCard(bucket[j]));
        }
        panel.appendChild(wrap);
      }
      if (!count) {
        if (st.k === 'primary' && oldNote) {
          panel.appendChild(oldNote);
        } else {
          var ph = document.createElement('div');
          ph.className = 'panel bone stage-empty';
          ph.innerHTML = '<h3>' + st.name + ' قريبًا</h3><p class="mute" style="margin:0">' + st.note + '</p>' +
            '<div style="margin-top:14px"><a class="btn btn-line btn-sm" href="bank.html">اتدرّب على بنك الأسئلة</a></div>';
          panel.appendChild(ph);
        }
      }
      panels.appendChild(panel);
    }

    list.parentNode.insertBefore(stageGrid, list);
    list.parentNode.insertBefore(panels, list);
    list.parentNode.removeChild(list);

    function openStage(k) {
      var btns = stageGrid.querySelectorAll('.stage-folder');
      for (var i2 = 0; i2 < btns.length; i2++) {
        var on = btns[i2].getAttribute('data-stage') === k;
        btns[i2].setAttribute('aria-expanded', on ? 'true' : 'false');
        if (on) btns[i2].classList.add('is-open'); else btns[i2].classList.remove('is-open');
      }
      var ps = panels.querySelectorAll('.stage-panel');
      for (var j2 = 0; j2 < ps.length; j2++) ps[j2].hidden = ps[j2].getAttribute('data-stage') !== k;
    }
    stageGrid.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.stage-folder') : null;
      if (!b) return;
      openStage(b.getAttribute('data-stage'));
      var p = document.getElementById('stage-panel-' + b.getAttribute('data-stage'));
      if (p && p.getBoundingClientRect().top > window.innerHeight - 140) {
        p.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    var qs = new URLSearchParams(location.search);
    var want = qs.get('stage');
    var hasContent = STAGES.filter(function (x) {
      return page === 'courses'
        ? buckets[x.k].length > 0
        : buckets[x.k].some(function (el) { return !/قريبًا|لسه مفيش/.test(el.textContent || ''); });
    })[0];
    openStage((want && buckets[want] ? want : '') || (hasContent ? hasContent.k : 'prep'));
  }

  function fixSrcs(root) {
    swapHero(root);
    sortHome();
    buildStages();
    buildCovers();
    var els = root.querySelectorAll('img[src^="img/"], img[src^="media/"], video[src^="media/"], source[src^="media/"], a[href^="media/"], iframe[src^="media/"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.hasAttribute('src')) el.setAttribute('src', '../' + el.getAttribute('src'));
      if (el.hasAttribute('href')) el.setAttribute('href', '../' + el.getAttribute('href'));
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    fixSrcs(document);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (n.nodeType === 1) fixSrcs(n.parentNode || n);
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  });
})();
