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
  var COVER_MODE = (location.search.match(/[?&]covers=([ab])/) || [])[1] || '';
  var BOOK_SVG = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5z"/><path d="M20 18v3H6.5A2.5 2.5 0 0 1 4 18.5"/><path d="M9 7h7"/></svg>';

  function gradeLook(title) {
    if (title.indexOf('الثالث') >= 0) return { bg: 'linear-gradient(155deg,#1d4ed8,#12308f)', n: '٣' };
    if (title.indexOf('الثاني') >= 0) return { bg: 'linear-gradient(155deg,#0f766e,#0a4f49)', n: '٢' };
    return { bg: 'linear-gradient(155deg,#b45309,#7c3a06)', n: '١' };
  }

  function buildCovers() {
    if (!COVER_MODE) return;
    var cards = document.querySelectorAll('.grid.g3 > .card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-cover') === COVER_MODE) continue;
      var img = card.querySelector('img');
      if (!img) continue;
      var h3 = card.querySelector('h3');
      var title = h3 ? h3.textContent.trim() : '';
      var g = gradeLook(title);
      var el = document.createElement('div');
      el.style.background = g.bg;
      if (COVER_MODE === 'a') {
        el.className = 'book-cover';
        el.innerHTML = '<b>' + title + '</b><i>إعداد أ. محمد عاطف</i>' +
                       '<span class="bc-rule"></span>' +
                       '<small>مذكرات · فيديوهات شرح · بنك أسئلة</small>';
      } else {
        el.className = 'cover-badge';
        el.innerHTML = '<b>' + g.n + '</b><span>' + title.replace(' الإعدادي', '') + '</span>' +
                       '<em>' + BOOK_SVG + '</em>';
      }
      img.parentNode.replaceChild(el, img);
      card.setAttribute('data-cover', COVER_MODE);
    }
  }

  function fixSrcs(root) {
    swapHero(root);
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
