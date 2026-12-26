/* منصة العاطف — «أحدث الفيديوهات» من قناة يوتيوب.
   بيقرأ RSS القناة من متصفح الطالب عن طريق وسيط عام مجاني (من غير سيرفر ومن غير مفتاح)،
   ولو الوسيط وقع بيرجع لآخر نسخة معروفة: الكاش في المتصفح ثم اللقطة المحفوظة وقت النشر. */
(function () {
  'use strict';
  var CHANNEL_URL = 'https://www.youtube.com/@Al_aatef';
  var SUB_URL = CHANNEL_URL + '?sub_confirmation=1';
  var CHANNEL_ID = 'UC3mxtFHO63LD_10OVqHHJ4A';
  var FEED_URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID;
  var CACHE_KEY = 'atef-yt-latest-v1';
  var MAX = 6;
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  /* آخر فيديو معروف وقت النشر — بيظهر حتى لو النت قطع أو مفيش جديد */
  var SNAPSHOT = [
    { id: 'EoXB1tP0ewc', title: 'إعراب المنادى وأنواعه | يا طالبُ ولا يا طالبًا؟ | تانية إعدادي ترم ٢', published: '2026-12-26T19:00:17+00:00' },
    { id: 'fGod-gm2tK4', title: 'التمييز: الملفوظ والملحوظ | نحو الصف الثاني الإعدادي / محمد عاطف', published: '2026-12-20T09:03:29+00:00' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function thumb(id) { return 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg'; }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (!iso || isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function clean(list) {
    var seen = {}, out = [];
    (list || []).forEach(function (v) {
      if (!v || !v.id || seen[v.id]) return;
      seen[v.id] = 1;
      out.push({ id: String(v.id), title: String(v.title || ''), published: v.published || '' });
    });
    out.sort(function (a, b) { return new Date(b.published || 0) - new Date(a.published || 0); });
    return out.slice(0, MAX);
  }
  function card(v) {
    return '<a class="yt-card" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' +
      '<span class="yt-thumb"><img src="' + thumb(v.id) + '" alt="" loading="lazy"><span class="yt-play" aria-hidden="true"></span></span>' +
      '<b class="yt-title">' + esc(v.title) + '</b>' +
      '<span class="yt-meta">' + fmtDate(v.published) + (fmtDate(v.published) ? ' · يوتيوب' : 'يوتيوب') + '</span>' +
      '</a>';
  }
  function render(list) {
    var grid = document.getElementById('ytGrid');
    if (!grid || !list || !list.length) return;
    grid.innerHTML = list.map(card).join('');
    var imgs = grid.getElementsByTagName('img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].onerror = function () { this.style.visibility = 'hidden'; };
    }
  }

  function fetchText(url, ms) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function () {
        settled = true;
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
        reject(new Error('timeout'));
      }, ms);
      fetch(url, { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined }).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.text();
      }).then(function (txt) {
        if (settled) return;
        settled = true; clearTimeout(timer); resolve(txt);
      }).catch(function (err) {
        if (settled) return;
        settled = true; clearTimeout(timer); reject(err);
      });
    });
  }

  function fromRss2Json(txt) {
    var d = JSON.parse(txt);
    if (!d || d.status !== 'ok' || !d.items) throw new Error('rss2json');
    return d.items.map(function (it) {
      var id = String(it.guid || '').split(':').pop();
      if (!id && it.link) id = String(it.link).split('v=').pop();
      var pub = it.pubDate ? String(it.pubDate).replace(' ', 'T') : '';
      if (pub && !/(Z|[+-]\d\d:?\d\d)$/.test(pub)) pub += 'Z';
      return { id: id, title: it.title, published: pub };
    });
  }
  function parseXml(txt) {
    var doc = new DOMParser().parseFromString(txt, 'text/xml');
    if (!doc || doc.getElementsByTagName('parsererror').length) throw new Error('xml');
    var entries = doc.getElementsByTagName('entry'), out = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var vid = null;
      try { vid = e.getElementsByTagNameNS('http://www.youtube.com/xml/schemas/2015', 'videoId')[0]; } catch (err) {}
      if (!vid) vid = e.getElementsByTagName('yt:videoId')[0];
      if (!vid) continue;
      var ti = e.getElementsByTagName('title')[0];
      var pu = e.getElementsByTagName('published')[0];
      out.push({
        id: vid.textContent.trim(),
        title: ti ? ti.textContent.trim() : '',
        published: pu ? pu.textContent.trim() : ''
      });
    }
    return out;
  }

  var SOURCES = [
    function () { return fetchText('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEED_URL), 9000).then(fromRss2Json); },
    function () { return fetchText('https://api.allorigins.win/raw?url=' + encodeURIComponent(FEED_URL), 9000).then(parseXml); },
    function () {
      return fetchText('https://api.allorigins.win/get?url=' + encodeURIComponent(FEED_URL), 9000).then(function (t) {
        return parseXml((JSON.parse(t) || {}).contents || '');
      });
    }
  ];
  function live() {
    var i = 0;
    function attempt() {
      if (i >= SOURCES.length) return Promise.reject(new Error('no source'));
      var fn = SOURCES[i++];
      return fn().then(function (list) {
        list = clean(list);
        if (!list.length) throw new Error('empty');
        return list;
      }).catch(attempt);
    }
    return attempt();
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      return clean((JSON.parse(raw) || {}).videos || []);
    } catch (e) { return null; }
  }
  function writeCache(list) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), videos: list })); } catch (e) {}
  }

  function subRows() {
    var wraps = document.querySelectorAll('.video-wrap');
    for (var i = 0; i < wraps.length; i++) {
      var w = wraps[i];
      if (!w.parentNode || w.parentNode.querySelector('.yt-row')) continue;
      var row = document.createElement('div');
      row.className = 'yt-row';
      row.innerHTML = '<a class="yt-pill" href="' + SUB_URL + '" target="_blank" rel="noopener"><span class="yt-tri">▶</span> اشترك في القناة على يوتيوب</a>' +
        '<span class="mute">الشرح الجديد بينزل على القناة الأول.</span>';
      /* ينزل بعد صفوف المذكرات لو موجودة، عشان المذكرة تبقى أول حاجة تحت الفيديو */
      var after = w.nextElementSibling;
      while (after && after.classList && after.classList.contains('yt-res')) after = after.nextElementSibling;
      w.parentNode.insertBefore(row, after);
    }
  }

  function start() {
    var grid = document.getElementById('ytGrid');
    if (grid) {
      var known = clean(SNAPSHOT);
      var cached = readCache();
      if (cached && cached.length && (!known.length || new Date(cached[0].published || 0) > new Date(known[0].published || 0))) known = cached;
      if (known.length) render(known);
      live().then(function (list) { render(list); writeCache(list); }).catch(function () {});
    }
    subRows();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
