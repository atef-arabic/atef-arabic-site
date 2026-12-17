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

  function fixSrcs(root) {
    swapHero(root);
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
